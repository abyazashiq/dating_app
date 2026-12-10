# M01 — Identity and onboarding
Read master §§5,15,16 and contracts/schema. Own `src/modules/identity/`,
`app/(auth)/`, `app/(member)/onboarding/`, `app/(member)/profile/`,
`app/auth/callback/`, `app/api/v1/me/`, migration 0100 range.
Implement cookie Supabase auth, invitation validation (hashed, capped, expiring),
18+ DOB and consent, original fictional avatars, private profiles, reciprocal
preferences, curated regions, public whitelist. No role/cohort client assignment.
Accounts columns contract: id UUID auth PK, role member/moderator/admin, mode
evaluation/live, cohort text default evaluation, status active/suspended/deleted,
dob date private, onboarding_complete bool, discovery_state text, last_active
timestamptz, profile_version int. Profiles owner `user_id`, display_name, city_id,
bio, gender, intention, avatar_seed. Preferences owner user_id, min_age/max_age,
genders text[], city_ids text[], intentions text[]. Consents user_id/purpose/version.
Use server-only service/repository public index. Auth routes /login,/signup,
/forgot-password,/verify. Remove/replace starter auth route conflicts only in scope.
UI must handle missing backend, errors, save success, underage, expired invite.
Dependencies M00, output account/prefs guards for all. Checklist A01,A02,T02,T03.
Handoff docs/progress/M01.md: files/commit/migrations/signatures/commands/gaps.
