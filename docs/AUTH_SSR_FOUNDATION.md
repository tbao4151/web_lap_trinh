# B003 — Auth SSR foundation (increment 1)

Based on verified main a244a8510ae235732f4ce93e311477b7e728d89c and specification v0.2 (PR #54). Depends on profiles #43 and the trusted role registry #55. At #55 HEAD 39edce2c1171071699f634df0a070920298e9542 both real Auth and SQL CI passed. The exact role migration is applied to authorized Development, management version 20261205121349; no accounts elevated.

This increment adds the independently testable server authorization core. It consumes a verified Auth identity and a fresh role lookup for that exact UID, ignores all user metadata and Demo state, rejects anonymous sessions and malformed/cross-user rows, fails closed on errors, keeps teacher/admin independent, and returns only minimal immutable identity/role data. It does not expose any route, trust a caller-provided identity, or claim browser login is implemented. Resource ownership/class scope remains separate.

## Official SDK dependency gate

The next increment will use pinned @supabase/ssr 0.12.7 and @supabase/supabase-js 2.120.0 (verified stable release tags). Local terminal cannot resolve npm registry DNS. A temporary read-only PR workflow resolves both packages through npm without lifecycle scripts or credentials, producing a public lockfile delta. Review integrity and exact base lockfile SHA256, commit package.json and the npm-generated lock together, and remove the preparation workflow before integration. Do not hand-author missing dependency entries or use an unpinned package. Frontend CI still uses the current unmodified lock at this increment.

## SSR wiring next

Use official createServerClient cookie adapter, verified getUser (not raw getSession) for current identity, fresh server-only role registry query (no public service key, no cache), no-store responses, error-safe cookie refresh, explicit environment opt-in and fail-closed configuration. For sensitive actions also verify session revocation/identity and resource ownership. Test actual Auth-issued cookies, missing/expired/forged sessions, metadata spoof, stale grant after revocation, independent roles, CSRF and no secret leakage on an isolated Supabase stack before enabling real UI. Preserve Demo routes and data until the real account surface is explicitly wired. Never deploy production or change existing schedules/billing.

Tests: npm test includes tests/auth-principal.test.mjs. CI is the source of full typecheck/lint/build results. No hosted credentials are required for this increment.
