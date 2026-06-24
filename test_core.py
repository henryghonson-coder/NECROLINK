"""
NECROLINK Core POC - Phase 1
Tests:
1. Scraping en.moonton.com/news (OFFICIAL MOONTON / MLBB publisher news)
2. YouTube RSS feed for @MobileLegends5v5MOBA (channel UCqmld-BIYME2i_ooRTo1EOg)
3. Emergent LLM summarization + auto-tagging into NECROLINK categories

Output saved to /app/poc_output.json
"""
import asyncio
import json
import os
import re
import sys
from pathlib import Path
from datetime import datetime, timezone
from urllib.parse import urljoin

import httpx
from bs4 import BeautifulSoup
from dotenv import load_dotenv

ROOT = Path(__file__).parent
load_dotenv(ROOT / "backend" / ".env")

EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY")

MOONTON_NEWS_INDEX = "https://en.moonton.com/news/index.html"
MOONTON_BASE = "https://en.moonton.com"
MLBB_YT_CHANNEL_ID = "UCqmld-BIYME2i_ooRTo1EOg"  # Official MLBB YouTube channel
YT_RSS = f"https://www.youtube.com/feeds/videos.xml?channel_id={MLBB_YT_CHANNEL_ID}"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
}

CATEGORIES = [
    "Patch Notes",
    "Hero Releases",
    "Hero Revamps",
    "New Skins",
    "Events",
    "Collaborations",
    "Esports",
    "Community News",
]


# ============= SCRAPER 1: Moonton Official News =============
async def fetch_moonton_news():
    print("\n[1] Fetching Moonton official MLBB news (en.moonton.com)...")
    async with httpx.AsyncClient(timeout=30.0, follow_redirects=True, headers=HEADERS) as client:
        r = await client.get(MOONTON_NEWS_INDEX)
        r.raise_for_status()
        print(f"   Status: {r.status_code} | Size: {len(r.text)} bytes")
        soup = BeautifulSoup(r.text, "lxml")

        # We saw the pattern: link text starts with "YYYY/MM/DD" + Title
        items = []
        seen = set()
        for a in soup.find_all("a", href=True):
            href = a["href"]
            if "/news/" not in href:
                continue
            txt = a.get_text(strip=True)
            if not txt or len(txt) < 15:
                continue
            # Skip policy/conduct pages
            if "Policy" in txt or "Conduct" in txt:
                continue
            full_url = urljoin(MOONTON_BASE, href)
            if full_url in seen:
                continue
            # Try to split date and title
            date_match = re.match(r"^(\d{4}/\d{1,2}/\d{1,2})(.+)$", txt)
            if date_match:
                date_str = date_match.group(1)
                title = date_match.group(2).strip()
                published = None
                try:
                    published = datetime.strptime(date_str, "%Y/%m/%d").replace(tzinfo=timezone.utc).isoformat()
                except Exception:
                    pass
            else:
                title = txt
                published = None
            if len(title) < 8:
                continue

            seen.add(full_url)
            items.append(
                {
                    "title": title,
                    "url": full_url,
                    "published_at": published,
                    "image": "",
                    "source": "Moonton Official",
                    "source_type": "news",
                    "scraped_at": datetime.now(timezone.utc).isoformat(),
                }
            )

        print(f"   Parsed {len(items)} news items")
        for i, it in enumerate(items[:5], 1):
            print(f"     {i}. [{it.get('published_at', '?')[:10]}] {it['title'][:80]}")
        return items


async def fetch_article_excerpt(client: httpx.AsyncClient, url: str) -> dict:
    """Fetch one article and return excerpt + main image."""
    try:
        r = await client.get(url, timeout=20.0)
        if r.status_code != 200:
            return {"excerpt": "", "image": ""}
        soup = BeautifulSoup(r.text, "lxml")
        # Find main image (og:image meta)
        img = ""
        og = soup.find("meta", property="og:image")
        if og:
            img = og.get("content", "")
        if not img:
            first_img = soup.find("img")
            if first_img:
                img = first_img.get("src", "")
                if img and not img.startswith("http"):
                    img = urljoin(url, img)
        # Find article body
        body_selectors = [".article", ".content", "article", ".news-content", "main"]
        text = ""
        for sel in body_selectors:
            el = soup.select_one(sel)
            if el:
                text = el.get_text(separator=" ", strip=True)
                if len(text) > 200:
                    break
        if not text:
            paragraphs = [p.get_text(strip=True) for p in soup.find_all("p")]
            text = " ".join(p for p in paragraphs if len(p) > 30)
        return {"excerpt": text[:3000], "image": img}
    except Exception as e:
        return {"excerpt": "", "image": ""}


# ============= SCRAPER 2: YouTube RSS =============
async def fetch_youtube_videos():
    print("\n[2] Fetching official MLBB YouTube RSS feed...")
    async with httpx.AsyncClient(timeout=30.0, follow_redirects=True, headers=HEADERS) as client:
        r = await client.get(YT_RSS)
        r.raise_for_status()
        print(f"   Status: {r.status_code} | Size: {len(r.text)} bytes")
        soup = BeautifulSoup(r.text, "xml")
        videos = []
        for entry in soup.find_all("entry"):
            vid_id = entry.find("yt:videoId")
            title = entry.find("title")
            link = entry.find("link")
            published = entry.find("published")
            media_thumb = entry.find("media:thumbnail")
            description = entry.find("media:description")

            videos.append(
                {
                    "title": title.get_text(strip=True) if title else "",
                    "url": link.get("href") if link else "",
                    "video_id": vid_id.get_text(strip=True) if vid_id else "",
                    "thumbnail": media_thumb.get("url") if media_thumb else "",
                    "published_at": published.get_text(strip=True) if published else None,
                    "description": description.get_text(strip=True)[:500] if description else "",
                    "source": "MLBB Official YouTube",
                    "source_type": "youtube",
                    "scraped_at": datetime.now(timezone.utc).isoformat(),
                }
            )
        print(f"   Parsed {len(videos)} videos")
        for i, v in enumerate(videos[:5], 1):
            print(f"     {i}. [{(v.get('published_at') or '?')[:10]}] {v['title'][:80]}")
        return videos


# ============= LLM Summarization =============
async def summarize_with_llm(item: dict, extra_text: str = ""):
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
    except ImportError:
        return None

    system_msg = (
        "You are an MLBB esports news editor for NECROLINK community platform. "
        "Output STRICT JSON: {\"summary\": \"<2-3 punchy esports-style sentences>\", "
        f"\"category\": \"<one of: {', '.join(CATEGORIES)}>\", "
        "\"tags\": [\"tag1\", \"tag2\", \"tag3\"]}. "
        "No markdown, only the JSON object."
    )

    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"poc-{item.get('url', 'x')[-30:]}",
        system_message=system_msg,
    ).with_model("gemini", "gemini-2.5-flash")

    base = item.get("title", "")
    if extra_text:
        base += "\n\nContent: " + extra_text[:1500]
    elif item.get("description"):
        base += "\n\nDescription: " + item["description"][:1000]

    try:
        response = await chat.send_message(UserMessage(text=base))
        raw = response.strip() if isinstance(response, str) else str(response)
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
        print(f"   LLM err: {ex}")
        return None


# ============= MAIN =============
async def main():
    print("=" * 72)
    print(" NECROLINK Core POC: Moonton News + YouTube RSS + Emergent LLM")
    print("=" * 72)

    if not EMERGENT_LLM_KEY:
        print("[FAIL] EMERGENT_LLM_KEY missing")
        return False

    # Run both scrapes in parallel
    moonton_task = asyncio.create_task(fetch_moonton_news())
    youtube_task = asyncio.create_task(fetch_youtube_videos())
    news_items, videos = await asyncio.gather(moonton_task, youtube_task)

    if not news_items:
        print("[FAIL] No news items from Moonton")
        return False
    if not videos:
        print("[FAIL] No videos from YouTube")
        return False

    # Enrich top news items with article body + LLM
    print(f"\n[3] Fetching article excerpts + running LLM on top 3 news items...")
    async with httpx.AsyncClient(timeout=20.0, follow_redirects=True, headers=HEADERS) as client:
        enriched_news = []
        for i, item in enumerate(news_items[:3], 1):
            print(f"\n   ({i}/3) {item['title'][:60]}")
            extra = await fetch_article_excerpt(client, item["url"])
            if extra["image"]:
                item["image"] = extra["image"]
            print(f"        excerpt_len={len(extra['excerpt'])}, image_found={'yes' if item['image'] else 'no'}")
            llm = await summarize_with_llm(item, extra["excerpt"])
            if llm:
                item.update(llm)
                print(f"        category={llm.get('category')}")
                print(f"        summary={llm.get('summary', '')[:120]}")
            enriched_news.append(item)

    # LLM-tag videos (uses title + description)
    print(f"\n[4] Running LLM on top 3 YouTube videos...")
    enriched_videos = []
    for i, v in enumerate(videos[:3], 1):
        print(f"\n   ({i}/3) {v['title'][:60]}")
        llm = await summarize_with_llm(v)
        if llm:
            v.update(llm)
            print(f"        category={llm.get('category')}")
            print(f"        summary={llm.get('summary', '')[:120]}")
        enriched_videos.append(v)

    # Persist
    print(f"\n[5] Writing /app/poc_output.json")
    output = {
        "ok": True,
        "ran_at": datetime.now(timezone.utc).isoformat(),
        "moonton_count": len(news_items),
        "youtube_count": len(videos),
        "enriched_news": enriched_news,
        "enriched_videos": enriched_videos,
        "all_news": news_items,
        "all_videos": videos,
    }
    with open("/app/poc_output.json", "w") as f:
        json.dump(output, f, indent=2, default=str)

    news_ok = sum(1 for n in enriched_news if n.get("summary") and n.get("category"))
    vid_ok = sum(1 for v in enriched_videos if v.get("summary") and v.get("category"))
    print("\n" + "=" * 72)
    print(f" RESULTS:")
    print(f"   Moonton news scraped: {len(news_items)} (>=3 required) - {'PASS' if len(news_items) >= 3 else 'FAIL'}")
    print(f"   YouTube videos:       {len(videos)} (>=5 required) - {'PASS' if len(videos) >= 5 else 'FAIL'}")
    print(f"   LLM news enriched:    {news_ok}/3 (>=2 required) - {'PASS' if news_ok >= 2 else 'FAIL'}")
    print(f"   LLM videos enriched:  {vid_ok}/3 (>=2 required) - {'PASS' if vid_ok >= 2 else 'FAIL'}")
    print("=" * 72)
    success = len(news_items) >= 3 and len(videos) >= 5 and news_ok >= 2 and vid_ok >= 2
    print(f" OVERALL: {'PASS - POC SUCCESSFUL!' if success else 'FAIL'}")
    print("=" * 72)
    return success


if __name__ == "__main__":
    ok = asyncio.run(main())
    sys.exit(0 if ok else 1)
