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

*(No open graduation candidates — all 5 from 2026-05-31 review have been graduated to PRD v0.7.)*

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

### ✅ ANSWERED — PRD graduation candidate: 14세 self-onboarding floor

**Resolution:** Graduated to PRD v0.7 §3 under "Managed Profiles: Children". Wording: "Self-onboarding requires the user to be at least 14 years old (per 개인정보보호법 §22조의2). Users under 14 cannot create their own account; their health records are managed by a parent or guardian via the sub-profile feature (§6.5)."

**Resolved:** 2026-05-31 by prd-curator. Applied in PRD v0.7.

### ✅ ANSWERED — PRD graduation candidate: 3-checkbox consent structure with `consented_at`

**Resolution:** Graduated to PRD v0.7 §6.4 as a new "Consent screen structure" subsection after the Privacy & legal bullet list. Three required checkboxes (개인정보, 민감정보(건강정보), 서비스 이용약관) with `consented_at` timestamp on profiles row gating all health features.

**Resolved:** 2026-05-31 by prd-curator. Applied in PRD v0.7.

### ✅ ANSWERED — PRD graduation candidate: First-run routing priority state machine

**Resolution:** Graduated to PRD v0.7 §6.1 as a "First-run routing priority" block after the auth feature table. 4-step fail-closed sequence: unauthenticated → consent → onboarding → tabs. Auth state listener re-evaluates on every state change.

**Resolved:** 2026-05-31 by prd-curator. Applied in PRD v0.7.

### ✅ ANSWERED — PRD graduation candidate: Friendly error copy as product principle

**Resolution:** Graduated to PRD v0.7 §5.1 ("Nudge, don't alarm") as an appended paragraph. Principle: never surface raw, English, or clinical error text; every user-facing error goes through a Korean friendly-copy map.

**Resolved:** 2026-05-31 by prd-curator. Applied in PRD v0.7.

### ✅ ANSWERED — PRD graduation candidate: Phone OTP exclusivity

**Resolution:** Graduated to PRD v0.7 §6.1 as a "Phone OTP exclusivity" paragraph before the routing priority block. Phone OTP is the sole auth method for MVP; no email, password, or social login.

**Resolved:** 2026-05-31 by prd-curator. Applied in PRD v0.7.
