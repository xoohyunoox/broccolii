# Decisions Log

Decisions the orchestrator made autonomously during work sessions. These are **reversible** by design (two-way doors), but logging them lets you challenge any choice you disagree with.

Append-only. Most recent at the top.

---

## Template (for each decision)

```
## YYYY-MM-DD HH:MM — {short title}

**Context:** {what was being built / decided}

**Decision:** {what was chosen}

**Rationale:** {1–2 sentences why}

**Alternatives considered:** {what else was on the table}

**Reversibility:** {how to undo, if needed}

**Files affected:** {paths}
```

---

<!-- Decisions go below this line, newest first -->

## 2026-05-31 — PRD v0.8 created from UX audit graduation; CLAUDE.md updated

**Context:** Session 4 UX audit fixed 3 critical UX problems. The relevant patterns warrant promotion to PRD (they reflect product decisions, not just code).

**Decision:** Created `Broccolii_PRD(v0.8).md` (new file; v0.7 preserved). Applied:
1. §5.1 — Added "No native system alerts" sub-paragraph (errors are inline boxes only)
2. §5.11 — New design principle "Close the loop after every action"
3. §6.2 — Added "Post-log success state" subsection codifying the primary "내 기록 보러 가기" + secondary "하나 더 기록하기" pattern
4. §6.3 — Notes the same success-state pattern applies to uric acid
5. §6.5 — Added "MVP navigation visibility" note about Family tab deferral
6. §6.9 — New section "Navigation Structure" codifying 2-tab MVP (홈 / 기록)
7. §8 — Added Family bottom-nav tab to out-of-scope (v1.3)
8. §10 — Added two user stories: post-log next-step + cross-cutting error handling
9. §13 — Roadmap notes Family tab returns at v1.3 alongside 마이헬스웨이 child API
10. §14 — v0.8 changelog entry
11. §15 — Removed resolved "Navigation structure" item; added new "Child sub-profile entry point (MVP)" item triggered by the Family-tab deferral; carried over the DOB-input UX question explicitly

**Cross-reference check findings:**
- No section number conflicts; §6.9 is a new section.
- §15 update reflects what was resolved (navigation) and what newly surfaced (where child profiles live in nav).
- §13 v1.3 row now explicitly mentions Family tab return — consistent with §6.5 + §6.9.
- §6.5 wording preserves that child sub-profiles are still in MVP scope; only the tab visibility changes.

**Alternatives considered:** Could have kept the 3-tab nav and gated Family with a "coming soon" tab content (rejected — dead navigation surface for elderly users; PRD §5.2 violation).

**Reversibility:** v0.7 preserved. Revert by updating CLAUDE.md back to v0.7.

**Files affected:** `Broccolii_PRD(v0.8).md` (created), `CLAUDE.md` (v0.7 → v0.8 reference), `agent_logs/decisions_log.md` (this entry).

## 2026-05-31 — UX audit session: 3 critical fixes implemented

**Context:** Session 4 UX audit identified 10 problems in the actual code against PRD v0.7 design principles. Top 3 selected by impact on the elderly-user core journey (signup → consent → onboarding → log → see history).

**Decision #1: `log.tsx` — remove `Alert.alert`, add inline error box.**
- The Log screen was the only screen using a native `Alert.alert` modal for errors. Every other screen (phone/verify/consent/onboarding) used a calm inline error box pattern. Replaced both `Alert.alert` calls with the same inline `errorBox` style block. Removed the `Alert` import.
- Violates PRD v0.7 §5.1 ("never surface raw, English, or clinical error text") which was graduated to PRD on 2026-05-31. This was Session 3 carry-over #8.

**Decision #2: Add success-state navigation buttons inside `log.tsx` success card.**
- After successful glucose log, user previously saw a nudge card but had no way back to history. The success card now includes a primary "내 기록 보러 가기" button (navigates to Home tab) and a secondary "하나 더 기록하기" link (dismisses success state and resets form). Closes the core user journey loop.
- Uses `router.push('/(tabs)')` which lands on the index (Home) tab. Refreshes via `useFocusEffect` in `app/(tabs)/index.tsx` are already implemented and will fetch the new log row.

**Decision #3: Hide Family tab from MVP nav, replace placeholder with warm "곧 만나요" screen.**
- Family tab was a dead placeholder showing only the word "가족" on a bare View. PRD §15 lists "Navigation structure (Home / Log / Family)" as To Be Decided. Live API for children's data is deferred to v1.3 (PRD §13), so a Family tab in MVP exposes a non-functional surface.
- Set `href: null` on the Tabs.Screen options to hide from the tab bar while keeping the route registered (one-line re-enable later). Replaced family.tsx body with a SafeAreaView + emoji + bold title + warm body explaining the feature is coming.
- This is also a PRD graduation candidate — propose MVP nav is 2 tabs (홈 / 기록) with Family added at v1.3.

**Rationale:** All 3 fixes are reversible. Tested via `tsc --noEmit` — passes 0 errors.

**Alternatives considered:**
- (Fix 2) Auto-navigate to Home after a 2-second delay (rejected — feels jumpy, denies user agency; explicit button preserves elderly user's sense of control).
- (Fix 3) Remove `family.tsx` file entirely (rejected — keeps the option open for v1.3 with `href: null` toggle).

**Reversibility:** All edits are localized. Revert each in <5 minutes if needed.

**Files affected:** `app/(tabs)/log.tsx`, `app/(tabs)/_layout.tsx`, `app/(tabs)/family.tsx`.

## 2026-05-31 — PRD v0.7 created; 5 graduation candidates applied; CLAUDE.md updated

**Context:** User approved all 5 PRD graduation candidates queued in `agent_logs/questions_queue.md` by the orchestrator's session-end decision graduation review. prd-curator was triggered to apply them.

**Decision:** Created `Broccolii_PRD(v0.7).md` (new file; v0.6 unchanged). Applied all 5 changes:
1. §3 — 14세 self-onboarding floor added under "Managed Profiles: Children"
2. §5.1 — friendly error copy appended to "Nudge, don't alarm" design principle
3. §6.1 — "Phone OTP exclusivity" paragraph added; "First-run routing priority" 4-step state machine added
4. §6.4 — "Consent screen structure" subsection added (3 checkboxes + `consented_at` field)
5. §14 — v0.7 changelog entry added
6. §15 — "Consent screen copy in Korean" item updated to note structure is now defined in §6.4

**Cross-reference check findings:**
- Section numbers unchanged from v0.6; no renumbering needed.
- §6.1 routing step 3 (profile incomplete → onboarding) is consistent with §3's 14-year floor: the floor is enforced during OTP signup (step 1), not during the name/DOB/sex onboarding screen.
- §6.4 `consented_at` reference is consistent with `supabase/migrations/0003_consent.sql`.
- §12 Open Questions: all 4 remain open and valid; none are resolved by these additions.
- §15 To Be Decided: "Consent screen copy in Korean" updated with a parenthetical clarification that structure is now defined; item itself remains open (copy wording still needs lawyer review).

**Alternatives considered:** Autonomous edits are allowed by policy for graduating user-approved decisions. No queuing needed.

**Reversibility:** v0.6 is preserved. Revert by updating CLAUDE.md reference back to v0.6.

**Files affected:** `Broccolii_PRD(v0.7).md` (created), `CLAUDE.md` (reference updated v0.6 → v0.7), `agent_logs/questions_queue.md` (5 candidates marked answered, moved to archive), `agent_logs/decisions_log.md` (this entry).

## 2026-05-31 — Auth gate lives in `app/_layout.tsx`, uses `resolveCurrentRoute()` from `lib/auth.ts`

**Context:** App needs to route a user to the right entry point based on (a) is there an auth session, (b) has the user consented to 민감정보, (c) has the user completed the 3-field onboarding. Several callsites need the same logic: app launch, after OTP success, after consent, after onboarding.

**Decision:** Centralized the route resolution in `lib/auth.ts` (`resolveCurrentRoute()` + `resolveRoute()` pure helper). Root layout calls it on mount AND from `supabase.auth.onAuthStateChange`. Each transitional screen (consent, onboarding) also does an explicit `router.replace` on success — defense in depth.

**Routing priorities (fail-closed for consent):**
1. No session → `/signup/phone`
2. Session but no `consented_at` → `/consent`
3. Session + consent but empty `profile.name` → `/onboarding`
4. All complete → `/(tabs)`

**Rationale:** Single source of truth means no drift between callsites. Treating "profile missing" (RLS race) as "consent required" is fail-closed — worst case the user re-acknowledges consent, never silently bypasses it. Fail-open on consent would be a §23 violation risk.

**Alternatives considered:** (a) Per-screen guards via `useFocusEffect` redirect (rejected — fragmented, every new screen needs to remember the gate); (b) React Context provider for auth state (overkill for 4 screens; Supabase's own listener is already a global subscription).

**Reversibility:** Two-way door. Move logic back into individual screens if needed.

**Files affected:** `app/_layout.tsx`, `lib/auth.ts`.

## 2026-05-31 — Use `expo customize` to refresh `.expo/types/router.d.ts` after adding new routes

**Context:** `experiments.typedRoutes: true` means Expo Router generates a TS file enumerating all valid hrefs. Adding new screens during a build session without running `expo start` leaves the file stale and `tsc` rejects every new path.

**Decision:** Run `npx expo customize tsconfig.json` (no-op for tsconfig but triggers a router types regen as a side effect). Alternative: run `npx expo start` briefly. Documented this as the canonical workaround for future build sessions that add new screens without booting the dev server.

**Reversibility:** N/A — pure tooling step.

**Files affected:** `.expo/types/router.d.ts` (regenerated).

## 2026-05-31 — Consent screen uses 3 separate required checkboxes, all 필수 for MVP

**Context:** PIPA §23 requires *separate* consent for 민감정보 (health information) from general 개인정보 consent. The implementation could collapse them into one button ("I agree to everything") or split them into 3 fully separate checkboxes.

**Decision:** Three required checkboxes — (1) 개인정보 수집·이용, (2) 민감정보(건강정보) 수집·이용, (3) 서비스 이용약관. All three must be checked individually before "동의하고 시작하기" enables. Also provides a 전체 동의 quick-toggle as UX courtesy.

**Rationale:** §23 says consent must be **distinct** from general PI consent. Three checkboxes is the conservative interpretation and matches what major Korean health apps do (나의건강기록 included). One button bundling all three would be defensible but creates a small audit risk if PIPC ever asked for the consent record granularity.

**PRD graduation candidate:** This concrete 3-checkbox pattern should be reflected in PRD §6.4 (currently abstract about "separate consent screen").

**Reversibility:** Easy — change the screen logic to bundle.

**Files affected:** `app/consent/index.tsx`, `supabase/migrations/0003_consent.sql`, `lib/types/database.ts`.

## 2026-05-31 — Onboarding uses TextInput with YYYY-MM-DD format guidance (no date picker library)

**Context:** PRD §6.1 requires DOB entry. A native date picker is the elderly-friendly choice but adds a dependency, picker styling friction (iOS vs Android divergence), and slows the build.

**Decision:** Use `TextInput` with auto-format (8 digits → YYYY-MM-DD), strict `ageFromDateOfBirth()` validation (rejects JS auto-normalized dates like Feb 31), and helper text "예: 1960-01-01". Defer native picker to v1.1.

**Rationale:** Ships today, validates strictly. Elderly users with low typing speed will be slower but not blocked. PRD §5.2 elderly-first UX is satisfied with 64pt input height and explicit example placeholder.

**Trade-off:** A real date picker would be more usable for elderly hands. Logged as a follow-up in Carry-over.

**Alternatives considered:** `@react-native-community/datetimepicker` (cross-platform), `react-native-modal-datetime-picker` (wrapper). Both add ~150KB+ of native code and configuration.

**Reversibility:** Easy — swap the TextInput for a picker, keep `ageFromDateOfBirth` validation.

**Files affected:** `app/onboarding/index.tsx`, `lib/auth.ts`.

## 2026-05-31 — Under-14 gate at onboarding (`AGE_FLOOR = 14`)

**Context:** PRD §3 says under-19 are managed profiles, not direct users. PIPA §22조의2 requires *verified parental consent* for any under-14 personal-information collection. Without an existing parent-account flow at MVP, accepting a self-onboarded under-14 user would be non-compliant.

**Decision:** Onboarding refuses any DOB that computes to age < 14. Friendly Korean message routes them toward "ask your parent" framing without slamming the door.

**Rationale:** 14 is the PIPA boundary (§22조의2). Under-19 is the PRD boundary but enforced via the *parent-managed* sub-profile pattern (PRD §6.5), which doesn't exist yet. The 14 floor is the legally minimum-safe self-onboarding floor.

**PRD graduation candidate:** PRD §3 mentions under-19 children as managed profiles; PRD should explicitly state self-onboarding requires age ≥ 14 (or whatever floor we pick when we revisit).

**Alternatives considered:** Block under-19 (stricter; might reject legitimate 14–18 users who could use the app independently if PRD allowed); no gate (legally untenable).

**Reversibility:** One-line change to `AGE_FLOOR`.

**Files affected:** `app/onboarding/index.tsx`.

## 2026-05-31 — Phone number normalized to E.164 (+82...) via `toE164Korean()` helper

**Context:** Supabase OTP requires E.164. Users enter Korean format (010-1234-5678). UI also benefits from light auto-formatting as the user types.

**Decision:** Two-layer approach: (1) `formatKoreanPhone()` for *display* (010-1234-5678 progressive format as user types), (2) `toE164Korean()` in `lib/auth.ts` for the network call (strips dashes, drops leading 0, prepends +82). Same E.164 string is passed forward via query params to verify.tsx so the second API call uses the canonical form. Never log or display the phone number elsewhere.

**Rationale:** Splitting display vs canonical avoids ambiguity. The helper is unit-test-shaped (pure function in / pure function out) so we can add tests later without touching screens.

**Reversibility:** Trivial — helper functions.

**Files affected:** `app/signup/phone.tsx`, `app/signup/verify.tsx`, `lib/auth.ts`.

## 2026-05-31 — Friendly Korean error map in `lib/errors.ts` (no raw Supabase strings to user)

**Context:** Raw Supabase error messages are in English and clinical-sounding. PRD §5.1 (nudge, don't alarm) and §5.2 (elderly-first warmth) both demand we never surface "OTP token has expired" or "fetch failed" to users.

**Decision:** Create `FRIENDLY_ERROR_MESSAGES` keyed by `FriendlyErrorKey` enum. `classifySupabaseError()` does best-effort mapping from a low-level message to a friendly key. Refactored `app/(tabs)/log.tsx` to use this map instead of `insertError.message`.

**Rationale:** Single source of truth for user-facing error copy. Easier for korean-voice-agent to refine in one place. Defense against accidental leakage of stack traces or internal IDs in production.

**Reversibility:** Trivial.

**Files affected:** `lib/errors.ts`, `app/(tabs)/log.tsx`, `app/signup/phone.tsx`, `app/signup/verify.tsx`, `app/consent/index.tsx`, `app/onboarding/index.tsx`.

## 2026-05-31 — Fail-fast env guard in `lib/supabase.ts`

**Context:** Previously the supabase URL/anon-key were dereferenced with `!` non-null assertions. Missing env vars produced confusing runtime errors when the first network call was attempted.

**Decision:** Explicit `if (… === undefined || .length === 0) throw new Error(...)` at module load. Error message tells the developer exactly which env var is missing and to copy `.env.example` to `.env`.

**Rationale:** Failing at module load surfaces the issue before any user-facing screen mounts. Cheaper than debugging a downstream symptom.

**Reversibility:** Trivial.

**Files affected:** `lib/supabase.ts`.

## 2026-05-31 — Database type shape must include Relationships/Views/Functions/CompositeTypes to satisfy postgrest-js GenericSchema

**Context:** TypeScript type-check failed on `supabase.from('glucose_logs').insert({...})` with `'user_id' does not exist in type 'never[]'`. Root cause: our `Database` interface was missing fields required by `@supabase/postgrest-js`'s `GenericSchema` / `GenericTable` constraints.

**Decision:** Extended `lib/types/database.ts` so each table has `Relationships: []` and the schema has `Views`, `Functions`, `CompositeTypes` (all `Record<string, never>` for now since we have none). Kept Insert/Update immutability constraints intact.

**Rationale:** Without these fields the client falls through to a `never`-typed fallback, killing autocomplete and type safety. The supabase CLI's `gen types` produces these same fields automatically — we just hand-rolled them while the project is small.

**Alternatives considered:** Use `supabase gen types typescript` to auto-generate (will switch to this once CLI is set up locally; for now hand-rolled is simpler).

**Reversibility:** Trivial — regenerate or hand-edit.

**Files affected:** `lib/types/database.ts`.

## 2026-05-31 — Shared glucose label/nudge/band module in `lib/glucose.ts`

**Context:** Both the log form and the history list need: Korean labels for meal_context, the 4 fixed coded nudges, the clinical-band color function, and timestamp formatting. Duplicating across screens would drift.

**Decision:** Centralize in `lib/glucose.ts`. Each screen imports labels, options, nudges, color helper, and formatter from one place.

**Rationale:** Single source of truth. When korean-voice-agent finalizes nudge wording or labels, one file changes.

**Reversibility:** Trivial.

**Files affected:** `lib/glucose.ts`, `app/(tabs)/log.tsx`, `app/(tabs)/index.tsx`.

## 2026-05-31 — Working-copy nudges (4) hand-drafted by orchestrator; korean-voice-agent to finalize

**Context:** Glucose log success state needs a Level 0–1 nudge per meal context (PRD §7). Final wording is in PRD §15 "To Be Decided" — needs korean-voice-agent + user review.

**Decision:** Drafted 4 working nudges in `lib/glucose.ts` (`GLUCOSE_NUDGES`) following PRD voice (warm, conversational, science-anchored, no alarm). One per meal context. Tagged in code comment for later review.

**Rationale:** Build can proceed end-to-end with placeholder copy that's directionally on-tone. korean-voice-agent dispatches in a later session will replace with final wording — single file edit.

**Reversibility:** Trivial — one-file copy edit.

**Files affected:** `lib/glucose.ts`.

## 2026-05-31 — Glucose history scoped to last 7 days, no explicit user_id filter (rely on RLS)

**Context:** Home tab shows "최근 7일 혈당". Query needs a time bound and per-user isolation.

**Decision:** Query is `.select(...).gte('logged_at', sevenDaysAgo).order('logged_at', { ascending: false })`. No `.eq('user_id', uid)` — RLS policy on `glucose_logs` enforces `auth.uid() = user_id` for SELECT.

**Rationale:** Simpler client code; defense-in-depth is at the DB layer where it should be. Adding `.eq` would be redundant. PRD weekly chart in §6.2 implies 7-day window for the home view.

**Alternatives considered:** Explicit user_id filter (redundant), 30-day window (more data but doesn't match "최근 7일" framing).

**Reversibility:** Trivial.

**Files affected:** `app/(tabs)/index.tsx`.

## 2026-05-31 — Profile auto-create trigger uses placeholder defaults (empty name, DOB 1990-01-01, sex 'male')

**Context:** `profiles.id` FKs to `auth.users(id)`. Without an auto-insert trigger, first action after OTP signup would fail FK constraint. But the user hasn't entered name/DOB/sex yet.

**Decision:** Trigger inserts placeholder row immediately on `auth.users` insert. Onboarding step (future) overwrites name + DOB + sex before any user-visible feature gates on profile completeness.

**Rationale:** Avoids two anti-patterns: (a) deferred FK that requires special-casing every downstream insert, (b) blocking the user on a synchronous network round-trip during OTP verify. Trigger is `SECURITY DEFINER` so it can write across schemas. `ON CONFLICT (id) DO NOTHING` makes it idempotent.

**Trade-off accepted:** Brief window (between OTP success and onboarding completion) where the profile row has placeholder data. **The onboarding screen must be a forced blocking step before any feature use** — logging this constraint for next session.

**Reversibility:** Drop trigger + function, switch to upsert-on-first-onboarding-write pattern.

**Files affected:** `supabase/migrations/0002_profile_trigger.sql` (created and applied to Supabase project sfejlgywwwvvqccviwgq).

## 2026-05-31 — Color tokens centralized in `theme/colors.ts` per PRD §5.5 calm aesthetic

**Context:** Tab layout had hardcoded `#4F7942` and `#FFFFFF`. New glucose screens need consistent palette.

**Decision:** Created `theme/colors.ts` with the palette specified in the task (primary green, warm whites, soft borders, warm amber warning, muted red error). All hardcoded hex strings in `app/(tabs)/_layout.tsx` refactored to import from this module.

**Rationale:** PRD §5.5 ("soft greens, warm whites, rounded corners, calm aesthetics — visual language of a health-conscious café, not a hospital") needs a single source of truth. Easier to A/B or relabel later.

**Reversibility:** Trivial.

**Files affected:** `theme/colors.ts` (created), `app/(tabs)/_layout.tsx`, `app/(tabs)/log.tsx`, `app/(tabs)/index.tsx`, `lib/glucose.ts`.

## 2026-05-30 — Use Expo Router (file-based) instead of React Navigation directly

**Context:** Need a navigation library for the 3-tab Home / Log / Family structure.

**Decision:** Use `expo-router` with a `(tabs)` group.

**Rationale:** Expo SDK 56 docs explicitly recommend expo-router for new projects. File-based routing reduces boilerplate and aligns with the official template. Peer libs (react-native-screens, react-native-safe-area-context) are needed regardless.

**Alternatives considered:** `@react-navigation/native` + `@react-navigation/bottom-tabs` (more manual, more code).

**Reversibility:** Two-way door — we can swap to React Navigation later by rewriting the layout files and changing `main` in package.json.

**Files affected:** `package.json`, `app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `app/(tabs)/index.tsx`, `app/(tabs)/log.tsx`, `app/(tabs)/family.tsx`.

## 2026-05-30 — Pretendard font: ship locally as a single weight (Regular) + Bold for v0

**Context:** PRD specifies Pretendard for Korean elderly readability. The full family has 9 weights — bundling all of them would bloat the binary.

**Decision:** Bundle only `Pretendard-Regular.otf` and `Pretendard-Bold.otf` in `assets/fonts/` and load via `useFonts`. Add weights later as the design system grows.

**Rationale:** 2 weights cover heading + body for the MVP and keep app size reasonable. Elderly-first design favors clear weight contrast, not many subtle weights.

**Alternatives considered:** All 9 weights (too heavy), only Regular (no heading contrast), `@expo-google-fonts/pretendard` package (does not exist — Pretendard is not on Google Fonts).

**Reversibility:** Trivial — drop more weight files into `assets/fonts/` and register them.

**Files affected:** `assets/fonts/`, `app/_layout.tsx` (font loading), `theme/typography.ts`.

## 2026-05-30 — Supabase client lives in `lib/supabase.ts`, env vars via `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY`

**Context:** Need a single client singleton accessible across the app.

**Decision:** Export a `supabase` singleton from `lib/supabase.ts`. Read config from `process.env.EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`. Provide a `.env.example` with placeholders; do not commit the real `.env`.

**Rationale:** `EXPO_PUBLIC_*` is the documented Expo v56 way to expose env vars to the runtime. Anon key is safe to ship in the client; RLS on the database is the real security boundary.

**Alternatives considered:** Hardcoded constants (no), Expo Secrets / EAS Update env (overkill pre-launch).

**Reversibility:** Trivial — rename env vars or change the file.

**Files affected:** `lib/supabase.ts`, `.env.example`, `.gitignore`.

## 2026-05-31 — Use expo-secure-store (not AsyncStorage) for Supabase auth session storage

**Context:** Supabase JS v2 needs a storage adapter to persist sessions on React Native. The session JWT gates access to 민감정보 (health data) via Supabase RLS, so it is itself a credential under PIPA's "안전성 확보조치" duty.

**Decision:** Use `expo-secure-store` (iOS Keychain / Android Keystore) as the `auth.storage` adapter — NOT `@react-native-async-storage/async-storage`. Set `auth.detectSessionInUrl: false` (no deep-link callback flow needed for phone OTP). Removed `@react-native-async-storage/async-storage` from package.json and node_modules.

**Rationale:** AsyncStorage stores values in unencrypted plaintext (iOS Documents directory; Android SharedPreferences). If a device is compromised (jailbreak / root) or backed up unencrypted, the JWT leaks → attacker can pull all of the user's glucose / 건강검진 / child data. PIPA 제29조 + 시행령 제30조 (안전성 확보조치 고시) require encryption of credentials at rest for sensitive-data processors. expo-secure-store satisfies that by delegating to hardware-backed secure storage. The Session 1 informal safety-net review flagged the AsyncStorage choice as HIGH severity; this decision is the formal supersession.

**Alternatives considered:** AsyncStorage (rejected — plaintext); custom AES-encrypted wrapper around AsyncStorage (rejected — reinvents what Keychain/Keystore already do better); no persistence (rejected — forces re-OTP on every app launch, hostile to elderly users).

**Supersedes:** The 2026-05-30 "Use AsyncStorage for Supabase auth persistence on native" decision (which was made before the safety-net review). That earlier decision is void.

**Reversibility:** Two-way door, but no reason to revert. expo-secure-store is the recommended pattern for any RN app handling credentials.

**Files affected:** `lib/supabase.ts` (already updated), `package.json` (async-storage removed in this session), `node_modules` (async-storage uninstalled).

## 2026-05-30 — Glucose meal_context as Postgres enum, not free text

**Context:** PRD §6.2 lists exactly 4 meal contexts (공복 / 식전 / 식후 1h / 식후 2h).

**Decision:** Postgres enum type `meal_context` with values `fasting`, `pre_meal`, `post_meal_1h`, `post_meal_2h`. Korean labels live in the app, not the DB.

**Rationale:** Closed enum guarantees data quality. English values keep the schema language-agnostic for v2.0+ multilingual.

**Alternatives considered:** TEXT with CHECK constraint (less explicit), Korean enum values (locks DB to one language).

**Reversibility:** Postgres enum changes are non-trivial (ALTER TYPE … ADD VALUE is supported but RENAME requires rebuild). Acceptable trade-off for type safety.

**Files affected:** `supabase/migrations/0001_init.sql`.

## 2026-05-30 — RLS-only access; every health table has `user_id` FK and per-row owner policy

**Context:** Health data is 민감정보 under 개인정보보호법 제23조. Schema must enforce per-user isolation by default.

**Decision:** Every health-data table includes `user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE`, RLS is enabled, and policies restrict select/insert/update/delete to `auth.uid() = user_id`. CASCADE on user delete supports the right-to-erasure flow.

**Rationale:** Defense in depth — even if the anon key leaks, RLS prevents cross-user access. CASCADE makes the deletion flow a one-call delete on `auth.users`.

**Reversibility:** Policies can be modified; the FK + CASCADE is the core design choice and should not change.

**Files affected:** `supabase/migrations/0001_init.sql`.

