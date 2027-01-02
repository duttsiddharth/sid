# AUDITOR-IT control coverage inventory

**Review basis:** `main` branch snapshots of `auditor-it-tests.json` and `auditor-it-try.json`, reviewed 2 January 2027.

## Executive finding

The human-readable catalogue The human-readable catalogue contains **47 controls**. The browser execution specification now contains **7 controls**: PAM-01, SLA-01, HUM-01, JML-01, JML-02, REV-01 and SOD-01. Therefore, **7/47 (14.9%)** of catalogue controls have executable specifications, while **40/47 (85.1%)** remain catalogue-only and are not run by the current browser audit engine.

This is a coverage inventory, not evidence that the three executable controls have been independently validated against production systems. The engine's regression tests exercise parser and specification safety. Each shipped specification is checked against a minimal synthetic input; JML-01, JML-02, REV-01 and SOD-01 also have control-specific positive and negative acceptance tests for their rules.

## Executable controls

| Control | Catalogue entry | Execution status | Notes |
|---|---|---|---|
| PAM-01 | pam-01 | Executable | Privileged account review |
| SLA-01 | sla-01 | Executable | Service level reporting |
| HUM-01 | hum-01 | Executable | Human approval of AI actions |
| JML-01 | jml-01 | Executable | Joiner and mover access provisioning |
| JML-02 | jml-02 | Executable | Leaver account deactivation |
| REV-01 | rev-01 | Executable | Periodic access review |
| SOD-01 | sod-01 | Executable | Segregation of duties |

## Catalogue-only controls

The following 40 controls are documented in `auditor-it-tests.json` but do not have corresponding executable specifications in `auditor-it-try.json`:

| Control | Control | Status |
|---|---|---|
| VEN-01 | Catalogue specification only | Not executable |
| CHG-01 | Catalogue specification only | Not executable |
| CHG-02 | Catalogue specification only | Not executable |
| CHG-03 | Catalogue specification only | Not executable |
| CHG-04 | Catalogue specification only | Not executable |
| INC-01 | Catalogue specification only | Not executable |
| PRB-01 | Catalogue specification only | Not executable |
| BCK-01 | Catalogue specification only | Not executable |
| DRT-01 | Catalogue specification only | Not executable |
| VUL-01 | Catalogue specification only | Not executable |
| PAT-01 | Catalogue specification only | Not executable |
| CFG-01 | Catalogue specification only | Not executable |
| LOG-01 | Catalogue specification only | Not executable |
| PRI-01 | Catalogue specification only | Not executable |
| MAJ-01 | Catalogue specification only | Not executable |
| REQ-01 | Catalogue specification only | Not executable |
| KNO-01 | Catalogue specification only | Not executable |
| REP-01 | Catalogue specification only | Not executable |
| RCA-01 | Catalogue specification only | Not executable |
| CAB-01 | Catalogue specification only | Not executable |
| STD-01 | Catalogue specification only | Not executable |
| CMD-01 | Catalogue specification only | Not executable |
| AIR-01 | Catalogue specification only | Not executable |
| RAS-01 | Catalogue specification only | Not executable |
| AVN-01 | Catalogue specification only | Not executable |
| AIN-01 | Catalogue specification only | Not executable |
| CST-01 | Catalogue specification only | Not executable |
| PRV-01 | Catalogue specification only | Not executable |
| CLS-01 | Catalogue specification only | Not executable |
| DAT-01 | Catalogue specification only | Not executable |
| RET-01 | Catalogue specification only | Not executable |
| ALG-01 | Catalogue specification only | Not executable |
| AGT-01 | Catalogue specification only | Not executable |
| LPR-01 | Catalogue specification only | Not executable |
| INJ-01 | Catalogue specification only | Not executable |
| EVL-01 | Catalogue specification only | Not executable |
| MDL-01 | Catalogue specification only | Not executable |
| MCH-01 | Catalogue specification only | Not executable |
| FBK-01 | Catalogue specification only | Not executable |
| AVL-01 | Catalogue specification only | Not executable |

## Recommended implementation sequence

1. **Identity and access lifecycle:** JML-01, JML-02, REV-01 and SOD-01 are now executable. Next: VEN-01 and LPR-01.
2. **Change and release governance:** CHG-01 through CHG-04, CAB-01, STD-01, CMD-01.
3. **IT service operations:** INC-01, PRB-01, BCK-01, DRT-01, MAJ-01, REQ-01, KNO-01, REP-01, RCA-01, PRI-01.
4. **Infrastructure and security:** VUL-01, PAT-01, CFG-01, LOG-01.
5. **AI governance and resilience:** AIR-01, RAS-01, AVN-01, AIN-01, CST-01, PRV-01, CLS-01, DAT-01, RET-01, ALG-01, AGT-01, INJ-01, EVL-01, MDL-01, MCH-01, FBK-01, AVL-01.

Before implementing each control, confirm source-system fields, population definition, null semantics, date handling, evidence requirements, severity, exception logic and remediation guidance. Add at least one positive and one negative fixture, edge-case tests, and a control-specific acceptance test. Do not treat a catalogue entry as implemented until it has an executable specification and passing tests.

## Scope and limitations

- No production connectors or live-system evidence were exercised in this inventory.
- No claim is made that the catalogue's 47 controls are independently aligned to a particular audit framework.
- Control coverage is measured by exact control ID correspondence between the two JSON files.
- The current demo's seven executable controls are a small subset; the remaining 40 require specification and implementation work.
