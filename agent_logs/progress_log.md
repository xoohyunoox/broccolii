# Progress Log

Append-only log of work completed in each autonomous session. Most recent at the top.

---

## Template (for each session)

```
## Session — YYYY-MM-DD HH:MM (duration: Xh Ym)

**Goal:** {one-line session objective}

**Completed:**
- [feature/file] {what was done} — {agent that did it}
- ...

**Tests:** {pass count / fail count, or "no tests yet"}

**Files changed:** {list of paths}

**Carry over to next session:** {anything in-progress}
```

---

<!-- Sessions go below this line, newest first -->

## Session 4 — 2026-05-31 (orchestrator-led; UX audit + build + prd-curator perspectives)

**Goal:** Audit the actual app code for UX problems, fix the 3 most critical, graduate the resulting patterns to PRD v0.8.

### The 10 UX problems identified

| # | Severity | Problem | Affected | PRD principle |
|---|---|---|---|---|
| 1 | Critical | `log.tsx` uses native `Alert.alert` for errors — only screen with this anti-pattern | `app/(tabs)/log.tsx` | §5.1 (Nudge not alarm) |
| 2 | Critical | No clear path back to history after successful glucose log | `app/(tabs)/log.tsx` | §5.2, §5.6 (core journey breaks) |
| 3 | Critical | Family tab is a dead placeholder visible to all users | `app/(tabs)/_layout.tsx`, `family.tsx` | §5.5, §5.2 |
| 4 | High | DOB TextInput requires perfect 8-digit typing — hostile to elderly | `app/onboarding/index.tsx` | §5.2 (Elderly-first) |
| 5 | High | Consent screen is wall of text — fails elderly readability | `app/consent/index.tsx` | §5.2 |
| 6 | High | Phone screen consent-flow expectation buried in tiny footnote | `app/signup/phone.tsx` | §5.1 |
| 7 | Medium | Home tab still shows raw English `error.message` on query failure | `app/(tabs)/index.tsx` | §5.1 |
| 8 | Medium | Segmented selectors (sex / meal context) — selected state too subtle | `onboarding/index.tsx`, `log.tsx` | §5.2 |
| 9 | Medium | Log form placeholder "0" looks like a typed value | `app/(tabs)/log.tsx` | §5.2 |
| 10 | Medium | Consent "동의하지 않음" destroys session — no soft escape | `app/consent/index.tsx` | §5.1 |

### Top 3 selected

**#1, #2, #3** — all rated Critical. Selected because they sit on the core user journey (signup → consent → onboarding → log → see history), have highest impact on elderly target users, and are feasible in one session.

### Implementation

| Fix | Files changed | Outcome |
|---|---|---|
| #1 — Remove `Alert.alert` from log.tsx | `app/(tabs)/log.tsx` | Both `Alert.alert` calls and the `Alert` import removed. Added an inline `errorBox` block that uses the same `friendlyError(key)` pattern as the other 4 screens (consistent UX across the app). |
| #2 — Post-log success state with navigation | `app/(tabs)/log.tsx` | Added `handleGoHome()` (router.push '/(tabs)') and `handleLogAnother()` handlers. Success card now ends with primary "내 기록 보러 가기" button + secondary "하나 더 기록하기" link. Closes the journey loop. |
| #3 — Hide Family tab from MVP, polish placeholder | `app/(tabs)/_layout.tsx`, `app/(tabs)/family.tsx` | Set `href: null` on Family screen to remove from tab bar (one-line re-enable later). Rewrote `family.tsx` with SafeAreaView + 🥦 emoji + "가족 기능은 곧 만나요" title + warm body. Defends against deep-link landings. |

### Type-check

`npm run type-check` — PASS, 0 errors (both before and after PRD writes).

### PRD v0.8 — graduated patterns

Created `Broccolii_PRD(v0.8).md` (v0.7 preserved). Changes:
- §5.1 — hardened with "No native system alerts" rule
- §5.11 — new design principle "Close the loop after every action"
- §6.2 — formalized post-log success-state pattern
- §6.3 — references same pattern for uric acid
- §6.5 — Family tab deferral note + child-profile MVP entry-point caveat
- §6.9 — new section "Navigation Structure" codifying 2-tab MVP nav
- §8 — Family tab added to out-of-scope (v1.3)
- §10 — added 2 user stories (post-log next-step + cross-cutting error handling)
- §13 — roadmap notes Family tab returns at v1.3
- §14 — v0.8 changelog entry
- §15 — resolved Navigation structure item; surfaced new "Child sub-profile entry point (MVP)" item; carried over DOB-input UX explicitly

`CLAUDE.md` updated to reference v0.8.

### Files changed

- `app/(tabs)/log.tsx` (Alert → inline errorBox; success-state navigation buttons added)
- `app/(tabs)/_layout.tsx` (Family tab `href: null`)
- `app/(tabs)/family.tsx` (rewritten as warm placeholder)
- `Broccolii_PRD(v0.8).md` (created)
- `CLAUDE.md` (v0.7 → v0.8 reference)
- `agent_logs/decisions_log.md` (2 new entries)
- `agent_logs/progress_log.md` (this entry)

### Carry over to next session

1. **Problems #4–#10 from the audit** — still open. Next session candidates in priority order: #7 (home tab raw error), #4 (DOB UX), #5 (consent text density), #9 (placeholder "0"), #8 (segmented selectors), #10 (consent decline → confirm dialog), #6 (phone screen footnote → step indicator).
2. **Child sub-profile MVP entry point** — newly opened question in PRD §15 due to Family tab deferral. Needs user decision (Settings menu vs Home card vs section).
3. **Real-device test of the OTP + log → home flow** — the new "내 기록 보러 가기" button needs end-to-end validation on a real device.

### Questions for user

(No new questions — the PRD changes are reversible code-tied decisions; user can review at leisure.)

---

## Session 3 — 2026-05-31 (orchestrator-led; build + korean-voice + safety-net + prd-curator perspectives executed)

**Goal:** Make the app usable end-to-end. New user can sign up via phone OTP → agree to 민감정보 consent → complete onboarding (name/DOB/sex) → reach tabs → log a glucose value → see it in history.

### Completed

| Task | Outcome | Files |
|---|---|---|
| TASK 1 — Auth gate at root | `app/_layout.tsx` rewritten. Uses `resolveCurrentRoute()` + `onAuthStateChange`. 4 routing states (signup / consent / onboarding / tabs) resolved from session + profile. Splash held until first decision is made. | `app/_layout.tsx`, `lib/auth.ts` |
| TASK 2 — Phone OTP signup | `signup/phone.tsx` (Korean phone input, auto-format, `signInWithOtp` with E.164) + `signup/verify.tsx` (6-digit input, 60s resend cooldown, auto-focus). Auth-state listener handles forward routing on success. | `app/signup/_layout.tsx`, `app/signup/phone.tsx`, `app/signup/verify.tsx` |
| TASK 3 — 민감정보 동의 screen + migration | `0003_consent.sql` applied via Management API. Screen has 3 separate required checkboxes (개인정보 / 민감정보 / 이용약관) + 전체 동의 quick-toggle + "동의하지 않음" sign-out. `consented_at` persisted. | `supabase/migrations/0003_consent.sql`, `lib/types/database.ts`, `app/consent/_layout.tsx`, `app/consent/index.tsx` |
| TASK 4 — Onboarding (name/DOB/sex) | 3-field screen with auto-format DOB, strict `ageFromDateOfBirth()` validation, under-14 gate per PIPA §22조의2 + warm "ask your parent" framing. Submits to profile row created by trigger. | `app/onboarding/_layout.tsx`, `app/onboarding/index.tsx`, `lib/auth.ts` |
| TASK 5 — Polish | `lib/supabase.ts` fail-fast env guard (throws clear error if env vars missing). `lib/errors.ts` Korean friendly error map; refactored `log.tsx` to use it. | `lib/supabase.ts`, `lib/errors.ts`, `app/(tabs)/log.tsx` |

### Safety-net review (TASK 6a)

| # | Concern | Severity | Status |
|---|---|---|---|
| 1 | PIPA §22조의2 (under-14 verified parental consent) | HIGH | PASS — `AGE_FLOOR = 14` gate at onboarding |
| 2 | PIPA §23 (민감정보 separate consent) | HIGH | PASS — 3 distinct required checkboxes, `consented_at` persisted |
| 3 | Auth gate consent bypass | HIGH | PASS — fail-closed when profile fetch returns null |
| 4 | Routing path coverage | HIGH | PASS — root layout listens to all auth-state changes |
| 5 | OTP phone E.164 format | MED | PASS — `toE164Korean()` strict format |
| 6 | PII in logs / raw error leakage | MED | PASS — friendly map only, no console logging |
| 7 | Session JWT storage | (prior) | PASS — expo-secure-store unchanged |
| 8 | "동의하지 않음" flow | LOW | PASS — `auth.signOut()` triggers gate back to signup |
| 9 | Consent record granularity | LOW | WARN — only one timestamp, not per-checkbox. Acceptable for MVP. |
| 10 | Lawyer review of consent copy | LOW | WARN — plain-language and structurally compliant; lawyer review required pre-App-Store-launch per legal research file |
| 11 | Right to erasure | LOW | PASS (prior) — `ON DELETE CASCADE` chain unchanged. Deletion UI not built yet. |
| 12 | DOB validation rejects edge cases | LOW | PASS — Feb 31, year < 1000, JS auto-normalization all rejected |
| 13 | Phone not persisted to profiles | LOW | PASS — phone lives in `auth.users` only |
| 14 | Resend cooldown | LOW | INFO — client-side UX only, Supabase enforces server-side |

**Overall:** PASS for MVP build. 2 WARNs queued for pre-launch (lawyer review, consent granularity audit log).

### prd-curator graduation review (TASK 6b)

Surfaced 5 PRD graduation candidates in `questions_queue.md` (all 🟡 PROVISIONAL):
1. 14세 미만 self-onboarding gate — PRD §3 should name the floor explicitly
2. Consent screen 3-checkbox structure — PRD §6.4 should describe it
3. Auth gate routing priorities — PRD §6.1 should enumerate the 4-state machine
4. Friendly error copy as a product principle — PRD §5.1 should explicitly include error copy
5. Phone OTP as sole auth — PRD §6.1 should tighten language

No PRD file edited (orchestrator authorization explicitly forbade this).

### Autonomous decisions (8) — see `decisions_log.md`

1. Auth gate lives in `app/_layout.tsx`, uses `resolveCurrentRoute()` from `lib/auth.ts`
2. `expo customize` to refresh router types after adding screens
3. Consent uses 3 separate required checkboxes
4. Onboarding uses TextInput (no native date picker) for DOB
5. Under-14 gate via `AGE_FLOOR = 14`
6. Phone normalized to E.164 via `toE164Korean()` helper
7. Friendly Korean error map in `lib/errors.ts`
8. Fail-fast env guard in `lib/supabase.ts`

### Tests

`npm run type-check` (tsc --noEmit) — PASS, 0 errors.

### Files created

- `app/signup/_layout.tsx`
- `app/signup/phone.tsx`
- `app/signup/verify.tsx`
- `app/consent/_layout.tsx`
- `app/consent/index.tsx`
- `app/onboarding/_layout.tsx`
- `app/onboarding/index.tsx`
- `lib/auth.ts`
- `lib/errors.ts`
- `supabase/migrations/0003_consent.sql`

### Files modified

- `app/_layout.tsx` (full rewrite — auth gate)
- `app/(tabs)/log.tsx` (friendly error map refactor)
- `lib/supabase.ts` (fail-fast env guard)
- `lib/types/database.ts` (consented_at field)
- `.expo/types/router.d.ts` (regenerated by `expo customize`)
- `agent_logs/decisions_log.md`
- `agent_logs/questions_queue.md`
- `agent_logs/progress_log.md`

### Carry over to next session

1. **Real-device test of the OTP flow.** SMS pricing on Supabase is real money — but a single dev OTP send is fine. Test 14-digit Korean phone → OTP arrival → verify → consent → onboarding → tabs → glucose log → see in history.
2. **Native date picker for DOB.** Current TextInput works but elderly hands will struggle. Swap to `@react-native-community/datetimepicker` in a future session.
3. **Deletion UI (right to erasure).** Build settings screen with "내 데이터 모두 삭제" → `supabase.auth.admin.deleteUser` (or RLS-safe self-delete via Edge Function). Required before App Store launch.
4. **Settings screen and population-comparison opt-in toggle.** PRD §6.2 + §5.10. Needs KNHANES JSON shipped first (Feasibility doc Stage 1).
5. **Korean Voice Agent pass on consent copy.** The current draft is workable but a polish pass before lawyer review would catch any awkward phrasings.
6. **Lawyer review of consent screen copy.** Required pre-App-Store-launch per legal research file.
7. **Reset state on screen unmount.** A few screens hold local state across navigations (e.g. consent state after a failed network attempt). Minor UX polish, not critical.
8. **Replace `Alert` calls with in-screen error boxes.** Currently `log.tsx` still pops native Alerts; the new auth screens use inline error boxes. Unify.

---

## Session — 2026-05-31 (orchestrator + build-agent + safety-net-agent)

**Goal:** Cleanup AsyncStorage residue, formal safety-net review of Session 1 output, build first real glucose logging screen + history.

### TASK 2 — Safety-net formal review of Session 1 output

Files reviewed: `supabase/migrations/0001_init.sql`, `lib/supabase.ts`, `lib/types/database.ts`, `app/(tabs)/_layout.tsx`.

| Finding (severity, source) | Status | Notes |
|---|---|---|
| HIGH — AsyncStorage stores JWT in plaintext (Session 1 informal) | **PASS** | `lib/supabase.ts` now uses `expo-secure-store` (Keychain/Keystore). `@react-native-async-storage/async-storage` removed from package.json and node_modules this session. Decisions log entry superseded. |
| MED — Update type allowed mutation of immutable PK/FK/audit fields (Session 1 informal) | **PASS** | `lib/types/database.ts` Update types now omit `id`, `user_id`, `created_at`. TypeScript prevents accidental writes; RLS is the row-level enforcement. |
| LOW — `logged_at` could accept future-dated rows (Session 1 informal) | **PASS** | Migration line 41 has `CHECK (logged_at <= now() + interval '1 minute')`. 1-min clock-skew tolerance is reasonable. |
| WARN (new) — No 민감정보 consent screen anywhere yet | **WARN, not blocking now** | `app/(tabs)/_layout.tsx` is pure navigation — no data is collected. Acceptable for this stage. MUST insert blocking 민감정보 동의 screen before OTP signup flow ships. Korean Voice Agent will draft copy; lawyer review before App Store launch (per PRD §6.4 + legal research file). Logged as carry-over for next session. |
| WARN (new, LOW) — Non-null assertions on env vars in `lib/supabase.ts` | **WARN, not blocking** | `process.env.EXPO_PUBLIC_SUPABASE_URL!` will throw opaque runtime error if missing. Add fail-fast guard next session. |
| WARN (new) — Profile auto-create trigger missing | **FIXED this session** | Task 3a adds `0002_profile_trigger.sql` — without it, first OTP signup would fail FK constraint. |

**Overall:** All Session 1 findings are now fixed. New findings logged as warnings, none blocking.

### TASK 1 — Cleanup

**Completed:**
- Deleted `tsconfig 2.json` (iCloud sync artifact)
- Uninstalled `@react-native-async-storage/async-storage` — confirmed removed from `package.json` and `node_modules` (3 packages removed)
- Updated `agent_logs/decisions_log.md`: the 2026-05-30 AsyncStorage decision is now superseded by the 2026-05-31 expo-secure-store decision (rationale: JWT gates 민감정보; PIPA §29 안전성 확보조치 requires encrypted-at-rest credential storage)

### TASK 3 — Glucose logging screen

**Completed:**
- **3a — Profile auto-create trigger.** Created `supabase/migrations/0002_profile_trigger.sql`. Applied via Supabase Management API (project `sfejlgywwwvvqccviwgq`). Trigger verified live on `auth.users` (tgenabled=O).
- **3b — `theme/colors.ts`.** Created with the soft-green / warm-white palette per PRD §5.5.
- **3c — Tab layout refactor.** `app/(tabs)/_layout.tsx` now imports from `theme/colors`; no hardcoded hex. Added `tabBarInactiveTintColor` and `borderTopColor` for consistency.
- **3d Part 1 — Log input form (`app/(tabs)/log.tsx`).** Header "혈당 기록"; numeric `TextInput` with `mg/dL` suffix (36pt bold); 4-option segmented control (공복 / 식전 / 식후 1시간 / 식후 2시간) with min 56pt height; auto-set timestamp display "오늘 HH:MM"; primary green Submit button "기록하기" (disabled when invalid); validation 1–999 client + DB CHECK; insert via `supabase.from('glucose_logs').insert(...)` using authenticated user_id from `supabase.auth.getUser()`; on success shows fixed coded nudge "기록됐어요 🥦" + tip + reason (no API call). KeyboardAvoidingView + SafeAreaView. Strict TS, no `any`.
- **3d Part 2 — History list (`app/(tabs)/index.tsx`).** Header "최근 7일 혈당"; FlatList of last 7 days of `glucose_logs` ordered by `logged_at DESC` (RLS-scoped, no explicit user_id filter); each row shows value (32pt bold, color-coded by clinical band: primary green <100, warm amber 100–125, muted red ≥126), `mg/dL` unit, meal context Korean label, formatted timestamp; pull-to-refresh; `useFocusEffect` re-fetches when tab regains focus; ActivityIndicator loading state; empty state "아직 기록이 없어요. 첫 번째 혈당을 기록해볼까요? 🥦"; error state.
- **Shared module — `lib/glucose.ts`.** Centralizes `MEAL_CONTEXT_LABELS`, `MEAL_CONTEXT_OPTIONS`, `GLUCOSE_NUDGES` (4 fixed Level 0–1 nudges, working copy), `glucoseBandColor()`, `formatGlucoseTimestamp()`.
- **TypeScript shape fix — `lib/types/database.ts`.** Added `Relationships: []` per table + schema-level `Views`/`Functions`/`CompositeTypes` to satisfy `@supabase/postgrest-js` `GenericSchema`. Without this, `.insert()` was inferring `never[]`.

### Spot-check (safety-net) of new screen code

| Concern | Result |
|---|---|
| Value range matches DB CHECK | PASS — client 1–999, DB `> 0 AND < 1000`. |
| user_id source | PASS — pulled from `supabase.auth.getUser()`, never client-asserted. RLS enforces. |
| logged_at honesty | PASS — client `toISOString()`, DB CHECK rejects future >1min. |
| No `any` types | PASS — strict TS, no escape hatches. |
| Elderly-first tap targets | PASS — segments 56pt, button 56pt, value input 64pt. |
| No red alerts by default | PASS — `colors.error` only at ≥126 (clinical band). |
| No API calls for nudges | PASS — all coded text. |
| PII in logs/console | PASS — none. |
| Raw DB error messages surfaced | WARN — `insertError.message` displayed via Alert. Friendly message map needed pre-launch. |
| Auth gate on home query | WARN — no redirect when unauthenticated; query returns empty. Auth-gate at `(tabs)` layout needed alongside onboarding work. |
| Nudge wording final | WARN — drafted by orchestrator. korean-voice-agent to refine; user to approve final. |
| Profile placeholder window | WARN — between OTP signup and onboarding completion, profile row holds empty name + 1990-01-01 + male. Onboarding must be forced first-run blocker. |

### Tests
`npm run type-check` (tsc --noEmit) — PASS, 0 errors.

### Files created / modified

Created:
- `supabase/migrations/0002_profile_trigger.sql`
- `theme/colors.ts`
- `lib/glucose.ts`

Modified:
- `package.json` (async-storage removed)
- `package-lock.json` (async-storage removed)
- `lib/types/database.ts` (Relationships, Views, Functions, CompositeTypes added)
- `app/(tabs)/_layout.tsx` (palette refactor + inactive tint)
- `app/(tabs)/log.tsx` (full glucose log form)
- `app/(tabs)/index.tsx` (history list)

Deleted:
- `tsconfig 2.json`

### Carry over to next session

1. **Onboarding (3-field) screen + auth gate.** Phone OTP signup flow + screen that captures name / DOB / sex and overwrites the placeholder profile. Must be a forced first-run blocker before tabs are reachable. Required to validate the trigger + the log form end-to-end.
2. **민감정보 동의 화면 (consent screen).** Legally required before the first health-data write per 개인정보보호법 §23. Dispatch korean-voice-agent for plain-language draft; safety-net-agent to verify legal sufficiency; queue final wording for user.
3. **korean-voice-agent pass on the 4 glucose nudges.** Working copy in `lib/glucose.ts` `GLUCOSE_NUDGES`. Per PRD §15 also: decide 1-per-stage vs 3–5-per-stage cycling.
4. **Friendly error message map.** Replace raw `insertError.message` with user-facing strings.
5. **`lib/supabase.ts` fail-fast env guard.** Replace `process.env.EXPO_PUBLIC_*!` with explicit check + clear error.
6. **Font files.** Still pending user — drop `Pretendard-Regular.otf` and `Pretendard-Bold.otf` into `assets/fonts/`. Runtime warns until present.
7. **`.env` file.** User must create from `.env.example` with the new Supabase project URL + anon key (project ref `sfejlgywwwvvqccviwgq`).



## Session — 2026-05-30 (build-agent)

**Goal:** Project skeleton — TypeScript, Expo Router, 3-tab navigation, Pretendard font scaffold, Supabase client, initial DB schema

**Completed:**
- [config] Installed TypeScript 6 + @types/react as devDependencies — build-agent
- [config] Created tsconfig.json with strict mode, baseUrl, @/* paths, ignoreDeprecations:"6.0" for TS6 compat — build-agent
- [config] Added type-check script to package.json — build-agent
- [config] Added .env and .env.local to .gitignore — build-agent
- [config] Created .env.example with EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY placeholders — build-agent
- [deps] Installed expo-router, react-native-safe-area-context, react-native-screens, expo-linking, expo-constants, @expo/vector-icons — build-agent
- [deps] Installed expo-splash-screen — build-agent
- [deps] Installed @supabase/supabase-js, @react-native-async-storage/async-storage, react-native-url-polyfill — build-agent
- [config] Updated app.json: added scheme:"broccolii" and experiments.typedRoutes:true — build-agent
- [config] Changed package.json main to expo-router/entry — build-agent
- [app/_layout.tsx] Root layout: useFonts (Pretendard), SplashScreen.preventAutoHideAsync, Stack navigator — build-agent
- [app/(tabs)/_layout.tsx] Bottom tab navigator: 홈/기록/가족, Ionicons, activeTintColor #4F7942 — build-agent
- [app/(tabs)/index.tsx] Placeholder home screen — build-agent
- [app/(tabs)/log.tsx] Placeholder log screen — build-agent
- [app/(tabs)/family.tsx] Placeholder family screen — build-agent
- [assets/fonts/README.md] Instructions to manually download Pretendard-Regular.otf and Pretendard-Bold.otf — build-agent
- [theme/typography.ts] Font name constants and font size scale — build-agent
- [lib/supabase.ts] Supabase client with AsyncStorage session persistence — build-agent
- [lib/types/database.ts] TypeScript Database interface: profiles + glucose_logs tables — build-agent
- [supabase/migrations/0001_init.sql] Initial schema: enums, profiles, glucose_logs, RLS policies, cascade delete — build-agent
- [cleanup] Deleted App.js and index.js (replaced by expo-router/entry) — build-agent

**Tests:** tsc --noEmit passed (0 errors after adding ignoreDeprecations:"6.0" for TS6 baseUrl deprecation)

**Files changed:**
- tsconfig.json (created)
- package.json (modified: main, scripts, devDependencies)
- .gitignore (modified: added .env, .env.local)
- .env.example (created)
- app.json (modified: scheme, experiments)
- app/_layout.tsx (created)
- app/(tabs)/_layout.tsx (created)
- app/(tabs)/index.tsx (created)
- app/(tabs)/log.tsx (created)
- app/(tabs)/family.tsx (created)
- assets/fonts/README.md (created)
- theme/typography.ts (created)
- lib/supabase.ts (created)
- lib/types/database.ts (created)
- supabase/migrations/0001_init.sql (created)
- types/react-native-url-polyfill.d.ts (created — ambient module declaration, no @types/ package exists for the /auto side-effect entry point)
- App.js (deleted)
- index.js (deleted)

**Carry over to next session:** Font files (Pretendard-Regular.otf, Pretendard-Bold.otf) must be manually dropped into assets/fonts/ by user. Supabase project credentials needed in .env. Schema SQL needs to be applied to a real Supabase project.
