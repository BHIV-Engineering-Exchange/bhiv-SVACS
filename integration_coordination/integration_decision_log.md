# BHIV × SEVA Defence Convergence Quest — Integration Decision Log

**Work Package:** Integration Coordination  
**Lead / Owner:** Rukayya Ansari  
**Date of Audit:** November 04, 2026 (Consolidated Stakeholder Evidence: November 26, 2026; Phase BIQOS-01/02/04: December 1, 2026; Phase TANTRA-01/02: December 3, 2026)  
**Audited Target Workspace:** `C:\Users\rukka\OneDrive\Desktop\Rukayya\Seva\bhiv-SVACS`  
**Governing Directive:** `BHIV_SEVA_Defence_Convergence_Quest_Individual_Tasks.pdf`

---

## 1. Overview & Policy

This decision log tracks architectural, interface, data boundary, and protocol decisions affecting the integration between **SVACS**, **Signals Corps/C5SIR**, and **BIQOS**.

### Governance Rules:
1. **No Invented Approvals**: Unresolved topics are explicitly labelled `OPEN`, `PENDING CONFIRMATION`, or `PROPOSED / PENDING`.
2. **Evidence Traceability**: Every decision cites explicit repository code, sprint packets, test results, or authenticated stakeholder communications.
3. **Conservative Integration Claims**: Proposed architectures or roadmap items are never recorded as approved implementations without reproducible proof.
4. **Boundary Distinction**: Stakeholder-reported statements and route definitions are recorded as owner-reported evidence; independent live verification on the VM remains pending until executed.

---

## 2. Decision Record Table

| Decision ID | Date | Topic | Decision / Question | Owner | Approval Status | Impact on Integration | Responsible Person |
|---|---|---|---|---|---|---|---|
| **DEC-INT-001** | 2026-11-04 | Primary Demonstrator Use-Case | Begin with component traceability and lifecycle intelligence; keep secure-drone/counter-drone and surveillance as bounded tracks; no autonomous engagement | Shivam Pal & Harsha | **APPROVED (Brief Directive)** | Constrains integration scope to auditable data pipelines and evidence-backed demonstrator; excludes lethal/autonomous actuation | Shivam Pal (Delivery Commander) |
| **DEC-INT-002** | 2026-11-04 | Data Analogue Policy | Non-classified commercial vessel photographs and synthetic acoustic signals must be explicitly labelled as non-military analogues; no dummy military records | Ansh Gupta & Harsha | **APPROVED (Brief Directive)** | Prevents classification violations and fraudulent claims; all models and UI must flag analogue provenance | Ansh Gupta (Governance) |
| **DEC-INT-003** | 2026-08-26 (Cross-Check 2026-12-03) | Trace ID vs Replay ID Divergence | In `backend/app/main.py`, HTTP handler creates `trace_id` while `vision_orchestrator.py` creates `replay_id`. TANTRA-01 verified `bhiv-main-TANTRA` uses `trace_id`, `execution_id`, and `cet_hash` (0 hits for `correlation_id`/`replay_id`). Question: Should SVACS unify into a single canonical UUID4? | Ankita & Harsha | **OPEN** | Dual IDs cause confusion in downstream evidence chains (Bucket and TANTRA); unification ensures single trace continuity | Ankita (SVACS Runtime) / Harsha |
| **DEC-INT-004** | 2026-08-26 | Samachar Ingestion Bypass | Dashboard `Signals.tsx` currently uploads directly to SVACS `/intelligence/image?quick=true`, bypassing Chandragupta's Samachar gateway. Question: How and when should Samachar contract be integrated? | Chandragupta & Harsha | **OPEN** | Prevents parallel pipelines; demonstrator currently runs without upstream Samachar intelligence ingestion | Chandragupta (Samachar Domain Lead) [Coordination: Rukayya Ansari] |
| **DEC-INT-005** | 2026-08-26 (Updated 2026-12-01) | Replay Storage Directory Portability | `backend/app/core/config.py#L38` now uses `REPLAY_STORAGE_DIR` (env-configurable, default `/tmp/svacs_replays`), superseding older Windows `C:\tmp\svacs_replays` path. Question: Should default path migrate to project-relative `backend/replays`? | Rayyan & Vijay Dhawan | **OPEN** | Ephemeral `/tmp/svacs_replays` risk on container restarts; `REPLAY_STORAGE_DIR` env override documented | Rayyan (DevOps) / Vijay Dhawan |
| **DEC-INT-006** | 2026-08-26 (Consolidated 2026-11-26; TANTRA-01 2026-12-03) | Bucket Service Availability, VM Deployment & Route Inventory | BUCKET_URL=`http://163.128.209.18:8012` and `/health` reported healthy on VM by Alay. Service owner: Siddhesh; Deployment owner: Alay. MongoDB audit log evidence confirmed: db `workflow_ai`, coll `audit_logs`, artifact `58131ebc-8a66-447b-a700-83e8a9d2f2b2`. Distinct from TANTRA SQLite `:3004` Bucket (`POST /store`, `bucket.db`). Latest test: `test_cors_configuration.py` passed (2026-11-26). Blocker: SVACS not deployed on VM and still contains old Render URL; endpoint update assigned to Nupur (unconfirmed) | Siddhesh Narkar (Service Owner) & Alay (Deployment Owner) [Coordination: Rukayya Ansari] | **OWNER-REPORTED RESOLVED — SVACS CONFIG UPDATE & VM DEPLOYMENT PENDING** | VM endpoint provided; eliminates Render cold starts once verified. SVACS-to-Bucket E2E verification blocked until SVACS endpoint update and VM deployment are completed | Siddhesh Narkar (Service) / Alay (Deploy) / Nupur Gavane (SVACS Config) |
| **DEC-INT-007** | 2026-08-26 | Backend Architecture Duality | Two backend entrypoints exist: `backend/app/main.py` (Vision runtime) and `frontend/services/api/main_api.py` (Acoustic/Pipeline log reader). Question: Which is canonical for demonstrator? | Harsha & Rayyan | **OPEN** | Vite frontend displays empty stubs on non-image tabs when pointing to `backend/app/main.py`; single unified server needed | Harsha (Architecture Authority) |
| **DEC-INT-008** | 2026-11-04 (Updated 2026-12-01) | Signals Corps / C5SIR Intake Scope & Repository Clarification | Harsha clarified Signals Corps C5SIR repository as `Cyberguru-585/Full-tantra-constitutional-convergence.git`; Sakshi reported working on it. Technical owner, non-sensitive schema, sandbox access, and integration test evidence pending confirmation. BIQOS-01 audit verified zero C5SIR references in `BHIV-BIQOS` | Harsha (Architecture Authority) & Sakshi Thakur [Coordination: Rukayya Ansari] | **NOT FOUND IN BIQOS / BLOCKED — REPOSITORY CLARIFIED** | Identifies target convergence repository; zero C5SIR endpoints/schemas exist in `BHIV-BIQOS`; live integration blocked | Harsha / Sakshi Thakur |
| **DEC-INT-009** | 2026-11-04 (Updated 2026-12-01; TANTRA-01 2026-12-03) | BIQOS & TANTRA SDK Coordination | Harsha confirmed approved integration pending finalization and directed coordination to Raj & Aryan. BIQOS-01 (`praj33/BHIV-BIQOS`) + TANTRA-01 (`BHIV-Engineering-Exchange/bhiv-main-TANTRA-Gated-Bridge-Infrastructure`) verified: `EXECUTION_CONTRACT.md` found (`POST :3003/run` payload compatibility confirmed), **zero SVACS/C5SIR endpoints**, **zero distributable SDK packages/wheels or KSML schemas** (`services/sdk/` internal only), Sarathi JWKS RS256/EdDSA vs BIQOS `eyJ`/placeholder auth mismatch, Execution `:3003` omits `jti_store` replay check (present in Bridge `:3002`), `InsightFlow :3005` is an internal JSONL sink (no external collector), and unresolved `master` (`a2b0c86b`, `:30308` password) vs `main` (`e39021f6`, `kosha` RS256) branch divergence; `DEC-09` sole accountability unassigned | Harsha (Architecture Authority), Raj (`@praj33`) & Aryan / Rajaryan Verma [Coordination: Rukayya Ansari] | **NOT FOUND (SVACS/SDK) / PENDING — AWAITING FINALIZATION (Directed to Raj & Aryan)** | TANTRA discovery `GET` (`:30308`) strictly separated from CLO & Gated Bridge execution (`:8085`/`:3002`/`:3003`); BIQOS–SVACS convergence remains unimplemented and unapproved | Harsha (Architecture) / Raj & Aryan (BIQOS Integration) |
| **DEC-INT-010** | 2026-11-04 (Clarification: Date not provided) | PKB-001 Core Governed Task Engine Invariants | Sakshi Thakur provided PKB-001 specification baseline defining 3 mandatory invariants (append-only journaling, single-writer concurrency, cryptographic envelopes). Complete versioned API schema not provided | Sakshi Thakur (PKB Task Engine Lead) & Harsha (Architecture Authority) [Coordination: Rukayya Ansari] | **REQUIREMENTS DOCUMENTED — IMPLEMENTATION / RUNTIME VERIFICATION / FORMAL APPROVAL PENDING** | Governs review decision event auditability, concurrency, and cryptographic integrity; pending Niyantran repository inspection, runtime tests, and formal approval | Sakshi Thakur (Specification Lead) / Harsha (Approval Authority) |
| **DEC-INT-011** | 2026-08-26 | Quick Mode OCR Skipping (`?quick=true`) | In `POST /intelligence/image?quick=true`, EasyOCR is skipped to optimize latency (<1s vs 15-45s). Resulting replay record has `ocr_results: []`. | Vijay Dhawan & Mohit Sharma | **DECIDED / DOCUMENTED** | Downstream consumers of replay records must not treat empty OCR results as OCR failure when quick mode was requested | Vijay Dhawan (ML/CV) |
| **DEC-INT-012** | 2026-11-26 | SVACS Bucket Endpoint Migration & VM Deployment Configuration | SVACS is not yet deployed on the VM and still points to old Render Bucket URL in its configuration. Nupur has been asked to update the Bucket endpoint to `http://163.128.209.18:8012` and inspect other hardcoded Render references. Completion, commit, and VM deployment are NOT YET CONFIRMED. Question: When will configuration update and SVACS VM deployment be completed? | Nupur Gavane (SVACS Configuration) & Alay (VM Deployment) | **PROPOSED / PENDING — ASSIGNED TO NUPUR (UNCONFIRMED)** | SVACS-to-Bucket E2E integration verification remains BLOCKED until SVACS configuration is updated and deployed on VM | Nupur Gavane (SVACS Config) / Alay (VM Deployment) |

---

## 3. Detailed Decision Records

### DEC-INT-001: Primary Demonstrator Use-Case Selection
- **Date:** 2026-11-04
- **Topic:** Demonstrator operational focus and boundary definition.
- **Decision:** Begin with component traceability and lifecycle intelligence as the primary demonstrator. Secure-drone/counter-drone and critical-infrastructure surveillance are bounded as adjacent roadmap tracks. Autonomous engagement and operational countermeasures are strictly forbidden.
- **Evidence / Reference:** `BHIV_SEVA_Defence_Convergence_Quest_Individual_Tasks.pdf`, Page 2, Section 1 ("First use-case decision").
- **Owner:** Shivam Pal (Delivery Commander) & Harsha (Architecture Authority).
- **Approval Status:** **APPROVED (Brief Directive)**.
- **Impact on Integration:** Prevents scope explosion. Focuses integration coordination on:
  1. Image upload and acoustic signal classification.
  2. Deterministic state evaluation.
  3. Replay artifact creation and Bucket evidence persistence.
  4. Observability and audit trail.
- **Open Questions:** Does the verified SVACS dataset support full lifecycle tracking, or will lifecycle metadata be simulated via the Jane's/Mumbai port registry?
- **Next Action:** Harsha and Shivam to formally sign off on the minimum demonstrable workflow during the 0–4 hour window.
- **Responsible Person:** Shivam Pal.

---

### DEC-INT-002: Data Analogue Policy & Classification Boundary
- **Date:** 2026-11-04
- **Topic:** Development data sources and military data boundaries.
- **Decision:** All work must use authorised, non-classified development data. Real public datasets (e.g. NOAA/USCG AIS data, self-captured maritime vessel photographs) and synthetic acoustic signals are approved. Genuine non-military commercial equipment/vessel data must be explicitly labelled as analogues. Under no circumstances may analogue data be represented as real military data, nor may dummy records be fabricated.
- **Evidence / Reference:** `BHIV_SEVA_Defence_Convergence_Quest_Individual_Tasks.pdf`, Page 2, "Data rule" and "Hard boundary".
- **Owner:** Ansh Gupta (Governance) & Harsha (Architecture Authority).
- **Approval Status:** **APPROVED (Brief Directive)**.
- **Impact on Integration:** Every schema and adapter must include provenance tags indicating source type (`commercial_analogue`, `synthetic_acoustic`, `public_ais`).
- **Open Questions:** None. Rule is absolute.
- **Next Action:** Ansh Gupta to perform governance review on all sample datasets in `dataset/` and `vessel_registry.json`.
- **Responsible Person:** Ansh Gupta.

---

### DEC-INT-003: Trace ID vs Replay ID Divergence in Vision Runtime
- **Date:** 2026-08-26 (Audited 2026-11-04; TANTRA-01 Cross-Check 2026-12-03)
- **Topic:** Correlation identifier consistency in `backend/app/main.py` and cross-system alignment with `bhiv-main-TANTRA`.
- **Context:** In `backend/app/main.py` (`upload_image`), the API handler generates `trace_id = str(uuid.uuid4())` and returns it in `UploadImageResponse`. However, the orchestrator call `vision_orchestrator.process_bytes()` generates an independent `replay_id = str(uuid.uuid4())` which is written to `contract.json`, `metadata.json`, and passed to `bucket_client.py`. **TANTRA-01 Cross-Check (`2026-12-03`):** Inspection of `BHIV-Engineering-Exchange/bhiv-main-TANTRA-Gated-Bridge-Infrastructure` confirmed TANTRA Core (`services/core/app.js#L245-L247`) generates UUID `trace_id`, UUID `execution_id`, and `cet_hash = sha256(trace_id + ':' + execution_id)` (plus `parent_execution_id` and `span_id` in `replay_persistence/schema.json`), with **zero hits** (`NOT FOUND`) for `correlation_id` or `replay_id` across both `BHIV-BIQOS` and `bhiv-main-TANTRA`.
- **Evidence / Reference:**
  - `backend/app/main.py`, lines 218–220
  - `backend/operational_integration_sprint/REPLAY_TRACE_EVIDENCE.md`, lines 80–92
  - `backend/REVIEW_PACKET.md`, lines 68–69
  - `bhiv-main-TANTRA-Gated-Bridge-Infrastructure`: `services/core/app.js#L245-L247`, `services/replay_persistence/schema.json#L6-L91` (`2026-12-03`)
- **Owner:** Ankita (SVACS Runtime/Trace Design) & Harsha (Architecture Authority).
- **Approval Status:** **OPEN**.
- **Impact on Integration:** Downstream systems querying Bucket by `trace_id` will fail to find artifacts saved under `replay_id`. Breaks unbroken trace continuity requirement.
- **Open Questions:** Should `process_bytes` accept an optional incoming `trace_id` parameter to use as `replay_id`?
- **Next Action:** Ankita and Vijay to update `vision_orchestrator.py` signature to accept `trace_id: Optional[str] = None`. Rukayya to record trace specification in matrix.
- **Responsible Technical Owner:** Ankita (SVACS Runtime). **Decision Authority:** Harsha (Architecture Authority). **Coordination Lead:** Rukayya Ansari.

---

### DEC-INT-004: Samachar Ingestion Routing & Bypass Resolution
- **Date:** 2026-08-26 (Audited 2026-11-04)
- **Topic:** Integration path for upstream Samachar intelligence feed.
- **Context:** In the current Vite frontend (`frontend/src/pages/Signals.tsx`), intelligence image upload calls `/intelligence/image` directly on SVACS backend. The upstream Samachar gateway is bypassed. Furthermore, the ngrok tunnel used in historical testing (`https://unlikely-strictly-marmot.ngrok-free.app`) is offline.
- **Evidence / Reference:**
  - `frontend/src/pages/Signals.tsx`, lines 18–35
  - `frontend/services/api/main_api.py`, lines 191–207
  - `backend/operational_integration_sprint/RUNTIME_VALIDATION_REPORT.md`, line 88
- **Owner:** Chandragupta (Samachar Domain Lead) & Om Patil (Samachar Technical Contact).
- **Approval Status:** **OPEN**.
- **Impact on Integration:** Prevents demonstration of multi-source intelligence convergence. Demonstrator operates in standalone SVACS mode without upstream news/signals feed.
- **Open Questions:**
  1. What is the active, non-ngrok endpoint for Samachar?
  2. Does Samachar require authentication?
  3. Is there an OpenAPI 3.0 schema for the Samachar push payload?
- **Next Action:** Chandragupta / Om Patil to provide active endpoint URL and payload contract. If unavailable by Hour 24, formally approve direct-upload fallback as primary demonstrator path.
- **Responsible Person:** Chandragupta (Samachar Lead).

---

### DEC-INT-005: Replay Storage Directory Portability
- **Date:** 2026-08-26 (Audited 2026-11-04; Config Verified 2026-12-01)
- **Topic:** Replay storage path configuration in `backend/app/core/config.py`.
- **Context:** Earlier Windows testing recorded `C:\tmp\svacs_replays`, whereas verified `backend/app/core/config.py`, line 38 configures:
  ```python
  REPLAY_STORAGE_DIR: str = os.getenv("REPLAY_STORAGE_DIR", "/tmp/svacs_replays")
  ```
  Although `REPLAY_STORAGE_DIR` is now environment-configurable with default `/tmp/svacs_replays` (Render ephemeral fallback), cross-environment persistence outside `/tmp` remains unconfirmed.
- **Evidence / Reference:**
  - `backend/app/core/config.py`, line 21
  - `backend/operational_integration_sprint/RUNTIME_VALIDATION_REPORT.md`, line 78
- **Owner:** Rayyan (DevOps) & Vijay Dhawan (Backend Maintainer).
- **Approval Status:** **OPEN**.
- **Impact on Integration:** Prevents automated deployment on staging VMs or Linux test hosts. Harsha cannot reproduce replay tests on non-Windows environments.
- **Open Questions:** Can this be changed immediately without breaking existing local sprint test scripts?
- **Next Action:** Rayyan to patch `config.py` with:
  ```python
  REPLAY_STORAGE_DIR: str = os.getenv("REPLAY_STORAGE_DIR", os.path.join(ROOT_DIR, "replays"))
  ```
  Vijay to verify that `backend/test_api.py` still finds replays.
- **Responsible Person:** Rayyan (DevOps).

---

### DEC-INT-006: Bucket Evidence Store Infrastructure Strategy, VM Deployment & Route Inventory
- **Date:** 2026-08-26 (Audited 2026-11-04, Stakeholder Clarifications 2026-11-13 & 2026-11-18, Consolidated Stakeholder Evidence 2026-11-26)
- **Topic:** Resolution of Render free-tier cold starts (HTTP 503) for Bucket writes via VM deployment, live health verification, MongoDB audit evidence, route definitions, test limitations, and SVACS configuration blocker.
- **Context:** Historical live testing of `backend/app/services/bucket_client.py` against `https://bhiv-bucket-i1l6.onrender.com` failed twice with HTTP 503 due to Render free-tier container spin-down exceeding request timeouts.
- **Historical Evidence / Reference:**
  - `backend/TESTING_PACKET.md`, lines 43–47
  - `backend/operational_integration_sprint/RUNTIME_VALIDATION_REPORT.md`, lines 47–50
- **Stakeholder Clarification (Siddhesh Narkar & Alay — Consolidated 2026-11-26):**
  1. **Bucket VM Base URL:** `http://163.128.209.18:8012`
  2. **Health Endpoint:** `/health`
  3. **Full Health URL:** `http://163.128.209.18:8012/health`
  4. **Operational Status:** Alay reported that the service is running and healthy on the VM.
  5. **Service Ownership:** Siddhesh identified himself as service owner.
  6. **Deployment Ownership:** Alay was identified as deployment owner by Siddhesh.
  7. **Previous 503 Issue:** Owner-reported resolved on the VM.
  8. **MongoDB Test Evidence:**
     - Database: `workflow_ai`
     - Collection: `audit_logs`
     - Latest shared artifact ID: `58131ebc-8a66-447b-a700-83e8a9d2f2b2`
     - Requester ID: `niyantran`
     - Integration ID: `bucket_storage`
     - Artifact Status: `success`
     - Immutable: `true`
     - Artifact Timestamp: `2026-09-20T01:01:18.846Z`
     - Audit Record Timestamp: `2026-09-20T01:01:19.774Z`
     - Provided Artifact Hash: `6c14027d86ac9f1d154ffed0c6c615ab84125f32fb8a2e603fb4862a475a3bfc`
  9. **API Endpoint Inventory Supplied by Siddhesh (Source-Reported Route Definitions in `main.py`):**
     - Group 1: Core, Agents, Baskets, Logs and Redis (`/health`, `/agents`, `/baskets`, `/logs`, `/redis`)
     - Group 2: Bucket Artifact, Replay and Contract (`/bucket/artifact`, `/bucket/replay`, `/bucket/contract`)
     - Group 3: Audit and Constitutional (`/audit/logs`, `/constitutional/rules`)
     - Group 4: Governance and Metrics (`/governance/policy`, `/metrics`)
     - Group 5: Law Agent Queries (`/law/query`, `/law/precedents`)
     *(Governance Rule: Recorded as source-reported route definitions in `main.py`; do not claim every listed route is deployed, reachable, authenticated, or independently verified on the VM).*
  10. **Bucket Test Evidence & Limitations:**
      - Latest reported successful test: `tests/test_cors_configuration.py`, 1 passed, 2 warnings, 10.20 seconds, on 26 November 2026.
      - No local Python/Uvicorn process was running at the time of the endpoint inventory.
      - Historical logs and artifacts have older timestamps: `application.log` (11 August 2026), `artifact_log.jsonl` and `audit.log` (6 July 2026), `SVACS_BUCKET_LIVE_PROOF.md` (9 June 2026), DB test report (30 September 2025).
      - The CORS test is strictly a local CORS configuration check; it is **NOT** an artifact upload/retrieval or cross-system E2E test. Historical test evidence is strictly distinguished from current live verification.
  11. **SVACS Deployment and Endpoint Configuration Blocker:**
      - SVACS is not yet deployed on the VM.
      - SVACS still has the old Bucket endpoint (Render / localhost) in its current configuration.
      - Latest Bucket VM URL is `http://163.128.209.18:8012`.
      - Nupur has been asked to update the Bucket endpoint in SVACS and inspect other hardcoded old Render references.
      - Nupur's completion, code changes, commit, and deployment are **NOT YET CONFIRMED**.
      - SVACS–Bucket E2E verification is **BLOCKED** until the endpoint update and SVACS VM deployment are completed.
- **Owner:** Siddhesh Narkar (Service Owner), Alay (Deployment Owner), and Nupur Gavane (SVACS Configuration).
- **TANTRA-01 Bucket Boundary Clarification (`2026-12-03`):** Inspection of `BHIV-Engineering-Exchange/bhiv-main-TANTRA-Gated-Bridge-Infrastructure` confirmed that TANTRA implements its own standalone local SQLite Bucket (`services/bucket/app.js`, port `3004`, `bucket.db`, `POST /store` + `GET /retrieve/:trace_id/:execution_id`, SHA-256 read-after-write check; Oct 13 commit `89ba439c` `Fix Execution Bucket store contract`). That TANTRA `:3004` SQLite Bucket is **incompatible with and distinct from** the BHIV Bucket VM (`http://163.128.209.18:8012`, `/bucket/artifact`, MongoDB `workflow_ai.audit_logs`).
- **Approval / Evidence Status:** **OWNER-REPORTED RESOLVED — SVACS CONFIG UPDATE & VM DEPLOYMENT PENDING**.
  - **Bucket availability:** `OWNER-REPORTED RESOLVED` (Alay reported running & healthy on VM)
  - **VM base URL:** `http://163.128.209.18:8012` (Health: `/health`)
  - **Service ownership:** `IDENTIFIED` (Siddhesh)
  - **Deployment ownership:** `IDENTIFIED` (Alay)
  - **MongoDB test evidence:** `RECORDED WITH EXACT REFERENCE` (`workflow_ai.audit_logs`, artifact `58131ebc-8a66-447b-a700-83e8a9d2f2b2`)
  - **Live health verification from SVACS:** `BLOCKED` (SVACS not deployed on VM, config update pending)
  - **Authentication requirements:** `PENDING CONFIRMATION` (Route-level auth headers unvalidated)
  - **Cross-system acceptance:** `PENDING` (Formal acceptance signoff by Harsha pending)
- **Impact on Integration:** Resolves the Render cold-start timeout blocker once the VM endpoint at `http://163.128.209.18:8012` is validated from SVACS. Cross-system live verification is blocked pending SVACS configuration update and VM deployment.
- **Open Questions:**
  1. Has Nupur completed the SVACS configuration update and pushed changes to update `BUCKET_URL` to `http://163.128.209.18:8012`?
  2. When will SVACS be deployed to the VM environment alongside the Bucket service?
  3. Are authentication headers required for `POST /bucket/artifact` on the VM instance?
- **Next Action:** Rukayya Ansari (Coordination Lead) to track Nupur's confirmation of the SVACS Bucket endpoint update, coordinate VM deployment with Alay, and track independent live contract re-test once SVACS is deployed.
- **Responsible Technical Owners:** Siddhesh Narkar (Service Owner), Alay (Deployment Owner), Nupur Gavane (SVACS Configuration). **Coordination Lead:** Rukayya Ansari.

---

### DEC-INT-007: Single Backend Server Consolidation
- **Date:** 2026-08-26 (Audited 2026-11-04)
- **Topic:** Architectural conflict between `backend/app/main.py` and `frontend/services/api/main_api.py`.
- **Context:** The workspace has two distinct FastAPI backends:
  1. `backend/app/main.py`: Serves vision runtime (`/intelligence/image`, `/api/v1/analyze`), stubs non-image endpoints as empty lists `[]` or hardcoded numbers.
  2. `frontend/services/api/main_api.py`: Serves signal, perception, intelligence, and state logs from `.jsonl` files, with image proxy to ngrok.
  If the frontend runs against `backend/app/main.py`, the Vessels, Alerts, and Live Pipeline pages are empty.
- **Evidence / Reference:**
  - `backend/app/main.py`, lines 386–475
  - `frontend/services/api/main_api.py`, lines 74–258
  - `backend/operational_integration_sprint/RUNTIME_VALIDATION_REPORT.md`, line 80
- **Owner:** Harsha (Architecture Authority) & Rayyan (DevOps).
- **Approval Status:** **OPEN**.
- **Impact on Integration:** Violates Definition of Done ("Deliver one coherent, working demonstrator rather than separate products stitched together with a dashboard").
- **Open Questions:** Should `main_api.py` import `vision_orchestrator` directly to create a single true backend?
- **Next Action:** Harsha to approve architecture decision; Rayyan to configure unified startup command.
- **Responsible Person:** Harsha (Architecture Authority).

---

### DEC-INT-008: Signals Corps / C5SIR Intake Scope & Repository Clarification
- **Date:** 2026-11-04 (Audited 2026-11-04, Stakeholder Clarification 2026-11-26, BIQOS-01 Cross-Check 2026-12-01)
- **Topic:** Signals Corps C5SIR repository clarification, domain scope, and verification boundaries.
- **Context:** Task Card K assigns integration of Signals Corps C5SIR telemetry. Previous workspace analysis found an unintegrated external repository containing agricultural crop classification models (`bhiv-c5sir`), which is bounded as non-representative of defence C5SIR telemetry.
- **Evidence / Reference:**
  - `BHIV_SEVA_Defence_Convergence_Quest_Individual_Tasks.pdf`, Page 3 Stage 2; Page 5 Task K.
  - Stakeholder clarification from Harsha (Architecture Authority, November 2026).
  - Phase BIQOS-01 Read-Only Audit of `BHIV-BIQOS` (`2026-12-01`).
- **Stakeholder Clarification & BIQOS-01 Verification:**
  1. **Clarified C5SIR Repository:** Harsha clarified the Signals Corps C5SIR repository as:
     `Cyberguru-585/Full-tantra-constitutional-convergence.git`
  2. **Active Contributor:** Sakshi Thakur was reported to be working on this repository.
  3. **BIQOS-01 Cross-Check:** Whole-repository read-only scan of `BHIV-BIQOS` confirmed **zero references** (`NOT FOUND`) to `C5SIR` or `Cyberguru-585`, and zero telemetry/signal endpoints targeting Signals Corps.
  4. **Repository Scope & Status:** Current repository scope, active API/schema contract, technical owner, sandbox/access, and integration test evidence still require confirmation.
  5. **Historical Scope Boundary:** Earlier agricultural-repository audit findings (`bhiv-c5sir`) are retained as historical findings for that earlier repository only; they do **NOT** apply automatically to the newly clarified C5SIR repository.
- **Owner:** Shivam Pal (Delivery Commander), Harsha (Architecture Authority), and Sakshi Thakur.
- **Approval Status:** **NOT FOUND IN BIQOS / BLOCKED — REPOSITORY CLARIFIED**.
  - **C5SIR Repository:** `Cyberguru-585/Full-tantra-constitutional-convergence.git` (Clarified by Harsha)
  - **BIQOS Repository References:** `NOT FOUND` (Verified in `BHIV-BIQOS` read-only scan)
  - **Contributor:** Sakshi Thakur (Reported working on repository)
  - **Domain Lead Appointment:** `PENDING CONFIRMATION`
  - **Schema Specification:** `PENDING CONFIRMATION`
  - **Test Sandbox Access:** `PENDING CONFIRMATION`
  - **Live Integration:** `BLOCKED`
- **Impact on Integration:** Provides the definitive repository target for C5SIR convergence. Live integration remains blocked until domain authority, interface schemas, and sandbox credentials are formally provided.
- **Open Questions:**
  1. What is the active interface schema and communication protocol in `Cyberguru-585/Full-tantra-constitutional-convergence.git`?
  2. Who is the formal technical owner empowered to sign off on C5SIR integration?
  3. What sandbox environment or test credentials are provided for SVACS-to-C5SIR verification?
- **Next Action:** Rukayya Ansari (Coordination Lead) to issue Integration Intake Questionnaire once the formal domain lead is confirmed by Shivam Pal, and inspect repository structure in coordination with Sakshi Thakur.
- **Responsible Person:** Shivam Pal (Delivery Commander) / Harsha (Architecture Authority) / Sakshi Thakur.

---

### DEC-INT-009: BIQOS & TANTRA SDK Coordination
- **Date:** 2026-11-04 (Audited 2026-11-04, Stakeholder Clarifications 2026-11-13 & 2026-11-26, BIQOS-01 Audit 2026-12-01, TANTRA-01 Audit 2026-12-03)
- **Topic:** Technical mechanism for BIQOS governance, TANTRA SDK integration, BIQOS-01 monorepo verification, and TANTRA-01 Gated Bridge repository verification.
- **Context:** Brief principle states: *"Use TANTRA SDK for approved service discovery/authentication/contracts/traceability; KSML and MDU for approved semantics and metadata."* Neither `bhiv-SVACS`, `BHIV-BIQOS`, nor `bhiv-main-TANTRA-Gated-Bridge-Infrastructure` distributes an installable Python/Node TANTRA SDK package or KSML schema.
- **Evidence / Reference:**
  - `BHIV_SEVA_Defence_Convergence_Quest_Individual_Tasks.pdf`, Page 6, "Integration principle".
  - Stakeholder communication from Harsha (Architecture Authority, 2026-11-13) and Raj (2026-11-26).
  - Phase BIQOS-01 Read-Only Inspection of `praj33/BHIV-BIQOS` (`README.md`, `.github/CODEOWNERS`, `SECURITY.md`, `app/src/services/`, `clo/`, `docs/planning/`, `docs/evidence/`).
  - Phase TANTRA-01 Read-Only Inspection (`2026-12-03`) of `https://github.com/BHIV-Engineering-Exchange/bhiv-main-TANTRA-Gated-Bridge-Infrastructure.git`: `origin/master` (`a2b0c86ba0686ddf0453e56e5d8ada6246af28b9`, `2026-11-04`) vs `origin/main` (`e39021f62ba3cc145e7df11ce43c370a65fdc223`, `2026-11-17`), `README.md`, `REPO_CONSOLIDATION_REPORT.md`, `services/core/app.js`, `services/sarathi/app.js`, `services/bridge/app.js`, `services/execution/EXECUTION_CONTRACT.md`, `services/execution/app.js`, `services/execution/swagger.js`, `services/sdk/*`, `services/insightflow/*`, `services/observability/telemetry_emitter.js`, `ACCEPTANCE_EVIDENCE.md` (`2026-07-04`), `FINAL_RUNTIME_ACCEPTANCE.md` (`2026-07-17`), `evidence/runtime-certification-20260923-142458-b671587/SUMMARY.md` (`2026-09-23`), `PHASE2_COMPLETION_REPORT.md` (`2026-09-25`/`2026-09-29`).
- **Stakeholder Clarification, BIQOS-01 & TANTRA-01 Ground-Truth Audit:**
  1. **Harsha Statement (2026-11-13):** Harsha stated that the approved BIQOS/TANTRA integration is still pending finalization, and directed coordination to Raj and Aryan.
  2. **Raj Response (2026-11-26):** Raj requested the project-specific technical brief, approved architecture, technical owners, repository/API/SDK details, and role clarification.
  3. **BIQOS Monorepo Separation & Operational Readiness:** `BHIV-BIQOS` (`praj33/BHIV-BIQOS`) declares overall operational readiness `PARTIALLY VERIFIED / NOT OPERATIONAL` (`BLK-01`–`BLK-12` open) and strictly decouples:
     - **BIQOS Slice 1 UI (`app/`):** Read-only React frontend polling MASTERDB (`http://163.128.209.18:30308`) via unauthenticated `GET` calls (`/health`, `/capabilities` [401], `/bcaes/registries/capability/objects` [0 seeded objects]) and TANTRA Discovery `GET` routes (`/discovery/packages`, `/tantra/packages/{id}/runtime`, returning `100% NOT_RETRIEVABLE` in historical probes `EVD-NET-04`–`08` due to `REGISTERED` status and MDU timeout).
     - **CLO Agent Increment (`clo/`):** Local FastAPI service on port **`8085`** (not `8000`) for Indian statutory legal reasoning (`/api/v1/clo/research`, `/analyse`, `/documents`, `/mdu-lineage`), plus inbound TANTRA participant `POST /api/v1/clo/tantra/workload`, outbound forwarder `POST http://localhost:3003/run` (uncalled by `api.py`), in-process `VajraTrustAdapter` (`localhost:8080` uncalled over HTTP), in-memory `MduLineageAdapter` (`ds-legal-*` and `RETRIEVAL` rejected in Nupur's conditional MDU review pending supervisor approval), and disabled passive InsightFlow emitter (`INSIGHTFLOW_ENABLED=false`, `:3005`).
  4. **TANTRA Gated Bridge Audit (`bhiv-main-TANTRA-Gated-Bridge-Infrastructure`, `2026-12-03`):**
     - **Repository & Canonical Code (`CURRENT REPOSITORY IMPLEMENTATION`):** Confirmed hosted at `https://github.com/BHIV-Engineering-Exchange/bhiv-main-TANTRA-Gated-Bridge-Infrastructure.git`; `REPO_CONSOLIDATION_REPORT.md` declares root `services/` canonical (`tantra_gated_bridge/services/` mirror). Topology runs `Setu (:8000) → Core (:3000) → Sarathi (:3001) → Bridge (:3002) → Execution (:3003) → Bucket (:3004 SQLite)`.
     - **`EXECUTION_CONTRACT.md` & `POST /run` Compatibility vs Auth Mismatch:** `services/execution/EXECUTION_CONTRACT.md` is confirmed present and matches `BHIV-BIQOS`'s outbound payload shape (`POST /run` with `{ workload, trace_id, execution_id, bridge_signature }`), while `services/execution/app.js` also adds `/execute` alias, `artifact_id`/`artifact_hash`, `MasterDbClient` (`07764f7e`), and disabled `VajraClient`. However, real TANTRA `:3003` requires a Sarathi JWKS-signed JWT (`RS256` or `EdDSA`, `iss: 'tantra-sarathi'`, `aud: 'tantra-bridge'`, `kid` resolution), whereas `BHIV-BIQOS` validates only non-production `eyJ`/placeholder strings (**AUTH MISMATCH**).
     - **Execution `:3003` Replay-Protection Gap (`CLAIM` vs `CURRENT REPOSITORY IMPLEMENTATION`):** Although `services/execution/app.js#L198` Swagger claims `validateBridgeSignature` includes `"replay detection"`, `execution/app.js` omits `jti_store` replay checks and `cet_hash` validation (enforced only in `services/bridge/app.js#L137-L205`). Direct `POST :3003/run` callers bypass `jti` replay protection; `services/execution/swagger.js#L17` also hardcodes a stale Render URL.
     - **Distributable SDK & KSML (`NOT FOUND`):** Zero KSML schemas (`0` hits) and zero distributable PyPI/npm SDK wheels exist (`package.json` is `"tantra-gated-bridge-infrastructure-tests"` private runner; `requirements.txt` has 6 runtime deps; `services/sdk/configuration.js` & `logging.js` are internal helpers only; `'tantra-sdk'` appears only as a principal string in `services/sarathi/app.js#L107`).
     - **InsightFlow `:3005` Internal Sink (`CURRENT REPOSITORY IMPLEMENTATION` vs `HISTORICAL REPORT`):** `services/insightflow/INTEGRATION_CONTRACT.md#L3-L5` states `"CONTRACT ONLY (No Live Integration)"` and `"No live InsightFlow service exists in this deployment"`; `local_receiver.js` (`:3005`) is an internal JSONL sink (`data/insightflow_telemetry.jsonl`), disabled by default in `.env.example` (`INSIGHTFLOW_ENABLED=false`) and enabled in `docker-compose.yml` only on `tantra-bridge` (not `tantra-execution`). `INSIGHTFLOW_ACTIVATION_PROOF.md#L72` (`replay_hooks.js` directly importing `adapter`) is stale (`replay_hooks.js` goes via `telemetry_emitter.js`).
     - **Historical Acceptance Staleness (`HISTORICAL REPORT`):** `ACCEPTANCE_EVIDENCE.md` (`2026-07-04`), `FINAL_GATED_BRIDGE_CONVERGENCE.md` (`2026-07-14`), `FINAL_RUNTIME_ACCEPTANCE.md` (`2026-07-17`), `runtime-certification-...` (`2026-09-23`, `b671587`), and `PHASE2_COMPLETION_REPORT.md` (`2026-09-25`/`2026-09-29`, `32b10a3`) predate Oct–Nov commits (`89ba439c` Bucket fix, `07764f7e` MasterDB/Vajra, `a2b0c86b` `master` MasterDB actor, `f4c485dc`/`e39021f6` `main` `kosha` + `sarathi_auth.js`) and tested only local `:3000-:3005` services.
     - **`master` vs `main` Branch Divergence (`UNRESOLVED OWNERSHIP DECISION`):** `origin/HEAD -> origin/master` (`a2b0c86b`, `2026-11-04`) uses `masterdb_auth.js` (`/auth/token` password) targeting `163.128.209.18:30308` / Render template; `origin/main` & `origin/siddhesh/contribution` (`e39021f6`, `2026-11-17`, 4 commits ahead) switch to `sarathi_auth.js` (Sarathi RS256 `aud: 'masterdb'` via `'tantra-core'`) targeting `https://kosha.blackholeinfiverse.com` and disable CI deployment.
  5. **BIQOS / TANTRA – SVACS Status (`NOT FOUND / BLOCKED`):** Zero SVACS endpoints, zero maritime/vessel/acoustic contracts, zero C5SIR references, zero `correlation_id`/`replay_id` fields (`0` hits in both `BHIV-BIQOS` and `bhiv-main-TANTRA`), and zero cross-system tests exist in either repo. `BHIV-BIQOS/01-source-data/Capability_Census.json` lists `bhiv-svacs-unified-core` (#43), `bhiv-SVACS` (#51), and `svacs-demo` (#74) as `deployed: false`.
  6. **Governance, Auth & Traceability Gaps:** `DEC-08` authorizes assessing NIYANTRAN/SHAKTI via TANTRA only (`DEC-01`–`DEC-10` remain `PENDING` except `DEC-06`); `DEC-09` leaves sole TANTRA runtime contract accountability unassigned (`Siddhesh & Raj associated; Ranjit Gated Bridge contributor`; Harsha Pawar & `bhiv149-crypto` authored recent commits); `SECURITY.md` in `BHIV-BIQOS` flags placeholder/`eyJ` auth. TANTRA uses `trace_id` + `execution_id` + `cet_hash` (whereas SVACS splits `trace_id` / `replay_id`).
  7. **Conservative Claim Restriction:** Zero claims that Raj, Aryan, or Harsha approved or implemented cross-system SVACS integration or live post-October runtime verification.
- **Owner:** Harsha (Architecture Authority), Raj (`@praj33`, BIQOS P0/Slice 1 Lead) & Aryan / Rajaryan Verma (TANTRA Execution in CLO docs), Ansh (CLO Build Owner).
- **Approval / Integration Status:** **NOT FOUND (SVACS/SDK) / PENDING — AWAITING FINALIZATION (Directed to Raj & Aryan)**.
  - **TANTRA Gated Bridge repo & `EXECUTION_CONTRACT.md`:** `FOUND / AUDITED` (`2026-12-03`; `POST /run` payload matches CLO; zero SVACS contracts)
  - **BIQOS–SVACS endpoints & maritime schemas:** `NOT FOUND / BLOCKED`
  - **Distributable TANTRA SDK wheel & KSML schemas:** `NOT FOUND / PENDING` (`services/sdk/` internal only)
  - **TANTRA `master` (`a2b0c86b`) vs `main` (`e39021f6`) branch governance:** `OPEN / UNRESOLVED`
  - **BIQOS TANTRA Discovery (`GET :30308`):** `HISTORICAL TEST EVIDENCE / BLOCKED (100% NOT_RETRIEVABLE)`
  - **BIQOS CLO Runtime (`:8085` / `:3003`):** `IMPLEMENTED — RUNTIME UNVERIFIED (LEGAL SCOPE / AUTH MISMATCH / :3003 REPLAY GAP)`
  - **Cross-system E2E testing:** `NOT FOUND / NOT RUN`
- **Impact on Integration:** SVACS cannot use TANTRA SDK or KSML semantics until official distributable SDK coordinates, KSML/MDU contracts, `master`/`main` branch resolution, `DEC-09` ownership, and governance approvals are released.
- **Open Questions:**
  1. Which branch of `BHIV-Engineering-Exchange/bhiv-main-TANTRA-Gated-Bridge-Infrastructure.git` is authoritative (`origin/master` `a2b0c86b` `2026-11-04` using `:30308` password auth, or `origin/main` `e39021f6` `2026-11-17` using `kosha.blackholeinfiverse.com` + Sarathi RS256), and where is the live non-localhost Bridge `:3002` / Execution `:3003` host deployed?
  2. When will a distributable TANTRA SDK package and KSML schemas be released (since `services/sdk/` is internal config/logging only), and who holds sole vs. joint accountability for `DEC-09` (`Raj`, `Siddhesh`, `Aryan`, `Ranjit`, `Harsha`)?
  3. Will direct `:3003/run` callers be routed through Bridge `:3002/execute` (or will `:3003` add `jti_store` replay checking) and use Sarathi JWKS RS256/EdDSA JWTs instead of `eyJ`/placeholder checks?
  4. Should CLO (`:8085`) play any role in SVACS maritime convergence, or is BIQOS integration limited to MASTERDB/TANTRA/MDU/VAJRA?
- **Next Action:** Rukayya Ansari (Coordination Lead) to transmit the TANTRA-01 + BIQOS-01 gap questions and project technical brief to Raj, Aryan, and Harsha, and keep `INT-BIQOS-SVACS-CONVERGENCE` strictly `NOT FOUND / BLOCKED` until signed specifications, branch resolution, and live evidence arrive.
- **Responsible Authority:** Harsha (Architecture Authority) / Raj (`@praj33`) & Aryan (BIQOS/TANTRA Integration). **Coordination Lead:** Rukayya Ansari.

---

### DEC-INT-010: PKB-001 Core Governed Task Engine Invariants
- **Date:** 2026-11-04 (Clarification Recorded: Date not provided)
- **Topic:** PKB-001 Task Engine Invariants, Schema Limitations, and Verification Baseline.
- **Context:** Task Card E assigns Sakshi Thakur to specify and verify core governed task workflow invariants for review decision handling. No PKB-001 source code, Niyantran repository link, or versioned schemas currently exist in the `bhiv-SVACS` workspace.
- **Evidence / Reference:**
  - `BHIV_SEVA_Defence_Convergence_Quest_Individual_Tasks.pdf`, Page 4, Task Card E.
  - Stakeholder clarification response from Sakshi Thakur (Subject: *PKB-001 – Core Governed Task Engine Invariants*).
- **Stakeholder Clarification (Sakshi Thakur):**
  Sakshi Thakur supplied the PKB-001 specification and verification baseline defining three mandatory invariants:
  1. **Invariant 1 — Append-only decision journaling:**
     - Every review decision must be stored as a distinct event.
     - Previously committed decisions must not be silently overwritten or deleted.
     - Review history, including applicable failure events, must remain traceable.
  2. **Invariant 2 — Single-writer concurrency protection:**
     - Conflicting evaluation writes must be serialized through an approved single-writer mechanism.
     - Lock acquisition, timeout, release, transaction integrity, and recovery require testing.
  3. **Invariant 3 — Cryptographic envelope validation:**
     - Candidate submissions must undergo cryptographic envelope validation before downstream acceptance.
     - Invalid, malformed, or tampered submissions must be rejected.
     - Cryptographic scheme and envelope format must follow the approved implementation or contract.
- **Schema & Validation Limitations:**
  - Current PKB-001 documentation does **NOT** provide a complete, versioned API input/output JSON schema.
  - Field-level types, mandatory headers, error codes, and serialization formats remain pending.
- **Repository Inspection & Test Verification Limitations:**
  - The Niyantran repository and specific commit hash were not identified or inspected in this clarification.
  - The four invariant tests are **NOT RUN / PENDING EVIDENCE**:
    1. `TEST-PKB-001-APPEND-ONLY`
    2. `TEST-PKB-001-SINGLE-WRITER`
    3. `TEST-PKB-001-CRYPTO-ENVELOPE`
    4. `TEST-PKB-001-PARIKSHAK-NIYANTRAN-E2E`
- **Owner:** Sakshi Thakur (PKB Task Engine Lead) & Harsha (Architecture Authority).
- **Approval / Evidence Status:** **REQUIREMENTS DOCUMENTED — IMPLEMENTATION / RUNTIME VERIFICATION / FORMAL APPROVAL PENDING**.
  - **Invariants 1–3:** `REQUIREMENTS DOCUMENTED` (Baseline defined by Sakshi Thakur)
  - **Versioned API schema:** `PENDING` (Input/output JSON schema not provided)
  - **Niyantran repository inspection:** `PENDING` (Repo path and commit hash unconfirmed)
  - **Runtime implementation:** `PENDING VERIFICATION` (No source code in workspace)
  - **Contract test status:** `NOT RUN / PENDING EVIDENCE` (4 invariant test logs pending)
  - **Formal approval:** `PENDING` (Formal acceptance by Harsha pending)
- **Impact on Integration:** Establishes the governing compliance criteria for Task Card G contract testing. Full contract test execution and E2E verification remain pending until Niyantran repository code and test execution logs are delivered.
- **Open Questions:**
  1. What is the Git repository URL and commit hash for the Niyantran task engine?
  2. What is the formal JSON schema for decision events and cryptographic envelopes?
  3. Where are the execution logs for the four invariant tests stored?
- **Next Action:** Rukayya Ansari (Coordination Lead) to maintain PKB-001 status in registers as requirements documented, and track receipt of Niyantran repository links, versioned schemas, and test execution logs from Sakshi Thakur.
- **Responsible Technical Owners:** Sakshi Thakur (Specification Lead) & Harsha (Approval Authority). **Coordination Lead:** Rukayya Ansari.

---

### DEC-INT-011: Quick Mode OCR Skipping (`?quick=true`)
- **Date:** 2026-08-26 (Audited 2026-11-04)
- **Topic:** Performance optimization and contract semantics for `POST /intelligence/image?quick=true`.
- **Context:** In `backend/app/main.py` (`upload_image`), if query parameter `quick=true` is passed, the EasyOCR processing block is skipped to achieve low latency (<1s vs 15-45s full OCR inference). As a consequence, the returned `ReplayRecord` contains `ocr_results: []`.
- **Evidence / Reference:**
  - `backend/app/main.py`, lines 231–237
  - `backend/app/services/vision_orchestrator.py`, lines 112–118
- **Owner:** Vijay Dhawan (ML/CV) & Mohit Sharma (QA Lead).
- **Approval Status:** **DECIDED / DOCUMENTED**.
- **Impact on Integration:** Downstream consumers (Vite frontend, contract test suites, Bucket audit logs) must understand that an empty `ocr_results` array is valid and expected when `quick=true` was requested.
- **Open Questions:** None. Contract semantics are documented in `backend/app/main.py`.
- **Next Action:** Mohit Sharma to ensure contract test assertions check for `ocr_results: []` only when `quick=false`.
- **Responsible Person:** Vijay Dhawan (ML/CV).

---

### DEC-INT-012: SVACS Bucket Endpoint Migration & VM Deployment Configuration
- **Date:** 2026-11-26
- **Topic:** SVACS client-side Bucket endpoint migration to VM (`http://163.128.209.18:8012`) and VM deployment.
- **Context:** While the Bucket service is running on the VM at `http://163.128.209.18:8012` with `/health` reported healthy by Alay, SVACS is not yet deployed on the VM and still has the old Bucket Render endpoint in its configuration. Nupur Gavane has been asked to update the Bucket endpoint in SVACS and inspect other hardcoded Render references. Code changes, commit, and VM deployment are NOT YET CONFIRMED.
- **Evidence / Reference:**
  - Stakeholder coordination updates from Siddhesh Narkar, Alay, and SVACS team (November 26, 2026).
  - `backend/app/services/bucket_client.py` and `backend/app/core/config.py`.
- **Owner:** Nupur Gavane (SVACS Configuration) & Alay (VM Deployment).
- **Approval / Operational Status:** **PROPOSED / PENDING — ASSIGNED TO NUPUR (UNCONFIRMED)**.
  - **Bucket VM URL:** `http://163.128.209.18:8012` (Recorded)
  - **SVACS Endpoint Update:** `ASSIGNED TO NUPUR — COMPLETION UNCONFIRMED`
  - **SVACS VM Deployment:** `PENDING EXECUTION BY ALAY / RAYYAN`
  - **E2E Integration Verification:** `BLOCKED` (Contingent on config update & VM deployment)
- **Impact on Integration:** Critical prerequisite for Phase 2 integration demonstration. Until SVACS configuration points to the VM URL and SVACS is running on the VM, all vision-to-bucket live writes remain unverified or failing against stale Render URLs.
- **Open Questions:**
  1. Has Nupur committed and pushed the endpoint configuration change updating `BUCKET_URL` to `http://163.128.209.18:8012`?
  2. Are there any other hardcoded Render endpoints in `frontend/` or `backend/` that require updating?
  3. What is the scheduled deployment time for SVACS on the VM?
- **Next Action:** Rukayya Ansari (Coordination Lead) to track receipt of Nupur's confirmation and commit SHA, and coordinate live contract re-test with Mohit Sharma once SVACS is deployed on the VM.
- **Responsible Technical Owners:** Nupur Gavane (SVACS Configuration) & Alay (Deployment Owner). **Coordination Lead:** Rukayya Ansari.
