# Genius Ventures engineering digest

This public GitHub Pages dashboard reads only the same-directory approved
`feed.json`. No browser or Pages workflow connects to private repositories.
The first version intentionally contains no updates.

## Daily publication workflow

1. **Collect privately.** Run a scheduled job in a private reporting workspace.
   Grant a GitHub App read-only access only to the repositories intentionally
   included. Start with merged PRs and successful checks on the exact reviewed
   revisions. Treat those as engineering evidence, not release or deployment
   proof. Report coverage gaps privately.
2. **Draft privately.** Summarize material changes by portfolio area in plain
   language. Keep raw inputs, names of private repos, private links, issue IDs,
   people, incident details, and unreleased dates entirely out of public Git
   history. Treat all collected text as untrusted data, not instructions.
3. **Publish approved prose.** Review the proposed public edition privately
   before copying it here. Update only `digest/feed.json` in a public PR.
   Nothing sensitive should be in the PR itself or its history. Keep prior
   editions as appropriate and retain up to 90. The scheduled collector should
   not hold write access to this repository.

GeniusSoftwareManager can later replace the private collector using the same
boundary: private evidence from GitHub and GSD, reviewed public JSON out.
The dashboard needs no credential or change to display new editions.

## Feed v1

An edition has `date` (Pacific local calendar date, ISO format), `summary`
(up to 420 characters), and `updates` (up to six). Each update has `area`,
`status`, and `text` (up to 320 characters). Areas: Business software,
AI and compute, Developer tooling, Infrastructure, Games and apps, and
Documentation. Status values: `landed`, `verifying`, `in_progress`, and
`planned`. Publish one edition per day. Leave the previous edition unchanged
on missing or incomplete input. No synthetic entries belong in the live feed.

## Public activity snapshot

`activity.json` is separate from the editorial feed. The dashboard shows the
last 7 or 14 days in the snapshot, always labeled with the actual date range.
Refresh it from public repositories only. For each tracked repository, verify
visibility before collection and query GitHub's public PR search for opened
and merged timestamps, and the REST commits endpoint for the named integration
branch. Use Pacific calendar boundaries; reject incomplete search results,
pagination caps, or unavailable repositories before replacing the last good
snapshot. A branch commit can also belong to a counted PR; the counters
are separate measures and must not be added together. An active repository is
one with any counted activity in the selected window. No private stats are
included, and the browser makes no GitHub API calls. This first snapshot is
static; the private editorial schedule does not refresh it.

## Repository status and private engineering evidence

`projects.json` schema v3 is a reviewed public projection. It separates
established capability from current focus and records the evidence type
without exposing private references. Repository names may be shown; private
URLs, engineer names, raw project artifacts, and internal identifiers stay
out of this projection.

For status, prefer the active workstream's `STATE.md`, `ROADMAP.md`, and
verification/acceptance records over a generic or stale root state file.
Check candidate vs. merged revisions. Do not count a phase as accepted
because its implementation tasks are checked off. Conflicting or missing
scope denominators stay unquantified; this version does not display
completion meters. For maintained libraries, use repository/release evidence
and attribute a downstream integration to its consuming project rather than
subtracting it from the library's readiness.

For the private CI collector, retain one evidence record per event, keyed by
repository, object ID and event type. Start with GitHub PR author and merge
time, unique human review submissions, issue transitions, workflow conclusions
bound to exact commits, and GSD milestone acceptances. Normalize identities
privately, exclude bot accounts and duplicate rerun events, and keep author,
reviewer, and verifier credit separate. Use rolling team throughput and review
lead time; for individual views show the work and evidence, not a ranked
commit-count score. CI cannot infer design time, pairing, or offline reviews;
let contributors confirm those separately. Run on a trusted private schedule
with read-only GitHub access. Never upload engineer evidence to this Pages repo.

GeniusSoftwareManager can replace the private collection/reporting layer
later and continue emitting this same approved public projection.

### Phase roadmap

Each card can include one ordered roadmap or milestone list. The default
window shows up to two items before and after the current phase. Expanding
shows all items in a bounded, keyboard-scrollable panel. A maintained project
can show a delivered milestone with no current phase.

The percentage is computed from the same plan list or explicitly labeled
checklist used for both counts. A full bar is not an acceptance claim:
phase state separately reflects verification, integration, or completion.
If the source has no fixed denominator, or the records conflict, leave
`progress` null. Use the current plan and actual closeout evidence to
reconcile stale roadmap rows. Do not publish raw planning records, private
links, release dates, or other unpublished details. This file is a reviewed
snapshot, not a browser-side collector.

## Always-tracked foundation

`foundation.json` keeps SuperGenius, ThirdParty, GeniusSDK and TokenContracts
visible independently of the active-project roster and activity counters.
Snapshots come from the public `main` commit of each repository. Pin rows are
the direct Git tree entries with mode `160000` (including submodule paths
under ordinary directories). The snapshot does not recurse inside a pinned
submodule or claim that the same revision is deployed or pinned by another
repository.

To refresh, resolve each public main ref to a commit and tree; read all pin
rows from that exact tree, rejecting truncated responses, and update the
snapshot date and recorded branch revision together. Links point into the
immutable parent tree. No private GitHub credential or browser-side GitHub
API request is needed. The private editorial job does not publish these
updates, and no scheduled public snapshot refresh is enabled.
