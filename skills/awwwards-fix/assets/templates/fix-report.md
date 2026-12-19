# Fix Report Template

Fill this before and after editing. Copy the blocks, replace bracketed values, and keep the
report next to the diff or handoff. Write in the user's language.

## Input

```yaml
audit_report: "[path/link to audit report or 'none — explicit request']"
plan: "[Now/Next/Later or prioritized findings excerpt, or 'none']"
findings:
  - id: "[F-1 / finding title]"
    severity: "P0 | P1 | P2"
    evidence: "[selector / file:line / screenshot / measurement]"
    fix_direction: "[one-line repair direction]"
    files: ["[expected files, if known]"]
scope: ["[what is in scope]"]
project_path: "[repo or folder]"
constraints: ["[tokens/system, keep-list, banned remedies, deadline]"]
keep_list: ["[owned choices, chrome, fallbacks to protect]"]
verify: ["[commands/checks to run]"]
design_decision_policy: "ask | smallest"
```

## Output

```yaml
changed_files: ["[file:line ranges]"]
diff_summary: "[one paragraph: what changed and what deliberately did not]"
fixes:
  - finding: "[id]"
    files: ["[file:line]"]
    change: "[what changed]"
    verification: "[command/check + result]"
    evidence_before_after: "[before/after screenshot, scanner diff, test output]"
    status: "Fixed | Left for you | Fixed, not verified"
    residual_risk: "[what could still fail]"
kept: ["[world elements / owned decisions / fallbacks preserved]"]
out_of_scope: ["[issues seen but not touched, or 'none']"]
re_audit:
  dimensions:
    - name: "[dimension]"
      before: 0
      after: 0
      why: "[evidence-backed reason for the delta]"
  delta: "[overall or affected-dimension change, only if justified]"
verification:
  ran: ["[exact command + result]"]
  not_run: ["[check not run + why]"]
report: "[short markdown summary for the user]"
```

## Worked example

```yaml
audit_report: "audit-report.md (now/next/later plan)"
plan: "Now #1–#2"
findings:
  - id: "F-1"
    severity: "P0"
    evidence: "index.html:19 header button has no accessible name; nav toggle is a div"
    fix_direction: "Semantic button with aria-label/aria-expanded and keyboard toggle"
    files: ["index.html", "script.js"]
  - id: "F-2"
    severity: "P1"
    evidence: "styles.css:8,24,43 transition: all; button hover uses scale only"
    fix_direction: "Name transform/opacity properties with tokens; add reduced-motion block"
    files: ["styles.css"]
scope: ["F-1", "F-2 only"]
project_path: "evals/fixtures/generic-landing"
constraints: ["no palette/layout/section-order changes", "keep Nimbus content and existing sections"]
keep_list: ["nav links and CTA labels", "existing section order and copy job"]
verify: ["python3 awwwards_scan.py . --format markdown", "390/1440 before+after screenshots", "keyboard Tab/Enter/Space"]
design_decision_policy: "ask"
```

Result: both findings changed files in scope only; before/after screenshots captured at
390/1440; keyboard check passed; scanner re-run on touched paths; F-1 and F-2 marked `Fixed`,
and a noticed fake-proof finding outside scope left untouched under `out_of_scope` / `Left for
you`; re-audit recomputed only usability and motion with the evidence attached.
