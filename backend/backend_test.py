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
        self.log("NECROLINK BACKEND API TEST SUITE")
        self.log("=" * 80)
        
        # 1. Health check
        self.log("\n📋 SECTION 1: HEALTH & BASIC ENDPOINTS")
        self.test_health()
        
        # 2. Authentication
        self.log("\n📋 SECTION 2: AUTHENTICATION")
        self.test_auth()
        
        # 3. News system
        self.log("\n📋 SECTION 3: NEWS SYSTEM")
        self.test_news()
        
        # 4. Events system
        self.log("\n📋 SECTION 4: EVENTS SYSTEM")
        self.test_events()
        
        # 5. User management
        self.log("\n📋 SECTION 5: USER MANAGEMENT")
        self.test_users()
        
        # 6. Admin features
        self.log("\n📋 SECTION 6: ADMIN FEATURES")
        self.test_admin()
        
        # 7. Homepage feed
        self.log("\n📋 SECTION 7: HOMEPAGE FEED")
        self.test_homepage()
        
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
