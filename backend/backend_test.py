"""NECROLINK Backend API Tests - Comprehensive test suite for all endpoints."""
import requests
import sys
from datetime import datetime
from typing import Optional

# Use public endpoint from frontend .env
BASE_URL = "https://esports-dashboard-16.preview.emergentagent.com/api"

# Test credentials from test_credentials.md
OWNER_EMAIL = "owner@necrolink.com"
OWNER_PASSWORD = "NecroOwner@2025"


class NECROLINKTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.owner_token: Optional[str] = None
        self.member_token: Optional[str] = None
        self.test_user_id: Optional[str] = None
        self.test_news_id: Optional[str] = None
        self.test_event_id: Optional[str] = None
        self.test_tournament_id: Optional[str] = None
        self.test_team_id: Optional[str] = None
        self.test_product_id: Optional[str] = None
        self.test_match_id: Optional[str] = None
        self.tests_run = 0
        self.tests_passed = 0
        self.tests_failed = 0
        self.failed_tests = []

    def log(self, msg: str):
        print(f"[{datetime.now().strftime('%H:%M:%S')}] {msg}")

    def test(self, name: str, method: str, endpoint: str, expected_status: int, 
             data=None, token: Optional[str] = None, params=None) -> tuple[bool, dict]:
        """Run a single API test."""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = f'Bearer {token}'

        self.tests_run += 1
        self.log(f"🔍 Test #{self.tests_run}: {name}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params, timeout=15)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, params=params, timeout=15)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=15)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=15)
            else:
                raise ValueError(f"Unsupported method: {method}")

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                self.log(f"✅ PASSED - Status: {response.status_code}")
            else:
                self.tests_failed += 1
                self.failed_tests.append(name)
                self.log(f"❌ FAILED - Expected {expected_status}, got {response.status_code}")
                try:
                    self.log(f"   Response: {response.text[:200]}")
                except:
                    pass

            try:
                return success, response.json() if response.text else {}
            except:
                return success, {}

        except Exception as e:
            self.tests_failed += 1
            self.failed_tests.append(name)
            self.log(f"❌ FAILED - Error: {str(e)}")
            return False, {}

    def run_all_tests(self):
        """Run all backend tests in sequence."""
        self.log("=" * 80)
        self.log("NECROLINK BACKEND API TEST SUITE - PHASE 3")
        self.log("=" * 80)
        
        # 1. Health check
        self.log("\n📋 SECTION 1: HEALTH & BASIC ENDPOINTS")
        self.test_health()
        
        # 2. Authentication
        self.log("\n📋 SECTION 2: AUTHENTICATION")
        self.test_auth()
        
        # 3. Products (Phase 3)
        self.log("\n📋 SECTION 3: PRODUCTS / TOP-UP CENTER (PHASE 3)")
        self.test_products()
        
        # 4. Tournaments (Phase 3)
        self.log("\n📋 SECTION 4: TOURNAMENTS (PHASE 3)")
        self.test_tournaments()
        
        # 5. Leaderboard (Phase 3)
        self.log("\n📋 SECTION 5: LEADERBOARD (PHASE 3)")
        self.test_leaderboard()
        
        # 6. Achievements (Phase 3)
        self.log("\n📋 SECTION 6: ACHIEVEMENTS (PHASE 3)")
        self.test_achievements()
        
        # 7. Payments (Phase 3)
        self.log("\n📋 SECTION 7: PAYMENTS (PHASE 3)")
        self.test_payments()
        
        # Print summary
        self.print_summary()

    def test_health(self):
        """Test health endpoint."""
        success, data = self.test("GET /api/health", "GET", "health", 200)
        if success and data.get("ok"):
            self.log("   ✓ Health check returned ok=True")

    def test_auth(self):
        """Test authentication endpoints."""
        # Test owner login
        success, data = self.test(
            "POST /api/auth/login (owner)",
            "POST",
            "auth/login",
            200,
            data={"email": OWNER_EMAIL, "password": OWNER_PASSWORD}
        )
        if success:
            self.owner_token = data.get("token")
            user = data.get("user", {})
            if user.get("role") == "owner":
                self.log("   ✓ Owner login successful, role=owner")
            if len(user.get("permissions", [])) > 0:
                self.log(f"   ✓ Owner has {len(user['permissions'])} permissions")
        
        # Test GET /api/auth/me
        if self.owner_token:
            success, data = self.test(
                "GET /api/auth/me (with owner token)",
                "GET",
                "auth/me",
                200,
                token=self.owner_token
            )
            if success and data.get("user"):
                self.log("   ✓ /auth/me returns user data")
        
        # Test registration
        test_email = f"testuser_{datetime.now().strftime('%H%M%S')}@example.com"
        success, data = self.test(
            "POST /api/auth/register (new user)",
            "POST",
            "auth/register",
            200,
            data={
                "email": test_email,
                "username": f"testuser{datetime.now().strftime('%H%M%S')}",
                "password": "TestPass123!"
            }
        )
        if success:
            self.member_token = data.get("token")
            user = data.get("user", {})
            self.test_user_id = user.get("user_id")
            if user.get("role") == "member":
                self.log("   ✓ New user created with role=member")
        
        # Test duplicate registration
        self.test(
            "POST /api/auth/register (duplicate email)",
            "POST",
            "auth/register",
            400,
            data={
                "email": OWNER_EMAIL,
                "username": "duplicate",
                "password": "TestPass123!"
            }
        )

    def test_news(self):
        """Test news endpoints."""
        # GET /api/home/feed
        success, data = self.test(
            "GET /api/home/feed",
            "GET",
            "home/feed",
            200
        )
        if success:
            if "featured_news" in data:
                self.log(f"   ✓ Feed has featured_news: {len(data.get('featured_news', []))} items")
            if "latest_news" in data:
                self.log(f"   ✓ Feed has latest_news: {len(data.get('latest_news', []))} items")
            if "upcoming_events" in data:
                self.log(f"   ✓ Feed has upcoming_events: {len(data.get('upcoming_events', []))} items")
        
        # GET /api/news
        success, data = self.test(
            "GET /api/news",
            "GET",
            "news",
            200
        )
        if success:
            self.log(f"   ✓ News list returned {data.get('total', 0)} total items")
        
        # GET /api/news with filters
        self.test(
            "GET /api/news?category=Patch Notes",
            "GET",
            "news",
            200,
            params={"category": "Patch Notes"}
        )
        
        self.test(
            "GET /api/news?source=custom",
            "GET",
            "news",
            200,
            params={"source": "custom"}
        )
        
        self.test(
            "GET /api/news?q=NECROLINK",
            "GET",
            "news",
            200,
            params={"q": "NECROLINK"}
        )
        
        # Create news article (as owner)
        if self.owner_token:
            success, data = self.test(
                "POST /api/news (create article)",
                "POST",
                "news",
                200,
                data={
                    "title": f"Test Article {datetime.now().strftime('%H%M%S')}",
                    "content": "This is a test article created by the automated test suite.",
                    "excerpt": "Test article excerpt",
                    "category": "NECROLINK News",
                    "tags": ["test", "automated"],
                    "pinned": False,
                    "featured": False
                },
                token=self.owner_token
            )
            if success:
                self.test_news_id = data.get("id")
                self.log(f"   ✓ Created news article: {self.test_news_id}")
        
        # GET single news article
        if self.test_news_id:
            self.test(
                f"GET /api/news/{self.test_news_id}",
                "GET",
                f"news/{self.test_news_id}",
                200
            )
        
        # Update news article
        if self.test_news_id and self.owner_token:
            self.test(
                f"PUT /api/news/{self.test_news_id}",
                "PUT",
                f"news/{self.test_news_id}",
                200,
                data={"title": "Updated Test Article"},
                token=self.owner_token
            )
        
        # Pin news article
        if self.test_news_id and self.owner_token:
            self.test(
                f"POST /api/news/{self.test_news_id}/pin",
                "POST",
                f"news/{self.test_news_id}/pin",
                200,
                data={},
                token=self.owner_token,
                params={"pinned": "true"}
            )
        
        # Feature news article
        if self.test_news_id and self.owner_token:
            self.test(
                f"POST /api/news/{self.test_news_id}/feature",
                "POST",
                f"news/{self.test_news_id}/feature",
                200,
                data={},
                token=self.owner_token,
                params={"featured": "true"}
            )
        
        # Test scraping endpoints (may skip if already scraped)
        if self.owner_token:
            self.log("   ⚠️  Testing scraping endpoints (may return 'skipped' if already done)")
            success, data = self.test(
                "POST /api/news/scrape/moonton?use_llm=true",
                "POST",
                "news/scrape/moonton",
                200,
                token=self.owner_token,
                params={"use_llm": "true"}
            )
            if success:
                self.log(f"   ✓ Moonton scrape: new={data.get('new', 0)}, skipped={data.get('skipped', 0)}")
            
            success, data = self.test(
                "POST /api/news/scrape/youtube",
                "POST",
                "news/scrape/youtube",
                200,
                token=self.owner_token
            )
            if success:
                self.log(f"   ✓ YouTube scrape: new={data.get('new', 0)}, skipped={data.get('skipped', 0)}")
        
        # Delete news article (at the end)
        if self.test_news_id and self.owner_token:
            self.test(
                f"DELETE /api/news/{self.test_news_id}",
                "DELETE",
                f"news/{self.test_news_id}",
                200,
                token=self.owner_token
            )

    def test_events(self):
        """Test events endpoints."""
        # GET /api/events
        success, data = self.test(
            "GET /api/events",
            "GET",
            "events",
            200
        )
        if success:
            self.log(f"   ✓ Events list returned {data.get('total', 0)} total items")
        
        # GET /api/events with status filter
        self.test(
            "GET /api/events?status=upcoming",
            "GET",
            "events",
            200,
            params={"status": "upcoming"}
        )
        
        # Create event (as owner)
        if self.owner_token:
            from datetime import timedelta
            starts = (datetime.now() + timedelta(days=3)).isoformat()
            ends = (datetime.now() + timedelta(days=3, hours=2)).isoformat()
            
            success, data = self.test(
                "POST /api/events (create event)",
                "POST",
                "events",
                200,
                data={
                    "title": f"Test Event {datetime.now().strftime('%H%M%S')}",
                    "description": "This is a test event created by the automated test suite.",
                    "starts_at": starts,
                    "ends_at": ends,
                    "location": "Test Location",
                    "max_participants": 50,
                    "requires_approval": True,
                    "featured": False,
                    "category": "Community"
                },
                token=self.owner_token
            )
            if success:
                self.test_event_id = data.get("id")
                self.log(f"   ✓ Created event: {self.test_event_id}")
        
        # GET single event
        if self.test_event_id:
            self.test(
                f"GET /api/events/{self.test_event_id}",
                "GET",
                f"events/{self.test_event_id}",
                200
            )
        
        # Update event
        if self.test_event_id and self.owner_token:
            self.test(
                f"PUT /api/events/{self.test_event_id}",
                "PUT",
                f"events/{self.test_event_id}",
                200,
                data={"title": "Updated Test Event"},
                token=self.owner_token
            )
        
        # Register for event (as member)
        if self.test_event_id and self.member_token:
            success, data = self.test(
                f"POST /api/events/{self.test_event_id}/register",
                "POST",
                f"events/{self.test_event_id}/register",
                200,
                token=self.member_token
            )
            if success:
                status = data.get("status")
                self.log(f"   ✓ Event registration status: {status}")
                if status == "pending":
                    self.log("   ✓ Correctly returned 'pending' for requires_approval=true event")
        
        # Get my registrations
        if self.member_token:
            success, data = self.test(
                "GET /api/me/registrations",
                "GET",
                "me/registrations",
                200,
                token=self.member_token
            )
            if success:
                items = data.get("items", [])
                self.log(f"   ✓ User has {len(items)} registrations")
                if items and items[0].get("event"):
                    self.log("   ✓ Registrations include event details")
        
        # Delete event (at the end)
        if self.test_event_id and self.owner_token:
            self.test(
                f"DELETE /api/events/{self.test_event_id}",
                "DELETE",
                f"events/{self.test_event_id}",
                200,
                token=self.owner_token
            )

    def test_users(self):
        """Test user endpoints."""
        # GET /api/users
        success, data = self.test(
            "GET /api/users",
            "GET",
            "users",
            200
        )
        if success:
            self.log(f"   ✓ Users list returned {data.get('total', 0)} total users")
        
        # GET /api/users with filters
        self.test(
            "GET /api/users?role=owner",
            "GET",
            "users",
            200,
            params={"role": "owner"}
        )
        
        self.test(
            "GET /api/users?q=Necro",
            "GET",
            "users",
            200,
            params={"q": "Necro"}
        )
        
        # GET single user
        if self.test_user_id:
            self.test(
                f"GET /api/users/{self.test_user_id}",
                "GET",
                f"users/{self.test_user_id}",
                200
            )
        
        # Update my profile
        if self.member_token:
            self.test(
                "PUT /api/users/me (update profile)",
                "PUT",
                "users/me",
                200,
                data={
                    "mlbb_id": "12345678",
                    "main_role": "Marksman",
                    "favorite_heroes": ["Granger", "Beatrix"],
                    "rank": "Epic",
                    "bio": "Test user bio"
                },
                token=self.member_token
            )

    def test_admin(self):
        """Test admin endpoints."""
        # GET /api/stats/overview (requires stats.view permission)
        if self.owner_token:
            success, data = self.test(
                "GET /api/stats/overview",
                "GET",
                "stats/overview",
                200,
                token=self.owner_token
            )
            if success:
                self.log(f"   ✓ Stats: {data.get('total_users', 0)} users, {data.get('total_news', 0)} news, {data.get('total_events', 0)} events")
        
        # Test non-owner without permission gets 403
        if self.member_token:
            self.test(
                "GET /api/stats/overview (as member, should fail)",
                "GET",
                "stats/overview",
                403,
                token=self.member_token
            )
        
        # Test role change (owner only)
        if self.owner_token and self.test_user_id:
            self.test(
                f"PUT /api/admin/users/{self.test_user_id}/role (promote to moderator)",
                "PUT",
                f"admin/users/{self.test_user_id}/role",
                200,
                data={"role": "moderator"},
                token=self.owner_token
            )
        
        # Test cannot demote another owner
        if self.owner_token:
            # First get owner user_id
            success, data = self.test(
                "GET /api/users?role=owner",
                "GET",
                "users",
                200,
                params={"role": "owner"},
                token=self.owner_token
            )
            if success and data.get("items"):
                owner_id = data["items"][0].get("user_id")
                # Try to create another owner and demote (should fail)
                # For now, just test that we can't demote the existing owner
                self.log("   ⚠️  Skipping 'cannot demote another owner' test (requires 2 owners)")
        
        # Test permissions update (owner only)
        if self.owner_token and self.test_user_id:
            self.test(
                f"PUT /api/admin/users/{self.test_user_id}/permissions",
                "PUT",
                f"admin/users/{self.test_user_id}/permissions",
                200,
                data={"permissions": ["news.create", "events.create"]},
                token=self.owner_token
            )
        
        # Test user moderation (ban/unban)
        if self.owner_token and self.test_user_id:
            self.test(
                f"PUT /api/admin/users/{self.test_user_id}/moderate (ban)",
                "PUT",
                f"admin/users/{self.test_user_id}/moderate",
                200,
                data={"action": "ban", "reason": "Test ban"},
                token=self.owner_token
            )
            
            self.test(
                f"PUT /api/admin/users/{self.test_user_id}/moderate (unban)",
                "PUT",
                f"admin/users/{self.test_user_id}/moderate",
                200,
                data={"action": "unban"},
                token=self.owner_token
            )

    def test_homepage(self):
        """Test homepage feed endpoint."""
        success, data = self.test(
            "GET /api/home/feed (final check)",
            "GET",
            "home/feed",
            200
        )
        if success:
            required_keys = ["featured_news", "pinned_news", "latest_news", "featured_video", "upcoming_events", "breaking"]
            missing = [k for k in required_keys if k not in data]
            if not missing:
                self.log("   ✓ Feed contains all required keys")
            else:
                self.log(f"   ⚠️  Feed missing keys: {missing}")

    def test_products(self):
        """Test products/top-up endpoints (Phase 3)."""
        # GET /api/products (should return 7 seeded products)
        success, data = self.test(
            "GET /api/products",
            "GET",
            "products",
            200
        )
        if success:
            items = data.get("items", [])
            self.log(f"   ✓ Products list returned {len(items)} items (expected 7)")
            if len(items) == 7:
                self.log("   ✓ Correct number of seeded products")
            # Check categories
            categories = set(p.get("category") for p in items)
            self.log(f"   ✓ Product categories: {categories}")
        
        # GET single product
        if success and data.get("items"):
            product_id = data["items"][0].get("id")
            self.test(
                f"GET /api/products/{product_id}",
                "GET",
                f"products/{product_id}",
                200
            )
        
        # POST /api/products (requires store.create_product permission - owner has it)
        if self.owner_token:
            success, data = self.test(
                "POST /api/products (create product as owner)",
                "POST",
                "products",
                200,
                data={
                    "name": f"Test Product {datetime.now().strftime('%H%M%S')}",
                    "description": "Test product for automated testing",
                    "price": 9.99,
                    "currency": "usd",
                    "category": "diamonds",
                    "diamonds": 500,
                    "is_active": True,
                    "featured": False
                },
                token=self.owner_token
            )
            if success:
                self.test_product_id = data.get("id")
                self.log(f"   ✓ Created product: {self.test_product_id}")
        
        # PUT /api/products/{id}
        if self.test_product_id and self.owner_token:
            self.test(
                f"PUT /api/products/{self.test_product_id}",
                "PUT",
                f"products/{self.test_product_id}",
                200,
                data={"price": 8.99},
                token=self.owner_token
            )
        
        # DELETE /api/products/{id}
        if self.test_product_id and self.owner_token:
            self.test(
                f"DELETE /api/products/{self.test_product_id}",
                "DELETE",
                f"products/{self.test_product_id}",
                200,
                token=self.owner_token
            )

    def test_tournaments(self):
        """Test tournaments endpoints (Phase 3)."""
        # GET /api/tournaments
        success, data = self.test(
            "GET /api/tournaments",
            "GET",
            "tournaments",
            200
        )
        if success:
            self.log(f"   ✓ Tournaments list returned {data.get('total', 0)} items")
        
        # POST /api/tournaments (create as owner)
        if self.owner_token:
            from datetime import timedelta
            starts = (datetime.now() + timedelta(days=7)).isoformat()
            ends = (datetime.now() + timedelta(days=8)).isoformat()
            
            success, data = self.test(
                "POST /api/tournaments (create tournament)",
                "POST",
                "tournaments",
                200,
                data={
                    "title": f"Test Tournament {datetime.now().strftime('%H%M%S')}",
                    "description": "Automated test tournament",
                    "format": "single_elimination",
                    "region": "Global",
                    "prize_pool": "$1000",
                    "max_teams": 8,
                    "starts_at": starts,
                    "ends_at": ends,
                    "rules": "Standard MLBB rules",
                    "featured": False
                },
                token=self.owner_token
            )
            if success:
                self.test_tournament_id = data.get("id")
                status = data.get("status")
                self.log(f"   ✓ Created tournament: {self.test_tournament_id}, status={status}")
                if status == "registration_open":
                    self.log("   ✓ Tournament status correctly set to registration_open")
        
        # GET /api/tournaments/{id}
        if self.test_tournament_id:
            success, data = self.test(
                f"GET /api/tournaments/{self.test_tournament_id}",
                "GET",
                f"tournaments/{self.test_tournament_id}",
                200
            )
            if success:
                if "teams" in data and "matches" in data:
                    self.log(f"   ✓ Tournament detail includes teams ({len(data['teams'])}) and matches ({len(data['matches'])})")
        
        # POST /api/tournaments/{id}/register (as regular user)
        if self.test_tournament_id and self.member_token:
            success, data = self.test(
                f"POST /api/tournaments/{self.test_tournament_id}/register (as member)",
                "POST",
                f"tournaments/{self.test_tournament_id}/register",
                200,
                data={
                    "team_name": f"Test Team {datetime.now().strftime('%H%M%S')}",
                    "captain_mlbb_id": "12345678",
                    "roster": ["Player1", "Player2", "Player3", "Player4", "Player5"]
                },
                token=self.member_token
            )
            if success:
                self.test_team_id = data.get("id")
                self.log(f"   ✓ Registered team: {self.test_team_id}")
        
        # Try to register same user twice (should fail with 400)
        if self.test_tournament_id and self.member_token:
            self.test(
                f"POST /api/tournaments/{self.test_tournament_id}/register (duplicate, should fail)",
                "POST",
                f"tournaments/{self.test_tournament_id}/register",
                400,
                data={
                    "team_name": "Duplicate Team",
                    "captain_mlbb_id": "12345678",
                    "roster": []
                },
                token=self.member_token
            )
        
        # Register a second team (as owner) to have 2+ teams for bracket generation
        if self.test_tournament_id and self.owner_token:
            success, data = self.test(
                f"POST /api/tournaments/{self.test_tournament_id}/register (as owner)",
                "POST",
                f"tournaments/{self.test_tournament_id}/register",
                200,
                data={
                    "team_name": f"Owner Team {datetime.now().strftime('%H%M%S')}",
                    "captain_mlbb_id": "99999999",
                    "roster": ["OwnerP1", "OwnerP2", "OwnerP3", "OwnerP4", "OwnerP5"]
                },
                token=self.owner_token
            )
            if success:
                self.log(f"   ✓ Registered second team (owner)")
        
        # POST /api/tournaments/{id}/generate-bracket (with 2+ teams)
        if self.test_tournament_id and self.owner_token:
            success, data = self.test(
                f"POST /api/tournaments/{self.test_tournament_id}/generate-bracket",
                "POST",
                f"tournaments/{self.test_tournament_id}/generate-bracket",
                200,
                token=self.owner_token
            )
            if success:
                matches_count = data.get("matches", 0)
                self.log(f"   ✓ Generated bracket with {matches_count} matches")
        
        # GET tournament again to get match IDs
        if self.test_tournament_id:
            success, data = self.test(
                f"GET /api/tournaments/{self.test_tournament_id} (after bracket)",
                "GET",
                f"tournaments/{self.test_tournament_id}",
                200
            )
            if success:
                matches = data.get("matches", [])
                # Find first scheduled match
                scheduled = [m for m in matches if m.get("status") == "scheduled"]
                if scheduled:
                    self.test_match_id = scheduled[0].get("id")
                    self.log(f"   ✓ Found scheduled match: {self.test_match_id}")
        
        # PUT /api/tournaments/{id}/matches/{mid}/result (submit match result)
        if self.test_tournament_id and self.test_match_id and self.owner_token:
            # Try with tie (should fail with 400)
            self.test(
                f"PUT /api/tournaments/{self.test_tournament_id}/matches/{self.test_match_id}/result (tie, should fail)",
                "PUT",
                f"tournaments/{self.test_tournament_id}/matches/{self.test_match_id}/result",
                400,
                data={
                    "score_a": 2,
                    "score_b": 2
                },
                token=self.owner_token
            )
            
            # Submit valid result
            success, data = self.test(
                f"PUT /api/tournaments/{self.test_tournament_id}/matches/{self.test_match_id}/result (valid)",
                "PUT",
                f"tournaments/{self.test_tournament_id}/matches/{self.test_match_id}/result",
                200,
                data={
                    "score_a": 2,
                    "score_b": 1,
                    "mvp_user_id": self.member_token and self.test_user_id
                },
                token=self.owner_token
            )
            if success:
                self.log("   ✓ Match result submitted successfully")
        
        # GET /api/me/tournaments
        if self.member_token:
            success, data = self.test(
                "GET /api/me/tournaments",
                "GET",
                "me/tournaments",
                200,
                token=self.member_token
            )
            if success:
                items = data.get("items", [])
                self.log(f"   ✓ User has {len(items)} tournament registrations")
                if items and items[0].get("tournament"):
                    self.log("   ✓ Tournament registrations include tournament details")

    def test_leaderboard(self):
        """Test leaderboard endpoints (Phase 3)."""
        # GET /api/leaderboard?kind=active
        success, data = self.test(
            "GET /api/leaderboard?kind=active",
            "GET",
            "leaderboard",
            200,
            params={"kind": "active"}
        )
        if success:
            items = data.get("items", [])
            self.log(f"   ✓ Active leaderboard returned {len(items)} items")
        
        # GET /api/leaderboard?kind=tournaments
        success, data = self.test(
            "GET /api/leaderboard?kind=tournaments",
            "GET",
            "leaderboard",
            200,
            params={"kind": "tournaments"}
        )
        if success:
            items = data.get("items", [])
            self.log(f"   ✓ Tournaments leaderboard returned {len(items)} items")
        
        # GET /api/leaderboard?kind=mvp
        success, data = self.test(
            "GET /api/leaderboard?kind=mvp",
            "GET",
            "leaderboard",
            200,
            params={"kind": "mvp"}
        )
        if success:
            items = data.get("items", [])
            self.log(f"   ✓ MVP leaderboard returned {len(items)} items")
        
        # GET /api/leaderboard?kind=events
        success, data = self.test(
            "GET /api/leaderboard?kind=events",
            "GET",
            "leaderboard",
            200,
            params={"kind": "events"}
        )
        if success:
            items = data.get("items", [])
            self.log(f"   ✓ Events leaderboard returned {len(items)} items")

    def test_achievements(self):
        """Test achievements endpoints (Phase 3)."""
        # GET /api/me/achievements
        if self.member_token:
            success, data = self.test(
                "GET /api/me/achievements",
                "GET",
                "me/achievements",
                200,
                token=self.member_token
            )
            if success:
                items = data.get("items", [])
                self.log(f"   ✓ User has {len(items)} achievements")
                # Check if MVP achievement was awarded (from tournament match result)
                mvp_ach = [a for a in items if a.get("title") == "MVP"]
                if mvp_ach:
                    self.log("   ✓ MVP achievement awarded correctly")

    def test_payments(self):
        """Test payments endpoints (Phase 3)."""
        # POST /api/payments/checkout (requires auth)
        if self.member_token:
            # Get a product first
            success, prod_data = self.test(
                "GET /api/products (for checkout test)",
                "GET",
                "products",
                200
            )
            if success and prod_data.get("items"):
                product_id = prod_data["items"][0].get("id")
                
                success, data = self.test(
                    "POST /api/payments/checkout",
                    "POST",
                    "payments/checkout",
                    200,
                    data={
                        "product_id": product_id,
                        "mlbb_id": "12345678",
                        "origin_url": "https://esports-dashboard-16.preview.emergentagent.com"
                    },
                    token=self.member_token
                )
                if success:
                    checkout_url = data.get("checkout_url")
                    session_id = data.get("session_id")
                    if checkout_url and session_id:
                        self.log(f"   ✓ Checkout session created: {session_id}")
                        self.log(f"   ✓ Checkout URL returned")
                        
                        # GET /api/payments/status/{session_id}
                        success2, status_data = self.test(
                            f"GET /api/payments/status/{session_id}",
                            "GET",
                            f"payments/status/{session_id}",
                            200,
                            token=self.member_token
                        )
                        if success2:
                            payment_status = status_data.get("payment_status")
                            self.log(f"   ✓ Payment status: {payment_status}")
        
        # POST /api/payments/checkout with invalid product_id (should return 404)
        if self.member_token:
            self.test(
                "POST /api/payments/checkout (invalid product_id)",
                "POST",
                "payments/checkout",
                404,
                data={
                    "product_id": "invalid_prod_id",
                    "mlbb_id": "12345678",
                    "origin_url": "https://esports-dashboard-16.preview.emergentagent.com"
                },
                token=self.member_token
            )
        
        # GET /api/me/orders
        if self.member_token:
            success, data = self.test(
                "GET /api/me/orders",
                "GET",
                "me/orders",
                200,
                token=self.member_token
            )
            if success:
                items = data.get("items", [])
                self.log(f"   ✓ User has {len(items)} orders")
        
        # GET /api/admin/orders (requires store.manage_orders permission)
        if self.owner_token:
            success, data = self.test(
                "GET /api/admin/orders",
                "GET",
                "admin/orders",
                200,
                token=self.owner_token
            )
            if success:
                items = data.get("items", [])
                self.log(f"   ✓ Admin orders list returned {len(items)} items")

    def print_summary(self):
        """Print test summary."""
        self.log("\n" + "=" * 80)
        self.log("TEST SUMMARY")
        self.log("=" * 80)
        self.log(f"Total Tests: {self.tests_run}")
        self.log(f"✅ Passed: {self.tests_passed}")
        self.log(f"❌ Failed: {self.tests_failed}")
        
        if self.tests_failed > 0:
            self.log(f"\nFailed Tests ({len(self.failed_tests)}):")
            for test_name in self.failed_tests:
                self.log(f"  - {test_name}")
        
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        self.log(f"\nSuccess Rate: {success_rate:.1f}%")
        self.log("=" * 80)
        
        return 0 if self.tests_failed == 0 else 1


def main():
    tester = NECROLINKTester()
    exit_code = tester.run_all_tests()
    sys.exit(exit_code)


if __name__ == "__main__":
    main()
