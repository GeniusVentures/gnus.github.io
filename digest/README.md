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
