# Course → module → lesson — backend contract and B005 review candidate

**Status:** B005 real Auth/JWT CI passed; exact migration applied to authorized Development and persisted regression passed (2026-12-05). Main baseline f66cc58faecc190fa26f3105b670dc2527c19c3e. Product specification v0.2, FR-PUB-03, B005, TC-01. PR #52 previously contained a design-only contract; this increment implements its read-only metadata slice against the actual `public.cp_courses` table introduced by #53.

## Model and decisions

- `course_modules`: UUID PK, required FK to cp_courses, title, nonnegative position, status, timestamps. Unique course/position.
- `lessons`: UUID PK, required FK to course_modules, module-local slug/title, nonnegative position, status, revision >= 1, timestamps. Unique module/slug and module/position.
- Both support draft/published/archived, default draft (aligned with cp_courses lifecycle and specification; supersedes earlier two-state lesson design). Parent FKs RESTRICT deletion to avoid destroying learning history. Unique position constraints are deferrable initially immediate for transactional reorder. Slugs are module-local; later routes must include module context or stable IDs.
- Public metadata only: no content blocks, teacher notes, enrollment, progress, answer keys, teacher write endpoints or lesson access promises. The future content access gate must separately enforce preview/enrollment and audience. No additional language/commerce scope.

## Security boundary

RLS and FORCE RLS on both public tables, one SELECT policy each, explicit grants. Anon/authenticated see only published module + published course, or published lesson + published module + published course, including direct table requests and nested PostgREST embeds. Archive/draft ancestor hides all descendants immediately. No SECURITY DEFINER helper. All direct writes denied, even for authenticated authors with user-editable metadata; service_role explicitly SELECT-only on these two tables (privileged role can read private metadata; never return unfiltered private rows to browser). Future CMS mutation must use a separately reviewed ownership/role and audited write path, not relax this public policy.

## Validation and release

The exact candidate and regression SQL were executed against the existing owner-authorized Development database in BEGIN/ROLLBACK: PASS, including parent FK and deletion restrictions, position/slug uniqueness, invalid status/position/revision, transactional reorder, RLS/FORCE RLS, full write privilege matrix, guest/A/B visibility, cross-parent write denial, and ancestor visibility. Verified candidate tables absent and zero fixture users/courses after rollback.

CI generates the filename via pinned Supabase CLI in a new unlinked loopback stack, copies exact candidate bytes, applies cp_courses dependency, runs the rollback SQL tests, verifies migration ledger/hash and uses two actual Auth accounts with signed metadata/JWTs for direct and nested HTTP RLS, write denial, ancestor changes and cleanup. No hosted secrets. Promote the reviewed candidate to the CLI-generated migration path only after all checks pass; reconcile management ledger before permanent Development application. Cloud-specific #50 migration has separate validation; this isolated stack is not a full cloud replay.

B005 is now a hosted Development migration, not learner UI integration or a production rollout. Follow [release policy](RELEASE_POLICY.md), batch compatible milestones, keep Free-only and existing schedules unchanged. B006 lesson blocks and course-detail adapters remain subsequent work.

## B005 verified migration promotion
At `91e8624b6a6af7450ddcb5b2d50f13df9739a00f`, [CI](https://github.com/tbao4151/web_lap_trinh/actions/runs/47524104410/job/145686629574) passed SQL, real JWT direct/embedded RLS and fixture cleanup. The exact CLI-generated file `20261205131656_course_modules_lessons_readonly.sql` (SHA-256 ab8db023ceb59a3f126745ffa68a5eb7cbfe09935e4cf447db1d58bc41ed8360) replaces the proposal. Applied the exact SQL to authorized Development, ledger `20261205135055`; persisted regression PASS, zero fixture users/courses/modules/lessons, RLS/FORCE RLS both tables. Advisor only two intentional INFO findings for existing role/audit tables. Do not blindly db push across the differing ledgers. CI now replays the exact repository migration. B006 remains a separate schema and UI gate.
