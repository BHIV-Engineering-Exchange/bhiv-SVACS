# BHIV × SEVA Defence Convergence Quest — Integration Dependency Graph

**Work Package:** Integration Coordination  
**Lead / Owner:** Rukayya Ansari  
**Date of Audit:** November 04, 2026 (Consolidated Stakeholder Evidence: November 26, 2026; Phase BIQOS-01/02/04: December 1, 2026; Phase TANTRA-01/02: December 3, 2026)  
**Audited Target Workspace:** `C:\Users\rukka\OneDrive\Desktop\Rukayya\Seva\bhiv-SVACS`  
**Governing Directive:** `BHIV_SEVA_Defence_Convergence_Quest_Individual_Tasks.pdf`

---

## 1. Executive Summary & Purpose

This document maps the complete technical and operational dependency network for the **BHIV × SEVA Defence Convergence Quest**. It establishes the prerequisite chain across SVACS, Signals Corps/C5SIR, and BIQOS, distinguishing **contract-tested existing implementations** from **unverified runtime configurations** and **proposed/blocked integrations**.

Under the quest execution rule, *"The quest image is the journey map, not proof that every depicted capability is already integrated."* Each node and dependency edge in this graph is grounded strictly in demonstrable code, schema definitions, historical test logs, or formal assignment briefs. Unconfirmed items are explicitly marked as `[PROPOSED]` or `[BLOCKED]`.

---

## 2. High-Level System Architecture & Boundary

The target convergence architecture integrates three primary domains through a shared governance layer:
1. **SVACS Domain**: Maritime vessel intelligence, acoustic signature classification, vision runtime (YOLOv8 + EfficientNetV2 + EasyOCR), and operator dashboard.
2. **Signals Corps / C5SIR Domain**: Signal intelligence, tactical communications, network telemetry, and infrastructure surveillance data.
3. **BIQOS Convergence Layer**: Shared governance, TANTRA SDK discovery/traceability, KSML/MDU semantic models, MasterDB knowledge retrieval, and Bucket chained evidence persistence.

```mermaid
flowchart TD
    subgraph S1["Signals Corps / C5SIR Domain (TBD)"]
        SC_OWNER["[BLOCKED] Domain Lead Appointment<br/>(Repo: Cyberguru-585 / Sakshi Thakur / NOT FOUND in BIQOS)"] --> SC_DATA["[BLOCKED] Non-Sensitive Signal Spec & Permissions"]
        SC_DATA --> SC_ADAPT["[PROPOSED] C5SIR Ingestion Adapter"]
    end

    subgraph S2["SVACS Domain (Existing / Active Workspace)"]
        SV_ACOUSTIC["[CONTRACT-TESTED] Acoustic Signal Pipeline<br/>(4000Hz, UUID4 trace_id)"]
        SV_VISION["[CONTRACT-TESTED] Vision Intelligence Runtime<br/>(YOLOv8 + EfficientNetV2 + OCR)"]
        SV_STATE["[CONTRACT-TESTED] State Engine<br/>(Deterministic Transitions)"]
        SV_UI["[NOT VERIFIED] Unified Dashboard<br/>(Dual backend dependency)"]
    end

    subgraph S3["BIQOS & Shared Governance (Target Architecture)"]
        BIQOS_SPEC["[NOT FOUND / PENDING FINALIZATION] BIQOS-SVACS Governance<br/>(Directed to Raj & Aryan; Zero SVACS/SDK/KSML in BIQOS or TANTRA)"]
        TANTRA_DISC["[HISTORICAL PROBE / BLOCKED] Slice 1 TANTRA Discovery GET<br/>(163.128.209.18:30308 /discovery/packages — 100% NOT_RETRIEVABLE)"]
        TANTRA_SDK["[NOT VERIFIED / AUTH & REPLAY GAPS] CLO :8085 & TANTRA Bridge :3002/Exec :3003<br/>(EXECUTION_CONTRACT.md Found; SDK/KSML Absent; :3003 Lacks jti_store; master vs main Diverged)"]
        MASTER_DB["[BLOCKED] MASTERDB / God's Eye Knowledge Store<br/>(Not QCG :8080; Upstream Harsha/Central Data; /capabilities 401; 0 SVACS objects)"]
        BUCKET_SRV["[OWNER-REPORTED RESOLVED — SVACS CONFIG UPDATE & VM DEPLOYMENT PENDING] Bucket Evidence Store<br/>(VM: http://163.128.209.18:8012 / MongoDB: workflow_ai.audit_logs / Srv: Siddhesh, Deploy: Alay)<br/>[CRITICAL PREREQUISITE: SVACS Config Update & VM Deploy by Nupur (Unconfirmed)]"]
        PKB_ENGINE["[REQUIREMENTS DOCUMENTED / VERIFICATION PENDING] PKB-001 Niyantran Invariant Engine<br/>(Sakshi Thakur)"]
    end

    subgraph S4["Acceptance & Delivery"]
        HARSHA_ACC["Architecture & Independent Acceptance<br/>(Harsha)"]
        SHIVAM_DEL["Delivery Commander Handover<br/>(Shivam Pal)"]
    end

    SC_ADAPT -.->|Proposed Ingestion| TANTRA_SDK
    SV_ACOUSTIC -->|Contract Proven| SV_STATE
    SV_VISION -->|Replay Preserved| BUCKET_SRV
    SV_STATE -->|Chained Envelope| BUCKET_SRV
    BIQOS_SPEC --> TANTRA_SDK
    TANTRA_DISC -.->|Read-Only Discovery| MASTER_DB
    MASTER_DB -.->|Knowledge Grounding| SV_STATE
    PKB_ENGINE -.->|Envelope Verification| TANTRA_SDK
    BUCKET_SRV --> HARSHA_ACC
    TANTRA_SDK --> HARSHA_ACC
    HARSHA_ACC --> SHIVAM_DEL
```

---

## 3. End-to-End Dependency Flow & Gating Stages

The quest progresses through six sequential gates (Stages 0 to 6). Progress through each gate requires explicit evidence.

```mermaid
flowchart LR
    G0["Stage 0: Base Camp<br/>(Baseline Audit & Scope Freeze)"] --> G1["Stage 1: Collect & Prepare<br/>(Data Catalog & MasterDB Access)"]
    G1 --> G2["Stage 2: Build & Connect<br/>(Adapters, Contracts & Contract Tests)"]
    G2 --> G3["Stage 3: Analyse & Intelligence<br/>(Baseline Metrics & Anomaly Logic)"]
    G3 --> G4["Stage 4: Visualise & Verify<br/>(Real Telemetry, No UI Mocks)"]
    G4 --> G5["Stage 5: Human & Autonomous<br/>(Bounded Inventory, Safe Roadmap)"]
    G5 --> G6["Stage 6: Final Demonstrator<br/>(Reproducible Runbook & Evidence)"]
```

---

## 4. Detailed Component Dependency Chains

### 4.1 Chain A: SVACS Internal Signal & Vision Pipeline
*Status: INTERNAL TEST PASS (SVACS Local Components Only; Zero Cross-System Contracts)*

```mermaid
flowchart TD
    subgraph AcousticChain["Acoustic Pipeline Chain"]
        A1["Signal Generator / Hybrid Builder<br/>(4000Hz, [-1, 1], UUID4 trace_id)"] -->|POST /ingest| A2["SVACS Ingestion Mock Server<br/>(mock_server.py)"]
        A2 -->|In-line FFT parsing| A3["Perception Node<br/>(dominant_freq_hz, confidence)"]
        A3 -->|perception_event| A4["NICAI / Vessel Intelligence Engine<br/>(vessel_intelligence_engine.py)"]
        A4 -->|intelligence_event| A5["State Engine<br/>(Deterministic SystemState)"]
        A5 -->|ArtifactEnvelope| A6["Bucket Verification Client<br/>(bucket_verification.py)"]
    end

    subgraph VisionChain["Vision Intelligence Pipeline Chain"]
        V1["Operator Photograph Upload<br/>(Signals.tsx / ship1.jpeg)"] -->|POST /intelligence/image| V2["FastAPI Main Server<br/>(backend/app/main.py)"]
        V2 -->|Lazy Model Load| V3["Vision Orchestrator<br/>(YOLOv8 + EfficientNetV2 + EasyOCR)"]
        V3 -->|contract.json + metadata.json| V4["Replay Service<br/>(replay_service.py)"]
        V3 -->|ArtifactEnvelope| V5["Vision Bucket Client<br/>(app/services/bucket_client.py)"]
    end

    A6 -.->|Historical 5/5 Chained Write-Read-Match (Render)| BUCKET_STORE["Bucket Evidence Store on VM<br/>(http://163.128.209.18:8012 / Health: /health)<br/>[Siddhesh & Alay / MongoDB: workflow_ai.audit_logs]<br/>[BLOCKED: SVACS Config Update & VM Deploy Pending (Nupur, Unconfirmed)]"]
    V5 -.->|Hist 503 Render; Blocked on SVACS Config & VM Deploy| BUCKET_STORE

    V4 -.->|Env Config Risk| REPLAY_DIR["REPLAY_STORAGE_DIR<br/>(default /tmp/svacs_replays)"]

    style AcousticChain fill:#e6f3ff,stroke:#0066cc
    style VisionChain fill:#f0f8ff,stroke:#009999
    style BUCKET_STORE fill:#fff2cc,stroke:#d6b656
    style REPLAY_DIR fill:#fff0e6,stroke:#cc6600
```

#### Prerequisite & Dependency Breakdown for Chain A:
1. **Acoustic Ingestion**: Requires `mock_server.py` running on port 8000. Verified via `trace_test.py` (10/10 PASS) and `test_failures.py` (6/6 payload + 1 health probe = 7/7 total PASS).
2. **Acoustic Perception → Intelligence**: Requires `vessel_intelligence_engine.py` rule definitions. Verified via `phase2_integration_results.json` (5/5 PASS) and `noisy_scenario_log.jsonl` (12/12 PASS).
3. **State Engine**: Requires valid UUID4 `trace_id` and strict `RiskLevel` enums. Verified via `schemas/state_event.py` and `5_trace_cases.json`.
4. **Vision Ingestion**: Direct upload from frontend works locally; bypassed Samachar ingestion.
5. **Vision Classification**: Requires weights `efficientnet_vessel_best.pth` (present in `backend/`, committed with Git LFS). Verified in `TESTING_PACKET.md` with real photographs.
6. **Vision Replay**: Configured via `REPLAY_STORAGE_DIR` (default `/tmp/svacs_replays` in `backend/app/core/config.py#L38`; earlier Windows sprint logs recorded `C:\tmp\svacs_replays`). Persistent replay directory across container restarts requires confirmation.
7. **Bucket Persistence**:
   - Acoustic path: Succeeded in May 2026 logs (5/5 artifacts verified on Render).
   - Vision path: Attempted twice in August 2026; both returned HTTP 503 (Render cold-start). Historical Render 503 evidence strictly preserved.
   - **Stakeholder Clarification (Siddhesh Narkar & Alay — Consolidated 2026-11-26)**:
     - BUCKET_URL: `http://163.128.209.18:8012` (Health: `/health`)
     - Deployment: VM (Service owner: Siddhesh Narkar; Deployment owner: Alay)
     - Previous 503 issue: Owner-reported resolved
     - MongoDB evidence recorded: Database `workflow_ai`, Collection `audit_logs`, Artifact ID `58131ebc-8a66-447b-a700-83e8a9d2f2b2`, Requester `niyantran`, Status `success`, Hash `6c14027d86ac9f1d154ffed0c6c615ab84125f32fb8a2e603fb4862a475a3bfc`.
   - **Status**: `OWNER-REPORTED RESOLVED — SVACS CONFIG UPDATE & VM DEPLOYMENT PENDING`.
   - **Evidence & Verification State**: MongoDB database/collection/artifact evidence is recorded for `niyantran` (`bucket_storage`), while SVACS source (`bucket_client.py#L25`, `bucket_verification.py#L29`, `pipeline_connector.py#L45`) still points to Render (`https://bhiv-bucket-i1l6.onrender.com`). *(TANTRA-01 `2026-12-03`: Separate `bhiv-main-TANTRA` Bucket `services/bucket/app.js` uses local SQLite `:3004` `POST /store` + `GET /retrieve/:trace_id/:execution_id`, distinct from BHIV Bucket VM `:8012` `/bucket/artifact` MongoDB.)* Live SVACS VM write/retrieval verification, route-level authentication parameters, and independent contract testing remain `PENDING`. (Not marked as live verified or contract-tested based on message alone).

---

### 4.2 Chain B: Samachar Ingestion & Forwarding
*Status: BLOCKED [PROPOSED]*

```mermaid
flowchart TD
    SC_COMM["Operator Image / Sensor Stream"] -->|Unspecified Ingestion| SAMACHAR_SRV["Samachar Ingestion Service<br/>(Owner: Chandragupta / Om Patil)"]
    SAMACHAR_SRV -.->|BLOCKED: No Contract / ngrok Offline| PROXY_EP["SVACS main_api.py<br/>(POST /intelligence/image)"]
    PROXY_EP -.->|POST /intelligence/samachar| INTEL_ENG["Vessel Intelligence Engine"]

    style SAMACHAR_SRV fill:#ffe6e6,stroke:#cc0000
    style PROXY_EP fill:#fff0e6,stroke:#cc6600
```

#### Dependency Breakdown for Chain B:
1. **Contract Definition**: Missing official OpenAPI/JSON schema from Chandragupta.
2. **Service Endpoint**: Historical endpoint (`https://c6e7-2409-40c2-1048-4c4f-d40e-1f12-f5dd-755a.ngrok-free.app`) is offline.
3. **Current Workaround**: Frontend `Signals.tsx` connects directly to SVACS `/intelligence/image?quick=true`, bypassing Samachar entirely.
4. **Resolution Required**: Chandragupta must provide stable endpoint, contract schema, and authentication credentials.

---

### 4.3 Chain C: Signals Corps / C5SIR Domain Integration
*Status: BLOCKED [PROPOSED]*

```mermaid
flowchart TD
    C5_AUTH["1. Signals Corps Domain Authority"] -->|Appoint / Confirm| C5_OWNER["Domain Owner (TBD)"]
    C5_OWNER -->|Formulate| C5_PERM["2. Data Classification Boundary & Authorised Non-Classified Sample Data"]
    C5_OWNER -->|Specify| C5_SPEC["3. Non-Sensitive Signal Interface Specification & Schema"]
    C5_SPEC -->|Provision| C5_SANDBOX["4. Test Sandbox / Mock Service"]
    C5_SANDBOX -->|Implement Adapter| C5_ADAPT["5. Integration Adapter (Rukayya / Rayyan)"]
    C5_ADAPT -->|Execute Suite| C5_TEST["6. Contract Testing & Verification"]
    C5_TEST -->|Cross-Sign| C5_ACCEPT["7. Harsha Independent Acceptance"]

    style C5_AUTH fill:#ffe6e6,stroke:#cc0000
    style C5_OWNER fill:#ffe6e6,stroke:#cc0000
    style C5_PERM fill:#ffe6e6,stroke:#cc0000
    style C5_SPEC fill:#ffe6e6,stroke:#cc0000
    style C5_SANDBOX fill:#ffe6e6,stroke:#cc0000
    style C5_ADAPT fill:#f9f9f9,stroke:#999999
    style C5_TEST fill:#f9f9f9,stroke:#999999
    style C5_ACCEPT fill:#f9f9f9,stroke:#999999
```

#### Dependency Breakdown for Chain C:
- **Prerequisite 1**: Domain owner must be formally named by Signals Corps/C5SIR team.
- **Prerequisite 2**: Delivery lead (Shivam) and Architecture lead (Harsha) must freeze the non-classified boundary and sample data.
- **Prerequisite 3**: Technical schema (frequency, bandwidth, framing, headers, timestamps, trace correlation) must be documented.
- **Current State**: Zero files, endpoints, or schemas exist in the workspace. All dependencies remain upstream of Step 1.

---

### 4.4 Chain D: BIQOS Shared Governance, TANTRA Discovery vs. CLO Execution
*Status: NOT FOUND (SVACS/SDK) / PENDING — AWAITING FINALIZATION*

```mermaid
flowchart TD
    BQ_ARCH["BIQOS/TANTRA Integration Definition<br/>(Harsha: Pending Finalization; DEC-09 Unassigned)"] --> BQ_PKG["BIQOS / TANTRA SDK Wheel & KSML<br/>(NOT FOUND in BHIV-BIQOS or bhiv-SVACS)"]
    BQ_DISC["Slice 1 Read-Only Discovery GET :30308<br/>(/discovery/packages — 100% NOT_RETRIEVABLE)"] -.->|Blocked: BLK-02/06/07/08| BQ_PKG
    BQ_CLO["CLO FastAPI :8085 & Forwarder :3003<br/>(Legal Scope Only; Localhost Unverified)"] -.->|No SVACS / Maritime Support| BQ_PKG
    BQ_PKG --> BQ_SCHEMA["KSML / MDU Semantic Schemas (Pending DEC-03)"]
    BQ_PKG --> BQ_TRACE["TANTRA Unified Trace Envelope (PLAN-INF-01 Headers)"]
    
    BQ_SCHEMA --> SV_ADAPT["SVACS Adaptor Implementation (NOT FOUND)"]
    BQ_TRACE --> SV_TRACE_FIX["Reconciliation of SVACS trace_id vs replay_id"]

    SV_ADAPT --> BQ_CTEST["BIQOS Cross-System E2E Test (NOT RUN / BLOCKED)"]
    SV_TRACE_FIX --> BQ_CTEST

    style BQ_ARCH fill:#fff2cc,stroke:#d6b656
    style BQ_DISC fill:#ffe6e6,stroke:#cc0000
    style BQ_CLO fill:#e6f3ff,stroke:#0066cc
    style BQ_PKG fill:#ffe6e6,stroke:#cc0000
    style BQ_SCHEMA fill:#f9f9f9,stroke:#999999
    style BQ_TRACE fill:#f9f9f9,stroke:#999999
    style SV_ADAPT fill:#ffe6e6,stroke:#cc0000
    style SV_TRACE_FIX fill:#fff0e6,stroke:#cc6600
    style BQ_CTEST fill:#ffe6e6,stroke:#cc0000
```

#### Dependency Breakdown for Chain D:
1. **Stakeholder Clarification (Harsha — Architecture Authority, 2026-11-13; BIQOS-01 Audit, 2026-12-01; TANTRA-01 Audit, 2026-12-03)**:
   > *"What is the approved BIQOS/TANTRA integration is still pending. I'll let you know once it's over."*
   - **BIQOS / TANTRA – SVACS contracts:** `NOT FOUND` (`Capability_Census.json` lists SVACS #43/#51/#74 as `deployed: false`; zero SVACS endpoints or maritime/vessel/C5SIR contracts exist in `BHIV-BIQOS` or `bhiv-main-TANTRA-Gated-Bridge-Infrastructure`).
   - **Distributable SDK / KSML:** `NOT FOUND` (`0` hits for `ksml`; zero PyPI/npm SDK wheels in either repo; TANTRA `services/sdk/` is internal `configuration.js`/`logging.js` only, and `'tantra-sdk'` is only a policy name in `services/sarathi/app.js#L107`).
   - **TANTRA Gated Bridge Contract & Gaps (`bhiv-main-TANTRA`, `2026-12-03`):** `EXECUTION_CONTRACT.md` is confirmed (`POST :3003/run` `{workload, trace_id, execution_id, bridge_signature}` matching CLO payload shape), **but**: (a) TANTRA `:3003` requires Sarathi JWKS RS256/EdDSA JWTs vs BIQOS `eyJ`/placeholder checks; (b) `services/execution/app.js` omits `jti_store` replay & `cet_hash` enforcement (enforced only in Bridge `:3002` `services/bridge/app.js#L137-L205`), contradicting Swagger `app.js#L198`; (c) `swagger.js#L17` hardcodes stale Render URL; (d) `InsightFlow :3005` (`local_receiver.js`) is an internal JSONL test sink (`INTEGRATION_CONTRACT.md`: no external live collector; disabled in `.env.example`; enabled only on `tantra-bridge` in `docker-compose.yml`); (e) unresolved branch divergence between `origin/master` (`a2b0c86b`, `2026-11-04`, `:30308` + `/auth/token`) and `origin/main` (`e39021f6`, `2026-11-17`, `kosha.blackholeinfiverse.com` + `sarathi_auth.js`).
   - **Strict Route Separation:** Slice 1 UI read-only TANTRA Discovery `GET` (`:30308/discovery/packages` & `/tantra/packages/{id}/runtime`, `EVD-NET-04..08` `100% NOT_RETRIEVABLE`) is separate from CLO TANTRA Execution (`POST :8085/api/v1/clo/tantra/workload` participant and uncalled `POST localhost:3003/run` forwarder).
   - **Governance & Ownership:** `DEC-08` authorizes assessing NIYANTRAN/SHAKTI via TANTRA only; `DEC-01`–`DEC-10` (except `DEC-06`) remain open; `DEC-09` leaves sole TANTRA accountability unassigned; `SECURITY.md` flags placeholder auth & `eyJ` prefix checks.
   - **Cross-system testing:** `NOT VERIFIED` (`47/47` mocked Vitest & `26/26` in-process CLO Pytest are local/mocked only; TANTRA's July–Sept 2026 acceptance reports `32b10a3`/`b671587` are **historical** `:3000-:3005` baseline runs predating Oct–Nov MasterDB/Vajra commits).
2. **Trace Identifier Reconciliation**:
   - In `bhiv-SVACS/backend/app/main.py`: `trace_id` vs. `replay_id` remain split. In `bhiv-main-TANTRA`: Core (`services/core/app.js#L245-L247`) uses `trace_id` + `execution_id` + `cet_hash` (`sha256(trace_id + ':' + execution_id)`), and in `BHIV-BIQOS`: CLO uses `trace_id` / `execution_id`. Both `correlation_id` and `replay_id` are **absent (`0` hits)** in both `BHIV-BIQOS` and `bhiv-main-TANTRA`.

---

### 4.5 Chain E: MASTERDB / God's Eye Knowledge Grounding
*Status: BLOCKED [PROPOSED]*

```mermaid
flowchart TD
    MDB_OWN["Data / Source Owner Confirmation<br/>(Harsha / Pritesh / Central Data; Kavy/Rayyan in BIQOS docs)"] --> MDB_ACC["Access Permissions & Bearer Clearance (/capabilities 401)"]
    MDB_ACC --> MDB_META["Capability Seeding & MDU Parakosha Validation<br/>(0 Slice 1/SVACS Objects in /bcaes; DEC-03/DEC-04)"]
    MDB_META --> MDB_SPEC["Connection String / REST Contract / Schema"]
    MDB_SPEC --> MDB_IMPL["SVACS Registry Ingestion Adapter<br/>(Dhurvesh)"]
    MDB_IMPL --> MDB_VERIF["Knowledge Grounding Verification"]

    style MDB_OWN fill:#ffe6e6,stroke:#cc0000
    style MDB_ACC fill:#ffe6e6,stroke:#cc0000
    style MDB_META fill:#ffe6e6,stroke:#cc0000
    style MDB_SPEC fill:#ffe6e6,stroke:#cc0000
    style MDB_IMPL fill:#f9f9f9,stroke:#999999
    style MDB_VERIF fill:#f9f9f9,stroke:#999999
```

#### Dependency Breakdown for Chain E:
- **Brief Rule**: *"Include MasterDB/God's Eye View only after access and content are verified. Availability must be confirmed, not inferred from product names."*
- **Stakeholder Clarification (Kavy — QCG Integration Lead, 2026-11-26 & BIQOS-01 Audit, 2026-12-01):**
  - Kavy leads QCG Integration & UI / quantum gateway runtime on port 8080; MasterDB is **NOT** owned by QCG and belongs upstream to Harsha's team / Central Data (Harsha or Pritesh).
  - `BHIV-BIQOS` Slice 1 UI (`SafeApiClient`) polls `http://163.128.209.18:30308` read-only (`GET /health` `200`, `/capabilities` `401 Bearer required`, `/bcaes/registries/capability/objects` `200` with **`0` seeded Slice 1/SVACS objects** per `BLK-01`/`BLK-03`), while MDU Parakosha connectivity and lineage mapping remain blocked (`BLK-02`/`BLK-06`/`DEC-03`/`DEC-10`).
- **Current State**: Responsible SVACS data clearance, Bearer tokens, capability seeding, and MDU Parakosha validation remain pending.

---

### 4.6 Chain F: PKB-001 Niyantran Invariant Verification
*Status: REQUIREMENTS DOCUMENTED — IMPLEMENTATION / RUNTIME VERIFICATION / FORMAL APPROVAL PENDING*

```mermaid
flowchart TD
    PKB_SPEC["1. PKB-001 Specification Baseline<br/>[DOCUMENTED: Sakshi Thakur]"] --> PKB_REPO["2. Niyantran Repository & Approved Contract Inspection<br/>[PENDING REPOSITORY INSPECTION]"]
    PKB_REPO --> PKB_IMPL["3. Technical Implementation Evidence<br/>(Append-Only, Single-Writer, Crypto Envelope)<br/>[PENDING IMPLEMENTATION EVIDENCE]"]
    PKB_IMPL --> PKB_VERIF["4. Contract & Runtime Verification<br/>(Test Harness, Concurrency, Tamper Rejection)<br/>[PENDING TEST EVIDENCE]"]
    PKB_VERIF --> PKB_PARIKSHAK["5. PARIKSHAK-to-Niyantran Integration Evidence<br/>[PENDING INTEGRATION EVIDENCE]"]
    PKB_PARIKSHAK --> PKB_AUTH["6. Human / Approval Authority Acceptance<br/>[PENDING FORMAL APPROVAL: Harsha]"]
    PKB_AUTH --> PKB_WORKFLOW["7. Downstream Governed Task Workflow Acceptance<br/>[PENDING ACCEPTANCE]"]

    style PKB_SPEC fill:#e6f3ff,stroke:#0066cc
    style PKB_REPO fill:#fff2cc,stroke:#d6b656
    style PKB_IMPL fill:#fff2cc,stroke:#d6b656
    style PKB_VERIF fill:#fff2cc,stroke:#d6b656
    style PKB_PARIKSHAK fill:#fff2cc,stroke:#d6b656
    style PKB_AUTH fill:#fff2cc,stroke:#d6b656
    style PKB_WORKFLOW fill:#f9f9f9,stroke:#999999
```

#### Dependency Breakdown for Chain F:
1. **Specification Baseline (Documented by Sakshi Thakur)**:
   - **Invariant 1 — Append-only decision journaling:** Every review decision stored as a distinct event; earlier decisions not overwritten/deleted; failure events traceable.
   - **Invariant 2 — Single-writer concurrency protection:** Conflicting evaluation writes serialized via approved mechanism; lock acquisition, timeout, release, and recovery tested.
   - **Invariant 3 — Cryptographic envelope validation:** Candidate submissions validated before downstream acceptance; invalid/tampered submissions rejected.
2. **Schema & Versioning Limitations**:
   - PKB-001 documentation does **NOT** provide a complete, versioned API input/output JSON schema.
   - Information categories documented (product/task IDs, submitting actor, timestamps, commit refs, criteria, evidence, review result, approval state, provenance). Schema confirmation remains pending.
3. **Current Status Dimensions**:
   - Requirements: `DOCUMENTED`.
   - Implementation compliance: `PENDING REPOSITORY INSPECTION` (No Niyantran repository or code in `bhiv-SVACS`).
   - Runtime verification: `PENDING TEST EVIDENCE`.
   - Production readiness: `NOT ESTABLISHED`.
   - Formal approval: `PENDING APPROVAL AUTHORITY CONFIRMATION`.
4. **Governed Trace Rule**:
   - A mocked interface or contract test alone is **NOT** proof of live integration.

---

## 5. Prerequisite Matrix for Convergence Milestone

| Integration Item | Technical Prerequisite | Organizational Owner | Prerequisite Status | Impact if Unresolved |
|---|---|---|---|---|
| **C5SIR Ingestion** | Domain lead appointment, non-sensitive schema, sandbox access in Cyberguru-585 repo (`NOT FOUND` in `BHIV-BIQOS`) | Signals Corps Domain Lead / Harsha / Sakshi Thakur | **NOT FOUND IN BIQOS / BLOCKED — REPO CLARIFIED (Cyberguru-585)** | Joint multi-domain convergence cannot be demonstrated until domain authority and schema are confirmed |
| **Samachar Ingestion** | Ingestion OpenAPI spec & active service URL | Chandragupta / Om Patil | **BLOCKED** | Demonstrator must use local direct upload; breaks end-to-end intelligence ingest narrative |
| **Bucket Evidence** | VM endpoint (http://163.128.209.18:8012), /health verified, MongoDB workflow_ai.audit_logs reference confirmed; SVACS endpoint update & VM deployment executed *(distinct from TANTRA SQLite Bucket :3004 `/store`)* | Siddhesh Narkar (Service), Alay (Deploy), Nupur Gavane (SVACS Config) | **OWNER-REPORTED RESOLVED — SVACS CONFIG UPDATE & VM DEPLOYMENT PENDING** | Bucket VM is running and healthy; SVACS-to-Bucket E2E verification is BLOCKED until Nupur updates SVACS endpoint and SVACS is deployed on VM |
| **BIQOS / TANTRA SDK & Execution** | Technical brief alignment; distributable SDK wheel & KSML schemas; non-localhost `:3002`/`:3003` host; `:3003` replay-check fix; Sarathi JWKS alignment; `master` (`a2b0c86b`) vs `main` (`e39021f6`) resolution; `DEC-09` ownership & `DEC-01..DEC-10` approvals | Harsha (Architecture) / Raj (`@praj33`) & Aryan / Siddhesh (Associated) / Ranjit (Gated Bridge) | **NOT FOUND (SVACS/SDK) / PENDING — AWAITING FINALIZATION** | `EXECUTION_CONTRACT.md` found (`POST /run` match) but zero SVACS/SDK/KSML in `BHIV-BIQOS` or `bhiv-main-TANTRA`; InsightFlow `:3005` internal sink only; Slice 1 `:30308` discovery `100% NOT_RETRIEVABLE` |
| **PKB-001 Niyantran Invariants** | Niyantran repo inspection, approved contract schemas, runtime invariant tests (append-only, single-writer, crypto envelope), and PARIKSHAK-to-Niyantran E2E evidence | Sakshi Thakur (Lead) & Harsha (Approval Authority) | **REQUIREMENTS DOCUMENTED (Implementation & Tests Pending)** | Review decisions in demonstrator lack cryptographic envelope and concurrency guarantees until repository and test evidence are verified |
| **MasterDB Grounding** | Upstream data authority appointment (Harsha/Pritesh), Bearer clearance (`/capabilities` 401), capability seeding (`0` in `/bcaes`), MDU Parakosha `DEC-03` validation | Central Data Authority (Harsha/Pritesh) / Kavy & Rayyan / Shivam Pal | **BLOCKED — UPSTREAM OWNERSHIP CLARIFIED (Not QCG; 0 Seeded Objects)** | Clarified by Kavy: MasterDB belongs upstream to Central Data; BIQOS probes show `0` Slice 1/SVACS objects and `401 /capabilities` |
| **Trace ID Unification** | Reconciliation of `trace_id` vs `replay_id` in `backend/app/main.py` | Ankita / Harsha | **OPEN DECISION** | Downstream consumers (Bucket/TANTRA) receive inconsistent correlation identifiers |
| **Replay Storage Portability**| Confirm `REPLAY_STORAGE_DIR` (default `/tmp/svacs_replays`) vs persistent project-relative path | Rayyan / Vijay Dhawan | **OPEN DECISION** | Ephemeral `/tmp/svacs_replays` risk on container restarts; requires clean-clone verification |
| **Backend API Consolidation** | Merge `frontend/services/api/main_api.py` and `backend/app/main.py` | Rayyan / Harsha | **OPEN DECISION** | Dashboard non-image pages render empty arrays when pointing to vision backend |
| **SVACS Bucket Endpoint Migration & VM Deploy** | Update `BUCKET_URL` to `http://163.128.209.18:8012` in SVACS, inspect Render fallbacks, deploy SVACS to VM | Nupur Gavane (SVACS Config) / Alay (VM Deploy) | **PROPOSED / PENDING — ASSIGNED TO NUPUR (UNCONFIRMED)** | SVACS-to-Bucket E2E verification remains blocked until configuration is updated and deployed on VM |

---

## 6. Critical Path to Minimum Viable Demonstrator

To deliver a working, evidence-backed demonstrator within the first 72 hours per the Quest Brief:

1. **Step 1 (Hours 0–4)**: Freeze primary use case with Shivam Pal and Harsha. Freeze decision to use **SVACS Maritime Component Traceability & Surveillance** with non-military commercial vessel analogues and synthetic acoustic signatures.
2. **Step 2 (Hours 4–24)**: Validate VM endpoint route and health on http://163.128.209.18:8012 (Alay/Siddhesh), obtain exact MongoDB database/collection/document reference, and execute independent verification to confirm resolution of Render 503 cold starts.
3. **Step 3 (Hours 24–48)**: Unify `trace_id` and `replay_id` in `backend/app/main.py` so that image uploads produce an unbroken, single-ID evidence chain into local Bucket storage.
4. **Step 4 (Hours 48–72)**: Label C5SIR as **PROPOSED / ROADMAP ARCHITECTURE** and BIQOS integration as **PENDING — AWAITING FINALIZATION** (awaiting Harsha's confirmation) in the acceptance scorecard, preventing unverified or fraudulent integration claims.

