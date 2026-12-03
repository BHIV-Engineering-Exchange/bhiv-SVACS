# BHIV × SEVA Defence Convergence Quest — Integration Blockers and Questions

**Work Package:** Integration Coordination  
**Lead / Owner:** Rukayya Ansari  
**Date of Audit:** November 04, 2026 (Consolidated Stakeholder Evidence: November 26, 2026; Phase BIQOS-01/02/04: December 1, 2026; Phase TANTRA-01/02: December 3, 2026)  
**Audited Target Workspace:** `C:\Users\rukka\OneDrive\Desktop\Rukayya\Seva\bhiv-SVACS`  
**Governing Directive:** `BHIV_SEVA_Defence_Convergence_Quest_Individual_Tasks.pdf`

---

## 1. Executive Summary

This document consolidates all critical technical blockers, interface ambiguities, and coordination questions required to progress the integration across **SVACS**, **Signals Corps/C5SIR**, and **BIQOS**.

Each item specifies:
1. **Target Stakeholder**: Assigned role from the Quest Brief or stakeholder clarification.
2. **Specific Information Needed**: Concrete data, specification, deployment status, or architectural decision.
3. **Operational Justification**: Why this information is strictly necessary.
4. **Integration Impact**: Consequences if unresolved.
5. **Concrete Next Action**: Accountable next step and coordination responsibility.

---

## 2. Blockers and Questions by Stakeholder

### 2.1 SVACS Domain Owners (Ankita / Nupur Gavane / Vijay Dhawan)

#### BLK-SVACS-01: Trace ID vs Replay ID Reconciliation
- **Responsible Owner:** Ankita (SVACS Runtime & Trace Design) & Vijay Dhawan (ML/CV)
- **Information Needed:** Canonical decision on unifying the HTTP-layer `trace_id` and the orchestrator `replay_id` in `backend/app/main.py`.
- **Why Required:** Currently, `POST /intelligence/image` generates `trace_id` for the HTTP response, while `vision_orchestrator.py` generates a separate `replay_id` saved to `contract.json`, `metadata.json`, and passed to Bucket. TANTRA-01 (`2026-12-03`) confirmed `bhiv-main-TANTRA` propagates `trace_id`, `execution_id`, and `cet_hash` (`sha256(trace_id + ':' + execution_id)`), with **zero** `correlation_id` or `replay_id` fields across both `BHIV-BIQOS` and `bhiv-main-TANTRA`.
- **Integration Impact:** Downstream systems (TANTRA SDK, Bucket audit, State Engine) cannot reliably correlate vision analysis with subsequent state events using a single trace identifier.
- **Next Action:** Ankita to confirm whether `vision_orchestrator.process_bytes()` should accept an optional `trace_id: Optional[str] = None` parameter so the API layer's ID is used universally.
- **Target Window:** Hour 0–4 baseline checkpoint.

#### BLK-SVACS-02: Portable Replay Directory Path
- **Responsible Owner:** Vijay Dhawan (Backend Maintainer) & Rayyan (DevOps)
- **Information Needed:** Confirmation on migrating `REPLAY_STORAGE_DIR` in `backend/app/core/config.py#L38` (currently `os.getenv("REPLAY_STORAGE_DIR", "/tmp/svacs_replays")`, superseding earlier `C:\tmp\svacs_replays` audit note) to a persistent project-relative default or confirmed deployment env configuration.
- **Why Required:** Ephemeral `/tmp/svacs_replays` storage does not persist across container restarts or fresh clean-clone reproducibility runs unless `REPLAY_STORAGE_DIR` is explicitly configured for Gate 6.
- **Integration Impact:** Harsha and Rayyan require predictable replay artifact locations across clean test environments to satisfy Gate 6.
- **Next Action:** Rayyan and Vijay to confirm deployment `REPLAY_STORAGE_DIR` setting (default `/tmp/svacs_replays` vs project-relative `os.path.join(ROOT, "replays")`).
- **Target Window:** Hour 4–24.

---

### 2.2 Signals Corps / C5SIR Domain Owner (Harsha / Sakshi Thakur / Domain Lead TBD)

#### BLK-C5SIR-01: Clarified Repository Intake Scope & Domain Authority Appointment
- **Responsible Owner:** Signals Corps Domain Lead (To be appointed by Shivam Pal), Harsha (Architecture Authority) & Sakshi Thakur
- **Information Needed:** Harsha clarified the Signals Corps C5SIR repository as `Cyberguru-585/Full-tantra-constitutional-convergence.git`, with Sakshi Thakur reported working on this repository. Specific requirements needed: official appointment of the domain lead, active interface schema/contract, communication channel, and sandbox credentials. **BIQOS-01 Cross-Check (`2026-12-01`):** Whole-repository read-only scan of `BHIV-BIQOS` confirmed **zero references (`NOT FOUND`)** to `C5SIR` or `Cyberguru-585` and zero Signals Corps integration endpoints.
- **Why Required:** Task Card K explicitly mandates an approved interface outline. Names marked "TBD/confirm" cannot be assumed to be available. (Historical boundary: earlier agricultural-repository audit findings for `bhiv-c5sir` apply only historically to that repository and do not apply automatically to `Cyberguru-585`).
- **Integration Impact:** **CRITICAL BLOCKER (`NOT FOUND / BLOCKED`)**. Zero C5SIR integration exists in `BHIV-BIQOS`, and without confirmed technical ownership, schemas, and sandbox access in `Cyberguru-585`, live telemetry integration cannot proceed.
- **Next Action:** Shivam Pal (Delivery Commander) to confirm named domain authority; Rukayya Ansari to transmit Integration Intake Questionnaire and coordinate schema review with Sakshi Thakur.
- **Target Window:** Hour 0–4 checkpoint.

#### BLK-C5SIR-02: Non-Sensitive Signal Specification & Data Boundary
- **Responsible Owner:** Signals Corps Domain Lead & Ansh Gupta (Governance)
- **Information Needed:** Interface schema, transport protocol (REST, gRPC, WebSocket), telemetry format (frequency, bandwidth, framing), and non-sensitive sample datasets for `Cyberguru-585/Full-tantra-constitutional-convergence.git`.
- **Why Required:** Quest boundary strictly prohibits unapproved or classified data. The integration team requires approved development data.
- **Integration Impact:** No adapter can be implemented by SVACS or BIQOS or verified by QA.
- **Next Action:** Rukayya Ansari to transmit the Integration Intake Questionnaire upon domain owner confirmation.
- **Target Window:** Hour 4–24.

---

### 2.3 BIQOS / Technical Governance Owner (Harsha / Raj & Aryan)

#### BLK-BIQOS-01: TANTRA SDK Distribution, Auth/Replay Gaps, Branch Divergence & Missing SVACS Contracts
- **Responsible Owner:** Harsha (Architecture Authority), Raj (`@praj33`, BIQOS P0/Slice 1 Lead) & Aryan / Rajaryan Verma (TANTRA Execution in CLO docs); Siddhesh Narkar (VAJRA / TANTRA-associated); Ranjit Patil (TANTRA Gated Bridge)
- **Information Needed (Grounded in BIQOS-01 Audit `2026-12-01` & TANTRA-01 Audit `2026-12-03`):**
  1. **Zero SVACS / Maritime Contracts in `BHIV-BIQOS` & `bhiv-main-TANTRA` (`NOT FOUND`):** Both `praj33/BHIV-BIQOS` and `BHIV-Engineering-Exchange/bhiv-main-TANTRA-Gated-Bridge-Infrastructure` contain zero SVACS endpoints and zero maritime/vessel/acoustic contracts (`Capability_Census.json` lists #43/#51/#74 `deployed: false`).
  2. **Missing Distributable TANTRA SDK & KSML Artifacts (`NOT FOUND`):** Neither repo distributes a PyPI/npm TANTRA SDK wheel or KSML schema (`0` hits for `ksml`). In `bhiv-main-TANTRA`, `services/sdk/` (`configuration.js`, `logging.js`) contains internal env/log helpers only, `package.json` is a private test runner, `requirements.txt` lists 6 runtime packages, and `'tantra-sdk'` appears only as a principal policy name in `services/sarathi/app.js#L107`.
  3. **`EXECUTION_CONTRACT.md` Found (`POST /run` Payload Match vs Sarathi Auth & Replay Gaps):** `bhiv-main-TANTRA` (`services/execution/EXECUTION_CONTRACT.md` & `app.js#L268-L329`) confirms `POST :3003/run` (and `/execute`) accepts `{ workload, trace_id, execution_id, bridge_signature }`, matching `BHIV-BIQOS` `TantraWorkloadRequest` payload keys. **However:** (a) real TANTRA `:3003` enforces Sarathi JWKS RS256/EdDSA JWTs (`iss: 'tantra-sarathi'`, `aud: 'tantra-bridge'`), whereas `BHIV-BIQOS` only validates `eyJ`/placeholder tokens; (b) `services/execution/app.js` omits `jti_store` replay checks and `cet_hash` enforcement (implemented only in `services/bridge/app.js#L137-L205`), contradicting `execution/app.js#L198` Swagger `"replay detection"` text; (c) `services/execution/swagger.js#L17` hardcodes a stale Render URL (`tantra-gated-bridge-infrastructure.onrender.com`), and no off-localhost `:3003` endpoint is documented (`cicd.yml` deploys via secret `VM_IP`).
  4. **InsightFlow `:3005` Internal Receiver Only (`CONTRACT ONLY`):** TANTRA `services/insightflow/INTEGRATION_CONTRACT.md#L3-L5` states `"No live InsightFlow service exists in this deployment"`; `:3005` (`local_receiver.js`) is an internal JSONL sink (`INSIGHTFLOW_ENABLED=false` default in `.env.example`; enabled in `docker-compose.yml` only on `tantra-bridge`, not `tantra-execution`; `INSIGHTFLOW_ACTIVATION_PROOF.md#L72` wiring note is stale vs `telemetry_emitter.js`).
  5. **Unresolved `master` / `main` Branch Divergence & Historical Certification Gap:** `origin/master` (`a2b0c86b`, `2026-11-04`) uses `masterdb_auth.js` (`/auth/token` password) on `163.128.209.18:30308`; `origin/main` (`e39021f6`, `2026-11-17`, mirrored by `siddhesh/contribution`) uses `sarathi_auth.js` (Sarathi RS256 `aud: 'masterdb'`) on `https://kosha.blackholeinfiverse.com` and disables CI deploy. TANTRA's acceptance reports (`2026-07-04`–`2026-09-29`, commit `32b10a3` / `b671587`) predate Oct–Nov MasterDB/Vajra/Bucket commits (`89ba439c`, `07764f7e`, `a2b0c86b`, `f4c485dc`) and covered `:3000-:3005` only.
  6. **Governance & Cross-System Verification:** `DEC-08` authorizes assessing NIYANTRAN/SHAKTI only; `DEC-09` sole TANTRA accountability remains unassigned; BIQOS tests (`47/47` mocked Vitest, `26/26` in-process Pytest) and TANTRA suites verify local/internal behavior only with zero SVACS or BIQOS–TANTRA live E2E tests.
- **Why Required:** The brief specifies: *"Use TANTRA SDK for approved service discovery/authentication/contracts/traceability; KSML and MDU for approved semantics."* Without distributable SDK coordinates, KSML schemas, authoritative `master` vs `main` branch confirmation, Sarathi JWKS alignment, `:3003` replay enforcement, non-localhost endpoints, and `DEC-09` sign-off, BIQOS–SVACS convergence cannot be implemented or claimed.
- **Integration Impact:** **BLOCKED (`NOT FOUND / BLOCKED`)**. BIQOS–SVACS convergence has zero implemented contracts, zero live governance approvals, and zero cross-system test evidence.
- **Next Action:** Rukayya Ansari to transmit technical brief, BIQOS-01, and TANTRA-01 gap questions to:
  - **Raj:** Confirm target BIQOS/Gated Bridge component for SVACS convergence, `DEC-09` sole vs. joint TANTRA accountability, and required API/SDK schema.
  - **Aryan (Rajaryan Verma) & Ranjit Patil:** Confirm deployed non-localhost Bridge `:3002` / Execution `:3003` host, resolve `:3003` `jti_store` replay-protection gap vs Bridge routing, enforce Sarathi JWKS verification, and clarify InsightFlow `:3005` vs external collector.
  - **Harsha:** Confirm authoritative TANTRA branch (`master` vs `main`), distributable SDK/KSML release plan (`services/sdk/` vs packaged SDK), `DEC-09` ownership sign-off, `DEC-04` SVACS capability seeding, and whether CLO `:8085` has any SVACS scope.
- **Target Window:** Hour 4–24.

#### BLK-BIQOS-02: MasterDB / God's Eye View Ownership & Connection Clearance
- **Responsible Owner:** Upstream Data Authority (Harsha's Team / Central Data) & Shivam Pal (`Kavy` & `Rayyan` cited in `BHIV-BIQOS` for MASTERDB/BCAES/IAM)
- **Information Needed:** Kavy clarified that Kavy leads QCG Integration & UI / quantum gateway runtime on port 8080, and that MasterDB is **NOT** owned by QCG (pointing instead to Harsha's team / Central Data / Pritesh). Meanwhile, `BHIV-BIQOS` (`app/src/services/masterdb.ts`) polls `http://163.128.209.18:30308` read-only via `GET /health`, `/runtime/identity`, `/capabilities` (`401 Bearer required`), and `/bcaes/registries/capability/objects` (`200 OK`, **`0` seeded Slice 1/SVACS objects** per `BLK-01`/`BLK-03`/`BLK-04`), while MDU Parakosha connectivity and lineage mapping remain blocked (`BLK-02`/`BLK-06`/`DEC-03`/`DEC-10`). **TANTRA-01 (`2026-12-03`)** further revealed unresolved `master` vs `main` MasterDB divergence inside `bhiv-main-TANTRA`: `origin/master` (`a2b0c86b`) defaults `core/app.js#L31` to `http://163.128.209.18:30308` with `/auth/token` password (`masterdb_auth.js`) and prod template `bhiv-masterdb-ingestion-certification.onrender.com`, whereas `origin/main` (`e39021f6`) shifts to `https://kosha.blackholeinfiverse.com` (`/tantra`) using Sarathi RS256 (`sarathi_auth.js`, `aud: 'masterdb'`). Needed: official SVACS data owner clearance, authoritative MasterDB URL & auth method (`master` `:30308` password vs `main` `kosha` Sarathi RS256), capability seeding (`DEC-04`), and MDU Parakosha schema alignment.
- **Why Required:** Brief Section 4 mandates: *"MasterDB/God's Eye View/other store: exact location, owner, access permission, dataset inventory, freshness and provenance. Availability must be confirmed, not inferred from product names."*
- **Integration Impact:** **BLOCKED**. Zero Slice 1 or SVACS capabilities are seeded in MASTERDB, `/capabilities` rejects unauthenticated reads (`401`), and SVACS relies solely on local static `vessel_registry.json`.
- **Next Action:** Rukayya Ansari to coordinate with Harsha, Pritesh, and Rayyan for MasterDB credentials, capability seeding, and MDU Parakosha clearance; if uncleared within 24 hours, Shivam Pal to formally freeze SVACS fallback to static `vessel_registry.json`.
- **Target Window:** Hour 0–4 checkpoint.

---

### 2.4 Architecture Authority & Independent Acceptance (Harsha)

#### BLK-ARCH-01: Backend Architecture Duality & Single Demonstrator Build
- **Responsible Owner:** Harsha (Architecture Authority) & Rayyan (DevOps)
- **Information Needed:** Architectural sign-off on consolidating `backend/app/main.py` and `frontend/services/api/main_api.py`.
- **Why Required:** `backend/app/main.py` handles the vision runtime but stubs out pipeline telemetry (signals, perception, intelligence, alerts). `frontend/services/api/main_api.py` handles historical log streaming but proxies images to a stale ngrok URL.
- **Integration Impact:** The Vite UI either has a working vision tab with blank telemetry pages, or working telemetry pages with broken image uploads. Violates the core objective: *"Deliver one coherent, working demonstrator rather than separate products stitched together."*
- **Next Action:** Harsha to approve merging vision orchestrator endpoints into `main_api.py` (or extending `backend/app/main.py` with real pipeline state).
- **Target Window:** Hour 4–24.

#### BLK-ARCH-02: Primary Demonstrator Scope Freeze
- **Responsible Owner:** Harsha & Shivam Pal
- **Information Needed:** Formal approval of the frozen minimum demonstrator scope: "Maritime Component Traceability and Surveillance Lifecycle Intelligence".
- **Why Required:** Stage 0 gate requires: *"Shared workspace, source/repository inventory, current-state register, scope freeze... Gate: baseline approved; no assumed integration."*
- **Integration Impact:** Prevents drift into unachievable autonomy or robotics tracks (Stage 5).
- **Next Action:** Record formal scope freeze in `integration_decision_log.md` (DEC-INT-001).
- **Target Window:** Hour 0–4.

---

### 2.5 Delivery Lead (Shivam Pal)

#### BLK-DEL-01: Cross-Team Dependency Assignment & Unblocking
- **Responsible Owner:** Shivam Pal (Delivery Commander)
- **Information Needed:** Assignment of named owners for unassigned dependencies (Signals Corps lead, MasterDB owner, Samachar integration contact).
- **Why Required:** The brief requires: *"Every unresolved dependency has an owner and status."*
- **Integration Impact:** Work cannot proceed across team boundaries without clear ownership.
- **Next Action:** Shivam Pal to publish the daily checkpoint owner register with named individuals for all blocked tracks.
- **Target Window:** Daily 15-minute checkpoint.

#### BLK-DEL-02: SEVA Submission Claim Verification
- **Responsible Owner:** Shivam Pal & Ansh Gupta
- **Information Needed:** Review of SEVA form draft wording against the Integration Matrix.
- **Why Required:** Mandatory release gate: *"SEVA application claims match recorded evidence; no unverified production, certification or procurement claims."*
- **Integration Impact:** Prevents non-compliant submission claims.
- **Next Action:** Rukayya Ansari to provide the completed `integration_matrix.csv` to Shivam and Ansh for line-by-line verification.
- **Target Window:** Hour 48–72.

---

### 2.6 DevOps, CI/CD & Deployment (Rayyan / Alay / Siddhesh / Nupur)

#### BLK-OPS-01: Bucket VM Service & SVACS Configuration Blocker
- **Responsible Owner:** Siddhesh Narkar (Service Owner), Alay (Deployment Owner), Rayyan (DevOps), Nupur Gavane (SVACS Configuration)
- **Information Needed:**
  1. **VM Status & Health:** BUCKET_URL=`http://163.128.209.18:8012`, Health endpoint `/health` (full URL: `http://163.128.209.18:8012/health`). Alay reported service running and healthy on VM.
  2. **MongoDB Test Evidence:** Database `workflow_ai`, Collection `audit_logs`, Latest shared artifact ID `58131ebc-8a66-447b-a700-83e8a9d2f2b2`, Requester `niyantran`, Integration `bucket_storage`, Status `success`, Immutable `true`, Timestamp `2026-09-20T01:01:18.846Z`, Hash `6c14027d86ac9f1d154ffed0c6c615ab84125f32fb8a2e603fb4862a475a3bfc`.
  3. **Test Evidence Limitation:** Latest reported test `tests/test_cors_configuration.py` (1 passed, 2 warnings, 10.20s on 2026-11-26). Distinctly limited to CORS check; does NOT verify artifact upload/retrieval or cross-system E2E execution.
  4. **CRITICAL BLOCKER — SVACS Deployment & Configuration:** SVACS is not yet deployed on the VM and still points to the old Bucket Render endpoint in its configuration. Nupur has been asked to update the Bucket endpoint to `http://163.128.209.18:8012` and inspect other hardcoded Render references. Nupur's completion, code changes, commit, and VM deployment are **NOT YET CONFIRMED**. *(TANTRA-01 `2026-12-03`: `bhiv-main-TANTRA` `services/bucket/app.js` uses a standalone local SQLite `:3004` `POST /store` + `GET /retrieve/:trace_id/:execution_id` contract, distinct from BHIV Bucket VM `:8012` `/bucket/artifact` MongoDB.)*
- **Why Required:** SVACS cannot write evidence or verify tamper-proof audit trails if pointing to dead Render containers or running off-VM without network routing.
- **Integration Impact:** **CRITICAL BLOCKER**. Cross-system SVACS-to-Bucket E2E verification is completely blocked until Nupur completes the configuration update and SVACS is deployed on the VM.
- **Next Action:** Rukayya Ansari (Coordination Lead) to track Nupur's configuration update confirmation and commit SHA; coordinate with Alay for SVACS VM deployment; schedule live contract re-test.
- **Target Window:** Immediate / Hour 4–24.

#### BLK-OPS-02: Reproducible Environment & Service Orchestration
- **Responsible Owner:** Rayyan
- **Information Needed:** Single repeatable startup script (e.g. `run-demonstrator.cmd` or `docker-compose.yml`) that starts backend, frontend, and local dependencies with verified health checks.
- **Why Required:** Handover package mandates a reproducible deployment bundle and runbook.
- **Integration Impact:** Testing and independent reproduction by Harsha is blocked if services must be manually stitched together.
- **Next Action:** Rayyan to integrate backend and frontend startup into a validated runbook.
- **Target Window:** Hour 24–48.

---

### 2.7 QA & Evidence Verification (Mohit Sharma)

#### BLK-QA-01: Acceptance Checklist & Negative Test Execution
- **Responsible Owner:** Mohit Sharma (QA)
- **Information Needed:** Execution schedule and test plan for negative paths (malformed image, corrupted UUID, offline bucket, timeout).
- **Why Required:** Acceptance scorecard allocates 10% to testing and recovery (positive/negative tests, retry/timeout, recovery results).
- **Integration Impact:** Defect severity cannot be assessed without negative testing.
- **Next Action:** Mohit to execute test cases derived from `contract_test_status.md` and report pass/fail evidence.
- **Target Window:** Hour 24–48.

---

### 2.8 Upstream Ingestion & Intelligence Partners (Chandragupta & Sakshi Thakur)

#### BLK-PART-01: Samachar Ingestion Contract (Chandragupta)
- **Responsible Owner:** Chandragupta & Om Patil (Samachar)
- **Information Needed:** OpenAPI specification, schema definition, and active endpoint for Samachar image ingestion.
- **Why Required:** Required chain in brief includes Samachar between Image Ingestion and SVACS.
- **Integration Impact:** Demonstrator must continue using direct client upload workaround until Samachar is connected.
- **Next Action:** Rukayya Ansari to coordinate with Chandragupta for contract alignment.
- **Target Window:** Hour 4–24.

#### BLK-PART-02: PKB-001 Invariant Matrix & Envelope Contract (Sakshi Thakur)
- **Responsible Owner:** Sakshi Thakur (Intelligence Integration & PKB Invariants)
- **Information Needed:** Invariant-to-test matrix, versioned JSON schema, and Niyantran repository location for PKB-001 task workflow. (Invariants 1–3 documented; versioned schema and execution logs for 4 invariant tests pending).
- **Why Required:** Brief Task Card E requires verification of append-only review decision events, single-writer concurrency, and cryptographic envelope validation.
- **Integration Impact:** Cannot claim cryptographic envelope validation or Niyantran integration without Sakshi's repository and test logs.
- **Next Action:** Sakshi Thakur to supply Niyantran repository link, versioned JSON schema, and 4 test execution logs to Integration Coordination.
- **Target Window:** Hour 4–24.
