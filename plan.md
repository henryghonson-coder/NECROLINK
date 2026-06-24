# plan.md

## Objectives
- Prove core integrations work **in isolation**: mobilelegends.com scraping + Emergent LLM summarization/auto-tagging (hardest + most failure-prone).
- Deliver a working V1 web app with cyberpunk UI: News + Events + Admin Dashboard (manual curation + scraped feed) with solid data flow.
- Expand to tournaments, top-up (Emergent Payments), leaderboards, achievements, and then recruitment/gallery/notifications/search.

## Implementation Steps

### Phase 1 — Core POC (Isolation: scraping + AI)
**Goal:** Do not proceed until scraping + LLM pipeline reliably returns structured news items.
1. Websearch best practices for scraping mobilelegends.com (headers, caching, robots, fallback selectors).
2. Create **single** `test_core.py`:
   - Fetch announcements/news list from `https://www.mobilelegends.com/` (httpx) with realistic headers + timeout.
   - Parse with BeautifulSoup4; extract: title, url, date (if present), excerpt, image (if present), category guess.
   - Run Emergent LLM summarize + auto-tag into NECROLINK categories; return JSON.
   - Persist sample output to `poc_output.json`.
3. Hardening loop until stable:
   - Add selector fallbacks, dedupe by URL hash, and basic caching.
   - If blocked: implement fallback plan (admin manual posting only) but keep scraper module isolated for later.

**Phase 1 user stories**
1. As a system, I can fetch the latest MLBB announcements from mobilelegends.com and parse them into structured items.
2. As a system, I can summarize a scraped announcement into a short esports-style brief.
3. As a system, I can auto-tag news into categories (Patch Notes, Events, Esports, etc.).
4. As an admin, I can review the POC output JSON and see correct fields (title/url/date/summary/tags).
5. As a system, I can gracefully handle site layout changes via fallback selectors.

---

### Phase 2 — V1 App Development (Core UX: News + Events + Admin) 
**Goal:** Working end-to-end platform skeleton with dashboard workflows (auth deferred unless needed for admin gating; use simple seed token initially if required).
1. Backend (FastAPI + MongoDB):
   - Data models: User (roles + permissions JSON), News (manual + scraped), Event, Registration.
   - News endpoints: list/filter/category, detail, admin CRUD (pin/feature/schedule), ingest scraped items.
   - Events endpoints: CRUD, status, register, approve/reject.
   - Admin endpoints: user list/search, role changes, permission toggles.
   - Owner seed (idempotent): `owner@necrolink.com` / `NecroOwner@2025` / `NecroOwner`.
2. Frontend (React + Tailwind + shadcn + Framer Motion):
   - Cyberpunk theme system + layout shell + navbar routes.
   - Home: latest featured news + breaking section + featured video placeholder (manual entries).
   - News Center: filters, categories, pinned/featured, article page.
   - Events: cards by status + countdown + register flow.
   - Members: directory + member profile read view (MVP fields).
   - Admin Dashboard: news manager + event manager + user/roles + permission toggles.
3. Scraping job integration (V1):
   - Manual “Fetch Latest MLBB Announcements” button in dashboard (no cron yet).
4. Conclude with `testing_agent_v3`: fix all broken routes, UI states, and CRUD flows.

**Phase 2 user stories**
1. As a visitor, I can view the homepage with latest featured news and announcements in a cyberpunk esports layout.
2. As an admin/owner, I can fetch scraped MLBB announcements into the News Center from the dashboard.
3. As a news admin, I can create/edit/pin/schedule a NECROLINK article with image and category.
4. As a member, I can browse events and register; I can see my registration status.
5. As the Owner, I can toggle granular permissions for an admin and see the dashboard update accordingly.

---

### Phase 3 — Auth + Tournaments + Top-Up + Rankings (Core business expansion)
1. Auth:
   - Email/password JWT + bcrypt; profile settings; password/email/username change.
   - Google OAuth via Emergent Auth (sessionId flow) and account linking.
2. Tournaments:
   - Tournament CRUD, team registration, bracket generation, match results, public bracket view.
3. Top-Up Center:
   - Product catalog + checkout via Emergent Payments; order creation + status tracking; admin order manager.
4. Leaderboards + Achievements:
   - Ranking computations (MVP, participation, champions) + badge awarding rules.
5. Conclude with `testing_agent_v3` and fix all payment/tournament edge cases.

**Phase 3 user stories**
1. As a user, I can sign up/sign in via email/password and manage my profile from the avatar menu.
2. As a user, I can sign in with Google and still access the same account.
3. As a member, I can register for tournaments and view brackets/results.
4. As a user, I can purchase a top-up product and see the order status update.
5. As a visitor, I can view leaderboards and see who is most active/champion/MVP.

---

### Phase 4 — Gallery + Recruitment + Notifications + Search + Polish
1. Gallery:
   - Upload images/videos, tag to events/tournaments, moderation controls.
2. Recruitment:
   - Application form, admin review queue, approve/reject + role assignment.
3. Notifications:
   - In-app notifications for approvals, tournament updates, news announcements.
4. Global search:
   - Search members/events/news/tournaments/products.
5. Final polish:
   - Performance, responsive QA, animation pass, dashboard usability.
6. Final `testing_agent_v3` run and fix all remaining issues.

**Phase 4 user stories**
1. As a member, I can submit a recruitment application and track its status.
2. As an admin, I can approve/reject applications and notify the applicant.
3. As a user, I receive in-app notifications for event approvals and tournament updates.
4. As a visitor, I can search globally for members, events, and news.
5. As a community member, I can browse a gallery of event highlights and videos.

## Next Actions
1. Implement `test_core.py` (scrape + LLM summarize/tag) and iterate until it consistently returns valid structured JSON.
2. Decide scraper fallback behavior if mobilelegends.com blocks requests (continue with manual posting while keeping scraper module ready).
3. Once Phase 1 passes, build Phase 2 V1 app in one integrated backend+frontend pass, then run `testing_agent_v3`.

## Success Criteria
- **Phase 1:** `test_core.py` reliably outputs ≥5 structured announcements + LLM summaries/tags into `poc_output.json` without errors.
- **Phase 2:** Users can browse news/events; admins can create/pin/schedule news and manage events; owner can manage roles/permissions; scraper ingest works via dashboard.
- **Phase 3:** Auth (email + Google) works; tournaments run end-to-end; top-up checkout creates orders; leaderboards/achievements display correctly.
- **Phase 4:** Gallery/recruitment/notifications/search function end-to-end; full platform passes comprehensive testing with no broken routes.
