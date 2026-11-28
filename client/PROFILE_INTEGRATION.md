# Citizen profile — frontend preview

Merge this patch into the existing Oziris repository. It only adds or replaces files under `client/`. No package changes, server changes or database migrations are included.

## Run

Use the existing frontend dependencies and configuration (`npm run dev` in `client/`). Sign in via the existing backend, then navigate to `/profile`. The account details are fetched through the existing `GET /api/v1/auth/me` hook. The citizen fields are a session-only preview and intentionally do not call an invented backend endpoint or use browser persistent storage. Save, cancel and revisit the route to test the UI; reload/sign-out clears the preview. Use fictional test attributes.

## Integration boundary

- `src/mocks/citizenProfile.js`: provisional field names, enum values and section definitions. These are UI conventions, not an agreed backend contract.
- `src/hooks/useCitizenProfile.js`: temporary query and mutation. Once the backend colleague supplies the GET and update endpoint, DTO, validation and immutable-field policy, replace these with a service using the existing `apiClient` and adapt the payload and cache handling. Keep account identity separate from citizen attributes.
- `src/components/profile/ProfileSection.jsx`: section edit/view UI. Lock citizen fields only according to the agreed API policy; name/email are already read-only on this screen. Age is derived from date of birth.
- `src/pages/ProfilePage.jsx`: protected profile page with completeness, account summary, loading/error handling and section layout.

Unset values are distinct from false and zero. Do not assume missing information means a condition is false. Do not store private profile data in localStorage. No legal eligibility evaluation is performed by this page.

## Verification

JavaScript/JSX syntax was parsed; pure helpers were tested for birthdays, future/invalid dates, false/zero values and section consistency. Full Vite build/browser integration was not run in the Linux environment: the supplied dependencies contain Windows-only native bindings. Run `npm run lint` and `npm run build` locally before merging. No real citizen-profile API was available for integration testing.
