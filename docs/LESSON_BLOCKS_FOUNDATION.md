# B006 — Preview lesson blocks and read-only API

FR-LEARN-03 / B006; depends on B005. The earlier seven DTO unit tests passed at e4c182a4c6ec941da32ac24ea01de07f77613e3f. This increment adds schema, SQL regression and a real read-only Next.js API. Neither B006 schema nor the new API has passed CI yet at this revision.

## Access model
- All lesson previews default closed (`lessons.is_preview=false`).
- `public.lesson_blocks` supports text, code (C++/Python only) and callout V1; strict JSON object shape, required strings, exact keys, bounded size, unique sibling position, learner audience only. RLS/FORCE RLS; anon/authenticated SELECT requires preview and published lesson/module/course. No direct writes. No service-role grants on this new table.
- `algoacademy_private.lesson_teacher_notes` is a separate private table, no application grants or policies, RLS/FORCE RLS. Future teacher access needs reviewed resource authorization. No teacher note in the learner DTO.
- Future enrollment, rich formatting, quiz solutions, media, diagram, problem references and editor work remain deferred. Render text as escaped text, never HTML or executed snippet.

## API
`GET /api/v1/learning/preview/:lessonId` is a separate anonymous preview-only pilot. Uses a publishable-key-only, stateless client; no session or elevated key. One embedded PostgREST query returns a published, preview-enabled lesson and its blocks under RLS. A strict DTO parser rejects mismatched IDs, unknown/extra fields, duplicate positions, unsupported kinds and oversized output. Initial response bounds: 200 blocks, 1 MiB encoded DTO. The query asks for 201 child rows to detect overflow. The API returns 404 for closed/hidden/missing lessons, 503 for backend or invalid payload, no-store on every response. No public UI wiring yet.
Feature flag `ALGOACADEMY_REAL_LEARNING` defaults off and refuses Vercel production. Hosted config requires an exact reviewed project reference/URL and a publishable key. Local CI requires explicit loopback mode. This pilot does not open the Development database to production or use Demo role state.

## Validation
The SQL candidate remains in `supabase/proposals/lesson_blocks_preview.sql` until the pinned CLI in CI generates the migration name and validates exact bytes. The existing nested-RLS CI now builds Next.js, replays B002/B004/B005 dependencies plus candidate B006, runs B005 and B006 SQL regressions, verifies migration history, and exercises real Auth JWT/PostgREST and actual Next.js HTTP preview access, closure, ancestor archive and cleanup. No hosted credentials are used. Check latest CI before promotion or any persistent Development apply. No B006 tables have been applied to hosted Development. Release follows the milestone policy; no extra production deploy for this increment.
