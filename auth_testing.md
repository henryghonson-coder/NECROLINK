# NECROLINK Auth Testing Playbook

## Bypass for testing
Owner credentials (seeded automatically):
- email: `owner@necrolink.com`
- password: `NecroOwner@2025`

Use JWT from POST /api/auth/login response in `Authorization: Bearer <jwt>` header for all admin/protected endpoints.

## Google Oauth via Emergent Auth
- Frontend redirect: `window.location.origin + '/auth/callback'`
- After Google completes, lands at `/auth/callback#session_id=...`
- Frontend posts session_id to `POST /api/auth/google` -> backend exchanges with `https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data`
- Sets httpOnly cookie `session_token`, expires in 7 days.

## Cookie Auth via session_token
Backend accepts either `Authorization: Bearer <jwt>` OR cookie `session_token` (Emergent Auth session).

## Role Hierarchy
recruit < member < moderator < admin < leader < owner
