# B006 — Learner lesson block wire contract (increment 1)

FR-LEARN-03 / B006; depends on B005. The integrated product specification requires structured blocks, no private teacher notes in learner responses, and explicit preview or enrollment access.

This increment defines a pure TypeScript DTO parser for a future allowlisted database projection. The version 1 contract supports text, one C++/Python snippet, and callout; text is plain escaped text, never trusted HTML. It enforces exact keys, UUIDs, sibling positions, version/audience, bounded strings and JSON bytes, and fails closed on invalid, duplicated or cross-lesson rows. The list cap of 200 is a proposed initial technical limit, not a product-wide approved limit. No API or UI is wired to this parser yet.

Next increment: add an explicit lesson preview flag defaulting to false, a public block table with RLS requiring published lesson/module/course plus preview, strict payload constraints matching the DTO, and a separate non-exposed private teacher-note table. No enrollment access until an independently tested authorization model exists. Rich-text formatting, quiz, media, diagram, visualizer, problem references and editor support remain deferred. The parser validates shape only; it cannot authorize reads or sanitize arbitrary HTML. Render strings as escaped text. Do not reuse privileged data or Demo role state for real authorization.

The schema proposal was not applied; no B006 relations exist in Development. This increment adds seven unit cases; CI results must be checked. Follow the milestone release policy. No production update for this partial slice.
