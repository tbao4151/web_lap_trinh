# B002 — Trusted role foundation

Status: **Fixed migration SQL verified on Development under rollback; real Auth CI pending at latest revision.** Main baseline a244a8510ae235732f4ce93e311477b7e728d89c; B002 / FR-AUTH-03, product spec v0.2 PR #54. PR #43 real Auth/JWT CI passed at 38370d20783d78176d686925ff3cc8ce0b91a37b ([evidence](https://github.com/tbao4151/web_lap_trinh/actions/runs/47512782336/job/145651613550)). Hosted Development HTTP testing remains separate.

## Design

- `public.user_roles` stores elevated teacher/admin grants only. A verified non-anonymous learner has no elevated grants. Never infer roles from localStorage, Role Switcher, profile, or JWT user_metadata. Verify identity/session before a fresh server-side role lookup. Fail closed if lookup fails.
- RLS and FORCE RLS; no client policies or table privileges. service_role SELECT only on this table; no INSERT/UPDATE/DELETE/TRUNCATE or other mutation privileges. This is not a blanket restriction on the service credential elsewhere. Never expose it to browsers. No role-management RPC or application mutation endpoint. Initial grant/revoke is an explicitly authorized database-operator operation.
- Audit rows are private in `algoacademy_private`. The trigger-only SECURITY DEFINER function is required because FK cascades can execute under the Auth database identity, which is deliberately denied access to the audit schema. It is not an authorization or RPC function: it takes no arguments, checks the exact trigger relation, row/after context and operation, uses fixed pg_catalog search_path and fully qualified relations, and has EXECUTE revoked from PUBLIC, anon, authenticated, service_role and supabase_auth_admin. No schema USAGE or audit table privileges are granted to these roles.
- The function records session_user or the actual SET ROLE context as the database actor rather than claiming an application-admin identity. INSERT/DELETE and permitted provenance nulling are audited atomically. A future role-management endpoint needs independently reviewed application-actor audit, authorization, session revocation checks and retention policy. No initial admin is created.
- Auth user deletion cascades grants; deletion of the grantor nulls the FK. Teacher and admin are separate grants; future resource access also needs class/ownership checks.

## Verification history

- Initial SQL candidate and PostgreSQL CI passed at 4cdde4017f038d22a6ff4ab8080edd9253d1311b.
- At 3c1727c387d47c4b7d268670e13d4d646f8033d5, [Auth CI](https://github.com/tbao4151/web_lap_trinh/actions/runs/47516630025/job/145663512138) generated migration filename `20261205115210_user_roles_foundation.sql` using the pinned CLI and successfully started the stack, but integration failed. Cleanup masked the primary error.
- Reproduced a concrete independent defect on the authorized Development PostgreSQL 17 in a rolled-back transaction, using a synthetic parent table instead of auth.users: a non-owner FK delete caused SQLSTATE 42501 (permission denied for algoacademy_private) in the invoker audit trigger. An attempt to temporarily grant actual auth.users DELETE to service_role was denied by the database owner; no privileges persisted. The synthetic parent reproduced the defect without touching Auth grants.
- Fixed trigger and privilege matrix: ran exact candidate + behavior/structure SQL under rollback on Development, PASS; repeated non-owner FK cascade with synthetic parent, PASS, including audit actor. Verified candidate tables, private schema and probe absent after rollback. No real accounts created or permanent changes.
- Promoted fixed candidate to the actual CLI-generated migration filename above; removed proposal copy. This is not yet an applied hosted migration. Regression CI now includes an explicit synthetic Auth identity cascade test and separate real Auth integration, preserving the original failure even if cleanup fails. CI must use the exact repository migration. No assertion that the previous HTTP failure is fully resolved until new CI succeeds.

## Remaining gates

Verify latest CI, signed JWT/HTTP grant and revoke tests, real Auth deletion, migration ledger and Security Advisor after approved Development application. Managed Development HTTP smoke test is still separate. Auth SSR and application role guards are not implemented. No production, paid resources, schedule changes or main merge. Reconcile management API version with this repo filename before any db push or clean release replay.
