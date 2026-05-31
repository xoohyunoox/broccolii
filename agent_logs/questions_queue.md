# Questions Queue

Questions that need your input. The orchestrator queued these because they are **irreversible or strategic** — wrong autonomous answers would cost days of rework.

**Read this every time you check in.** Answer in batch; each answered question unblocks downstream work.

---

## Status legend

- 🔴 **BLOCKING** — work has stopped on at least one track
- 🟡 **PROVISIONAL** — orchestrator picked a temporary assumption; work continues but may need rework if you decide differently
- 🟢 **OPEN** — no current dependency, but needs your input eventually

---

## Template (for each question)

```
### {short title}

**Status:** 🔴 / 🟡 / 🟢

**Question:** {clear single question}

**Why it matters:** {1–2 sentences on strategic / irreversible impact}

**Provisional assumption (if any):** {what work proceeded on, marked clearly}

**Currently blocking:** {what tracks are stuck or going on assumption}

**Logged:** YYYY-MM-DD HH:MM by {agent name}
```

---

<!-- Questions go below this line. Mark them ✅ ANSWERED with your reply when resolved, and move to bottom. -->

## Open

### 🟡 PRD graduation candidate — 14세 미만 self-onboarding gate

**Status:** 🟡 PROVISIONAL (build-agent shipped the gate; PRD does not yet name the floor)

**Question:** Should PRD §3 explicitly state that self-onboarding requires DOB age ≥ 14, with under-14 users handled only via a parent-managed sub-profile (PRD §6.5)? Implementation is live in `app/onboarding/index.tsx` with `AGE_FLOOR = 14`.

**Why it matters:** PIPA §22조의2 boundary. PRD §3 currently says "under 19 are managed profiles" — silent on the legal-floor distinction between 14 and 19. If the floor moves (e.g. user wants under-19 self-onboarding when legal framework arrives), code changes; if PRD's "managed profile" framing changes, even more changes follow.

**Suggested PRD wording:** Add to PRD §3 under "Managed Profiles":
> Self-onboarding requires the user to be at least 14 years old (per 개인정보보호법 §22조의2). Users under 14 cannot create their own account; their health records are managed by a parent or guardian via the sub-profile feature.

**Provisional assumption:** Floor is 14.

**Logged:** 2026-05-31 by orchestrator (prd-curator graduation review).

### 🟡 PRD graduation candidate — Consent screen has 3 separate required checkboxes

**Status:** 🟡 PROVISIONAL

**Question:** PRD §6.4 mentions "A separate, explicit consent screen for health data is legally required — distinct from the standard privacy policy." Implementation crystallizes this into 3 specific checkboxes: 개인정보, 민감정보(건강정보), 서비스 이용약관. Should the PRD say so?

**Why it matters:** The 3-checkbox pattern is now a load-bearing UX commitment — any future feature requiring new consent will inherit this shape (e.g. adding a 4th checkbox for marketing). PRD should anchor it.

**Suggested PRD wording:** Add to PRD §6.4:
> **Consent screen structure:** Three required checkboxes shown together before any health-data write:
> 1. 개인정보 수집·이용 동의 (필수)
> 2. 민감정보(건강정보) 수집·이용 동의 (필수, §23)
> 3. 서비스 이용약관 동의 (필수)
>
> All three must be individually checked. A `consented_at` timestamp is persisted to the user's profile; no health features are accessible until it is non-null.

**Provisional assumption:** This pattern stays; copy refinements only.

**Logged:** 2026-05-31 by orchestrator (prd-curator graduation review).

### 🟡 PRD graduation candidate — Auth gate routing priorities

**Status:** 🟡 PROVISIONAL

**Question:** The app's forced first-run journey is now: signup → consent → onboarding → tabs, with consent fail-closed if profile state can't be read. Should PRD §6.1 explicitly enumerate these 4 states + transitions?

**Why it matters:** Any future feature that adds a forced gate (e.g. lawyer-mandated re-consent on terms update, age re-verification on adult content) inherits this state machine. PRD should anchor the priority order.

**Suggested PRD wording:** Add to PRD §6.1:
> **First-run routing priority** (fail-closed for consent):
> 1. Unauthenticated → phone OTP signup
> 2. Authenticated, no `consented_at` → 민감정보 동의 screen
> 3. Authenticated + consented, profile incomplete → onboarding (name, DOB, sex)
> 4. All complete → tabs
>
> Each gate is forced; the user cannot reach a later step without completing earlier ones. The auth state listener re-evaluates this on every state change.

**Provisional assumption:** Priority order as listed above.

**Logged:** 2026-05-31 by orchestrator (prd-curator graduation review).

### 🟡 PRD graduation candidate — Friendly error copy as a product principle

**Status:** 🟡 PROVISIONAL

**Question:** PRD §5.1 ("nudge, don't alarm") implies but does not state: never show raw English / clinical error messages to users. The build now enforces this via `lib/errors.ts`. Should PRD §5.1 explicitly call out user-facing error copy as part of the principle?

**Why it matters:** Every new screen or background job will eventually surface an error. If the principle is not explicit, future contributors will paste `error.message` into Alerts and undo the discipline.

**Suggested PRD wording:** Append to PRD §5.1 "Nudge, don't alarm":
> Error messages follow the same principle: never surface raw, English, or clinical text. Every error a user might see goes through a Korean friendly-copy map ("잠시 후 다시 시도해주세요" not "Network request failed").

**Provisional assumption:** Principle holds.

**Logged:** 2026-05-31 by orchestrator (prd-curator graduation review).

### 🟡 PRD graduation candidate — Phone OTP only; no fallback auth

**Status:** 🟢 OPEN (not pressing, but worth documenting)

**Question:** PRD §6.1 says "Phone number login | OTP via SMS." Implementation went further: no email fallback, no recovery via email, no social. Should PRD make the *exclusivity* explicit so we don't drift later?

**Why it matters:** Phone-only is a security and elderly-UX choice ("simpler is safer"). If a future PM proposes "add Apple/Google login," it should be a debated PRD change, not a quiet drop-in.

**Suggested PRD wording:** Tighten PRD §6.1:
> **Phone OTP is the sole authentication method for MVP.** No email, password, or social login. Account recovery is via re-verification of the same phone number. This intentional simplicity matches the elderly-first UX and reduces credential surface area.

**Logged:** 2026-05-31 by orchestrator (prd-curator graduation review).

---

### ✅ ANSWERED — Final wording of 4 glucose nudges (Level 0–1, one per meal context)

**Status:** ✅ ANSWERED (Session 3 brief: "Glucose nudges: ACCEPTED as v0. Do not refine.")

**Resolution:** The 4 working nudges in `lib/glucose.ts` are accepted as v0. korean-voice-agent will not iterate on these.

**Logged:** 2026-05-31 by orchestrator. Resolved 2026-05-31.

### ✅ ANSWERED — Onboarding-as-blocking-step pattern (forced first-run gate)

**Status:** ✅ ANSWERED (Session 3 brief: "Onboarding pattern: CONFIRMED — forced first-run blocking step before tabs.")

**Resolution:** Implemented as a forced first-run blocking step at the root stack level. `app/_layout.tsx` gates routing via `resolveCurrentRoute()` in `lib/auth.ts`. Onboarding lives outside `(tabs)` group; profile completion (`name.trim().length > 0`) is the unblock signal.

**Logged:** 2026-05-31 by orchestrator. Resolved 2026-05-31.

### ✅ ANSWERED — Pretendard font file source & license confirmation

**Status:** ✅ ANSWERED

**Resolution (2026-05-30, build-agent):** Scaffold built. `assets/fonts/README.md` instructs the user to download `Pretendard-Regular.otf` and `Pretendard-Bold.otf` from https://github.com/orioncactus/pretendard/releases. The `useFonts` hook in `app/_layout.tsx` is wired up; runtime will warn until files are present. OFL license attribution deferred to "About / Data sources" screen (a future task for the korean-voice-agent). No blocking action required.

**Logged:** 2026-05-30 by orchestrator. Resolved by build-agent 2026-05-30.

### ✅ ANSWERED — Supabase project credentials

**Status:** ✅ ANSWERED

**Resolution (2026-05-30, build-agent):** `.env.example` created. `lib/supabase.ts` and `lib/types/database.ts` and `supabase/migrations/0001_init.sql` all built and type-checked clean. User must: (1) create a Supabase project, (2) copy `.env.example` to `.env` and fill in real URL + anon key, (3) apply `supabase/migrations/0001_init.sql` via the Supabase SQL editor. No code changes needed once credentials are provided.

**Logged:** 2026-05-30 by orchestrator. Resolved by build-agent 2026-05-30.

### Bottom tab labels in Korean — final wording for Log + Family

**Status:** 🟡 PROVISIONAL

**Question:** What should the Korean labels for the 3 bottom tabs be? Proposed: 홈 / 기록 / 가족. PRD §15 lists "navigation structure" as a To Be Decided item.

**Why it matters:** Tab labels are strategic user-facing copy — they define how users mentally model the app.

**Provisional assumption (if any):** Using 홈 / 기록 / 가족 as placeholders per spec. Implemented in `app/(tabs)/_layout.tsx`. Easy one-line swap when final copy is decided.

**Currently blocking:** Nothing — easy text swap.

**Logged:** 2026-05-30 by orchestrator. Scaffold built by build-agent 2026-05-30 using provisional labels.

## Answered (archive)

(none yet)
