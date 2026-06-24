# plan.md

## Objectives
- ✅ **Validate core news ingestion + AI** in isolation (official sources + LLM summarization/tagging).
- ✅ **Deliver a working Foundation App (V1)** with cyberpunk UI: Auth + RBAC + News + Events + Members + Staff + full Admin Dashboard.
- ✅ **Expand to competitive + monetization features**: Tournaments, Top-Up Center (Emergent Payments / Stripe), Leaderboards, Achievements.
- 🚧 **Complete the community platform feature set**: Gallery, Recruitment workflow, Notifications, Global Search, final polish.

## Implementation Steps

### Phase 1 — Core POC (Isolation: scraping + AI)
**Goal:** Do not proceed until scraping + LLM pipeline reliably returns structured news items.

✅ **Completed (POC successful):**
1. Identified mobilelegends.com is JS-rendered and unsuitable for reliable HTML scraping.
2. Implemented a **single** `test_core.py` that validates:
   - **Official Moonton News** scraping via `https://en.moonton.com/news/index.html` + article fetch
   - **Official MLBB YouTube** ingestion via RSS feed `https://www.youtube.com/feeds/videos.xml?channel_id=UCqmld-BIYME2i_ooRTo1EOg`
   - **Emergent LLM** summarization + auto-tagging into NECROLINK categories
   - Outputs `poc_output.json`
3. Confirmed stability: Moonton news + YouTube videos parsed and LLM enrichment succeeds.

**Phase 1 user stories**
1. As a system, I can fetch the latest official MLBB publisher news (Moonton) and parse them into structured items.
2. As a system, I can fetch the latest official MLBB YouTube uploads via RSS.
3. As a system, I can summarize official items into short esports-style briefs.
4. As a system, I can auto-tag news into NECROLINK categories.
5. As an admin, I can review the POC output JSON and see correct fields (title/url/date/summary/tags).

---

### Phase 2 — Foundation App Development (Core UX: Auth + News + Events + Admin)
**Goal:** Working end-to-end platform with a premium cyberpunk UI and complete dashboard workflows.

✅ **Completed (end-to-end functional + tested):**

1. Backend (FastAPI + MongoDB)
   - **Auth**:
     - Email/password JWT auth
     - Emergent Managed Google OAuth (sessionId exchange + httpOnly cookie)
   - **RBAC**:
     - Role hierarchy: Owner → Leader → Admin → Moderator → Member → Recruit
     - Granular permissions (32+ permissions across events/news/users/store/etc.)
   - **Owner seed (idempotent)**:
     - `owner@necrolink.com` / `NecroOwner@2025` / `NecroOwner`
   - **News**:
     - CRUD (create/edit/delete), pin, feature, category filtering
     - Official ingestion:
       - Moonton official news scrape ingest
       - YouTube RSS ingest
     - Homepage feed aggregator: featured/pinned/latest/breaking + featured video
   - **Events**:
     - CRUD + status, featured
     - Registrations (approved/pending), cancel registration
   - **User management**:
     - List/search/filter users
     - Promote/demote (owner)
     - Ban/unban/suspend
     - Assign permissions (owner)
   - **Profiles + settings**:
     - Edit MLBB fields: MLBB ID, main role, favorite heroes, rank, avatar, bio
     - Change username/email/password
   - **Stats**:
     - Admin overview stats endpoint

2. Frontend (React + Tailwind + shadcn/ui + Framer Motion)
   - Full cyberpunk theme: black background + neon purple/blue + glow + grid overlays
   - Pages implemented:
     - Home (hero, featured news/video, breaking, events countdown, latest grid)
     - News Center (filters, pinned, sources)
     - News Detail (YouTube embed supported)
     - Events list + Event detail + registration
     - Login/Register/Auth Callback (Google)
     - Profile (edit dialog)
     - Settings (username/email/password)
     - Members directory + member detail
     - Staff page grouped by role
     - Admin Dashboard (Overview/News/Events/Users/Permissions)
     - Stub placeholders (Phase 2): Tournaments/Top-Up/Leaderboard/Gallery/Recruitment/Contact

3. Scraping job integration (Foundation)
   - Admin dashboard provides manual ingestion buttons:
     - Fetch Moonton News
     - Fetch YouTube

4. Testing
   - ✅ Backend: **39/39 tests passed**
   - ✅ Frontend: all core flows validated and working

**Phase 2 user stories**
1. As a visitor, I can view the homepage with latest featured news, breaking updates, and a featured official video.
2. As a visitor, I can browse News Center filtered by category/source.
3. As a member, I can browse events and register; I can see my registration status.
4. As a user, I can register/login (email/password) and edit my MLBB profile data.
5. As a user, I can sign in with Google via Emergent Auth.
6. As Owner, I can manage users (promote/demote/ban) and grant granular admin permissions.
7. As admin with permissions, I can create/edit/pin/feature NECROLINK news and create/edit events.
8. As owner/admin, I can ingest official Moonton + YouTube updates into the News Center from the dashboard.

---

### Phase 3 — Tournaments + Top-Up + Leaderboards + Achievements (Core expansion)
**Goal:** Make NECROLINK a full esports platform: tournament operations + monetization + ranking + badges.

✅ **Completed (end-to-end functional + tested):**

1. Tournaments (Backend)
   - Tournament CRUD: format, rules, prize pool, schedule, region, featured, status
   - Team registration:
     - Team name + optional captain MLBB ID + roster
     - Prevent duplicate team registration per captain per tournament
   - Bracket engine:
     - **Single elimination** bracket generation
     - Power-of-two padding with **BYE handling**
     - Winner propagation to next rounds
     - Auto-advance BYE winners
   - Match operations:
     - Match result submission (no ties)
     - Increments team wins/losses
     - MVP tracking per match
   - Tournament completion:
     - Auto-detect final match completion
     - Set `champion_team_id` and tournament `status=completed`
     - Auto-award achievement to champion captain

2. Tournaments (Frontend)
   - Tournaments list page with status filters and featured section
   - Tournament detail page with tabs:
     - Overview | Bracket | Teams | Rules
   - Bracket UI:
     - Horizontal rounds rendering
     - Match cards show teams/scores/status
     - Admin match result dialog (Submit result)

3. Top-Up Center / Payments (Backend)
   - Seeded **7 products** across categories:
     - diamonds / weekly_pass / starlight / event_pass
   - Product catalog CRUD (admin/store permissions)
   - Payments via Emergent Payments (StripeCheckout):
     - **Server-defined fixed prices** (no client-controlled pricing)
     - Create checkout session endpoint: `POST /payments/checkout`
     - Persist `payment_transactions` record per checkout session
     - Status polling endpoint: `GET /payments/status/{session_id}`
     - Stripe webhook handler: `POST /webhook/stripe`
   - Orders:
     - User order history: `GET /me/orders`
     - Admin order dashboard: `GET /admin/orders`

4. Top-Up Center / Payments (Frontend)
   - Top-Up catalog grouped by category with FEATURED badges
   - Buy dialog includes MLBB ID input
   - Continue-to-payment redirects to Stripe checkout
   - Success page:
     - Polling state machine (paid / expired / timeout / error)

5. Leaderboards (Backend)
   - `GET /leaderboard` with 4 kinds:
     - `active`: combined activity (events approvals + tournament wins)
     - `tournaments`: aggregated team wins
     - `mvp`: MVP awards from tournament matches
     - `events`: event participation counts

6. Leaderboards (Frontend)
   - 4 leaderboard tabs matching backend kinds
   - Podium cards for Top 3 + table list for remainder

7. Achievements (Backend)
   - Idempotent achievement awarding helper (`once-per-user` option)
   - Endpoints:
     - `GET /me/achievements`
     - `GET /users/{user_id}/achievements`
   - Automatic awarding:
     - Tournament Champion
     - MVP
     - Top-Up Backer (once per user)

8. Profile Enhancements (Frontend)
   - Profile tabs expanded:
     - My Events | My Tournaments | My Orders | Achievements
   - Achievements list displays awarded badges

9. Admin Dashboard Enhancements (Frontend)
   - Added 3 new tabs:
     - **Tournaments** (CRUD)
     - **Products** (CRUD)
     - **Orders** (read-only management list)
   - Total tabs now: Overview | News | Events | Tournaments | Products | Orders | Users | Permissions

10. Testing
   - ✅ Backend: **32/32 tests passed (100%)**
   - ✅ Frontend: **100% Phase 3 features validated**
   - ✅ Zero bugs reported

**Phase 3 user stories**
1. As an admin, I can create tournaments, generate brackets, manage matches, and publish results.
2. As a member, I can register a team for tournaments and view bracket progress.
3. As a user, I can purchase top-up products via Stripe checkout and see order status.
4. As a visitor, I can view leaderboards and top performers.
5. As a member, I can view achievements earned from tournaments and top-up actions.

---

### Phase 4 — Gallery + Recruitment + Notifications + Search + Polish
**Goal:** Complete the community platform feature set and refine UX to “premium esports platform” quality.

🚧 **Planned work:**

1. Gallery
   - Upload images/videos
   - Tag to events/tournaments
   - Moderation controls

2. Recruitment
   - Application form with requirements
   - Admin review queue
   - Approve/reject + optional role assignment

3. Notifications
   - In-app notifications for:
     - Event approval/rejection
     - Tournament updates
     - News announcements
     - Admin broadcast notifications

4. Global search
   - Search across members, events, news, tournaments, products

5. Final polish
   - Performance and responsive QA
   - Animation/motion pass
   - Dashboard usability improvements

6. Final `testing_agent_v3` run and fix all remaining issues

**Phase 4 user stories**
1. As a member, I can submit a recruitment application and track its status.
2. As an admin, I can approve/reject applications and notify the applicant.
3. As a user, I receive in-app notifications for key community updates.
4. As a visitor, I can globally search across the platform.
5. As a community member, I can browse a gallery of highlights.

## Next Actions
1. **User validation of Phase 3**:
   - Verify tournaments UI + bracket flow, top-up catalog, admin store/tournament tabs.
2. Start Phase 4 implementation:
   - Gallery, Recruitment workflow, Notifications, Global Search, polish.
3. Run `testing_agent_v3` after Phase 4 and fix all issues.

## Success Criteria
- ✅ **Phase 1:** `test_core.py` reliably outputs structured Moonton news + YouTube items + LLM summaries/tags in `poc_output.json`.
- ✅ **Phase 2:** End-to-end platform foundation works: auth + RBAC + news/events + admin dashboard; ingestion buttons functional; responsive cyberpunk UI; tests pass.
- ✅ **Phase 3:** Tournament lifecycle works end-to-end; Stripe checkout creates transactions and supports polling/webhook updates; leaderboards + achievements display correctly; tests pass.
- **Phase 4:** Gallery/recruitment/notifications/search function end-to-end; full platform passes comprehensive testing with no broken routes.
