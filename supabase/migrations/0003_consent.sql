-- =============================================================
-- Broccolii — 민감정보(health data) consent timestamp
--
-- Legal basis: 개인정보보호법 제23조 (별도 동의) requires explicit,
-- separate consent before processing 민감정보 (health information).
-- We persist a single timestamp on profiles to gate the app: any user
-- whose consented_at IS NULL must complete the consent screen before
-- any health-data write or read can occur.
--
-- The consent screen captures 3 mandatory checkboxes:
--   1. 개인정보 수집·이용 동의 (필수)
--   2. 민감정보(건강정보) 수집·이용 동의 (필수) — §23
--   3. 서비스 이용약관 동의 (필수)
-- All three must be checked together before consented_at is set.
-- Right to erasure (PIPA §36) is satisfied by ON DELETE CASCADE
-- from auth.users → profiles → all health tables (see 0001_init.sql).
-- =============================================================

ALTER TABLE profiles
  ADD COLUMN consented_at TIMESTAMPTZ;

COMMENT ON COLUMN profiles.consented_at IS
  '민감정보 수집·이용 동의 시점. NULL이면 동의 미완료 — 건강 데이터 처리 금지.';
