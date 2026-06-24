"""NECROLINK FastAPI Backend - Complete MLBB Community Platform.

Includes:
- Email/Password auth + Emergent Managed Google Auth
- Role hierarchy (Owner/Leader/Admin/Moderator/Member/Recruit) + granular admin permissions
- News (custom + scraped from Moonton + YouTube RSS)
- Events with registrations
- User management (search/edit/promote/demote/ban)
- AI summarization via Emergent LLM
"""
from __future__ import annotations

import asyncio
import hashlib
import json
import logging
import os
import re
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Dict, List, Literal, Optional
from urllib.parse import urljoin

import bcrypt
import httpx
import jwt
from bs4 import BeautifulSoup
from dotenv import load_dotenv
from fastapi import (
    APIRouter,
    Cookie,
    Depends,
    FastAPI,
    HTTPException,
    Query,
    Request,
    Response,
    status,
)
from fastapi.responses import JSONResponse
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]
JWT_SECRET = os.environ.get("JWT_SECRET", "necrolink_dev_secret")
EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY")
STRIPE_API_KEY = os.environ.get("STRIPE_API_KEY")

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

app = FastAPI(title="NECROLINK API", version="1.0.0")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
log = logging.getLogger("necrolink")


# =========================================================
# CONSTANTS
# =========================================================
ROLES = ["recruit", "member", "moderator", "admin", "leader", "owner"]
ROLE_LEVELS = {r: i for i, r in enumerate(ROLES)}

ALL_PERMISSIONS = [
    # Events
    "events.create", "events.edit", "events.delete", "events.manage_registrations", "events.feature",
    # News
    "news.create", "news.edit", "news.delete", "news.pin", "news.schedule", "news.feature", "news.scrape",
    # Tournaments
    "tournaments.create", "tournaments.edit", "tournaments.delete", "tournaments.manage_brackets", "tournaments.manage_registrations",
    # Store / Top-up
    "store.create_product", "store.edit_product", "store.delete_product", "store.manage_orders",
    # Community / Users
    "users.view", "users.edit", "users.suspend", "users.ban", "users.promote", "users.assign_permissions",
    "applications.review", "content.moderate",
    # Gallery
    "gallery.create", "gallery.edit", "gallery.delete",
    # Announcements
    "announcements.create", "announcements.broadcast",
    # Statistics
    "stats.view",
]

NEWS_CATEGORIES = [
    "Patch Notes", "Hero Releases", "Hero Revamps", "New Skins",
    "Events", "Collaborations", "Esports", "Community News", "NECROLINK News",
]

MLBB_YT_CHANNEL_ID = "UCqmld-BIYME2i_ooRTo1EOg"  # Official MLBB YouTube channel
MOONTON_NEWS_INDEX = "https://en.moonton.com/news/index.html"
MOONTON_BASE = "https://en.moonton.com"
YT_RSS_URL = f"https://www.youtube.com/feeds/videos.xml?channel_id={MLBB_YT_CHANNEL_ID}"

SCRAPER_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
}


# =========================================================
# Pydantic Models
# =========================================================
class BaseDoc(BaseModel):
    model_config = ConfigDict(extra="ignore")


class UserPublic(BaseDoc):
    user_id: str
    username: str
    email: Optional[str] = None
    role: str = "recruit"
    permissions: List[str] = []
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    mlbb_id: Optional[str] = None
    main_role: Optional[str] = None  # MLBB role (Tank/Fighter/Assassin/Mage/Marksman/Support)
    favorite_heroes: List[str] = []
    rank: Optional[str] = None
    joined_at: Optional[str] = None
    is_banned: bool = False
    is_suspended: bool = False
    google_linked: bool = False


class RegisterReq(BaseDoc):
    email: EmailStr
    username: str = Field(min_length=3, max_length=24)
    password: str = Field(min_length=8, max_length=128)


class LoginReq(BaseDoc):
    email: EmailStr
    password: str


class GoogleSessionReq(BaseDoc):
    session_id: str


class ChangePasswordReq(BaseDoc):
    current_password: Optional[str] = None  # None for first-time-google users setting password
    new_password: str = Field(min_length=8)


class ProfileUpdateReq(BaseDoc):
    username: Optional[str] = Field(default=None, min_length=3, max_length=24)
    bio: Optional[str] = Field(default=None, max_length=500)
    avatar_url: Optional[str] = None  # base64 data URI accepted
    mlbb_id: Optional[str] = Field(default=None, max_length=32)
    main_role: Optional[str] = None
    favorite_heroes: Optional[List[str]] = None
    rank: Optional[str] = None


class EmailUpdateReq(BaseDoc):
    new_email: EmailStr
    password: str


class NewsCreateReq(BaseDoc):
    title: str = Field(min_length=3, max_length=200)
    excerpt: Optional[str] = Field(default="", max_length=500)
    content: str = Field(min_length=10)
    category: str = "NECROLINK News"
    image_url: Optional[str] = None
    video_url: Optional[str] = None
    tags: List[str] = []
    pinned: bool = False
    featured: bool = False
    scheduled_for: Optional[str] = None  # ISO datetime


class NewsUpdateReq(BaseDoc):
    title: Optional[str] = None
    excerpt: Optional[str] = None
    content: Optional[str] = None
    category: Optional[str] = None
    image_url: Optional[str] = None
    video_url: Optional[str] = None
    tags: Optional[List[str]] = None
    pinned: Optional[bool] = None
    featured: Optional[bool] = None
    scheduled_for: Optional[str] = None


class EventCreateReq(BaseDoc):
    title: str = Field(min_length=3, max_length=200)
    description: str = Field(min_length=5)
    banner_url: Optional[str] = None
    starts_at: str  # ISO datetime
    ends_at: Optional[str] = None
    location: Optional[str] = "Online"
    max_participants: Optional[int] = None
    requires_approval: bool = False
    featured: bool = False
    category: Optional[str] = "Community"


class EventUpdateReq(BaseDoc):
    title: Optional[str] = None
    description: Optional[str] = None
    banner_url: Optional[str] = None
    starts_at: Optional[str] = None
    ends_at: Optional[str] = None
    location: Optional[str] = None
    max_participants: Optional[int] = None
    requires_approval: Optional[bool] = None
    featured: Optional[bool] = None
    status: Optional[str] = None  # 'upcoming'|'ongoing'|'completed'|'cancelled'
    category: Optional[str] = None


class RoleAssignReq(BaseDoc):
    role: str


class PermissionsUpdateReq(BaseDoc):
    permissions: List[str]


class UserModerationReq(BaseDoc):
    action: Literal["ban", "unban", "suspend", "unsuspend"]
    reason: Optional[str] = None


# =========================================================
# Helpers
# =========================================================
def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def new_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:14]}"


def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()


def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False


def create_jwt(user_id: str, ttl_days: int = 7) -> str:
    payload = {
        "sub": user_id,
        "iat": int(datetime.now(timezone.utc).timestamp()),
        "exp": int((datetime.now(timezone.utc) + timedelta(days=ttl_days)).timestamp()),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def decode_jwt(token: str) -> Optional[str]:
    try:
        data = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        return data.get("sub")
    except Exception:
        return None


def serialize_user(u: dict) -> dict:
    """Strip secrets & convert to API response shape."""
    if not u:
        return {}
    return {
        "user_id": u.get("user_id"),
        "username": u.get("username"),
        "email": u.get("email"),
        "role": u.get("role", "recruit"),
        "permissions": u.get("permissions", []),
        "avatar_url": u.get("avatar_url"),
        "bio": u.get("bio"),
        "mlbb_id": u.get("mlbb_id"),
        "main_role": u.get("main_role"),
        "favorite_heroes": u.get("favorite_heroes", []),
        "rank": u.get("rank"),
        "joined_at": u.get("created_at") or u.get("joined_at"),
        "is_banned": bool(u.get("is_banned")),
        "is_suspended": bool(u.get("is_suspended")),
        "google_linked": bool(u.get("google_id")),
    }


def _doc(d: dict) -> dict:
    """Pop Mongo _id from doc."""
    if d and "_id" in d:
        d.pop("_id", None)
    return d


# =========================================================
# Authentication & Authorization
# =========================================================
async def get_user_from_token(token: Optional[str]) -> Optional[dict]:
    if not token:
        return None
    user_id = decode_jwt(token)
    if user_id:
        u = await db.users.find_one({"user_id": user_id}, {"_id": 0})
        if u:
            return u
    # Try as session_token (Emergent Auth)
    sess = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if sess:
        exp = sess.get("expires_at")
        if isinstance(exp, str):
            try:
                exp = datetime.fromisoformat(exp)
            except Exception:
                exp = None
        if exp and exp.tzinfo is None:
            exp = exp.replace(tzinfo=timezone.utc)
        if exp and exp < datetime.now(timezone.utc):
            return None
        u = await db.users.find_one({"user_id": sess["user_id"]}, {"_id": 0})
        if u:
            return u
    return None


async def get_optional_user(
    request: Request,
    session_token: Optional[str] = Cookie(default=None),
) -> Optional[dict]:
    # Try cookie first (Emergent Auth)
    if session_token:
        u = await get_user_from_token(session_token)
        if u:
            return u
    # Try Authorization header (Bearer JWT)
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Bearer "):
        token = auth[7:]
        u = await get_user_from_token(token)
        if u:
            return u
    return None


async def require_user(
    request: Request,
    session_token: Optional[str] = Cookie(default=None),
) -> dict:
    u = await get_optional_user(request, session_token)
    if not u:
        raise HTTPException(401, "Authentication required")
    if u.get("is_banned"):
        raise HTTPException(403, "Account is banned")
    return u


def has_permission(user: dict, perm: str) -> bool:
    role = user.get("role", "recruit")
    if role == "owner":
        return True
    # Leaders & Admins via explicit permissions list
    if perm in (user.get("permissions") or []):
        return True
    # Leaders inherit a lot by default
    if role == "leader":
        return True
    # Moderators get content moderation default
    if role == "moderator" and perm in ("content.moderate", "news.pin"):
        return True
    return False


def require_permission(perm: str):
    async def _dep(user: dict = Depends(require_user)) -> dict:
        if not has_permission(user, perm):
            raise HTTPException(403, f"Missing permission: {perm}")
        return user
    return _dep


def require_role(min_role: str):
    async def _dep(user: dict = Depends(require_user)) -> dict:
        if ROLE_LEVELS.get(user.get("role", "recruit"), 0) < ROLE_LEVELS.get(min_role, 0):
            raise HTTPException(403, f"Requires role {min_role}+")
        return user
    return _dep


# =========================================================
# Owner Seeding
# =========================================================
OWNER_EMAIL = "owner@necrolink.com"
OWNER_PASSWORD = "NecroOwner@2025"
OWNER_USERNAME = "NecroOwner"


async def seed_owner():
    existing = await db.users.find_one({"email": OWNER_EMAIL})
    if existing:
        # Ensure role is owner
        if existing.get("role") != "owner":
            await db.users.update_one({"email": OWNER_EMAIL}, {"$set": {"role": "owner", "permissions": ALL_PERMISSIONS}})
            log.info("Owner role re-applied to %s", OWNER_EMAIL)
        return
    user = {
        "user_id": new_id("user"),
        "username": OWNER_USERNAME,
        "email": OWNER_EMAIL,
        "password_hash": hash_password(OWNER_PASSWORD),
        "role": "owner",
        "permissions": ALL_PERMISSIONS,
        "avatar_url": None,
        "bio": "Founder of NECROLINK.",
        "mlbb_id": "00000001",
        "main_role": "Tank",
        "favorite_heroes": ["Tigreal", "Granger", "Lancelot"],
        "rank": "Mythic Glory",
        "created_at": now_iso(),
        "is_banned": False,
        "is_suspended": False,
    }
    await db.users.insert_one(user)
    log.info("✓ Seeded Owner account: %s", OWNER_EMAIL)


async def seed_demo_data():
    """Seed a few initial NECROLINK articles + events for first-run UX."""
    news_count = await db.news.count_documents({})
    if news_count == 0:
        sample = [
            {
                "id": new_id("news"),
                "title": "Welcome to NECROLINK — The Ultimate MLBB Community Platform",
                "excerpt": "Join the dark cyberpunk MLBB community where every patch, event, and victory is celebrated.",
                "content": "NECROLINK is here. A premium MLBB community platform built for competitive players, casual gamers, and esports fans alike. Compete in tournaments, attend events, follow official MLBB news, and earn achievements as you climb the ranks. The future of MLBB community engagement starts now.",
                "category": "NECROLINK News",
                "image_url": "https://images.unsplash.com/photo-1573767291321-c0af2eaf5266?w=1200&q=80",
                "video_url": None,
                "tags": ["announcement", "welcome", "launch"],
                "pinned": True,
                "featured": True,
                "source": "NECROLINK",
                "source_type": "custom",
                "author_id": None,
                "author_name": "NECROLINK Team",
                "published_at": now_iso(),
                "created_at": now_iso(),
            },
        ]
        await db.news.insert_many(sample)
        log.info("✓ Seeded %s NECROLINK welcome article(s)", len(sample))

    ev_count = await db.events.count_documents({})
    if ev_count == 0:
        starts = (datetime.now(timezone.utc) + timedelta(days=2)).isoformat()
        ends = (datetime.now(timezone.utc) + timedelta(days=2, hours=3)).isoformat()
        events = [
            {
                "id": new_id("event"),
                "title": "Friday Night Clash",
                "description": "Weekly 5v5 community brawl. Sign up your squad!",
                "banner_url": "https://images.pexels.com/photos/14266493/pexels-photo-14266493.jpeg?auto=compress&w=1200",
                "starts_at": starts,
                "ends_at": ends,
                "location": "In-Game Custom Room",
                "max_participants": 50,
                "requires_approval": False,
                "featured": True,
                "status": "upcoming",
                "category": "Tournament",
                "author_id": None,
                "created_at": now_iso(),
                "participant_count": 0,
            },
            {
                "id": new_id("event"),
                "title": "Rank Push Night",
                "description": "Group up and grind ranked together. Mythic and above squad nights.",
                "banner_url": "https://images.pexels.com/photos/9072394/pexels-photo-9072394.jpeg?auto=compress&w=1200",
                "starts_at": (datetime.now(timezone.utc) + timedelta(days=5)).isoformat(),
                "ends_at": None,
                "location": "Discord",
                "max_participants": 100,
                "requires_approval": False,
                "featured": True,
                "status": "upcoming",
                "category": "Community",
                "author_id": None,
                "created_at": now_iso(),
                "participant_count": 0,
            },
        ]
        await db.events.insert_many(events)
        log.info("✓ Seeded %s default events", len(events))


# =========================================================
# Scraping Helpers
# =========================================================
async def fetch_moonton_news_list(client_obj: httpx.AsyncClient) -> List[dict]:
    r = await client_obj.get(MOONTON_NEWS_INDEX)
    r.raise_for_status()
    soup = BeautifulSoup(r.text, "lxml")
    items = []
    seen = set()
    for a in soup.find_all("a", href=True):
        href = a["href"]
        if "/news/" not in href:
            continue
        txt = a.get_text(strip=True)
        if not txt or len(txt) < 15 or any(k in txt for k in ("Policy", "Policies", "Conduct", "Cookie")):
            continue
        full_url = urljoin(MOONTON_BASE, href)
        if full_url in seen:
            continue
        seen.add(full_url)
        m = re.match(r"^(\d{4}/\d{1,2}/\d{1,2})(.+)$", txt)
        date_iso = None
        title = txt
        if m:
            try:
                date_iso = datetime.strptime(m.group(1), "%Y/%m/%d").replace(tzinfo=timezone.utc).isoformat()
            except Exception:
                pass
            title = m.group(2).strip()
        items.append({"title": title, "url": full_url, "published_at": date_iso})
    return items


async def fetch_moonton_article(client_obj: httpx.AsyncClient, url: str) -> dict:
    try:
        r = await client_obj.get(url, timeout=20.0)
        if r.status_code != 200:
            return {"image": "", "excerpt": ""}
        soup = BeautifulSoup(r.text, "lxml")
        img = ""
        og = soup.find("meta", property="og:image")
        if og:
            img = og.get("content", "")
        if not img:
            i0 = soup.find("img")
            if i0:
                img = i0.get("src", "") or ""
                if img and not img.startswith("http"):
                    img = urljoin(url, img)
        body_sels = [".article", ".content", "article", "main"]
        text = ""
        for s in body_sels:
            el = soup.select_one(s)
            if el:
                tt = el.get_text(separator=" ", strip=True)
                if len(tt) > 200:
                    text = tt
                    break
        if not text:
            ps = [p.get_text(strip=True) for p in soup.find_all("p")]
            text = " ".join(p for p in ps if len(p) > 30)
        return {"image": img, "excerpt": text[:3000]}
    except Exception:
        return {"image": "", "excerpt": ""}


async def fetch_youtube_rss(client_obj: httpx.AsyncClient) -> List[dict]:
    r = await client_obj.get(YT_RSS_URL)
    r.raise_for_status()
    soup = BeautifulSoup(r.text, "xml")
    videos = []
    for entry in soup.find_all("entry"):
        vid_id_el = entry.find("yt:videoId")
        title_el = entry.find("title")
        link_el = entry.find("link")
        pub_el = entry.find("published")
        thumb_el = entry.find("media:thumbnail")
        desc_el = entry.find("media:description")
        videos.append({
            "title": title_el.get_text(strip=True) if title_el else "",
            "url": link_el.get("href") if link_el else "",
            "video_id": vid_id_el.get_text(strip=True) if vid_id_el else "",
            "thumbnail": thumb_el.get("url") if thumb_el else "",
            "published_at": pub_el.get_text(strip=True) if pub_el else None,
            "description": (desc_el.get_text(strip=True)[:600] if desc_el else ""),
        })
    return videos


async def llm_summarize_and_tag(title: str, content: str = "") -> Optional[dict]:
    if not EMERGENT_LLM_KEY:
        return None
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
    except Exception:
        return None
    system = (
        "You are an MLBB esports news editor for NECROLINK. Output STRICT JSON:\n"
        "{\"summary\": \"2-3 punchy esports sentences\", \"category\": \"<one of: "
        + ", ".join(NEWS_CATEGORIES) + "\">\", \"tags\": [\"t1\",\"t2\",\"t3\"]}."
    )
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"nl-{uuid.uuid4().hex[:10]}",
        system_message=system,
    ).with_model("gemini", "gemini-2.5-flash")
    body = f"Title: {title}"
    if content:
        body += f"\nContent: {content[:1500]}"
    try:
        resp = await chat.send_message(UserMessage(text=body))
        raw = resp.strip() if isinstance(resp, str) else str(resp)
        if raw.startswith("```"):
            raw = raw.strip("`")
            if raw.lower().startswith("json"):
                raw = raw[4:]
            raw = raw.strip()
        s, e = raw.find("{"), raw.rfind("}")
        if s != -1 and e != -1:
            raw = raw[s : e + 1]
        return json.loads(raw)
    except Exception as ex:
        log.warning("LLM error: %s", ex)
        return None


# =========================================================
# AUTH ROUTES
# =========================================================
@api.post("/auth/register")
async def register(req: RegisterReq, response: Response):
    existing = await db.users.find_one({"$or": [{"email": req.email}, {"username": req.username}]}, {"_id": 0})
    if existing:
        raise HTTPException(400, "Email or username already in use")
    uid = new_id("user")
    user = {
        "user_id": uid,
        "username": req.username,
        "email": req.email,
        "password_hash": hash_password(req.password),
        "role": "member",
        "permissions": [],
        "avatar_url": None,
        "bio": None,
        "mlbb_id": None,
        "main_role": None,
        "favorite_heroes": [],
        "rank": None,
        "created_at": now_iso(),
        "is_banned": False,
        "is_suspended": False,
    }
    await db.users.insert_one(user)
    token = create_jwt(uid)
    return {"token": token, "user": serialize_user(user)}


@api.post("/auth/login")
async def login(req: LoginReq):
    u = await db.users.find_one({"email": req.email.lower() if hasattr(req.email, "lower") else req.email}, {"_id": 0})
    if not u:
        # Case-insensitive
        u = await db.users.find_one({"email": {"$regex": f"^{re.escape(str(req.email))}$", "$options": "i"}}, {"_id": 0})
    if not u or not u.get("password_hash") or not verify_password(req.password, u["password_hash"]):
        raise HTTPException(401, "Invalid email or password")
    if u.get("is_banned"):
        raise HTTPException(403, "Account is banned")
    token = create_jwt(u["user_id"])
    return {"token": token, "user": serialize_user(u)}


@api.post("/auth/google")
async def google_session(req: GoogleSessionReq, response: Response):
    """Exchange Emergent Auth session_id for user info."""
    async with httpx.AsyncClient(timeout=20.0) as c:
        try:
            r = await c.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": req.session_id},
            )
            if r.status_code != 200:
                raise HTTPException(401, "Invalid Google session")
            data = r.json()
        except HTTPException:
            raise
        except Exception:
            raise HTTPException(502, "Auth provider error")
    google_id = data.get("id")
    email = data.get("email")
    name = data.get("name") or (email.split("@")[0] if email else "player")
    picture = data.get("picture")
    session_token = data.get("session_token")
    if not email or not session_token:
        raise HTTPException(401, "Incomplete session data")

    # Upsert user
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if not user:
        uid = new_id("user")
        username_base = re.sub(r"[^a-zA-Z0-9_]", "", name).lower()[:18] or f"user{uid[-6:]}"
        # Ensure unique
        username = username_base
        i = 1
        while await db.users.find_one({"username": username}, {"_id": 0}):
            username = f"{username_base}{i}"
            i += 1
        user = {
            "user_id": uid,
            "username": username,
            "email": email,
            "google_id": google_id,
            "avatar_url": picture,
            "role": "member",
            "permissions": [],
            "created_at": now_iso(),
            "is_banned": False,
            "is_suspended": False,
            "main_role": None,
            "favorite_heroes": [],
            "mlbb_id": None,
            "rank": None,
            "bio": None,
            "password_hash": None,
        }
        await db.users.insert_one(user)
    else:
        update = {"google_id": google_id}
        if picture and not user.get("avatar_url"):
            update["avatar_url"] = picture
        await db.users.update_one({"user_id": user["user_id"]}, {"$set": update})
        user.update(update)

    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    await db.user_sessions.insert_one({
        "user_id": user["user_id"],
        "session_token": session_token,
        "expires_at": expires_at.isoformat(),
        "created_at": now_iso(),
    })
    response.set_cookie(
        "session_token",
        session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 3600,
    )
    return {"user": serialize_user(user), "token": session_token}


@api.get("/auth/me")
async def auth_me(user: dict = Depends(require_user)):
    return {"user": serialize_user(user)}


@api.post("/auth/logout")
async def logout(response: Response, request: Request, session_token: Optional[str] = Cookie(default=None)):
    if session_token:
        await db.user_sessions.delete_many({"session_token": session_token})
    response.delete_cookie("session_token", path="/")
    return {"ok": True}


# =========================================================
# USER PROFILE
# =========================================================
@api.put("/users/me")
async def update_my_profile(req: ProfileUpdateReq, user: dict = Depends(require_user)):
    updates = {k: v for k, v in req.model_dump(exclude_unset=True).items() if v is not None}
    if "username" in updates:
        if await db.users.find_one({"username": updates["username"], "user_id": {"$ne": user["user_id"]}}, {"_id": 0}):
            raise HTTPException(400, "Username already taken")
    if updates:
        await db.users.update_one({"user_id": user["user_id"]}, {"$set": updates})
    u = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0})
    return {"user": serialize_user(u)}


@api.put("/users/me/email")
async def change_email(req: EmailUpdateReq, user: dict = Depends(require_user)):
    if not user.get("password_hash"):
        raise HTTPException(400, "Set a password first via Settings before changing email.")
    if not verify_password(req.password, user["password_hash"]):
        raise HTTPException(401, "Wrong password")
    if await db.users.find_one({"email": req.new_email, "user_id": {"$ne": user["user_id"]}}, {"_id": 0}):
        raise HTTPException(400, "Email already in use")
    await db.users.update_one({"user_id": user["user_id"]}, {"$set": {"email": req.new_email}})
    return {"ok": True}


@api.put("/users/me/password")
async def change_password(req: ChangePasswordReq, user: dict = Depends(require_user)):
    if user.get("password_hash"):
        if not req.current_password or not verify_password(req.current_password, user["password_hash"]):
            raise HTTPException(401, "Wrong current password")
    await db.users.update_one({"user_id": user["user_id"]}, {"$set": {"password_hash": hash_password(req.new_password)}})
    return {"ok": True}


@api.get("/users")
async def list_users(
    q: Optional[str] = None,
    role: Optional[str] = None,
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    user: dict = Depends(get_optional_user),
):
    filt: Dict[str, Any] = {}
    if q:
        filt["$or"] = [
            {"username": {"$regex": re.escape(q), "$options": "i"}},
            {"mlbb_id": {"$regex": re.escape(q), "$options": "i"}},
        ]
    if role and role in ROLES:
        filt["role"] = role
    cursor = db.users.find(filt, {"_id": 0}).skip(offset).limit(limit).sort("created_at", -1)
    items = [serialize_user(u) async for u in cursor]
    total = await db.users.count_documents(filt)
    return {"items": items, "total": total}


@api.get("/users/{user_id}")
async def get_user(user_id: str):
    u = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    if not u:
        raise HTTPException(404, "User not found")
    return {"user": serialize_user(u)}


@api.put("/admin/users/{user_id}/role")
async def admin_set_role(user_id: str, req: RoleAssignReq, actor: dict = Depends(require_role("owner"))):
    if req.role not in ROLES:
        raise HTTPException(400, "Invalid role")
    if user_id == actor["user_id"]:
        raise HTTPException(400, "Cannot change your own role")
    target = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    if not target:
        raise HTTPException(404, "User not found")
    if target.get("role") == "owner":
        raise HTTPException(400, "Cannot demote another owner")
    # If demoting from admin/leader, optionally clear permissions
    update: Dict[str, Any] = {"role": req.role}
    if req.role in ("member", "recruit", "moderator"):
        update["permissions"] = []
    await db.users.update_one({"user_id": user_id}, {"$set": update})
    return {"ok": True}


@api.put("/admin/users/{user_id}/permissions")
async def admin_set_permissions(user_id: str, req: PermissionsUpdateReq, actor: dict = Depends(require_role("owner"))):
    invalid = [p for p in req.permissions if p not in ALL_PERMISSIONS]
    if invalid:
        raise HTTPException(400, f"Invalid permissions: {invalid}")
    if user_id == actor["user_id"]:
        raise HTTPException(400, "Cannot edit your own permissions")
    target = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    if not target:
        raise HTTPException(404, "User not found")
    if target.get("role") == "owner":
        raise HTTPException(400, "Cannot edit another owner")
    await db.users.update_one({"user_id": user_id}, {"$set": {"permissions": req.permissions}})
    return {"ok": True}


@api.put("/admin/users/{user_id}/moderate")
async def admin_moderate(user_id: str, req: UserModerationReq, actor: dict = Depends(require_permission("users.ban"))):
    target = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    if not target:
        raise HTTPException(404, "User not found")
    if target.get("role") == "owner":
        raise HTTPException(400, "Cannot moderate owner")
    update: Dict[str, Any] = {}
    if req.action == "ban":
        update["is_banned"] = True
    elif req.action == "unban":
        update["is_banned"] = False
    elif req.action == "suspend":
        update["is_suspended"] = True
    elif req.action == "unsuspend":
        update["is_suspended"] = False
    update["last_moderation_at"] = now_iso()
    update["last_moderation_reason"] = req.reason
    await db.users.update_one({"user_id": user_id}, {"$set": update})
    return {"ok": True}


@api.get("/admin/permissions")
async def list_permissions(user: dict = Depends(require_role("admin"))):
    return {"permissions": ALL_PERMISSIONS}


# =========================================================
# NEWS
# =========================================================
@api.get("/news")
async def list_news(
    category: Optional[str] = None,
    source: Optional[str] = None,  # 'custom' | 'moonton' | 'youtube'
    pinned: Optional[bool] = None,
    featured: Optional[bool] = None,
    q: Optional[str] = None,
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
):
    filt: Dict[str, Any] = {}
    if category:
        filt["category"] = category
    if source:
        filt["source_type"] = source
    if pinned is not None:
        filt["pinned"] = pinned
    if featured is not None:
        filt["featured"] = featured
    if q:
        filt["$or"] = [
            {"title": {"$regex": re.escape(q), "$options": "i"}},
            {"excerpt": {"$regex": re.escape(q), "$options": "i"}},
        ]
    # Filter out scheduled future-only items unless explicit
    cursor = db.news.find(filt, {"_id": 0}).sort([("pinned", -1), ("published_at", -1)]).skip(offset).limit(limit)
    items = [d async for d in cursor]
    total = await db.news.count_documents(filt)
    return {"items": items, "total": total, "categories": NEWS_CATEGORIES}


@api.get("/news/{news_id}")
async def get_news_item(news_id: str):
    n = await db.news.find_one({"id": news_id}, {"_id": 0})
    if not n:
        raise HTTPException(404, "News not found")
    return n


@api.post("/news")
async def create_news(req: NewsCreateReq, user: dict = Depends(require_permission("news.create"))):
    if req.category not in NEWS_CATEGORIES:
        raise HTTPException(400, f"Invalid category. Must be one of {NEWS_CATEGORIES}")
    n = {
        "id": new_id("news"),
        "title": req.title,
        "excerpt": req.excerpt or req.content[:200],
        "content": req.content,
        "category": req.category,
        "image_url": req.image_url,
        "video_url": req.video_url,
        "tags": req.tags,
        "pinned": req.pinned,
        "featured": req.featured,
        "source": "NECROLINK",
        "source_type": "custom",
        "author_id": user["user_id"],
        "author_name": user.get("username"),
        "scheduled_for": req.scheduled_for,
        "published_at": req.scheduled_for or now_iso(),
        "created_at": now_iso(),
    }
    await db.news.insert_one(n)
    return _doc(n)


@api.put("/news/{news_id}")
async def update_news(news_id: str, req: NewsUpdateReq, user: dict = Depends(require_permission("news.edit"))):
    updates = {k: v for k, v in req.model_dump(exclude_unset=True).items() if v is not None}
    if "category" in updates and updates["category"] not in NEWS_CATEGORIES:
        raise HTTPException(400, "Invalid category")
    if not updates:
        return {"ok": True}
    res = await db.news.update_one({"id": news_id}, {"$set": updates})
    if not res.matched_count:
        raise HTTPException(404, "News not found")
    n = await db.news.find_one({"id": news_id}, {"_id": 0})
    return n


@api.delete("/news/{news_id}")
async def delete_news(news_id: str, user: dict = Depends(require_permission("news.delete"))):
    res = await db.news.delete_one({"id": news_id})
    if not res.deleted_count:
        raise HTTPException(404, "News not found")
    return {"ok": True}


@api.post("/news/{news_id}/pin")
async def pin_news(news_id: str, pinned: bool = True, user: dict = Depends(require_permission("news.pin"))):
    res = await db.news.update_one({"id": news_id}, {"$set": {"pinned": pinned}})
    if not res.matched_count:
        raise HTTPException(404, "News not found")
    return {"ok": True, "pinned": pinned}


@api.post("/news/{news_id}/feature")
async def feature_news(news_id: str, featured: bool = True, user: dict = Depends(require_permission("news.feature"))):
    res = await db.news.update_one({"id": news_id}, {"$set": {"featured": featured}})
    if not res.matched_count:
        raise HTTPException(404, "News not found")
    return {"ok": True, "featured": featured}


@api.post("/news/scrape/moonton")
async def scrape_moonton(use_llm: bool = True, user: dict = Depends(require_permission("news.scrape"))):
    """Pull latest official MLBB news from en.moonton.com."""
    return await _do_scrape_moonton(use_llm=use_llm)


async def _do_scrape_moonton(use_llm: bool = True) -> dict:
    new_count = 0
    skipped = 0
    async with httpx.AsyncClient(timeout=30.0, follow_redirects=True, headers=SCRAPER_HEADERS) as c:
        items = await fetch_moonton_news_list(c)
        for it in items[:10]:
            url = it["url"]
            existing = await db.news.find_one({"source_url": url}, {"_id": 0})
            if existing:
                skipped += 1
                continue
            extra = await fetch_moonton_article(c, url)
            enriched = None
            if use_llm:
                enriched = await llm_summarize_and_tag(it["title"], extra.get("excerpt", ""))
            doc = {
                "id": new_id("news"),
                "title": it["title"],
                "excerpt": (enriched or {}).get("summary") or extra.get("excerpt", "")[:240],
                "content": extra.get("excerpt", "")[:3000],
                "category": (enriched or {}).get("category") or "Esports",
                "image_url": extra.get("image") or None,
                "video_url": None,
                "tags": (enriched or {}).get("tags") or [],
                "pinned": False,
                "featured": False,
                "source": "Moonton Official",
                "source_type": "moonton",
                "source_url": url,
                "author_name": "Moonton Games",
                "published_at": it.get("published_at") or now_iso(),
                "created_at": now_iso(),
            }
            await db.news.insert_one(doc)
            new_count += 1
    return {"ok": True, "new": new_count, "skipped": skipped}


@api.post("/news/scrape/youtube")
async def scrape_youtube(user: dict = Depends(require_permission("news.scrape"))):
    """Pull latest videos from official MLBB YouTube channel RSS."""
    return await _do_scrape_youtube()


async def _do_scrape_youtube() -> dict:
    new_count = 0
    skipped = 0
    async with httpx.AsyncClient(timeout=30.0, follow_redirects=True, headers=SCRAPER_HEADERS) as c:
        videos = await fetch_youtube_rss(c)
        for v in videos:
            url = v["url"]
            if not url:
                continue
            existing = await db.news.find_one({"source_url": url}, {"_id": 0})
            if existing:
                skipped += 1
                continue
            doc = {
                "id": new_id("news"),
                "title": v["title"],
                "excerpt": v.get("description", "")[:240],
                "content": v.get("description", ""),
                "category": "Community News",
                "image_url": v.get("thumbnail"),
                "video_url": url,
                "video_id": v.get("video_id"),
                "tags": ["youtube", "mlbb"],
                "pinned": False,
                "featured": False,
                "source": "MLBB Official YouTube",
                "source_type": "youtube",
                "source_url": url,
                "author_name": "Mobile Legends: Bang Bang",
                "published_at": v.get("published_at") or now_iso(),
                "created_at": now_iso(),
            }
            await db.news.insert_one(doc)
            new_count += 1
    return {"ok": True, "new": new_count, "skipped": skipped}


@api.post("/news/scrape/all")
async def scrape_all(user: dict = Depends(require_permission("news.scrape"))):
    moonton = await _do_scrape_moonton(use_llm=True)
    yt = await _do_scrape_youtube()
    return {"ok": True, "moonton": moonton, "youtube": yt}


# =========================================================
# EVENTS
# =========================================================
@api.get("/events")
async def list_events(
    status_filter: Optional[str] = Query(None, alias="status"),
    category: Optional[str] = None,
    featured: Optional[bool] = None,
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    filt: Dict[str, Any] = {}
    if status_filter:
        filt["status"] = status_filter
    if category:
        filt["category"] = category
    if featured is not None:
        filt["featured"] = featured
    cursor = db.events.find(filt, {"_id": 0}).sort("starts_at", 1).skip(offset).limit(limit)
    items = [d async for d in cursor]
    return {"items": items, "total": await db.events.count_documents(filt)}


@api.get("/events/{event_id}")
async def get_event(event_id: str):
    e = await db.events.find_one({"id": event_id}, {"_id": 0})
    if not e:
        raise HTTPException(404, "Event not found")
    e["participant_count"] = await db.event_registrations.count_documents({"event_id": event_id, "status": "approved"})
    return e


@api.post("/events")
async def create_event(req: EventCreateReq, user: dict = Depends(require_permission("events.create"))):
    e = {
        "id": new_id("event"),
        "title": req.title,
        "description": req.description,
        "banner_url": req.banner_url,
        "starts_at": req.starts_at,
        "ends_at": req.ends_at,
        "location": req.location,
        "max_participants": req.max_participants,
        "requires_approval": req.requires_approval,
        "featured": req.featured,
        "status": "upcoming",
        "category": req.category or "Community",
        "author_id": user["user_id"],
        "created_at": now_iso(),
        "participant_count": 0,
    }
    await db.events.insert_one(e)
    return _doc(e)


@api.put("/events/{event_id}")
async def update_event(event_id: str, req: EventUpdateReq, user: dict = Depends(require_permission("events.edit"))):
    updates = {k: v for k, v in req.model_dump(exclude_unset=True).items() if v is not None}
    if not updates:
        return {"ok": True}
    res = await db.events.update_one({"id": event_id}, {"$set": updates})
    if not res.matched_count:
        raise HTTPException(404, "Event not found")
    e = await db.events.find_one({"id": event_id}, {"_id": 0})
    return e


@api.delete("/events/{event_id}")
async def delete_event(event_id: str, user: dict = Depends(require_permission("events.delete"))):
    res = await db.events.delete_one({"id": event_id})
    if not res.deleted_count:
        raise HTTPException(404, "Event not found")
    await db.event_registrations.delete_many({"event_id": event_id})
    return {"ok": True}


@api.post("/events/{event_id}/register")
async def register_event(event_id: str, user: dict = Depends(require_user)):
    e = await db.events.find_one({"id": event_id}, {"_id": 0})
    if not e:
        raise HTTPException(404, "Event not found")
    if e.get("status") in ("completed", "cancelled"):
        raise HTTPException(400, f"Event is {e['status']}")
    existing = await db.event_registrations.find_one({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0})
    if existing:
        return {"ok": True, "status": existing["status"]}
    status_v = "pending" if e.get("requires_approval") else "approved"
    reg = {
        "id": new_id("reg"),
        "event_id": event_id,
        "user_id": user["user_id"],
        "username": user.get("username"),
        "avatar_url": user.get("avatar_url"),
        "status": status_v,
        "registered_at": now_iso(),
    }
    await db.event_registrations.insert_one(reg)
    return {"ok": True, "status": status_v}


@api.delete("/events/{event_id}/register")
async def cancel_registration(event_id: str, user: dict = Depends(require_user)):
    await db.event_registrations.delete_one({"event_id": event_id, "user_id": user["user_id"]})
    return {"ok": True}


@api.get("/events/{event_id}/registrations")
async def list_registrations(event_id: str, user: dict = Depends(require_user)):
    if not has_permission(user, "events.manage_registrations"):
        raise HTTPException(403, "Missing permission")
    cursor = db.event_registrations.find({"event_id": event_id}, {"_id": 0}).sort("registered_at", -1)
    items = [r async for r in cursor]
    return {"items": items}


@api.put("/events/{event_id}/registrations/{reg_id}")
async def update_registration(
    event_id: str,
    reg_id: str,
    action: str,
    user: dict = Depends(require_permission("events.manage_registrations")),
):
    if action not in ("approve", "reject"):
        raise HTTPException(400, "Invalid action")
    new_status = "approved" if action == "approve" else "rejected"
    res = await db.event_registrations.update_one(
        {"id": reg_id, "event_id": event_id},
        {"$set": {"status": new_status, "reviewed_at": now_iso()}},
    )
    if not res.matched_count:
        raise HTTPException(404, "Registration not found")
    return {"ok": True, "status": new_status}


@api.get("/me/registrations")
async def my_registrations(user: dict = Depends(require_user)):
    cursor = db.event_registrations.find({"user_id": user["user_id"]}, {"_id": 0}).sort("registered_at", -1)
    regs = [r async for r in cursor]
    # Attach event details
    event_ids = list({r["event_id"] for r in regs})
    events = {}
    if event_ids:
        async for e in db.events.find({"id": {"$in": event_ids}}, {"_id": 0}):
            events[e["id"]] = e
    for r in regs:
        r["event"] = events.get(r["event_id"])
    return {"items": regs}


# =========================================================
# HOMEPAGE FEED
# =========================================================
@api.get("/home/feed")
async def home_feed():
    # Featured news
    featured_news = await db.news.find({"featured": True}, {"_id": 0}).sort("published_at", -1).limit(5).to_list(5)
    # Pinned
    pinned_news = await db.news.find({"pinned": True}, {"_id": 0}).sort("published_at", -1).limit(5).to_list(5)
    # Latest news
    latest_news = await db.news.find({}, {"_id": 0}).sort("published_at", -1).limit(8).to_list(8)
    # Featured YouTube video
    featured_video = await db.news.find_one({"source_type": "youtube"}, {"_id": 0}, sort=[("published_at", -1)])
    # Upcoming events
    upcoming_events = await db.events.find(
        {"status": {"$in": ["upcoming", "ongoing"]}}, {"_id": 0}
    ).sort("starts_at", 1).limit(6).to_list(6)

    return {
        "featured_news": featured_news,
        "pinned_news": pinned_news,
        "latest_news": latest_news,
        "featured_video": featured_video,
        "upcoming_events": upcoming_events,
        "breaking": pinned_news[:3] or featured_news[:3] or latest_news[:3],
    }


@api.get("/stats/overview")
async def stats_overview(user: dict = Depends(require_permission("stats.view"))):
    return {
        "total_users": await db.users.count_documents({}),
        "banned_users": await db.users.count_documents({"is_banned": True}),
        "admins": await db.users.count_documents({"role": {"$in": ["admin", "leader"]}}),
        "total_news": await db.news.count_documents({}),
        "total_events": await db.events.count_documents({}),
        "upcoming_events": await db.events.count_documents({"status": "upcoming"}),
        "total_registrations": await db.event_registrations.count_documents({}),
        "pending_registrations": await db.event_registrations.count_documents({"status": "pending"}),
    }


# =========================================================
# HEALTH
# =========================================================
@api.get("/")
async def root():
    return {"app": "NECROLINK", "version": "1.0.0", "status": "operational"}


@api.get("/health")
async def health():
    return {"ok": True, "ts": now_iso()}


# =========================================================
# APP SETUP
# =========================================================
app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)


@app.on_event("startup")
async def startup():
    await seed_owner()
    await seed_demo_data()
    # Indexes
    await db.users.create_index("user_id", unique=True)
    await db.users.create_index("email", unique=True, sparse=True)
    await db.users.create_index("username", unique=True)
    await db.news.create_index("id", unique=True)
    await db.news.create_index("source_url", sparse=True)
    await db.news.create_index([("published_at", -1)])
    await db.events.create_index("id", unique=True)
    await db.event_registrations.create_index("id", unique=True)
    await db.event_registrations.create_index([("event_id", 1), ("user_id", 1)], unique=True)
    await db.user_sessions.create_index("session_token", unique=True)
    log.info("NECROLINK API startup complete")


@app.on_event("shutdown")
async def shutdown():
    client.close()
