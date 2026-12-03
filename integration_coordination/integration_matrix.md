# BHIV × SEVA Defence Convergence Quest — Integration Matrix

**Mission:** BHIV × SEVA Defence Convergence Quest  
**Work Package:** Integration Coordination — Task Card G  
**Lead / Coordinator:** Rukayya Ansari  
**Document Version:** `1.2.0` (Converted from `integration_matrix.csv`)  
**Audit Date:** November 12, 2026 (Consolidated Evidence: November 26, 2026; Phase BIQOS-01/02: December 1, 2026; Phase TANTRA-01/02: December 3, 2026)
**Target Workspace:** `C:\Users\rukka\OneDrive\Desktop\Rukayya\Seva\bhiv-SVACS`  

---

## 1. Executive Summary & Register Overview

This document is the Markdown rendition of the canonical [`integration_matrix.csv`](integration_matrix.csv).
It maintains the complete 25-column technical contract across **25 interfaces** (14 canonical system boundary interfaces and 11 intra-repository routes across SVACS, C5SIR, BIQOS, and TANTRA contract cross-checks).

### Summary Breakdown:
- **Total Tracked Interfaces:** 25
- **Canonical System & External Boundaries (Rows 1–14):** 14 interfaces
- **Intra-Repository Subsystem Endpoints (Rows 15–25):** 11 routes (4 C5SIR, 7 BIQOS — TANTRA discovery `GET` strictly separated from CLO execution and audited against `bhiv-main-TANTRA-Gated-Bridge-Infrastructure`)
- **Schema Attributes per Interface:** Exactly 25 attributes
- **Overall Operational Status:** **PARTIALLY COMPLETE (Coordination Registers Complete; Cross-System Execution Blocked)**

---

## 2. High-Level Interface Inventory

| ID | Interface Name / Description | Provider | Consumer | Method | Endpoint | Status | Owner |
|:---|:---|:---|:---|:---:|:---|:---:|:---|
| `INT-SVACS-ACOUSTIC-INGEST` | Svacs Acoustic Ingest | SVACS Signal Layer | SVACS Ingestion Server | `POST` | `http://localhost:8000/ingest` | **INTERNAL PASS (DAEMON OFFLINE)** | Nupur Gavane |
| `INT-SVACS-PERCEPTION-FFT` | Svacs Perception Fft | SVACS Signal Layer | SVACS Perception Node | `PYTHON_CALL` | `perception_node.process_signal(chunk)` | **INTERNAL PASS (LOCAL FFT)** | Nupur Gavane |
| `INT-SVACS-PERCEPTION-NICAI` | Svacs Perception Nicai | SVACS Perception Node | NICAI / Intelligence Engine | `PYTHON_CALL / POST` | `vessel_intelligence_engine.process_intelligence() / historical ngrok` | **INTERNAL PASS (LOCAL RULE FALLBACK)** | Nupur Gavane (provider) / Ankita (consumer) |
| `INT-SVACS-INTEL-STATE` | Svacs Intel State | NICAI / Intelligence Engine | SVACS State Engine | `POST / PYTHON_CALL` | `http://localhost:8000/ingest/intelligence / StateEngine.process()` | **INTERNAL PASS (LOCAL LOG STREAM)** | Ankita (provider) / Raj (consumer) |
| `INT-SVACS-STATE-BUCKET` | Svacs State Bucket | SVACS State Engine / Signal Layer | Bucket Service (Evidence Store) | `POST / GET` | `http://163.128.209.18:8012 (/health, /bucket/artifact; VM Deployment)` | **OWNER-REPORTED RESOLVED — SVACS CONFIG UPDATE & VM DEPLOYMENT PENDING** | Siddhesh Narkar (Service Owner) & Alay (Deploy) / Nupur Gavane (SVACS Config) |
| `INT-SVACS-VISION-RUNTIME` | Svacs Vision Runtime | SVACS Vision Intelligence Runtime | SVACS Frontend Dashboard / API Clients | `POST` | `http://localhost:8000/intelligence/image (quick=true/false) / /api/v1/analyze` | **INTERNAL PASS (OFFLINE) / TRACE DIVERGENT** | Vijay Dhawan (ML/CV) / Nupur Gavane |
| `INT-SVACS-VISION-BUCKET` | Svacs Vision Bucket | SVACS Vision Runtime | Bucket Service | `POST` | `http://163.128.209.18:8012/bucket/artifact (VM Deployment; /health)` | **OWNER-REPORTED RESOLVED — SVACS CONFIG UPDATE & VM DEPLOYMENT PENDING** | Vijay Dhawan (provider) / Siddhesh Narkar (Service) & Alay (Deploy) / Nupur Gavane |
| `INT-SVACS-DASHBOARD-FEED` | Svacs Dashboard Feed | SVACS Backend API | React Vite Frontend | `GET` | `/signals, /perception, /intelligence, /state-events, /alerts, /vessels, /stage-metrics, /bucket/status, /health` | **NOT VERIFIED / STUBBED** | Nikhil (UI) / Backend maintainer |
| `INT-SAMACHAR-SVACS-INGEST` | Samachar Svacs Ingest | Samachar Ingestion Gateway | SVACS Vision & Intelligence Engine | `POST` | `https://c6e7-2409-40c2-1048-4c4f-d40e-1f12-f5dd-755a.ngrok-free.app/api/v1/intelligence/image (historical ngrok) / /intelligence/samachar` | **BLOCKED** | Chandragupta & Om Patil (Samachar) / SVACS Backend Owner |
| `INT-SIGNALS-CORPS-C5SIR-INGEST` | Signals Corps C5sir Ingest | Signals Corps / C5SIR Domain | BIQOS / Convergence Demonstrator | `UNKNOWN` | `UNKNOWN` | **NOT FOUND / BLOCKED — REPOSITORY CLARIFIED (Cyberguru-585)** | Signals Corps Lead (TBD) / Sakshi Thakur / Harsha |
| `INT-BIQOS-SVACS-CONVERGENCE` | Biqos Svacs Convergence | BIQOS Shared Governance Layer (TANTRA SDK / KSML / MDU) | SVACS | `UNKNOWN` | `NONE (No SVACS endpoint or BIQOS-SVACS adapter exists in BHIV-BIQOS)` | **NOT FOUND / BLOCKED — AWAITING FINALIZATION (Directed to Raj & Aryan)** | Harsha (Architecture Authority) / Raj (@praj33, BIQOS Lead) & Aryan / Rajaryan Verma (TANTRA Exec in CLO docs) |
| `INT-BIQOS-MASTERDB` | Biqos Masterdb | MASTERDB / God Eye View | BIQOS Slice 1 UI / SVACS | `GET` | `http://163.128.209.18:30308 (/health, /production/health, /runtime/identity, /capabilities [401], /capabilities/{id}/contract, /bcaes/registries/capability/objects)` | **BLOCKED — UPSTREAM OWNERSHIP CLARIFIED (Not QCG; 0 Seeded Slice 1/SVACS Capabilities)** | Upstream Data Authority (Harsha's Team / Central Data) & Shivam Pal (SVACS); Kavy / Rayyan (MASTERDB/IAM in BIQOS docs); Raj (@praj33, BIQOS Slice 1) |
| `INT-SVACS-INSIGHTFLOW` | Svacs Insightflow | SVACS Execution Observability | InsightFlow / Pravah / CET | `LOG_STREAM` | `execution_observability.jsonl` | **NOT VERIFIED / LOCAL LOG ONLY** | Nupur Gavane (SVACS) / Tanvi (InsightFlow) |
| `INT-PKB-NIYANTRAN` | Pkb Niyantran | PKB-001 Niyantran Task Workflow | Demonstrator Core | `UNKNOWN` | `UNKNOWN` | **REQUIREMENTS DOCUMENTED — IMPLEMENTATION / VERIFICATION PENDING** | Sakshi Thakur (PKB Task-Engine Invariants) |
| `INT-C5SIR-SIGNAL-INGEST` | C5sir Signal Ingest | C5SIR Intelligence Engine | External API Consumers | `POST` | `http://localhost:8000/signal` | **INTERNAL PASS (CROP SCOPE)** | C5SIR Lead / Harsha |
| `INT-C5SIR-REPLAY-AUDIT` | C5sir Replay Audit | C5SIR Audit Engine | External API Consumers | `POST` | `http://localhost:8000/replay` | **INTERNAL PASS (LOCAL AUDIT)** | C5SIR Lead / Harsha |
| `INT-C5SIR-MOCK-BUCKET` | C5sir Mock Bucket | C5SIR Mock Storage Service | C5SIR Internal Pipeline | `POST` | `http://localhost:8000/bucket/artifact` | **INTERNAL MOCK** | C5SIR Lead / Harsha |
| `INT-C5SIR-CANONICAL-HASH` | C5sir Canonical Hash | C5SIR Core Utilities | Demonstrator Core / Audit Consumers | `PYTHON_CALL` | `canonical_chain_hash(data: dict) -> str` | **VERIFIED UTILITY** | C5SIR Lead / Harsha |
| `INT-BIQOS-VAJRA-AUTH` | Biqos Vajra Auth | BIQOS Authority Adapter | BIQOS CLO Agent | `PYTHON_CALL` | `VajraTrustAdapter.verify_authority() & record_truthstore_evidence() (vajra_url http://localhost:8080 uncalled over HTTP)` | **IMPLEMENTED — RUNTIME UNVERIFIED (IN-PROCESS ONLY)** | Siddhesh Narkar (VAJRA) / Ansh (CLO Build Owner; @praj33 CODEOWNERS fallback) |
| `INT-BIQOS-CLO-RESEARCH` | Biqos Clo Research | BIQOS CLO Runtime | External / ECC API Callers | `POST / GET` | `http://127.0.0.1:8085 (/api/v1/clo/research, /api/v1/clo/analyse, /health, /api/v1/clo/documents, /api/v1/clo/documents/{document_id})` | **IMPLEMENTED — RUNTIME UNVERIFIED (LEGAL SCOPE; IN-PROCESS)** | Ansh (CLO Build Owner; @praj33 CODEOWNERS fallback) / Rahil (ECC spec) |
| `INT-BIQOS-MDU-PROVENANCE` | Biqos Mdu Provenance | BIQOS MDU Lineage Adapter | Internal CLO Event Stream (Target: MDU Parakosha) | `PYTHON_CALL / GET` | `MduLineageAdapter.record_event() / GET http://127.0.0.1:8085/api/v1/clo/mdu-lineage` | **IMPLEMENTED — RUNTIME UNVERIFIED (LOCAL MEMORY; MDU APPROVAL PENDING)** | Nupur Gavane (MDU Authority) / Ansh (CLO Build Owner) |
| `INT-BIQOS-TANTRA-DISPATCH` | Biqos Tantra Dispatch | BIQOS CLO TANTRA Adapter (Outbound Forwarder) | External TANTRA Execution Service | `POST` | `http://localhost:3003/run (uncalled by api.py; hardcodes localhost:3003)` | **NOT VERIFIED / STUBBED (LOCALHOST UNVERIFIED)** | Raj & Siddhesh (TANTRA Associated; DEC-09 sole accountability unassigned); Ranjit (Gated Bridge); Rajaryan Verma / Ansh (CLO docs) |
| `INT-BIQOS-TANTRA-DISCOVERY` | Biqos Tantra Discovery | MASTERDB / TANTRA Public Discovery API | BIQOS Slice 1 UI (SafeApiClient / MasterDbReadOnlyAdapter) | `GET` | `http://163.128.209.18:30308/discovery/packages & /tantra/packages/{package_id}/runtime` | **BLOCKED — ACCESS / DEPENDENCY (100% NOT_RETRIEVABLE; SEPARATE FROM CLO EXECUTION)** | Raj (@praj33, BIQOS Slice 1 Lead); TANTRA associated: Siddhesh & Raj (DEC-09 sole accountability unassigned); Kavy/Rayyan (MASTERDB) |
| `INT-BIQOS-CLO-TANTRA-WORKLOAD` | Biqos Clo Tantra Workload | BIQOS CLO TANTRA Participant Endpoint | TANTRA Gated Bridge / Execution Callers | `POST` | `http://127.0.0.1:8085/api/v1/clo/tantra/workload` | **IMPLEMENTED — RUNTIME UNVERIFIED (IN-PROCESS LEGAL PARTICIPANT)** | Ansh (CLO Build Owner; @praj33 CODEOWNERS fallback) / Raj & Siddhesh (TANTRA associated) |
| `INT-BIQOS-INSIGHTFLOW-TELEMETRY` | Biqos Insightflow Telemetry | BIQOS CLO Passive Telemetry Adapter | External InsightFlow Telemetry Collector | `POST` | `http://localhost:3005/api/v1/telemetry (env INSIGHTFLOW_URL; INSIGHTFLOW_ENABLED=false default)` | **IMPLEMENTED — RUNTIME UNVERIFIED (DISABLED BY DEFAULT)** | Ansh (CLO Build Owner) / Vijay Dhawan (CLO docs) / Shivam & Rayyan (SYSTEM_BOUNDARIES) |

---

## 3. Full Comprehensive 25-Column Matrix

> [!NOTE]
> The table below contains all 25 attributes as defined in Task Card G. In graphical markdown viewers, this table is horizontally scrollable.

| integration_id | provider | consumer | owner | repository | branch | contract_reference | contract_version | method | endpoint | authentication | request_schema | response_schema | trace_metadata | timeout_retry | error_handling | permissions | test_command | expected_result | actual_result | status | evidence_reference | blocker | next_action | last_verified_at |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| INT-SVACS-ACOUSTIC-INGEST | SVACS Signal Layer | SVACS Ingestion Server | Nupur Gavane | bhiv-SVACS | rukayya/integration-coordination | frontend/shared/schemas/signal_chunk_schema.json | 1.0.0 | POST | http://localhost:8000/ingest | NONE | SignalChunk (samples: 4000 floats, sample_rate: 4000, trace_id: UUID4, vessel_type: str, snr_db: float) | {"status": "ok", "trace_id": "<UUID4>"} | UUID4 trace_id generated per chunk and returned unchanged | 5s timeout, no auto-retry | HTTP 400 bad JSON; HTTP 422 with structured reason for missing/invalid fields | UNCLASSIFIED_DEV | python services/data_layer/trace_test.py | HTTP 200 with matching trace_id for valid chunk; HTTP 422 for malformed/missing trace_id | 10/10 PASS on trace continuity; 6/6 PASS on failure handling | INTERNAL PASS (DAEMON OFFLINE) | frontend/services/data_layer/trace_test_log.txt; frontend/services/data_layer/test_failures_log.txt | Ingestion server not running as standing daemon in current workspace session | Deploy and verify standing ingestion service with Rayyan | 2026-11-12 |
| INT-SVACS-PERCEPTION-FFT | SVACS Signal Layer | SVACS Perception Node | Nupur Gavane | bhiv-SVACS | rukayya/integration-coordination | frontend/review_packets/PERCEPTION_NODE_GUIDE.md; handoff_for_acoustic_node.md | 1.0.0 | PYTHON_CALL | perception_node.process_signal(chunk) | NONE (in-process) | SignalChunk dict (samples: 4000 floats, sample_rate: 4000, trace_id: UUID4) | perception_event (trace_id: str, vessel_type: str, confidence_score: float, dominant_freq_hz: float, anomaly_flag: bool) | trace_id copied directly from chunk to perception_event without regeneration | In-process execution (~2-15ms numpy FFT), no retry | Safe fallback on freq_hz="mixed" (anomaly multi-peak); returns unknown if SNR < threshold | UNCLASSIFIED_DEV | python services/data_layer/phase2_self_integration.py | 5/5 vessel types correctly parsed with 4000 samples and valid trace_id | 5/5 PASS in phase2_integration_results.json; 35/35 PASS (7 checks x 5 vessels) in test_edge_cases_results.json | INTERNAL PASS (LOCAL FFT) | frontend/services/data_layer/phase2_integration_results.json; frontend/services/data_layer/test_edge_cases_results.json | NONE | Submit contract verification evidence to Harsha for architecture audit | 2026-11-12 |
| INT-SVACS-PERCEPTION-NICAI | SVACS Perception Node | NICAI / Intelligence Engine | Nupur Gavane (provider) / Ankita (consumer) | bhiv-SVACS | rukayya/integration-coordination | frontend/review_packets/nupur_integration.md#phase-14 | 1.0.0 | PYTHON_CALL / POST | vessel_intelligence_engine.process_intelligence() / historical ngrok | NONE | perception_event (trace_id, vessel_type, confidence_score, dominant_freq_hz, anomaly_flag) | intelligence_event (trace_id, vessel_type, confidence, risk_level, anomaly_flag, explanation, validation_status) | trace_id preserved from perception_event to intelligence_event | ngrok timeout ~1000ms latency; local engine instantaneous, no auto-retry | Structured validation status (ALLOW, FLAG, DENY); explanation string | UNCLASSIFIED_DEV | python services/data_layer/validate_trace.py | Trace ID preserved across all stages; risk levels correctly assigned; AIS spoofing flagged | 5/5 PASS on 5_trace_cases.json; 12/12 PASS on noisy scenarios (seed=42) | INTERNAL PASS (LOCAL RULE FALLBACK) | frontend/services/data_layer/5_trace_cases.json; frontend/services/data_layer/noisy_scenario_log.jsonl | Ankita remote NICAI ngrok service is offline; running against local deterministic rule engine | Confirm canonical deployment host for NICAI with Rayyan and Ankita | 2026-11-12 |
| INT-SVACS-INTEL-STATE | NICAI / Intelligence Engine | SVACS State Engine | Ankita (provider) / Raj (consumer) | bhiv-SVACS | rukayya/integration-coordination | frontend/services/state_engine/schemas/state_event.py | 1.0.0 | POST / PYTHON_CALL | http://localhost:8000/ingest/intelligence / StateEngine.process() | NONE | IntelligenceEvent (trace_id, vessel_type, confidence, risk_level, anomaly_flag, explanation) | StateEvent (trace_id, vessel_type, risk_level, state, anomaly_flag, timestamp, short_label) | trace_id validated via trace_validator.py; raises TraceValidationError if missing/corrupt | Synchronous FastAPI handling; no auto-retry | TraceValidationError / TraceContinuityError raises HTTP 400 | UNCLASSIFIED_DEV | python services/state_engine/state_engine.py | Transition from NORMAL to WARNING/ALERT/CRITICAL based on risk_level and anomaly_flag | State transitions verified in 5_trace_cases.json and execution_observability.jsonl | INTERNAL PASS (LOCAL LOG STREAM) | frontend/services/state_engine/schemas/state_event.py; frontend/services/data_layer/execution_observability.jsonl | State Engine HTTP server not hosted as continuous service; relies on in-process calls or log replay | Package State Engine with Rayyan into single runbook | 2026-11-12 |
| INT-SVACS-STATE-BUCKET | SVACS State Engine / Signal Layer | Bucket Service (Evidence Store) | Siddhesh Narkar (Service Owner) & Alay (Deploy) / Nupur Gavane (SVACS Config) | bhiv-SVACS | rukayya/integration-coordination | frontend/services/data_layer/bucket_verification.py | 1.0.0 | POST / GET | http://163.128.209.18:8012 (/health, /bucket/artifact; VM Deployment) | NONE | ArtifactEnvelope (artifact_id, timestamp_utc, schema_version, source_module_id, artifact_type, parent_hash, payload) | {"success": true, "artifact_id": "<UUID4>", "hash": "<SHA256>"} | trace_id placed inside payload dictionary; parent_hash links to prior chain head | 30s HTTP timeout; manual hash chaining via parent_hash | Non-fatal in caller; logged to bucket_verification_log.jsonl | UNCLASSIFIED_DEV | python services/data_layer/bucket_verification.py | POST artifact returns hash; GET by artifact_id returns payload; SHA256(sent) == SHA256(read) | 5/5 PASS recorded in May 2026; live service on Render currently returns HTTP 503 cold-start timeout | OWNER-REPORTED RESOLVED — SVACS CONFIG UPDATE & VM DEPLOYMENT PENDING | VM http://163.128.209.18:8012/health; MongoDB workflow_ai.audit_logs (artifact 58131ebc-8a66-447b-a700-83e8a9d2f2b2); tests/test_cors_configuration.py passed (2026-11-26); TANTRA-01 Bucket contract check (2026-12-03): bhiv-main-TANTRA services/bucket/app.js (:3004 SQLite) separate from BHIV Bucket VM (:8012) | SVACS is not yet deployed on VM and still points to old Render Bucket URL; endpoint update assigned to Nupur (unconfirmed); Distinct from TANTRA SQLite Bucket :3004 (services/bucket/app.js POST /store) — incompatible endpoints/backends | Verify Nupur completes SVACS Bucket endpoint update to http://163.128.209.18:8012 and deploy SVACS to VM with Alay | 2026-11-26 |
| INT-SVACS-VISION-RUNTIME | SVACS Vision Intelligence Runtime | SVACS Frontend Dashboard / API Clients | Vijay Dhawan (ML/CV) / Nupur Gavane | bhiv-SVACS | rukayya/integration-coordination | backend/app/models/schemas.py | 1.0.0 | POST | http://localhost:8000/intelligence/image (quick=true/false) / /api/v1/analyze | NONE (CORS allowlist: localhost:5173 localhost:5174 *.onrender.com) | Multipart form-data (file: image/jpeg image/png) | UploadImageResponse (trace_id, validation_status, vessel_detected, vessel_class, confidence_score, ocr_text, detections, top_predictions, explanation, explainable_image_base64) | API handler generates trace_id (UUID4); vision_orchestrator independently generates replay_id (UUID4) - divergent IDs | Client timeout 150s (Signals.tsx); server lazy model loading ~15-45s on first call | HTTP 400 for empty file; HTTP 500 with structured JSON error object (never bare 502) | UNCLASSIFIED_DEV (commercial vessel photographs) | python backend/test_api.py backend/ship1.jpeg | HTTP 200 with classified vessel; confidence >= 0.60; bounding box; explainable image base64 | Tested locally with 6 photographs (3 PASS, 1 inconsistency, 2 scope misses); offline operation verified | INTERNAL PASS (OFFLINE) / TRACE DIVERGENT | backend/operational_integration_sprint/RUNTIME_VALIDATION_REPORT.md; backend/TESTING_PACKET.md | Backend server not running as daemon; trace_id vs replay_id divergence unresolved in code | Ankita and Harsha to confirm passing trace_id to vision_orchestrator.process_bytes() | 2026-11-12 |
| INT-SVACS-VISION-BUCKET | SVACS Vision Runtime | Bucket Service | Vijay Dhawan (provider) / Siddhesh Narkar (Service) & Alay (Deploy) / Nupur Gavane | bhiv-SVACS | rukayya/integration-coordination | backend/app/services/bucket_client.py | 1.0.0 | POST | http://163.128.209.18:8012/bucket/artifact (VM Deployment; /health) | NONE | ArtifactEnvelope (source_module_id="vision_runtime_backend", artifact_type="vision_detection", trace_id, parent_hash, payload) | {"success": true, "artifact_id": "<UUID4>", "hash_sent": "<SHA256>", "stored": true} | trace_id passes replay_id from vision orchestrator | 15s timeout; non-fatal (does not block image analysis response) | Returns dict with success=False reason body; does not raise | UNCLASSIFIED_DEV | Inline test via POST /intelligence/image | HTTP 200/201 from Bucket with stored confirmation | FAIL (2/2 live attempts returned HTTP 503 due to Render cold start) | OWNER-REPORTED RESOLVED — SVACS CONFIG UPDATE & VM DEPLOYMENT PENDING | Historical Render 503 (0/2 pass); VM http://163.128.209.18:8012; MongoDB workflow_ai.audit_logs confirmed; TANTRA-01 Bucket contract check (2026-12-03): TANTRA :3004 SQLite /store separate from BHIV Bucket VM (:8012) | Historical Render cold starts (HTTP 503); SVACS not deployed on VM and still points to old Render URL in config (assigned to Nupur, unconfirmed); Distinct from TANTRA SQLite Bucket :3004 (services/bucket/app.js POST /store) — incompatible endpoints/backends | Track Nupur's configuration update, deploy SVACS to VM, and execute live vision artifact write re-test | 2026-11-26 |
| INT-SVACS-DASHBOARD-FEED | SVACS Backend API | React Vite Frontend | Nikhil (UI) / Backend maintainer | bhiv-SVACS | rukayya/integration-coordination | frontend/src/domain/types.ts; frontend/src/api/adapter.ts | 1.0.0 | GET | /signals, /perception, /intelligence, /state-events, /alerts, /vessels, /stage-metrics, /bucket/status, /health | NONE | Empty GET query | JSON arrays of domain entities (SignalChunk, PerceptionEvent, IntelligenceEvent, etc.) | Entity records include trace_id string | Polling interval 2000ms (VITE_POLL_INTERVAL_MS) | Returns empty arrays on fetch failure | UNCLASSIFIED_DEV | curl http://localhost:8000/health | Return real telemetry and event streams | backend/app/main.py stubs non-image endpoints as empty lists [] or hardcoded constants | NOT VERIFIED / STUBBED | backend/app/main.py#L386-L475; frontend/src/api/adapter.ts | Architectural duality between backend/app/main.py (vision focus) and frontend/services/api/main_api.py (log replay focus) | Harsha to approve single canonical backend server implementation | 2026-11-12 |
| INT-SAMACHAR-SVACS-INGEST | Samachar Ingestion Gateway | SVACS Vision & Intelligence Engine | Chandragupta & Om Patil (Samachar) / SVACS Backend Owner | EXTERNAL (not in workspace) | UNKNOWN | frontend/services/api/main_api.py#L42; backend/REVIEW_PACKET.md#quick-start-for-samachar-integration | UNKNOWN | POST | https://c6e7-2409-40c2-1048-4c4f-d40e-1f12-f5dd-755a.ngrok-free.app/api/v1/intelligence/image (historical ngrok) / /intelligence/samachar | UNKNOWN | Multipart image / structured intelligence payload dict | Structured intelligence JSON | UNKNOWN | 180s httpx timeout in main_api.py | Raises HTTP 502 on bad status; HTTP 504 on timeout | UNCLASSIFIED_DEV | NOT RUN | Ingest image via Samachar; route to SVACS; return classified intelligence | NOT RUN - Documented gap; frontend bypasses Samachar to post directly to SVACS /intelligence/image | BLOCKED | backend/operational_integration_sprint/RUNTIME_VALIDATION_REPORT.md#stage-2-samachar | Samachar ngrok tunnel offline; OpenAPI specification and active host not provided by Chandragupta | Rukayya to request official OpenAPI spec and test endpoint from Chandragupta | 2026-11-12 |
| INT-SIGNALS-CORPS-C5SIR-INGEST | Signals Corps / C5SIR Domain | BIQOS / Convergence Demonstrator | Signals Corps Lead (TBD) / Sakshi Thakur / Harsha | Cyberguru-585/Full-tantra-constitutional-convergence.git | UNKNOWN | NOT PROVIDED | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | NOT PROVIDED | NOT PROVIDED | UNKNOWN | UNKNOWN | UNKNOWN | CLASSIFIED BOUNDARY TBD (Must use authorised non-classified dev data) | NOT RUN | Secure signal/communications/infrastructure telemetry ingestion | NOT RUN - Zero military signal implementation; zero references to C5SIR or Cyberguru-585 found in BHIV-BIQOS (BIQOS-01) | NOT FOUND / BLOCKED — REPOSITORY CLARIFIED (Cyberguru-585) | Quest Brief Page 5 Task K; Harsha Clarification (Nov 2026); BHIV-BIQOS-01 Read-Only Audit (2026-12-01) | Domain lead unconfirmed; active interface schema, sandbox credentials, and test environment pending in Cyberguru-585; zero C5SIR references or endpoints in BHIV-BIQOS | Confirm domain lead with Shivam Pal; request active schema and sandbox access for Cyberguru-585 repository | 2026-12-01 |
| INT-BIQOS-SVACS-CONVERGENCE | BIQOS Shared Governance Layer (TANTRA SDK / KSML / MDU) | SVACS | Harsha (Architecture Authority) / Raj (@praj33, BIQOS Lead) & Aryan / Rajaryan Verma (TANTRA Exec in CLO docs) | praj33/BHIV-BIQOS & BHIV-Engineering-Exchange/bhiv-main-TANTRA-Gated-Bridge-Infrastructure (zero SVACS endpoints in either repo) | BHIV-BIQOS: main; TANTRA: master (a2b0c86b, 2026-11-04) / main (e39021f6, 2026-11-17) | Task Brief Sec 4; BHIV-BIQOS/01-source-data/Capability_Census.json (#43 #51 #74); P0_DECISIONS_REQUIRED.md (DEC-08 DEC-09); bhiv-main-TANTRA services/execution/EXECUTION_CONTRACT.md & services/sdk/* | UNKNOWN | UNKNOWN | NONE (No SVACS endpoint or BIQOS-SVACS adapter exists in BHIV-BIQOS) | TANTRA Sarathi RS256+EdDSA JWKS (services/sarathi/app.js); BIQOS CLO uses non-production placeholder/eyJ check; zero SVACS auth | NOT FOUND (KSML & SVACS telemetry/maritime schemas absent in BHIV-BIQOS & TANTRA; TANTRA services/sdk/ is internal config/logging only) | NOT FOUND (Governed SVACS workflow events absent; TANTRA Execution POST /run returns trace_id, execution_id, status, result, artifact_location, artifact_id, artifact_hash) | TANTRA generates trace_id + execution_id + cet_hash (sha256 trace_id:execution_id); correlation_id & replay_id ABSENT in TANTRA & BIQOS | UNKNOWN | UNKNOWN | UNCLASSIFIED_DEV | NOT RUN | Governed service discovery and trace continuity across SVACS and C5SIR | NOT RUN - BIQOS-01 (2026-12-01) & TANTRA-01 (2026-12-03) verified zero SVACS endpoints, zero distributable TANTRA SDK package/wheel, zero KSML schemas, and zero vessel/acoustic contracts across BHIV-BIQOS & bhiv-main-TANTRA | NOT FOUND / BLOCKED — AWAITING FINALIZATION (Directed to Raj & Aryan) | Quest Brief Page 6 Sec 4; Harsha & Raj Clarifications (Nov 2026); BHIV-BIQOS-01 Audit (2026-12-01); TANTRA-01 Audit of bhiv-main-TANTRA (2026-12-03: master a2b0c86b vs main e39021f6, services/execution/EXECUTION_CONTRACT.md, services/sdk/) | BIQOS/TANTRA integration pending finalization; zero SVACS contracts; distributable SDK wheel & KSML schemas NOT FOUND (services/sdk/ internal only); TANTRA master/main MasterDB auth divergence unresolved; Execution :3003 lacks jti_store replay check; DEC-09 sole accountability unassigned | Transmit TANTRA-01 & BIQOS-01 gap findings to Harsha, Raj & Aryan; confirm authoritative TANTRA branch (master vs main), SDK/KSML ownership, trace/correlation alignment, and DEC-09 owner | 2026-12-03 |
| INT-BIQOS-MASTERDB | MASTERDB / God Eye View | BIQOS Slice 1 UI / SVACS | Upstream Data Authority (Harsha's Team / Central Data) & Shivam Pal (SVACS); Kavy / Rayyan (MASTERDB/IAM in BIQOS docs); Raj (@praj33, BIQOS Slice 1) | praj33/BHIV-BIQOS (app/src/services/masterdb.ts & apiClient.ts); external MASTERDB service | main | BHIV-BIQOS/docs/contracts/CONTRACT_STATUS.md:L13-L14; app/src/types/masterdb.ts | v1.3.0 (MASTERDB) / v1.0.0 (BCAES) | GET | http://163.128.209.18:30308 (/health, /production/health, /runtime/identity, /capabilities [401], /capabilities/{id}/contract, /bcaes/registries/capability/objects) | Bearer Token required for /capabilities (401); zero auth headers on public /health and /bcaes/* | Path param capabilityId (GET only, Accept: application/json, 8s timeout, same-origin) | MasterDbHealthResponse, MasterDbRuntimeIdentity, MasterDbCapability[], BcaesRegistryObjectsResponse, MasterDbCapabilityContract | NONE in Slice 1 UI (PLAN-INF-01 proposes X-BHIV-Trace-ID headers for MASTERDB-MDU; unimplemented) | 8000ms AbortController timeout; concurrent checkConnectivity() promise deduplication | Returns structured ApiFailure (TIMEOUT / NETWORK_ERROR / HTTP_ERROR / INVALID_JSON) and offline local census fallback | Access permission, dataset inventory, and provenance must be confirmed; Slice 1 UI strictly read-only | cd app && npm test (Vitest mocked fetch/spies); historical curl probes EVD-NET-01..03 (2026-10-26) | Read-only capability discovery for ecosystem/SVACS assets | HISTORICAL: 47/47 mocked Vitest pass (EVD-TST-04, 2026-10-29); live EVD-NET-01..03 returned /health 200, /capabilities 401, /bcaes 200 with 0 seeded objects; zero SVACS credentials or maritime records | BLOCKED — UPSTREAM OWNERSHIP CLARIFIED (Not QCG; 0 Seeded Slice 1/SVACS Capabilities) | BHIV-BIQOS/docs/evidence/EVIDENCE_INDEX.md; Kavy Clarification (2026-11-26: QCG runs on 8080, does not own MasterDB); BIQOS-01 Audit (2026-12-01); TANTRA-01 (2026-12-03): bhiv-main-TANTRA master a2b0c86b (core/app.js#L31 :30308 + masterdb_auth.js) vs main e39021f6 (kosha.blackholeinfiverse.com + sarathi_auth.js RS256) | /capabilities blocked by 401 Bearer auth (BLK-03); 0 Slice 1 or SVACS capabilities seeded (BLK-01); MDU Parakosha connectivity/schema mismatch (BLK-02/BLK-06); SVACS MasterDB credentials unconfirmed; TANTRA master (2026-11-04, :30308 + password /auth/token) vs main (2026-11-17, kosha.blackholeinfiverse.com + Sarathi RS256) divergence unresolved | Coordinate with Harsha, Pritesh & Rayyan for MasterDB credentials/seeding (DEC-02/DEC-04) and confirm TANTRA master vs main auth target (:30308 vs kosha.blackholeinfiverse.com) or freeze SVACS static vessel_registry.json fallback | 2026-12-03 |
| INT-SVACS-INSIGHTFLOW | SVACS Execution Observability | InsightFlow / Pravah / CET | Nupur Gavane (SVACS) / Tanvi (InsightFlow) | bhiv-SVACS (frontend/services/data_layer) | rukayya/integration-coordination | frontend/review_packets/nupur_integration.md#phase-14 | 1.0.0 | LOG_STREAM | execution_observability.jsonl | File system read / adapter | N/A (file stream) | Observability Event (event_type, from_stage, to_stage, trace_id, latency_ms, status, cet_hash) | trace_id preserved; cet_hash preserved untouched if received | Asynchronous polling | Structured error fields (error, reason, trace_id, stage) | UNCLASSIFIED_DEV | NOT RUN | InsightFlow adapter reads observability stream without schema mismatch | Alignment documented; sample events confirmed; live streaming endpoint pending official deployment | NOT VERIFIED / LOCAL LOG ONLY | frontend/services/data_layer/execution_observability.jsonl; frontend/review_packets/nupur_integration.md#phase-14; TANTRA-01 (2026-12-03): bhiv-main-TANTRA services/insightflow/INTEGRATION_CONTRACT.md, local_receiver.js (:3005), docs/API.md#L376 | InsightFlow consumer adapter not integrated into this repository; TANTRA INTEGRATION_CONTRACT.md confirms no live external InsightFlow collector exists (TANTRA :3005 is local JSONL sink only; INSIGHTFLOW_ENABLED=false default; 163.128.209.18:8122 is separate InsightBridge) | Confirm with Tanvi, Rayyan & Shivam whether target collector is external InsightFlow webhook, TANTRA internal :3005 JSONL receiver, or pull adapter | 2026-12-03 |
| INT-PKB-NIYANTRAN | PKB-001 Niyantran Task Workflow | Demonstrator Core | Sakshi Thakur (PKB Task-Engine Invariants) | EXTERNAL (not in workspace) | UNKNOWN | Task Brief Task Card E (PKB-001) | 1.0.0 (PKB-001) | UNKNOWN | UNKNOWN | Cryptographic envelope validation | Append-only review decision events, single-writer concurrency | Validated task outcome | Cryptographic envelope ID / trace | UNKNOWN | Rejected/invalid submissions observable without leaking secrets | UNCLASSIFIED_DEV | NOT RUN | Enforcement of append-only events and single-writer concurrency | NOT RUN - Zero PKB-001 code or tests in bhiv-SVACS-main | REQUIREMENTS DOCUMENTED — IMPLEMENTATION / VERIFICATION PENDING | BHIV_SEVA_Defence_Convergence_Quest_Individual_Tasks.pdf (Page 4 Task E) | Sakshi Thakur supplied specification baseline defining 3 mandatory invariants (append-only journaling, single-writer concurrency, crypto envelope); versioned JSON schema, Niyantran repo/code, and 4 invariant test proofs pending | Inspect Niyantran repository and verify 4 invariant test proofs (TEST-PKB-001-APPEND-ONLY, SINGLE-WRITER, CRYPTO-ENVELOPE, PARIKSHAK-NIYANTRAN-E2E) | 2026-11-12 |
| INT-C5SIR-SIGNAL-INGEST | C5SIR Intelligence Engine | External API Consumers | C5SIR Lead / Harsha | Full-Sanskar-tantra-constitutional-convergence | main | Full-Sanskar-.../api.py#L453; README.md#L79 | 1.0.0 | POST | http://localhost:8000/signal | NONE | SignalInput (trace_id: str, signal: dict) | PipelineResult (contract_version: "v1", trace_id: str, ranking: list, status: str) | Single trace_id propagated across input, sanskar, core, enforcement, truth | Synchronous FastAPI execution, no auto-retry | Structured failure payload with stage-specific error reasons | UNCLASSIFIED_DEV | python test.py | HTTP 200 with ranking board, score breakdown, and truth hash | Executes deterministic crop-yield scoring pipeline; evaluates agricultural data (crop_yield.csv) | INTERNAL PASS (CROP SCOPE) | Full-Sanskar-.../trace_continuity_proof.json; Full-Sanskar-.../determinism_proof.json | Evaluates agricultural crop data; zero maritime or tactical telemetry interfaces implemented | Harsha to determine whether C5SIR participates purely as deterministic hashing utility or is bounded out | 2026-11-12 |
| INT-C5SIR-REPLAY-AUDIT | C5SIR Audit Engine | External API Consumers | C5SIR Lead / Harsha | Full-Sanskar-tantra-constitutional-convergence | main | Full-Sanskar-.../api.py#L586; README.md#L82 | 1.0.0 | POST | http://localhost:8000/replay | NONE | ReplayInput (trace_id: str) | ReplayVerificationResult (trace_id: str, deterministic_match: bool, stage_hashes: dict) | trace_id looked up in local memory/file store | Synchronous execution, no retry | HTTP 404 if trace_id not found | UNCLASSIFIED_DEV | python test.py | Deterministic match confirmed against prior execution hash | Deterministic replay verified locally; zero outgoing HTTP connectivity | INTERNAL PASS (LOCAL AUDIT) | Full-Sanskar-.../determinism_proof.json; Full-Sanskar-.../truth_store.json | Internal trace lookup only; no external network event subscriber | Define whether SVACS replay IDs can be submitted to C5SIR /replay endpoint | 2026-11-12 |
| INT-C5SIR-MOCK-BUCKET | C5SIR Mock Storage Service | C5SIR Internal Pipeline | C5SIR Lead / Harsha | Full-Sanskar-tantra-constitutional-convergence | main | Full-Sanskar-.../api.py#L850 | 1.0.0 | POST | http://localhost:8000/bucket/artifact | NONE | ArtifactEnvelope (artifact_id: str, payload: dict, parent_hash: str) | {"success": true, "stored": true, "hash": "<SHA256>"} | trace_id preserved in payload dict | In-process dictionary write | Raises HTTP 400 on malformed envelope | UNCLASSIFIED_DEV | python api.py & curl -X POST http://localhost:8000/bucket/artifact | Artifact stored in ephemeral dictionary; hash returned | Passes internal tests; stores in-memory only | INTERNAL MOCK | Full-Sanskar-.../api.py#L850-L875 | In-process mock only; cannot be used as production persistent store | Harsha to ensure demonstrators do not mistake C5SIR in-process mock for shared Bucket | 2026-11-12 |
| INT-C5SIR-CANONICAL-HASH | C5SIR Core Utilities | Demonstrator Core / Audit Consumers | C5SIR Lead / Harsha | Full-Sanskar-tantra-constitutional-convergence | main | canonical_serialization.py#L6-L23 | 1.0.0 | PYTHON_CALL | canonical_chain_hash(data: dict) -> str | NONE (in-process) | dict (arbitrary structured data dictionary) | 64-character SHA-256 hexadecimal string | Hash computed over canonical JSON serialization (sorted keys, no whitespace) | Instantaneous CPU calculation (~0.1ms) | Raises TypeError if data is not JSON-serializable | UNCLASSIFIED_DEV | python -c "from canonical_serialization import canonical_chain_hash; print(canonical_chain_hash({'test': 1}))" | Deterministic 64-char hex SHA-256 string | Produces deterministic SHA-256 hashes across repeated executions | VERIFIED UTILITY | Full-Sanskar-.../canonical_serialization.py; Full-Sanskar-.../trace_continuity_proof.json | Function operable locally; cross-repository library package not distributed | Package canonical_serialization into shared utility or agree on standalone import | 2026-11-12 |
| INT-BIQOS-VAJRA-AUTH | BIQOS Authority Adapter | BIQOS CLO Agent | Siddhesh Narkar (VAJRA) / Ansh (CLO Build Owner; @praj33 CODEOWNERS fallback) | praj33/BHIV-BIQOS | main | clo/adapters/vajra_adapter.py#L25-L178; SECURITY.md | 1.0.0-p0 | PYTHON_CALL | VajraTrustAdapter.verify_authority() & record_truthstore_evidence() (vajra_url http://localhost:8080 uncalled over HTTP) | In-process token check against non-production placeholder/eyJ prefix + 5-subject local _authority_table | VajraVerifyRequest (subject: str, action: str, trace_id: str, token: Optional[str]) | VajraVerifyResponse (allowed: bool, subject: str, current_state: str, action: str, reason: Optional[str]) | trace_id accepted and stored in in-memory _truthstore_records with sha256 evidence_hash | In-process execution; zero outbound HTTP calls to :8080 | Fail-closed allowed=False (HTTP 403 VAJRA_AUTHORITY_DENIED in api.py) for REVOKE/ISOLATE/SUSPEND/REJECTED/UNKNOWN_SUBJECT; PermissionError on TruthStore | UNCLASSIFIED_DEV (Rule 8 Bounded Agent: read-only ledger view) | python -m pytest tests/clo/test_security_and_vajra_boundaries.py -v | 8-state authority lifecycle & Rule 8 enforced fail-closed | HISTORICAL: 6/6 in-process Pytest pass (part of 26/26 suite on 2026-11-13); SECURITY.md flags prefix/placeholder auth for hardening | IMPLEMENTED — RUNTIME UNVERIFIED (IN-PROCESS ONLY) | docs/clo/TEST_EVIDENCE.md; docs/clo/sarathi_independent_verification_report.json; SECURITY.md | Local _authority_table stub only; localhost:8080 uncalled over HTTP; no JWKS/crypto verify; SARATHI self-run flagged in MDU review | Hemanth/Harsha to verify live VAJRA HTTP substrate and replace placeholder/eyJ token checks per SECURITY.md | 2026-12-01 |
| INT-BIQOS-CLO-RESEARCH | BIQOS CLO Runtime | External / ECC API Callers | Ansh (CLO Build Owner; @praj33 CODEOWNERS fallback) / Rahil (ECC spec) | praj33/BHIV-BIQOS | main | clo/runtime/api.py#L49-L183; docs/clo/API_AND_SCHEMA_NOTES.md | 1.0.0-p0 | POST / GET | http://127.0.0.1:8085 (/api/v1/clo/research, /api/v1/clo/analyse, /health, /api/v1/clo/documents, /api/v1/clo/documents/{document_id}) | VAJRA Guard (caller_identity / auth_token / Authorization header; defaults to local placeholder if caller_identity omitted per SECURITY.md) | LegalQueryRequest (query: str, as_of_date: Optional[str], jurisdiction: Optional[str], trace_id: Optional[str], caller_identity: Optional[str], auth_token: Optional[str], tantra_execution_id: Optional[str]) | LegalReasoningResponse (trace_id, query, as_of_date_applied, conclusion, evidence_status, evidence_passages, source_version_status, conflicts_identified, limitations, human_review_required, review_reasons, mdu_provenance_event_ids, tantra_execution_id, vajra_trust_status) | trace_id (auto-generated trace-clo-* if omitted) and tantra_execution_id (exec-clo-*) propagated; correlation_id/replay_id absent | Synchronous FastAPI execution on :8085 | HTTP 403 VAJRA_AUTHORITY_DENIED; HTTP 404 on missing doc; Rule 5 returns conclusion=None and INSUFFICIENT_EVIDENCE | UNCLASSIFIED_DEV (8 Indian public statutes only) | python -m pytest tests/clo -v & python -m pytest tests/test_security_scan.py -v | HTTP 200 with verbatim statutory passages and Rule 5 refusal on zero evidence | HISTORICAL: 26/26 in-process TestClient Pytest pass (2026-11-13); 5 security_scan tests in source; not tested against live SVACS or external servers | IMPLEMENTED — RUNTIME UNVERIFIED (LEGAL SCOPE; IN-PROCESS) | docs/clo/TEST_EVIDENCE.md; tests/clo/test_clo_contracts.py; tests/clo/test_temporal_as_of_date.py | Strictly bounded to Indian statutory legal research; port is 8085 (not 8000); default caller fallback flagged in SECURITY.md; zero maritime/SVACS support | Clarify with Harsha/Raj whether CLO legal compliance has any SVACS scope and remediate SECURITY.md PR #2 auth backlog | 2026-12-01 |
| INT-BIQOS-MDU-PROVENANCE | BIQOS MDU Lineage Adapter | Internal CLO Event Stream (Target: MDU Parakosha) | Nupur Gavane (MDU Authority) / Ansh (CLO Build Owner) | praj33/BHIV-BIQOS | main | clo/adapters/mdu_adapter.py#L15-L95; docs/clo/MDU_REVIEW_OF_CLO_LEGAL_SCHEMA_PROPOSAL.md | 1.0.0-p0 | PYTHON_CALL / GET | MduLineageAdapter.record_event() / GET http://127.0.0.1:8085/api/v1/clo/mdu-lineage | NONE (in-memory list) | (dataset_id: str, event_type: str, actor: str, details: Dict[str, Any], payload_bytes: Optional[bytes]) | MduProvenanceEvent (event_id: str, dataset_id: str, event_type: str, timestamp: str, actor: str, evidence_hash: str, details: Dict[str, Any]) | trace_id stored inside details dict for RETRIEVAL events | In-process append-only Python list; no HTTP calls to remote MDU | No live MDU write client; MDU review flagged ds-legal-* IDs and RETRIEVAL event type as non-conforming | UNCLASSIFIED_DEV | python -m pytest tests/clo/test_integration_flow.py -v | Append event to local lineage stream with SHA-256 evidence_hash | HISTORICAL: In-memory event stream passed in 26/26 TestClient suite; Nupur MDU review (2026-11-06) marks live MDU registration NOT APPROVED | IMPLEMENTED — RUNTIME UNVERIFIED (LOCAL MEMORY; MDU APPROVAL PENDING) | tests/clo/test_integration_flow.py; docs/clo/MDU_REVIEW_OF_CLO_LEGAL_SCHEMA_PROPOSAL.md; P0_DEPENDENCY_GAP_MATRIX.md | Remote MDU Parakosha egress/lineage mapping pending joint validation (BLK-02/BLK-06/DEC-03); MduLineageAdapter RETRIEVAL event & ds-* format pending supervisor decision | Nupur & Kavy/Rayyan to complete DEC-03 joint validation and supervisor sign-off before any live MDU writes | 2026-12-01 |
| INT-BIQOS-TANTRA-DISPATCH | BIQOS CLO TANTRA Adapter (Outbound Forwarder) | External TANTRA Execution Service | Raj & Siddhesh (TANTRA Associated; DEC-09 sole accountability unassigned); Ranjit (Gated Bridge); Rajaryan Verma / Ansh (CLO docs) | praj33/BHIV-BIQOS (caller) -> BHIV-Engineering-Exchange/bhiv-main-TANTRA-Gated-Bridge-Infrastructure (target :3003) | BHIV-BIQOS: main; TANTRA: master (a2b0c86b) / main (e39021f6) | BIQOS clo/adapters/tantra_adapter.py#L27-L35&L100-L134; TANTRA services/execution/EXECUTION_CONTRACT.md, services/execution/app.js#L61-L329 & swagger.js#L17 | 1.0.0-p0 | POST | http://localhost:3003/run (uncalled by api.py; hardcodes localhost:3003) | TANTRA :3003 requires Sarathi JWKS RS256/EdDSA JWT (iss=tantra-sarathi, aud=tantra-bridge); BIQOS sends local placeholder/eyJ check (AUTH MISMATCH); :3003 omits jti_store replay & cet_hash check present in Bridge :3002 | JSON {workload: str, trace_id: str, execution_id: str, bridge_signature: str} | Dict {status: SUCCESS\|FAILED\|DEGRADED_ISOLATED, data\|code\|error, isolated} | trace_id and execution_id passed in outbound JSON payload | 3.0s httpx AsyncClient timeout; no retry loop | Catches all exceptions and returns DEGRADED_ISOLATED when :3003 is unreachable | UNCLASSIFIED_DEV | python -m pytest tests/clo/test_tantra_and_insightflow_integration.py -v | Return DEGRADED_ISOLATED when offline port :59999/:3003 unreachable | HISTORICAL: BIQOS offline isolation test passed in 26/26 suite (2026-11-13). TANTRA-01 (2026-12-03) located EXECUTION_CONTRACT.md (POST :3003/run payload matches) & verified Sarathi JWKS mismatch, :3003 replay-protection gap, and historical Sept 2026 TANTRA reports predating Oct-Nov MasterDB/Vajra commits | NOT VERIFIED / STUBBED (LOCALHOST UNVERIFIED) | BIQOS: tests/clo/test_tantra_and_insightflow_integration.py, SECURITY.md; TANTRA (2026-12-03): services/execution/EXECUTION_CONTRACT.md, app.js, services/bridge/app.js, swagger.js#L17 | Sarathi JWKS JWT auth mismatch vs BIQOS placeholder/eyJ check; direct :3003/run call bypasses Bridge :3002 jti_store replay protection & cet_hash checks; swagger.js hardcodes stale Render URL & off-localhost :3003 host unverified; distributable SDK absent; DEC-09 unassigned | Harsha/Raj/Aryan/Ranjit to confirm deployed non-localhost Bridge :3002 / Execution :3003 host, resolve :3003 replay-check gap, mandate Sarathi JWKS tokens, and assign DEC-09 sole owner | 2026-12-03 |
| INT-BIQOS-TANTRA-DISCOVERY | MASTERDB / TANTRA Public Discovery API | BIQOS Slice 1 UI (SafeApiClient / MasterDbReadOnlyAdapter) | Raj (@praj33, BIQOS Slice 1 Lead); TANTRA associated: Siddhesh & Raj (DEC-09 sole accountability unassigned); Kavy/Rayyan (MASTERDB) | praj33/BHIV-BIQOS | main | app/src/services/apiClient.ts#L146-L173; app/src/services/masterdb.ts#L267-L306; docs/evidence/tantra-readiness-pkg-4d44c0a2dbc0.md | v1.0-v2.0 (TantraPackage) / v1.0.0 (Envelope) | GET | http://163.128.209.18:30308/discovery/packages & /tantra/packages/{package_id}/runtime | NONE (public unauthenticated GET; credentials: same-origin) | Path param package_id (URI-encoded string) | TantraDiscoveryResponse (count: int, packages: TantraPackage[]) / TantraRuntimeEnvelope (package, lineage, retrieval_readiness, certification_status; live mdu_provenance unmodeled in TS) | NONE (uses package_id/dataset_id; no trace_id or correlation_id) | 8000ms AbortController timeout; in-memory cache in tantraPackagesCache / tantraRuntimeCache | Returns structured ApiFailure (404 not cached; handles degraded MDU envelopes without uncaught exception) | UNCLASSIFIED_DEV (domain datasets only; 0 Slice 1 or SVACS repos) | cd app && npm test; historical curl probes EVD-NET-04..08 (2026-10-26 & 2026-10-28) | Read-only discovery of packages and retrieval-readiness rule evaluation | HISTORICAL: 47/47 mocked Vitest pass (EVD-TST-04); live probes returned 12 REGISTERED packages (incl. ds-marine-intel-ports, ds-maritime-001), all NOT_RETRIEVABLE (Rule 1 PACKAGE_CERTIFIED & Rule 4 LINEAGE_REGISTERED failed; stale IDs 404 post-reseed) | BLOCKED — ACCESS / DEPENDENCY (100% NOT_RETRIEVABLE; SEPARATE FROM CLO EXECUTION) | docs/evidence/EVIDENCE_INDEX.md; docs/planning/P0_DEPENDENCY_GAP_MATRIX.md; docs/contracts/CONTRACT_STATUS.md#L15-L16 | Strictly read-only GET discovery on :30308 (separate from CLO :8085/:3003 execution); package IDs rotate on reseed (GAP-08/DEC-07); MDU timeout (BLK-02); no certification pathway (BLK-08); 0 SVACS capabilities; TANTRA-01 (2026-12-03): bhiv-main-TANTRA master defaults MASTERDB_BASE_URL to :30308 whereas origin/main (2026-11-17) targets kosha.blackholeinfiverse.com | Rayyan/Kavy/Nupur/Raj to resolve DEC-07 stable dataset route, BLK-08 certification path, BLK-02/DEC-03 MDU lineage, and TANTRA master vs main MasterDB URL | 2026-12-01 |
| INT-BIQOS-CLO-TANTRA-WORKLOAD | BIQOS CLO TANTRA Participant Endpoint | TANTRA Gated Bridge / Execution Callers | Ansh (CLO Build Owner; @praj33 CODEOWNERS fallback) / Raj & Siddhesh (TANTRA associated) | praj33/BHIV-BIQOS | main | BIQOS clo/runtime/api.py#L185-L197 & tantra_adapter.py#L37-L98; TANTRA EXECUTION_CONTRACT.md & services/execution/app.js#L268-L349 | 1.0.0-p0 | POST | http://127.0.0.1:8085/api/v1/clo/tantra/workload | bridge_signature Bearer check (local placeholder or eyJ prefix; fails closed HTTP 401; no JWKS verify) | TantraWorkloadRequest (workload: str, trace_id: str, execution_id: str, bridge_signature: str) | TantraWorkloadResponse (trace_id: str, execution_id: str, status: str, result: {execution_hash, legal_reasoning}, artifact_location: str, duration_ms: int) | Immutable trace_id and execution_id echoed; deterministic SHA-256 execution_hash computed over LegalReasoningResponse | Synchronous in-process FastAPI execution on :8085 | PermissionError mapped to HTTP 401 Unauthorized on invalid/missing bridge_signature | UNCLASSIFIED_DEV (legal reasoning workloads only) | python -m pytest tests/clo/test_tantra_and_insightflow_integration.py -v | HTTP 200 completed with 64-char execution_hash on valid signature; HTTP 401 on invalid signature | HISTORICAL: Passed in-process TestClient tests (26/26 suite on 2026-11-13); zero live Gated Bridge caller or SVACS workload verified | IMPLEMENTED — RUNTIME UNVERIFIED (IN-PROCESS LEGAL PARTICIPANT) | docs/clo/API_AND_SCHEMA_NOTES.md#L140-L166; tests/clo/test_tantra_and_insightflow_integration.py; SECURITY.md; TANTRA-01 (2026-12-03): bhiv-main-TANTRA services/execution/EXECUTION_CONTRACT.md, services/execution/execution_participant.js, services/sarathi/app.js | Local :8085 FastAPI participant executing legal queries only (distinct from GET :30308 discovery); prefix-only JWT check flagged in SECURITY.md; no live TANTRA bridge integration; TANTRA-01 verified POST /run payload compatibility {workload, trace_id, execution_id, bridge_signature} vs Sarathi JWKS RS256/EdDSA mismatch, :3003 jti_store replay-check omission, TANTRA :3003 ignorance of CLO :8085, and Sept 2026 TANTRA certs predating Oct-Nov MasterDB/Vajra changes | Aryan/Raj/Ansh/Ranjit to verify participant contract alignment with EXECUTION_CONTRACT.md, replace eyJ prefix auth with Sarathi JWKS verification, and address :3003 replay gap | 2026-12-03 |
| INT-BIQOS-INSIGHTFLOW-TELEMETRY | BIQOS CLO Passive Telemetry Adapter | External InsightFlow Telemetry Collector | Ansh (CLO Build Owner) / Vijay Dhawan (CLO docs) / Shivam & Rayyan (SYSTEM_BOUNDARIES) | praj33/BHIV-BIQOS | main | BIQOS clo/adapters/insightflow_adapter.py#L15-L80 & models.py; TANTRA services/insightflow/INTEGRATION_CONTRACT.md, adapter.js, local_receiver.js, telemetry_emitter.js, docker-compose.yml | 1.0.0-p0 | POST | http://localhost:3005/api/v1/telemetry (env INSIGHTFLOW_URL; INSIGHTFLOW_ENABLED=false default) | Authorization: Bearer <INSIGHTFLOW_API_KEY> (env var defaults to local placeholder) | InsightFlowTelemetryEvent (source: str, trace_id: str, execution_id: str, event_type: str, status: str, payload: dict, timestamp: str, passive: bool) | Boolean HTTP 200/201/202 in forward_to_remote() (never called by api.py) | trace_id and execution_id attached to InsightFlowTelemetryEvent | 2.0s httpx AsyncClient timeout; passive=True always | Swallows all HTTP/network exceptions and returns False without disrupting CLO execution | UNCLASSIFIED_DEV | python -m pytest tests/clo/test_tantra_and_insightflow_integration.py -v | Passive event captured in memory with passive=True and trace_id intact | HISTORICAL: In-memory telemetry emission verified in BIQOS 26/26 suite (2026-11-13); TANTRA-01 (2026-12-03) verified TANTRA :3005 is an internal local_receiver.js JSONL sink (INTEGRATION_CONTRACT.md: no live external InsightFlow collector); live remote collector NOT RUN | IMPLEMENTED — RUNTIME UNVERIFIED (DISABLED BY DEFAULT) | tests/clo/test_tantra_and_insightflow_integration.py; docs/clo/LIMITATIONS_AND_DEPLOYMENT.md#L30-L31; TANTRA-01 (2026-12-03): bhiv-main-TANTRA services/insightflow/INTEGRATION_CONTRACT.md, adapter.js, local_receiver.js, services/observability/telemetry_emitter.js, docker-compose.yml, docs/API.md#L376 | No external live InsightFlow collector exists (TANTRA INTEGRATION_CONTRACT.md: CONTRACT ONLY; :3005 is internal JSONL test sink only; 163.128.209.18:8122 is separate InsightBridge); INSIGHTFLOW_ENABLED=false default in BIQOS & TANTRA .env.example; TANTRA docker-compose enables InsightFlow only on tantra-bridge (not execution); passive:true top-level vs payload-nested mismatch | Rayyan/Shivam/Vijay Dhawan/Tanvi to confirm whether external collector or TANTRA internal :3005 local_receiver.js is target, align top-level vs payload.passive schema, and supply live collector URL | 2026-12-03 |

---

## 4. Detailed Interface Specification Cards

### 4.1 `INT-SVACS-ACOUSTIC-INGEST` — SVACS Signal Layer → SVACS Ingestion Server

**Classification:** Canonical System Boundary  
**Current Status:** **`INTERNAL PASS (DAEMON OFFLINE)`**  
**Responsible Owner:** Nupur Gavane  
**Last Verified:** 2026-11-12

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-SVACS-ACOUSTIC-INGEST` |
| **Provider Subsystem** | SVACS Signal Layer |
| **Consumer Subsystem** | SVACS Ingestion Server |
| **Assigned Owner** | Nupur Gavane |
| **Repository & Branch** | `bhiv-SVACS` (`rukayya/integration-coordination`) |
| **Contract Reference** | `frontend/shared/schemas/signal_chunk_schema.json` (v`1.0.0`) |
| **Transport Method** | `POST` |
| **Endpoint / Signature** | `http://localhost:8000/ingest` |
| **Authentication / Guard** | `NONE` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | UUID4 trace_id generated per chunk and returned unchanged |
| **Timeout & Retry Policy** | 5s timeout, no auto-retry |
| **Error Handling & Trapping** | HTTP 400 bad JSON; HTTP 422 with structured reason for missing/invalid fields |
| **Request Schema** | `SignalChunk (samples: 4000 floats, sample_rate: 4000, trace_id: UUID4, vessel_type: str, snr_db: float)` |
| **Response Schema** | `{"status": "ok", "trace_id": "<UUID4>"}` |
| **Test Invocation Command** | `python services/data_layer/trace_test.py` |
| **Expected Test Outcome** | HTTP 200 with matching trace_id for valid chunk; HTTP 422 for malformed/missing trace_id |
| **Actual Test Result** | 10/10 PASS on trace continuity; 6/6 PASS on failure handling |
| **Evidence Reference File** | `frontend/services/data_layer/trace_test_log.txt; frontend/services/data_layer/test_failures_log.txt` |
| **Active Blocker** | Ingestion server not running as standing daemon in current workspace session |
| **Next Action / Accountable Owner** | Deploy and verify standing ingestion service with Rayyan |

---

### 4.2 `INT-SVACS-PERCEPTION-FFT` — SVACS Signal Layer → SVACS Perception Node

**Classification:** Canonical System Boundary  
**Current Status:** **`INTERNAL PASS (LOCAL FFT)`**  
**Responsible Owner:** Nupur Gavane  
**Last Verified:** 2026-11-12

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-SVACS-PERCEPTION-FFT` |
| **Provider Subsystem** | SVACS Signal Layer |
| **Consumer Subsystem** | SVACS Perception Node |
| **Assigned Owner** | Nupur Gavane |
| **Repository & Branch** | `bhiv-SVACS` (`rukayya/integration-coordination`) |
| **Contract Reference** | `frontend/review_packets/PERCEPTION_NODE_GUIDE.md; handoff_for_acoustic_node.md` (v`1.0.0`) |
| **Transport Method** | `PYTHON_CALL` |
| **Endpoint / Signature** | `perception_node.process_signal(chunk)` |
| **Authentication / Guard** | `NONE (in-process)` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | trace_id copied directly from chunk to perception_event without regeneration |
| **Timeout & Retry Policy** | In-process execution (~2-15ms numpy FFT), no retry |
| **Error Handling & Trapping** | Safe fallback on freq_hz="mixed" (anomaly multi-peak); returns unknown if SNR < threshold |
| **Request Schema** | `SignalChunk dict (samples: 4000 floats, sample_rate: 4000, trace_id: UUID4)` |
| **Response Schema** | `perception_event (trace_id: str, vessel_type: str, confidence_score: float, dominant_freq_hz: float, anomaly_flag: bool)` |
| **Test Invocation Command** | `python services/data_layer/phase2_self_integration.py` |
| **Expected Test Outcome** | 5/5 vessel types correctly parsed with 4000 samples and valid trace_id |
| **Actual Test Result** | 5/5 PASS in phase2_integration_results.json; 35/35 PASS (7 checks x 5 vessels) in test_edge_cases_results.json |
| **Evidence Reference File** | `frontend/services/data_layer/phase2_integration_results.json; frontend/services/data_layer/test_edge_cases_results.json` |
| **Active Blocker** | NONE |
| **Next Action / Accountable Owner** | Submit contract verification evidence to Harsha for architecture audit |

---

### 4.3 `INT-SVACS-PERCEPTION-NICAI` — SVACS Perception Node → NICAI / Intelligence Engine

**Classification:** Canonical System Boundary  
**Current Status:** **`INTERNAL PASS (LOCAL RULE FALLBACK)`**  
**Responsible Owner:** Nupur Gavane (provider) / Ankita (consumer)  
**Last Verified:** 2026-11-12

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-SVACS-PERCEPTION-NICAI` |
| **Provider Subsystem** | SVACS Perception Node |
| **Consumer Subsystem** | NICAI / Intelligence Engine |
| **Assigned Owner** | Nupur Gavane (provider) / Ankita (consumer) |
| **Repository & Branch** | `bhiv-SVACS` (`rukayya/integration-coordination`) |
| **Contract Reference** | `frontend/review_packets/nupur_integration.md#phase-14` (v`1.0.0`) |
| **Transport Method** | `PYTHON_CALL / POST` |
| **Endpoint / Signature** | `vessel_intelligence_engine.process_intelligence() / historical ngrok` |
| **Authentication / Guard** | `NONE` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | trace_id preserved from perception_event to intelligence_event |
| **Timeout & Retry Policy** | ngrok timeout ~1000ms latency; local engine instantaneous, no auto-retry |
| **Error Handling & Trapping** | Structured validation status (ALLOW, FLAG, DENY); explanation string |
| **Request Schema** | `perception_event (trace_id, vessel_type, confidence_score, dominant_freq_hz, anomaly_flag)` |
| **Response Schema** | `intelligence_event (trace_id, vessel_type, confidence, risk_level, anomaly_flag, explanation, validation_status)` |
| **Test Invocation Command** | `python services/data_layer/validate_trace.py` |
| **Expected Test Outcome** | Trace ID preserved across all stages; risk levels correctly assigned; AIS spoofing flagged |
| **Actual Test Result** | 5/5 PASS on 5_trace_cases.json; 12/12 PASS on noisy scenarios (seed=42) |
| **Evidence Reference File** | `frontend/services/data_layer/5_trace_cases.json; frontend/services/data_layer/noisy_scenario_log.jsonl` |
| **Active Blocker** | Ankita remote NICAI ngrok service is offline; running against local deterministic rule engine |
| **Next Action / Accountable Owner** | Confirm canonical deployment host for NICAI with Rayyan and Ankita |

---

### 4.4 `INT-SVACS-INTEL-STATE` — NICAI / Intelligence Engine → SVACS State Engine

**Classification:** Canonical System Boundary  
**Current Status:** **`INTERNAL PASS (LOCAL LOG STREAM)`**  
**Responsible Owner:** Ankita (provider) / Raj (consumer)  
**Last Verified:** 2026-11-12

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-SVACS-INTEL-STATE` |
| **Provider Subsystem** | NICAI / Intelligence Engine |
| **Consumer Subsystem** | SVACS State Engine |
| **Assigned Owner** | Ankita (provider) / Raj (consumer) |
| **Repository & Branch** | `bhiv-SVACS` (`rukayya/integration-coordination`) |
| **Contract Reference** | `frontend/services/state_engine/schemas/state_event.py` (v`1.0.0`) |
| **Transport Method** | `POST / PYTHON_CALL` |
| **Endpoint / Signature** | `http://localhost:8000/ingest/intelligence / StateEngine.process()` |
| **Authentication / Guard** | `NONE` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | trace_id validated via trace_validator.py; raises TraceValidationError if missing/corrupt |
| **Timeout & Retry Policy** | Synchronous FastAPI handling; no auto-retry |
| **Error Handling & Trapping** | TraceValidationError / TraceContinuityError raises HTTP 400 |
| **Request Schema** | `IntelligenceEvent (trace_id, vessel_type, confidence, risk_level, anomaly_flag, explanation)` |
| **Response Schema** | `StateEvent (trace_id, vessel_type, risk_level, state, anomaly_flag, timestamp, short_label)` |
| **Test Invocation Command** | `python services/state_engine/state_engine.py` |
| **Expected Test Outcome** | Transition from NORMAL to WARNING/ALERT/CRITICAL based on risk_level and anomaly_flag |
| **Actual Test Result** | State transitions verified in 5_trace_cases.json and execution_observability.jsonl |
| **Evidence Reference File** | `frontend/services/state_engine/schemas/state_event.py; frontend/services/data_layer/execution_observability.jsonl` |
| **Active Blocker** | State Engine HTTP server not hosted as continuous service; relies on in-process calls or log replay |
| **Next Action / Accountable Owner** | Package State Engine with Rayyan into single runbook |

---

### 4.5 `INT-SVACS-STATE-BUCKET` — SVACS State Engine / Signal Layer → Bucket Service (Evidence Store)

**Classification:** Canonical System Boundary  
**Current Status:** **`OWNER-REPORTED RESOLVED — SVACS CONFIG UPDATE & VM DEPLOYMENT PENDING`**  
**Responsible Owner:** Siddhesh Narkar (Service Owner) & Alay (Deploy) / Nupur Gavane (SVACS Config)  
**Last Verified:** 2026-11-26

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-SVACS-STATE-BUCKET` |
| **Provider Subsystem** | SVACS State Engine / Signal Layer |
| **Consumer Subsystem** | Bucket Service (Evidence Store) |
| **Assigned Owner** | Siddhesh Narkar (Service Owner) & Alay (Deploy) / Nupur Gavane (SVACS Config) |
| **Repository & Branch** | `bhiv-SVACS` (`rukayya/integration-coordination`) |
| **Contract Reference** | `frontend/services/data_layer/bucket_verification.py` (v`1.0.0`) |
| **Transport Method** | `POST / GET` |
| **Endpoint / Signature** | `http://163.128.209.18:8012 (/health, /bucket/artifact; VM Deployment)` |
| **Authentication / Guard** | `NONE` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | trace_id placed inside payload dictionary; parent_hash links to prior chain head |
| **Timeout & Retry Policy** | 30s HTTP timeout; manual hash chaining via parent_hash |
| **Error Handling & Trapping** | Non-fatal in caller; logged to bucket_verification_log.jsonl |
| **Request Schema** | `ArtifactEnvelope (artifact_id, timestamp_utc, schema_version, source_module_id, artifact_type, parent_hash, payload)` |
| **Response Schema** | `{"success": true, "artifact_id": "<UUID4>", "hash": "<SHA256>"}` |
| **Test Invocation Command** | `python services/data_layer/bucket_verification.py` |
| **Expected Test Outcome** | POST artifact returns hash; GET by artifact_id returns payload; SHA256(sent) == SHA256(read) |
| **Actual Test Result** | 5/5 PASS recorded in May 2026; live service on Render currently returns HTTP 503 cold-start timeout |
| **Evidence Reference File** | `VM http://163.128.209.18:8012/health; MongoDB workflow_ai.audit_logs (artifact 58131ebc-8a66-447b-a700-83e8a9d2f2b2); tests/test_cors_configuration.py passed (2026-11-26); TANTRA-01 Bucket contract check (2026-12-03): bhiv-main-TANTRA services/bucket/app.js (:3004 SQLite) separate from BHIV Bucket VM (:8012)` |
| **Active Blocker** | SVACS is not yet deployed on VM and still points to old Render Bucket URL; endpoint update assigned to Nupur (unconfirmed); Distinct from TANTRA SQLite Bucket :3004 (services/bucket/app.js POST /store) — incompatible endpoints/backends |
| **Next Action / Accountable Owner** | Verify Nupur completes SVACS Bucket endpoint update to http://163.128.209.18:8012 and deploy SVACS to VM with Alay |

---

### 4.6 `INT-SVACS-VISION-RUNTIME` — SVACS Vision Intelligence Runtime → SVACS Frontend Dashboard / API Clients

**Classification:** Canonical System Boundary  
**Current Status:** **`INTERNAL PASS (OFFLINE) / TRACE DIVERGENT`**  
**Responsible Owner:** Vijay Dhawan (ML/CV) / Nupur Gavane  
**Last Verified:** 2026-11-12

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-SVACS-VISION-RUNTIME` |
| **Provider Subsystem** | SVACS Vision Intelligence Runtime |
| **Consumer Subsystem** | SVACS Frontend Dashboard / API Clients |
| **Assigned Owner** | Vijay Dhawan (ML/CV) / Nupur Gavane |
| **Repository & Branch** | `bhiv-SVACS` (`rukayya/integration-coordination`) |
| **Contract Reference** | `backend/app/models/schemas.py` (v`1.0.0`) |
| **Transport Method** | `POST` |
| **Endpoint / Signature** | `http://localhost:8000/intelligence/image (quick=true/false) / /api/v1/analyze` |
| **Authentication / Guard** | `NONE (CORS allowlist: localhost:5173 localhost:5174 *.onrender.com)` |
| **Classification Boundary** | `UNCLASSIFIED_DEV (commercial vessel photographs)` |
| **Trace & Correlation Metadata** | API handler generates trace_id (UUID4); vision_orchestrator independently generates replay_id (UUID4) - divergent IDs |
| **Timeout & Retry Policy** | Client timeout 150s (Signals.tsx); server lazy model loading ~15-45s on first call |
| **Error Handling & Trapping** | HTTP 400 for empty file; HTTP 500 with structured JSON error object (never bare 502) |
| **Request Schema** | `Multipart form-data (file: image/jpeg image/png)` |
| **Response Schema** | `UploadImageResponse (trace_id, validation_status, vessel_detected, vessel_class, confidence_score, ocr_text, detections, top_predictions, explanation, explainable_image_base64)` |
| **Test Invocation Command** | `python backend/test_api.py backend/ship1.jpeg` |
| **Expected Test Outcome** | HTTP 200 with classified vessel; confidence >= 0.60; bounding box; explainable image base64 |
| **Actual Test Result** | Tested locally with 6 photographs (3 PASS, 1 inconsistency, 2 scope misses); offline operation verified |
| **Evidence Reference File** | `backend/operational_integration_sprint/RUNTIME_VALIDATION_REPORT.md; backend/TESTING_PACKET.md` |
| **Active Blocker** | Backend server not running as daemon; trace_id vs replay_id divergence unresolved in code |
| **Next Action / Accountable Owner** | Ankita and Harsha to confirm passing trace_id to vision_orchestrator.process_bytes() |

---

### 4.7 `INT-SVACS-VISION-BUCKET` — SVACS Vision Runtime → Bucket Service

**Classification:** Canonical System Boundary  
**Current Status:** **`OWNER-REPORTED RESOLVED — SVACS CONFIG UPDATE & VM DEPLOYMENT PENDING`**  
**Responsible Owner:** Vijay Dhawan (provider) / Siddhesh Narkar (Service) & Alay (Deploy) / Nupur Gavane  
**Last Verified:** 2026-11-26

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-SVACS-VISION-BUCKET` |
| **Provider Subsystem** | SVACS Vision Runtime |
| **Consumer Subsystem** | Bucket Service |
| **Assigned Owner** | Vijay Dhawan (provider) / Siddhesh Narkar (Service) & Alay (Deploy) / Nupur Gavane |
| **Repository & Branch** | `bhiv-SVACS` (`rukayya/integration-coordination`) |
| **Contract Reference** | `backend/app/services/bucket_client.py` (v`1.0.0`) |
| **Transport Method** | `POST` |
| **Endpoint / Signature** | `http://163.128.209.18:8012/bucket/artifact (VM Deployment; /health)` |
| **Authentication / Guard** | `NONE` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | trace_id passes replay_id from vision orchestrator |
| **Timeout & Retry Policy** | 15s timeout; non-fatal (does not block image analysis response) |
| **Error Handling & Trapping** | Returns dict with success=False reason body; does not raise |
| **Request Schema** | `ArtifactEnvelope (source_module_id="vision_runtime_backend", artifact_type="vision_detection", trace_id, parent_hash, payload)` |
| **Response Schema** | `{"success": true, "artifact_id": "<UUID4>", "hash_sent": "<SHA256>", "stored": true}` |
| **Test Invocation Command** | `Inline test via POST /intelligence/image` |
| **Expected Test Outcome** | HTTP 200/201 from Bucket with stored confirmation |
| **Actual Test Result** | FAIL (2/2 live attempts returned HTTP 503 due to Render cold start) |
| **Evidence Reference File** | `Historical Render 503 (0/2 pass); VM http://163.128.209.18:8012; MongoDB workflow_ai.audit_logs confirmed; TANTRA-01 Bucket contract check (2026-12-03): TANTRA :3004 SQLite /store separate from BHIV Bucket VM (:8012)` |
| **Active Blocker** | Historical Render cold starts (HTTP 503); SVACS not deployed on VM and still points to old Render URL in config (assigned to Nupur, unconfirmed); Distinct from TANTRA SQLite Bucket :3004 (services/bucket/app.js POST /store) — incompatible endpoints/backends |
| **Next Action / Accountable Owner** | Track Nupur's configuration update, deploy SVACS to VM, and execute live vision artifact write re-test |

---

### 4.8 `INT-SVACS-DASHBOARD-FEED` — SVACS Backend API → React Vite Frontend

**Classification:** Canonical System Boundary  
**Current Status:** **`NOT VERIFIED / STUBBED`**  
**Responsible Owner:** Nikhil (UI) / Backend maintainer  
**Last Verified:** 2026-11-12

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-SVACS-DASHBOARD-FEED` |
| **Provider Subsystem** | SVACS Backend API |
| **Consumer Subsystem** | React Vite Frontend |
| **Assigned Owner** | Nikhil (UI) / Backend maintainer |
| **Repository & Branch** | `bhiv-SVACS` (`rukayya/integration-coordination`) |
| **Contract Reference** | `frontend/src/domain/types.ts; frontend/src/api/adapter.ts` (v`1.0.0`) |
| **Transport Method** | `GET` |
| **Endpoint / Signature** | `/signals, /perception, /intelligence, /state-events, /alerts, /vessels, /stage-metrics, /bucket/status, /health` |
| **Authentication / Guard** | `NONE` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | Entity records include trace_id string |
| **Timeout & Retry Policy** | Polling interval 2000ms (VITE_POLL_INTERVAL_MS) |
| **Error Handling & Trapping** | Returns empty arrays on fetch failure |
| **Request Schema** | `Empty GET query` |
| **Response Schema** | `JSON arrays of domain entities (SignalChunk, PerceptionEvent, IntelligenceEvent, etc.)` |
| **Test Invocation Command** | `curl http://localhost:8000/health` |
| **Expected Test Outcome** | Return real telemetry and event streams |
| **Actual Test Result** | backend/app/main.py stubs non-image endpoints as empty lists [] or hardcoded constants |
| **Evidence Reference File** | `backend/app/main.py#L386-L475; frontend/src/api/adapter.ts` |
| **Active Blocker** | Architectural duality between backend/app/main.py (vision focus) and frontend/services/api/main_api.py (log replay focus) |
| **Next Action / Accountable Owner** | Harsha to approve single canonical backend server implementation |

---

### 4.9 `INT-SAMACHAR-SVACS-INGEST` — Samachar Ingestion Gateway → SVACS Vision & Intelligence Engine

**Classification:** Canonical System Boundary  
**Current Status:** **`BLOCKED`**  
**Responsible Owner:** Chandragupta & Om Patil (Samachar) / SVACS Backend Owner  
**Last Verified:** 2026-11-12

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-SAMACHAR-SVACS-INGEST` |
| **Provider Subsystem** | Samachar Ingestion Gateway |
| **Consumer Subsystem** | SVACS Vision & Intelligence Engine |
| **Assigned Owner** | Chandragupta & Om Patil (Samachar) / SVACS Backend Owner |
| **Repository & Branch** | `EXTERNAL (not in workspace)` (`UNKNOWN`) |
| **Contract Reference** | `frontend/services/api/main_api.py#L42; backend/REVIEW_PACKET.md#quick-start-for-samachar-integration` (v`UNKNOWN`) |
| **Transport Method** | `POST` |
| **Endpoint / Signature** | `https://c6e7-2409-40c2-1048-4c4f-d40e-1f12-f5dd-755a.ngrok-free.app/api/v1/intelligence/image (historical ngrok) / /intelligence/samachar` |
| **Authentication / Guard** | `UNKNOWN` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | UNKNOWN |
| **Timeout & Retry Policy** | 180s httpx timeout in main_api.py |
| **Error Handling & Trapping** | Raises HTTP 502 on bad status; HTTP 504 on timeout |
| **Request Schema** | `Multipart image / structured intelligence payload dict` |
| **Response Schema** | `Structured intelligence JSON` |
| **Test Invocation Command** | `NOT RUN` |
| **Expected Test Outcome** | Ingest image via Samachar; route to SVACS; return classified intelligence |
| **Actual Test Result** | NOT RUN - Documented gap; frontend bypasses Samachar to post directly to SVACS /intelligence/image |
| **Evidence Reference File** | `backend/operational_integration_sprint/RUNTIME_VALIDATION_REPORT.md#stage-2-samachar` |
| **Active Blocker** | Samachar ngrok tunnel offline; OpenAPI specification and active host not provided by Chandragupta |
| **Next Action / Accountable Owner** | Rukayya to request official OpenAPI spec and test endpoint from Chandragupta |

---

### 4.10 `INT-SIGNALS-CORPS-C5SIR-INGEST` — Signals Corps / C5SIR Domain → BIQOS / Convergence Demonstrator

**Classification:** Canonical System Boundary  
**Current Status:** **`NOT FOUND / BLOCKED — REPOSITORY CLARIFIED (Cyberguru-585)`**  
**Responsible Owner:** Signals Corps Lead (TBD) / Sakshi Thakur / Harsha  
**Last Verified:** 2026-12-01

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-SIGNALS-CORPS-C5SIR-INGEST` |
| **Provider Subsystem** | Signals Corps / C5SIR Domain |
| **Consumer Subsystem** | BIQOS / Convergence Demonstrator |
| **Assigned Owner** | Signals Corps Lead (TBD) / Sakshi Thakur / Harsha |
| **Repository & Branch** | `Cyberguru-585/Full-tantra-constitutional-convergence.git` (`UNKNOWN`) |
| **Contract Reference** | `NOT PROVIDED` (v`UNKNOWN`) |
| **Transport Method** | `UNKNOWN` |
| **Endpoint / Signature** | `UNKNOWN` |
| **Authentication / Guard** | `UNKNOWN` |
| **Classification Boundary** | `CLASSIFIED BOUNDARY TBD (Must use authorised non-classified dev data)` |
| **Trace & Correlation Metadata** | UNKNOWN |
| **Timeout & Retry Policy** | UNKNOWN |
| **Error Handling & Trapping** | UNKNOWN |
| **Request Schema** | `NOT PROVIDED` |
| **Response Schema** | `NOT PROVIDED` |
| **Test Invocation Command** | `NOT RUN` |
| **Expected Test Outcome** | Secure signal/communications/infrastructure telemetry ingestion |
| **Actual Test Result** | NOT RUN - Zero military signal implementation; zero references to C5SIR or Cyberguru-585 found in BHIV-BIQOS (BIQOS-01) |
| **Evidence Reference File** | `Quest Brief Page 5 Task K; Harsha Clarification (Nov 2026); BHIV-BIQOS-01 Read-Only Audit (2026-12-01)` |
| **Active Blocker** | Domain lead unconfirmed; active interface schema, sandbox credentials, and test environment pending in Cyberguru-585; zero C5SIR references or endpoints in BHIV-BIQOS |
| **Next Action / Accountable Owner** | Confirm domain lead with Shivam Pal; request active schema and sandbox access for Cyberguru-585 repository |

---

### 4.11 `INT-BIQOS-SVACS-CONVERGENCE` — BIQOS Shared Governance Layer (TANTRA SDK / KSML / MDU) → SVACS

**Classification:** Canonical System Boundary  
**Current Status:** **`NOT FOUND / BLOCKED — AWAITING FINALIZATION (Directed to Raj & Aryan)`**  
**Responsible Owner:** Harsha (Architecture Authority) / Raj (@praj33, BIQOS Lead) & Aryan / Rajaryan Verma (TANTRA Exec in CLO docs)  
**Last Verified:** 2026-12-03

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-BIQOS-SVACS-CONVERGENCE` |
| **Provider Subsystem** | BIQOS Shared Governance Layer (TANTRA SDK / KSML / MDU) |
| **Consumer Subsystem** | SVACS |
| **Assigned Owner** | Harsha (Architecture Authority) / Raj (@praj33, BIQOS Lead) & Aryan / Rajaryan Verma (TANTRA Exec in CLO docs) |
| **Repository & Branch** | `praj33/BHIV-BIQOS & BHIV-Engineering-Exchange/bhiv-main-TANTRA-Gated-Bridge-Infrastructure (zero SVACS endpoints in either repo)` (`BHIV-BIQOS: main; TANTRA: master (a2b0c86b, 2026-11-04) / main (e39021f6, 2026-11-17)`) |
| **Contract Reference** | `Task Brief Sec 4; BHIV-BIQOS/01-source-data/Capability_Census.json (#43 #51 #74); P0_DECISIONS_REQUIRED.md (DEC-08 DEC-09); bhiv-main-TANTRA services/execution/EXECUTION_CONTRACT.md & services/sdk/*` (v`UNKNOWN`) |
| **Transport Method** | `UNKNOWN` |
| **Endpoint / Signature** | `NONE (No SVACS endpoint or BIQOS-SVACS adapter exists in BHIV-BIQOS)` |
| **Authentication / Guard** | `TANTRA Sarathi RS256+EdDSA JWKS (services/sarathi/app.js); BIQOS CLO uses non-production placeholder/eyJ check; zero SVACS auth` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | TANTRA generates trace_id + execution_id + cet_hash (sha256 trace_id:execution_id); correlation_id & replay_id ABSENT in TANTRA & BIQOS |
| **Timeout & Retry Policy** | UNKNOWN |
| **Error Handling & Trapping** | UNKNOWN |
| **Request Schema** | `NOT FOUND (KSML & SVACS telemetry/maritime schemas absent in BHIV-BIQOS & TANTRA; TANTRA services/sdk/ is internal config/logging only)` |
| **Response Schema** | `NOT FOUND (Governed SVACS workflow events absent; TANTRA Execution POST /run returns trace_id, execution_id, status, result, artifact_location, artifact_id, artifact_hash)` |
| **Test Invocation Command** | `NOT RUN` |
| **Expected Test Outcome** | Governed service discovery and trace continuity across SVACS and C5SIR |
| **Actual Test Result** | NOT RUN - BIQOS-01 (2026-12-01) & TANTRA-01 (2026-12-03) verified zero SVACS endpoints, zero distributable TANTRA SDK package/wheel, zero KSML schemas, and zero vessel/acoustic contracts across BHIV-BIQOS & bhiv-main-TANTRA |
| **Evidence Reference File** | `Quest Brief Page 6 Sec 4; Harsha & Raj Clarifications (Nov 2026); BHIV-BIQOS-01 Audit (2026-12-01); TANTRA-01 Audit of bhiv-main-TANTRA (2026-12-03: master a2b0c86b vs main e39021f6, services/execution/EXECUTION_CONTRACT.md, services/sdk/)` |
| **Active Blocker** | BIQOS/TANTRA integration pending finalization; zero SVACS contracts; distributable SDK wheel & KSML schemas NOT FOUND (services/sdk/ internal only); TANTRA master/main MasterDB auth divergence unresolved; Execution :3003 lacks jti_store replay check; DEC-09 sole accountability unassigned |
| **Next Action / Accountable Owner** | Transmit TANTRA-01 & BIQOS-01 gap findings to Harsha, Raj & Aryan; confirm authoritative TANTRA branch (master vs main), SDK/KSML ownership, trace/correlation alignment, and DEC-09 owner |

---

### 4.12 `INT-BIQOS-MASTERDB` — MASTERDB / God Eye View → BIQOS Slice 1 UI / SVACS

**Classification:** Canonical System Boundary  
**Current Status:** **`BLOCKED — UPSTREAM OWNERSHIP CLARIFIED (Not QCG; 0 Seeded Slice 1/SVACS Capabilities)`**  
**Responsible Owner:** Upstream Data Authority (Harsha's Team / Central Data) & Shivam Pal (SVACS); Kavy / Rayyan (MASTERDB/IAM in BIQOS docs); Raj (@praj33, BIQOS Slice 1)  
**Last Verified:** 2026-12-03

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-BIQOS-MASTERDB` |
| **Provider Subsystem** | MASTERDB / God Eye View |
| **Consumer Subsystem** | BIQOS Slice 1 UI / SVACS |
| **Assigned Owner** | Upstream Data Authority (Harsha's Team / Central Data) & Shivam Pal (SVACS); Kavy / Rayyan (MASTERDB/IAM in BIQOS docs); Raj (@praj33, BIQOS Slice 1) |
| **Repository & Branch** | `praj33/BHIV-BIQOS (app/src/services/masterdb.ts & apiClient.ts); external MASTERDB service` (`main`) |
| **Contract Reference** | `BHIV-BIQOS/docs/contracts/CONTRACT_STATUS.md:L13-L14; app/src/types/masterdb.ts` (v`v1.3.0 (MASTERDB) / v1.0.0 (BCAES)`) |
| **Transport Method** | `GET` |
| **Endpoint / Signature** | `http://163.128.209.18:30308 (/health, /production/health, /runtime/identity, /capabilities [401], /capabilities/{id}/contract, /bcaes/registries/capability/objects)` |
| **Authentication / Guard** | `Bearer Token required for /capabilities (401); zero auth headers on public /health and /bcaes/*` |
| **Classification Boundary** | `Access permission, dataset inventory, and provenance must be confirmed; Slice 1 UI strictly read-only` |
| **Trace & Correlation Metadata** | NONE in Slice 1 UI (PLAN-INF-01 proposes X-BHIV-Trace-ID headers for MASTERDB-MDU; unimplemented) |
| **Timeout & Retry Policy** | 8000ms AbortController timeout; concurrent checkConnectivity() promise deduplication |
| **Error Handling & Trapping** | Returns structured ApiFailure (TIMEOUT / NETWORK_ERROR / HTTP_ERROR / INVALID_JSON) and offline local census fallback |
| **Request Schema** | `Path param capabilityId (GET only, Accept: application/json, 8s timeout, same-origin)` |
| **Response Schema** | `MasterDbHealthResponse, MasterDbRuntimeIdentity, MasterDbCapability[], BcaesRegistryObjectsResponse, MasterDbCapabilityContract` |
| **Test Invocation Command** | `cd app && npm test (Vitest mocked fetch/spies); historical curl probes EVD-NET-01..03 (2026-10-26)` |
| **Expected Test Outcome** | Read-only capability discovery for ecosystem/SVACS assets |
| **Actual Test Result** | HISTORICAL: 47/47 mocked Vitest pass (EVD-TST-04, 2026-10-29); live EVD-NET-01..03 returned /health 200, /capabilities 401, /bcaes 200 with 0 seeded objects; zero SVACS credentials or maritime records |
| **Evidence Reference File** | `BHIV-BIQOS/docs/evidence/EVIDENCE_INDEX.md; Kavy Clarification (2026-11-26: QCG runs on 8080, does not own MasterDB); BIQOS-01 Audit (2026-12-01); TANTRA-01 (2026-12-03): bhiv-main-TANTRA master a2b0c86b (core/app.js#L31 :30308 + masterdb_auth.js) vs main e39021f6 (kosha.blackholeinfiverse.com + sarathi_auth.js RS256)` |
| **Active Blocker** | /capabilities blocked by 401 Bearer auth (BLK-03); 0 Slice 1 or SVACS capabilities seeded (BLK-01); MDU Parakosha connectivity/schema mismatch (BLK-02/BLK-06); SVACS MasterDB credentials unconfirmed; TANTRA master (2026-11-04, :30308 + password /auth/token) vs main (2026-11-17, kosha.blackholeinfiverse.com + Sarathi RS256) divergence unresolved |
| **Next Action / Accountable Owner** | Coordinate with Harsha, Pritesh & Rayyan for MasterDB credentials/seeding (DEC-02/DEC-04) and confirm TANTRA master vs main auth target (:30308 vs kosha.blackholeinfiverse.com) or freeze SVACS static vessel_registry.json fallback |

---

### 4.13 `INT-SVACS-INSIGHTFLOW` — SVACS Execution Observability → InsightFlow / Pravah / CET

**Classification:** Canonical System Boundary  
**Current Status:** **`NOT VERIFIED / LOCAL LOG ONLY`**  
**Responsible Owner:** Nupur Gavane (SVACS) / Tanvi (InsightFlow)  
**Last Verified:** 2026-12-03

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-SVACS-INSIGHTFLOW` |
| **Provider Subsystem** | SVACS Execution Observability |
| **Consumer Subsystem** | InsightFlow / Pravah / CET |
| **Assigned Owner** | Nupur Gavane (SVACS) / Tanvi (InsightFlow) |
| **Repository & Branch** | `bhiv-SVACS (frontend/services/data_layer)` (`rukayya/integration-coordination`) |
| **Contract Reference** | `frontend/review_packets/nupur_integration.md#phase-14` (v`1.0.0`) |
| **Transport Method** | `LOG_STREAM` |
| **Endpoint / Signature** | `execution_observability.jsonl` |
| **Authentication / Guard** | `File system read / adapter` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | trace_id preserved; cet_hash preserved untouched if received |
| **Timeout & Retry Policy** | Asynchronous polling |
| **Error Handling & Trapping** | Structured error fields (error, reason, trace_id, stage) |
| **Request Schema** | `N/A (file stream)` |
| **Response Schema** | `Observability Event (event_type, from_stage, to_stage, trace_id, latency_ms, status, cet_hash)` |
| **Test Invocation Command** | `NOT RUN` |
| **Expected Test Outcome** | InsightFlow adapter reads observability stream without schema mismatch |
| **Actual Test Result** | Alignment documented; sample events confirmed; live streaming endpoint pending official deployment |
| **Evidence Reference File** | `frontend/services/data_layer/execution_observability.jsonl; frontend/review_packets/nupur_integration.md#phase-14; TANTRA-01 (2026-12-03): bhiv-main-TANTRA services/insightflow/INTEGRATION_CONTRACT.md, local_receiver.js (:3005), docs/API.md#L376` |
| **Active Blocker** | InsightFlow consumer adapter not integrated into this repository; TANTRA INTEGRATION_CONTRACT.md confirms no live external InsightFlow collector exists (TANTRA :3005 is local JSONL sink only; INSIGHTFLOW_ENABLED=false default; 163.128.209.18:8122 is separate InsightBridge) |
| **Next Action / Accountable Owner** | Confirm with Tanvi, Rayyan & Shivam whether target collector is external InsightFlow webhook, TANTRA internal :3005 JSONL receiver, or pull adapter |

---

### 4.14 `INT-PKB-NIYANTRAN` — PKB-001 Niyantran Task Workflow → Demonstrator Core

**Classification:** Canonical System Boundary  
**Current Status:** **`REQUIREMENTS DOCUMENTED — IMPLEMENTATION / VERIFICATION PENDING`**  
**Responsible Owner:** Sakshi Thakur (PKB Task-Engine Invariants)  
**Last Verified:** 2026-11-12

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-PKB-NIYANTRAN` |
| **Provider Subsystem** | PKB-001 Niyantran Task Workflow |
| **Consumer Subsystem** | Demonstrator Core |
| **Assigned Owner** | Sakshi Thakur (PKB Task-Engine Invariants) |
| **Repository & Branch** | `EXTERNAL (not in workspace)` (`UNKNOWN`) |
| **Contract Reference** | `Task Brief Task Card E (PKB-001)` (v`1.0.0 (PKB-001)`) |
| **Transport Method** | `UNKNOWN` |
| **Endpoint / Signature** | `UNKNOWN` |
| **Authentication / Guard** | `Cryptographic envelope validation` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | Cryptographic envelope ID / trace |
| **Timeout & Retry Policy** | UNKNOWN |
| **Error Handling & Trapping** | Rejected/invalid submissions observable without leaking secrets |
| **Request Schema** | `Append-only review decision events, single-writer concurrency` |
| **Response Schema** | `Validated task outcome` |
| **Test Invocation Command** | `NOT RUN` |
| **Expected Test Outcome** | Enforcement of append-only events and single-writer concurrency |
| **Actual Test Result** | NOT RUN - Zero PKB-001 code or tests in bhiv-SVACS-main |
| **Evidence Reference File** | `BHIV_SEVA_Defence_Convergence_Quest_Individual_Tasks.pdf (Page 4 Task E)` |
| **Active Blocker** | Sakshi Thakur supplied specification baseline defining 3 mandatory invariants (append-only journaling, single-writer concurrency, crypto envelope); versioned JSON schema, Niyantran repo/code, and 4 invariant test proofs pending |
| **Next Action / Accountable Owner** | Inspect Niyantran repository and verify 4 invariant test proofs (TEST-PKB-001-APPEND-ONLY, SINGLE-WRITER, CRYPTO-ENVELOPE, PARIKSHAK-NIYANTRAN-E2E) |

---

### 4.15 `INT-C5SIR-SIGNAL-INGEST` — C5SIR Intelligence Engine → External API Consumers

**Classification:** Intra-Repository Subsystem Endpoint  
**Current Status:** **`INTERNAL PASS (CROP SCOPE)`**  
**Responsible Owner:** C5SIR Lead / Harsha  
**Last Verified:** 2026-11-12

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-C5SIR-SIGNAL-INGEST` |
| **Provider Subsystem** | C5SIR Intelligence Engine |
| **Consumer Subsystem** | External API Consumers |
| **Assigned Owner** | C5SIR Lead / Harsha |
| **Repository & Branch** | `Full-Sanskar-tantra-constitutional-convergence` (`main`) |
| **Contract Reference** | `Full-Sanskar-.../api.py#L453; README.md#L79` (v`1.0.0`) |
| **Transport Method** | `POST` |
| **Endpoint / Signature** | `http://localhost:8000/signal` |
| **Authentication / Guard** | `NONE` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | Single trace_id propagated across input, sanskar, core, enforcement, truth |
| **Timeout & Retry Policy** | Synchronous FastAPI execution, no auto-retry |
| **Error Handling & Trapping** | Structured failure payload with stage-specific error reasons |
| **Request Schema** | `SignalInput (trace_id: str, signal: dict)` |
| **Response Schema** | `PipelineResult (contract_version: "v1", trace_id: str, ranking: list, status: str)` |
| **Test Invocation Command** | `python test.py` |
| **Expected Test Outcome** | HTTP 200 with ranking board, score breakdown, and truth hash |
| **Actual Test Result** | Executes deterministic crop-yield scoring pipeline; evaluates agricultural data (crop_yield.csv) |
| **Evidence Reference File** | `Full-Sanskar-.../trace_continuity_proof.json; Full-Sanskar-.../determinism_proof.json` |
| **Active Blocker** | Evaluates agricultural crop data; zero maritime or tactical telemetry interfaces implemented |
| **Next Action / Accountable Owner** | Harsha to determine whether C5SIR participates purely as deterministic hashing utility or is bounded out |

---

### 4.16 `INT-C5SIR-REPLAY-AUDIT` — C5SIR Audit Engine → External API Consumers

**Classification:** Intra-Repository Subsystem Endpoint  
**Current Status:** **`INTERNAL PASS (LOCAL AUDIT)`**  
**Responsible Owner:** C5SIR Lead / Harsha  
**Last Verified:** 2026-11-12

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-C5SIR-REPLAY-AUDIT` |
| **Provider Subsystem** | C5SIR Audit Engine |
| **Consumer Subsystem** | External API Consumers |
| **Assigned Owner** | C5SIR Lead / Harsha |
| **Repository & Branch** | `Full-Sanskar-tantra-constitutional-convergence` (`main`) |
| **Contract Reference** | `Full-Sanskar-.../api.py#L586; README.md#L82` (v`1.0.0`) |
| **Transport Method** | `POST` |
| **Endpoint / Signature** | `http://localhost:8000/replay` |
| **Authentication / Guard** | `NONE` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | trace_id looked up in local memory/file store |
| **Timeout & Retry Policy** | Synchronous execution, no retry |
| **Error Handling & Trapping** | HTTP 404 if trace_id not found |
| **Request Schema** | `ReplayInput (trace_id: str)` |
| **Response Schema** | `ReplayVerificationResult (trace_id: str, deterministic_match: bool, stage_hashes: dict)` |
| **Test Invocation Command** | `python test.py` |
| **Expected Test Outcome** | Deterministic match confirmed against prior execution hash |
| **Actual Test Result** | Deterministic replay verified locally; zero outgoing HTTP connectivity |
| **Evidence Reference File** | `Full-Sanskar-.../determinism_proof.json; Full-Sanskar-.../truth_store.json` |
| **Active Blocker** | Internal trace lookup only; no external network event subscriber |
| **Next Action / Accountable Owner** | Define whether SVACS replay IDs can be submitted to C5SIR /replay endpoint |

---

### 4.17 `INT-C5SIR-MOCK-BUCKET` — C5SIR Mock Storage Service → C5SIR Internal Pipeline

**Classification:** Intra-Repository Subsystem Endpoint  
**Current Status:** **`INTERNAL MOCK`**  
**Responsible Owner:** C5SIR Lead / Harsha  
**Last Verified:** 2026-11-12

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-C5SIR-MOCK-BUCKET` |
| **Provider Subsystem** | C5SIR Mock Storage Service |
| **Consumer Subsystem** | C5SIR Internal Pipeline |
| **Assigned Owner** | C5SIR Lead / Harsha |
| **Repository & Branch** | `Full-Sanskar-tantra-constitutional-convergence` (`main`) |
| **Contract Reference** | `Full-Sanskar-.../api.py#L850` (v`1.0.0`) |
| **Transport Method** | `POST` |
| **Endpoint / Signature** | `http://localhost:8000/bucket/artifact` |
| **Authentication / Guard** | `NONE` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | trace_id preserved in payload dict |
| **Timeout & Retry Policy** | In-process dictionary write |
| **Error Handling & Trapping** | Raises HTTP 400 on malformed envelope |
| **Request Schema** | `ArtifactEnvelope (artifact_id: str, payload: dict, parent_hash: str)` |
| **Response Schema** | `{"success": true, "stored": true, "hash": "<SHA256>"}` |
| **Test Invocation Command** | `python api.py & curl -X POST http://localhost:8000/bucket/artifact` |
| **Expected Test Outcome** | Artifact stored in ephemeral dictionary; hash returned |
| **Actual Test Result** | Passes internal tests; stores in-memory only |
| **Evidence Reference File** | `Full-Sanskar-.../api.py#L850-L875` |
| **Active Blocker** | In-process mock only; cannot be used as production persistent store |
| **Next Action / Accountable Owner** | Harsha to ensure demonstrators do not mistake C5SIR in-process mock for shared Bucket |

---

### 4.18 `INT-C5SIR-CANONICAL-HASH` — C5SIR Core Utilities → Demonstrator Core / Audit Consumers

**Classification:** Intra-Repository Subsystem Endpoint  
**Current Status:** **`VERIFIED UTILITY`**  
**Responsible Owner:** C5SIR Lead / Harsha  
**Last Verified:** 2026-11-12

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-C5SIR-CANONICAL-HASH` |
| **Provider Subsystem** | C5SIR Core Utilities |
| **Consumer Subsystem** | Demonstrator Core / Audit Consumers |
| **Assigned Owner** | C5SIR Lead / Harsha |
| **Repository & Branch** | `Full-Sanskar-tantra-constitutional-convergence` (`main`) |
| **Contract Reference** | `canonical_serialization.py#L6-L23` (v`1.0.0`) |
| **Transport Method** | `PYTHON_CALL` |
| **Endpoint / Signature** | `canonical_chain_hash(data: dict) -> str` |
| **Authentication / Guard** | `NONE (in-process)` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | Hash computed over canonical JSON serialization (sorted keys, no whitespace) |
| **Timeout & Retry Policy** | Instantaneous CPU calculation (~0.1ms) |
| **Error Handling & Trapping** | Raises TypeError if data is not JSON-serializable |
| **Request Schema** | `dict (arbitrary structured data dictionary)` |
| **Response Schema** | `64-character SHA-256 hexadecimal string` |
| **Test Invocation Command** | `python -c "from canonical_serialization import canonical_chain_hash; print(canonical_chain_hash({'test': 1}))"` |
| **Expected Test Outcome** | Deterministic 64-char hex SHA-256 string |
| **Actual Test Result** | Produces deterministic SHA-256 hashes across repeated executions |
| **Evidence Reference File** | `Full-Sanskar-.../canonical_serialization.py; Full-Sanskar-.../trace_continuity_proof.json` |
| **Active Blocker** | Function operable locally; cross-repository library package not distributed |
| **Next Action / Accountable Owner** | Package canonical_serialization into shared utility or agree on standalone import |

---

### 4.19 `INT-BIQOS-VAJRA-AUTH` — BIQOS Authority Adapter → BIQOS CLO Agent

**Classification:** Intra-Repository Subsystem Endpoint  
**Current Status:** **`IMPLEMENTED — RUNTIME UNVERIFIED (IN-PROCESS ONLY)`**  
**Responsible Owner:** Siddhesh Narkar (VAJRA) / Ansh (CLO Build Owner; @praj33 CODEOWNERS fallback)  
**Last Verified:** 2026-12-01

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-BIQOS-VAJRA-AUTH` |
| **Provider Subsystem** | BIQOS Authority Adapter |
| **Consumer Subsystem** | BIQOS CLO Agent |
| **Assigned Owner** | Siddhesh Narkar (VAJRA) / Ansh (CLO Build Owner; @praj33 CODEOWNERS fallback) |
| **Repository & Branch** | `praj33/BHIV-BIQOS` (`main`) |
| **Contract Reference** | `clo/adapters/vajra_adapter.py#L25-L178; SECURITY.md` (v`1.0.0-p0`) |
| **Transport Method** | `PYTHON_CALL` |
| **Endpoint / Signature** | `VajraTrustAdapter.verify_authority() & record_truthstore_evidence() (vajra_url http://localhost:8080 uncalled over HTTP)` |
| **Authentication / Guard** | `In-process token check against non-production placeholder/eyJ prefix + 5-subject local _authority_table` |
| **Classification Boundary** | `UNCLASSIFIED_DEV (Rule 8 Bounded Agent: read-only ledger view)` |
| **Trace & Correlation Metadata** | trace_id accepted and stored in in-memory _truthstore_records with sha256 evidence_hash |
| **Timeout & Retry Policy** | In-process execution; zero outbound HTTP calls to :8080 |
| **Error Handling & Trapping** | Fail-closed allowed=False (HTTP 403 VAJRA_AUTHORITY_DENIED in api.py) for REVOKE/ISOLATE/SUSPEND/REJECTED/UNKNOWN_SUBJECT; PermissionError on TruthStore |
| **Request Schema** | `VajraVerifyRequest (subject: str, action: str, trace_id: str, token: Optional[str])` |
| **Response Schema** | `VajraVerifyResponse (allowed: bool, subject: str, current_state: str, action: str, reason: Optional[str])` |
| **Test Invocation Command** | `python -m pytest tests/clo/test_security_and_vajra_boundaries.py -v` |
| **Expected Test Outcome** | 8-state authority lifecycle & Rule 8 enforced fail-closed |
| **Actual Test Result** | HISTORICAL: 6/6 in-process Pytest pass (part of 26/26 suite on 2026-11-13); SECURITY.md flags prefix/placeholder auth for hardening |
| **Evidence Reference File** | `docs/clo/TEST_EVIDENCE.md; docs/clo/sarathi_independent_verification_report.json; SECURITY.md` |
| **Active Blocker** | Local _authority_table stub only; localhost:8080 uncalled over HTTP; no JWKS/crypto verify; SARATHI self-run flagged in MDU review |
| **Next Action / Accountable Owner** | Hemanth/Harsha to verify live VAJRA HTTP substrate and replace placeholder/eyJ token checks per SECURITY.md |

---

### 4.20 `INT-BIQOS-CLO-RESEARCH` — BIQOS CLO Runtime → External / ECC API Callers

**Classification:** Intra-Repository Subsystem Endpoint  
**Current Status:** **`IMPLEMENTED — RUNTIME UNVERIFIED (LEGAL SCOPE; IN-PROCESS)`**  
**Responsible Owner:** Ansh (CLO Build Owner; @praj33 CODEOWNERS fallback) / Rahil (ECC spec)  
**Last Verified:** 2026-12-01

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-BIQOS-CLO-RESEARCH` |
| **Provider Subsystem** | BIQOS CLO Runtime |
| **Consumer Subsystem** | External / ECC API Callers |
| **Assigned Owner** | Ansh (CLO Build Owner; @praj33 CODEOWNERS fallback) / Rahil (ECC spec) |
| **Repository & Branch** | `praj33/BHIV-BIQOS` (`main`) |
| **Contract Reference** | `clo/runtime/api.py#L49-L183; docs/clo/API_AND_SCHEMA_NOTES.md` (v`1.0.0-p0`) |
| **Transport Method** | `POST / GET` |
| **Endpoint / Signature** | `http://127.0.0.1:8085 (/api/v1/clo/research, /api/v1/clo/analyse, /health, /api/v1/clo/documents, /api/v1/clo/documents/{document_id})` |
| **Authentication / Guard** | `VAJRA Guard (caller_identity / auth_token / Authorization header; defaults to local placeholder if caller_identity omitted per SECURITY.md)` |
| **Classification Boundary** | `UNCLASSIFIED_DEV (8 Indian public statutes only)` |
| **Trace & Correlation Metadata** | trace_id (auto-generated trace-clo-* if omitted) and tantra_execution_id (exec-clo-*) propagated; correlation_id/replay_id absent |
| **Timeout & Retry Policy** | Synchronous FastAPI execution on :8085 |
| **Error Handling & Trapping** | HTTP 403 VAJRA_AUTHORITY_DENIED; HTTP 404 on missing doc; Rule 5 returns conclusion=None and INSUFFICIENT_EVIDENCE |
| **Request Schema** | `LegalQueryRequest (query: str, as_of_date: Optional[str], jurisdiction: Optional[str], trace_id: Optional[str], caller_identity: Optional[str], auth_token: Optional[str], tantra_execution_id: Optional[str])` |
| **Response Schema** | `LegalReasoningResponse (trace_id, query, as_of_date_applied, conclusion, evidence_status, evidence_passages, source_version_status, conflicts_identified, limitations, human_review_required, review_reasons, mdu_provenance_event_ids, tantra_execution_id, vajra_trust_status)` |
| **Test Invocation Command** | `python -m pytest tests/clo -v & python -m pytest tests/test_security_scan.py -v` |
| **Expected Test Outcome** | HTTP 200 with verbatim statutory passages and Rule 5 refusal on zero evidence |
| **Actual Test Result** | HISTORICAL: 26/26 in-process TestClient Pytest pass (2026-11-13); 5 security_scan tests in source; not tested against live SVACS or external servers |
| **Evidence Reference File** | `docs/clo/TEST_EVIDENCE.md; tests/clo/test_clo_contracts.py; tests/clo/test_temporal_as_of_date.py` |
| **Active Blocker** | Strictly bounded to Indian statutory legal research; port is 8085 (not 8000); default caller fallback flagged in SECURITY.md; zero maritime/SVACS support |
| **Next Action / Accountable Owner** | Clarify with Harsha/Raj whether CLO legal compliance has any SVACS scope and remediate SECURITY.md PR #2 auth backlog |

---

### 4.21 `INT-BIQOS-MDU-PROVENANCE` — BIQOS MDU Lineage Adapter → Internal CLO Event Stream (Target: MDU Parakosha)

**Classification:** Intra-Repository Subsystem Endpoint  
**Current Status:** **`IMPLEMENTED — RUNTIME UNVERIFIED (LOCAL MEMORY; MDU APPROVAL PENDING)`**  
**Responsible Owner:** Nupur Gavane (MDU Authority) / Ansh (CLO Build Owner)  
**Last Verified:** 2026-12-01

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-BIQOS-MDU-PROVENANCE` |
| **Provider Subsystem** | BIQOS MDU Lineage Adapter |
| **Consumer Subsystem** | Internal CLO Event Stream (Target: MDU Parakosha) |
| **Assigned Owner** | Nupur Gavane (MDU Authority) / Ansh (CLO Build Owner) |
| **Repository & Branch** | `praj33/BHIV-BIQOS` (`main`) |
| **Contract Reference** | `clo/adapters/mdu_adapter.py#L15-L95; docs/clo/MDU_REVIEW_OF_CLO_LEGAL_SCHEMA_PROPOSAL.md` (v`1.0.0-p0`) |
| **Transport Method** | `PYTHON_CALL / GET` |
| **Endpoint / Signature** | `MduLineageAdapter.record_event() / GET http://127.0.0.1:8085/api/v1/clo/mdu-lineage` |
| **Authentication / Guard** | `NONE (in-memory list)` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | trace_id stored inside details dict for RETRIEVAL events |
| **Timeout & Retry Policy** | In-process append-only Python list; no HTTP calls to remote MDU |
| **Error Handling & Trapping** | No live MDU write client; MDU review flagged ds-legal-* IDs and RETRIEVAL event type as non-conforming |
| **Request Schema** | `(dataset_id: str, event_type: str, actor: str, details: Dict[str, Any], payload_bytes: Optional[bytes])` |
| **Response Schema** | `MduProvenanceEvent (event_id: str, dataset_id: str, event_type: str, timestamp: str, actor: str, evidence_hash: str, details: Dict[str, Any])` |
| **Test Invocation Command** | `python -m pytest tests/clo/test_integration_flow.py -v` |
| **Expected Test Outcome** | Append event to local lineage stream with SHA-256 evidence_hash |
| **Actual Test Result** | HISTORICAL: In-memory event stream passed in 26/26 TestClient suite; Nupur MDU review (2026-11-06) marks live MDU registration NOT APPROVED |
| **Evidence Reference File** | `tests/clo/test_integration_flow.py; docs/clo/MDU_REVIEW_OF_CLO_LEGAL_SCHEMA_PROPOSAL.md; P0_DEPENDENCY_GAP_MATRIX.md` |
| **Active Blocker** | Remote MDU Parakosha egress/lineage mapping pending joint validation (BLK-02/BLK-06/DEC-03); MduLineageAdapter RETRIEVAL event & ds-* format pending supervisor decision |
| **Next Action / Accountable Owner** | Nupur & Kavy/Rayyan to complete DEC-03 joint validation and supervisor sign-off before any live MDU writes |

---

### 4.22 `INT-BIQOS-TANTRA-DISPATCH` — BIQOS CLO TANTRA Adapter (Outbound Forwarder) → External TANTRA Execution Service

**Classification:** Intra-Repository Subsystem Endpoint  
**Current Status:** **`NOT VERIFIED / STUBBED (LOCALHOST UNVERIFIED)`**  
**Responsible Owner:** Raj & Siddhesh (TANTRA Associated; DEC-09 sole accountability unassigned); Ranjit (Gated Bridge); Rajaryan Verma / Ansh (CLO docs)  
**Last Verified:** 2026-12-03

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-BIQOS-TANTRA-DISPATCH` |
| **Provider Subsystem** | BIQOS CLO TANTRA Adapter (Outbound Forwarder) |
| **Consumer Subsystem** | External TANTRA Execution Service |
| **Assigned Owner** | Raj & Siddhesh (TANTRA Associated; DEC-09 sole accountability unassigned); Ranjit (Gated Bridge); Rajaryan Verma / Ansh (CLO docs) |
| **Repository & Branch** | `praj33/BHIV-BIQOS (caller) -> BHIV-Engineering-Exchange/bhiv-main-TANTRA-Gated-Bridge-Infrastructure (target :3003)` (`BHIV-BIQOS: main; TANTRA: master (a2b0c86b) / main (e39021f6)`) |
| **Contract Reference** | `BIQOS clo/adapters/tantra_adapter.py#L27-L35&L100-L134; TANTRA services/execution/EXECUTION_CONTRACT.md, services/execution/app.js#L61-L329 & swagger.js#L17` (v`1.0.0-p0`) |
| **Transport Method** | `POST` |
| **Endpoint / Signature** | `http://localhost:3003/run (uncalled by api.py; hardcodes localhost:3003)` |
| **Authentication / Guard** | `TANTRA :3003 requires Sarathi JWKS RS256/EdDSA JWT (iss=tantra-sarathi, aud=tantra-bridge); BIQOS sends local placeholder/eyJ check (AUTH MISMATCH); :3003 omits jti_store replay & cet_hash check present in Bridge :3002` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | trace_id and execution_id passed in outbound JSON payload |
| **Timeout & Retry Policy** | 3.0s httpx AsyncClient timeout; no retry loop |
| **Error Handling & Trapping** | Catches all exceptions and returns DEGRADED_ISOLATED when :3003 is unreachable |
| **Request Schema** | `JSON {workload: str, trace_id: str, execution_id: str, bridge_signature: str}` |
| **Response Schema** | `Dict {status: SUCCESS\|FAILED\|DEGRADED_ISOLATED, data\|code\|error, isolated}` |
| **Test Invocation Command** | `python -m pytest tests/clo/test_tantra_and_insightflow_integration.py -v` |
| **Expected Test Outcome** | Return DEGRADED_ISOLATED when offline port :59999/:3003 unreachable |
| **Actual Test Result** | HISTORICAL: BIQOS offline isolation test passed in 26/26 suite (2026-11-13). TANTRA-01 (2026-12-03) located EXECUTION_CONTRACT.md (POST :3003/run payload matches) & verified Sarathi JWKS mismatch, :3003 replay-protection gap, and historical Sept 2026 TANTRA reports predating Oct-Nov MasterDB/Vajra commits |
| **Evidence Reference File** | `BIQOS: tests/clo/test_tantra_and_insightflow_integration.py, SECURITY.md; TANTRA (2026-12-03): services/execution/EXECUTION_CONTRACT.md, app.js, services/bridge/app.js, swagger.js#L17` |
| **Active Blocker** | Sarathi JWKS JWT auth mismatch vs BIQOS placeholder/eyJ check; direct :3003/run call bypasses Bridge :3002 jti_store replay protection & cet_hash checks; swagger.js hardcodes stale Render URL & off-localhost :3003 host unverified; distributable SDK absent; DEC-09 unassigned |
| **Next Action / Accountable Owner** | Harsha/Raj/Aryan/Ranjit to confirm deployed non-localhost Bridge :3002 / Execution :3003 host, resolve :3003 replay-check gap, mandate Sarathi JWKS tokens, and assign DEC-09 sole owner |

---

### 4.23 `INT-BIQOS-TANTRA-DISCOVERY` — MASTERDB / TANTRA Public Discovery API → BIQOS Slice 1 UI (SafeApiClient / MasterDbReadOnlyAdapter)

**Classification:** Intra-Repository Subsystem Endpoint  
**Current Status:** **`BLOCKED — ACCESS / DEPENDENCY (100% NOT_RETRIEVABLE; SEPARATE FROM CLO EXECUTION)`**  
**Responsible Owner:** Raj (@praj33, BIQOS Slice 1 Lead); TANTRA associated: Siddhesh & Raj (DEC-09 sole accountability unassigned); Kavy/Rayyan (MASTERDB)  
**Last Verified:** 2026-12-01

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-BIQOS-TANTRA-DISCOVERY` |
| **Provider Subsystem** | MASTERDB / TANTRA Public Discovery API |
| **Consumer Subsystem** | BIQOS Slice 1 UI (SafeApiClient / MasterDbReadOnlyAdapter) |
| **Assigned Owner** | Raj (@praj33, BIQOS Slice 1 Lead); TANTRA associated: Siddhesh & Raj (DEC-09 sole accountability unassigned); Kavy/Rayyan (MASTERDB) |
| **Repository & Branch** | `praj33/BHIV-BIQOS` (`main`) |
| **Contract Reference** | `app/src/services/apiClient.ts#L146-L173; app/src/services/masterdb.ts#L267-L306; docs/evidence/tantra-readiness-pkg-4d44c0a2dbc0.md` (v`v1.0-v2.0 (TantraPackage) / v1.0.0 (Envelope)`) |
| **Transport Method** | `GET` |
| **Endpoint / Signature** | `http://163.128.209.18:30308/discovery/packages & /tantra/packages/{package_id}/runtime` |
| **Authentication / Guard** | `NONE (public unauthenticated GET; credentials: same-origin)` |
| **Classification Boundary** | `UNCLASSIFIED_DEV (domain datasets only; 0 Slice 1 or SVACS repos)` |
| **Trace & Correlation Metadata** | NONE (uses package_id/dataset_id; no trace_id or correlation_id) |
| **Timeout & Retry Policy** | 8000ms AbortController timeout; in-memory cache in tantraPackagesCache / tantraRuntimeCache |
| **Error Handling & Trapping** | Returns structured ApiFailure (404 not cached; handles degraded MDU envelopes without uncaught exception) |
| **Request Schema** | `Path param package_id (URI-encoded string)` |
| **Response Schema** | `TantraDiscoveryResponse (count: int, packages: TantraPackage[]) / TantraRuntimeEnvelope (package, lineage, retrieval_readiness, certification_status; live mdu_provenance unmodeled in TS)` |
| **Test Invocation Command** | `cd app && npm test; historical curl probes EVD-NET-04..08 (2026-10-26 & 2026-10-28)` |
| **Expected Test Outcome** | Read-only discovery of packages and retrieval-readiness rule evaluation |
| **Actual Test Result** | HISTORICAL: 47/47 mocked Vitest pass (EVD-TST-04); live probes returned 12 REGISTERED packages (incl. ds-marine-intel-ports, ds-maritime-001), all NOT_RETRIEVABLE (Rule 1 PACKAGE_CERTIFIED & Rule 4 LINEAGE_REGISTERED failed; stale IDs 404 post-reseed) |
| **Evidence Reference File** | `docs/evidence/EVIDENCE_INDEX.md; docs/planning/P0_DEPENDENCY_GAP_MATRIX.md; docs/contracts/CONTRACT_STATUS.md#L15-L16` |
| **Active Blocker** | Strictly read-only GET discovery on :30308 (separate from CLO :8085/:3003 execution); package IDs rotate on reseed (GAP-08/DEC-07); MDU timeout (BLK-02); no certification pathway (BLK-08); 0 SVACS capabilities; TANTRA-01 (2026-12-03): bhiv-main-TANTRA master defaults MASTERDB_BASE_URL to :30308 whereas origin/main (2026-11-17) targets kosha.blackholeinfiverse.com |
| **Next Action / Accountable Owner** | Rayyan/Kavy/Nupur/Raj to resolve DEC-07 stable dataset route, BLK-08 certification path, BLK-02/DEC-03 MDU lineage, and TANTRA master vs main MasterDB URL |

---

### 4.24 `INT-BIQOS-CLO-TANTRA-WORKLOAD` — BIQOS CLO TANTRA Participant Endpoint → TANTRA Gated Bridge / Execution Callers

**Classification:** Intra-Repository Subsystem Endpoint  
**Current Status:** **`IMPLEMENTED — RUNTIME UNVERIFIED (IN-PROCESS LEGAL PARTICIPANT)`**  
**Responsible Owner:** Ansh (CLO Build Owner; @praj33 CODEOWNERS fallback) / Raj & Siddhesh (TANTRA associated)  
**Last Verified:** 2026-12-03

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-BIQOS-CLO-TANTRA-WORKLOAD` |
| **Provider Subsystem** | BIQOS CLO TANTRA Participant Endpoint |
| **Consumer Subsystem** | TANTRA Gated Bridge / Execution Callers |
| **Assigned Owner** | Ansh (CLO Build Owner; @praj33 CODEOWNERS fallback) / Raj & Siddhesh (TANTRA associated) |
| **Repository & Branch** | `praj33/BHIV-BIQOS` (`main`) |
| **Contract Reference** | `BIQOS clo/runtime/api.py#L185-L197 & tantra_adapter.py#L37-L98; TANTRA EXECUTION_CONTRACT.md & services/execution/app.js#L268-L349` (v`1.0.0-p0`) |
| **Transport Method** | `POST` |
| **Endpoint / Signature** | `http://127.0.0.1:8085/api/v1/clo/tantra/workload` |
| **Authentication / Guard** | `bridge_signature Bearer check (local placeholder or eyJ prefix; fails closed HTTP 401; no JWKS verify)` |
| **Classification Boundary** | `UNCLASSIFIED_DEV (legal reasoning workloads only)` |
| **Trace & Correlation Metadata** | Immutable trace_id and execution_id echoed; deterministic SHA-256 execution_hash computed over LegalReasoningResponse |
| **Timeout & Retry Policy** | Synchronous in-process FastAPI execution on :8085 |
| **Error Handling & Trapping** | PermissionError mapped to HTTP 401 Unauthorized on invalid/missing bridge_signature |
| **Request Schema** | `TantraWorkloadRequest (workload: str, trace_id: str, execution_id: str, bridge_signature: str)` |
| **Response Schema** | `TantraWorkloadResponse (trace_id: str, execution_id: str, status: str, result: {execution_hash, legal_reasoning}, artifact_location: str, duration_ms: int)` |
| **Test Invocation Command** | `python -m pytest tests/clo/test_tantra_and_insightflow_integration.py -v` |
| **Expected Test Outcome** | HTTP 200 completed with 64-char execution_hash on valid signature; HTTP 401 on invalid signature |
| **Actual Test Result** | HISTORICAL: Passed in-process TestClient tests (26/26 suite on 2026-11-13); zero live Gated Bridge caller or SVACS workload verified |
| **Evidence Reference File** | `docs/clo/API_AND_SCHEMA_NOTES.md#L140-L166; tests/clo/test_tantra_and_insightflow_integration.py; SECURITY.md; TANTRA-01 (2026-12-03): bhiv-main-TANTRA services/execution/EXECUTION_CONTRACT.md, services/execution/execution_participant.js, services/sarathi/app.js` |
| **Active Blocker** | Local :8085 FastAPI participant executing legal queries only (distinct from GET :30308 discovery); prefix-only JWT check flagged in SECURITY.md; no live TANTRA bridge integration; TANTRA-01 verified POST /run payload compatibility {workload, trace_id, execution_id, bridge_signature} vs Sarathi JWKS RS256/EdDSA mismatch, :3003 jti_store replay-check omission, TANTRA :3003 ignorance of CLO :8085, and Sept 2026 TANTRA certs predating Oct-Nov MasterDB/Vajra changes |
| **Next Action / Accountable Owner** | Aryan/Raj/Ansh/Ranjit to verify participant contract alignment with EXECUTION_CONTRACT.md, replace eyJ prefix auth with Sarathi JWKS verification, and address :3003 replay gap |

---

### 4.25 `INT-BIQOS-INSIGHTFLOW-TELEMETRY` — BIQOS CLO Passive Telemetry Adapter → External InsightFlow Telemetry Collector

**Classification:** Intra-Repository Subsystem Endpoint  
**Current Status:** **`IMPLEMENTED — RUNTIME UNVERIFIED (DISABLED BY DEFAULT)`**  
**Responsible Owner:** Ansh (CLO Build Owner) / Vijay Dhawan (CLO docs) / Shivam & Rayyan (SYSTEM_BOUNDARIES)  
**Last Verified:** 2026-12-03

| Attribute | Specification / Value |
|:---|:---|
| **Integration ID** | `INT-BIQOS-INSIGHTFLOW-TELEMETRY` |
| **Provider Subsystem** | BIQOS CLO Passive Telemetry Adapter |
| **Consumer Subsystem** | External InsightFlow Telemetry Collector |
| **Assigned Owner** | Ansh (CLO Build Owner) / Vijay Dhawan (CLO docs) / Shivam & Rayyan (SYSTEM_BOUNDARIES) |
| **Repository & Branch** | `praj33/BHIV-BIQOS` (`main`) |
| **Contract Reference** | `BIQOS clo/adapters/insightflow_adapter.py#L15-L80 & models.py; TANTRA services/insightflow/INTEGRATION_CONTRACT.md, adapter.js, local_receiver.js, telemetry_emitter.js, docker-compose.yml` (v`1.0.0-p0`) |
| **Transport Method** | `POST` |
| **Endpoint / Signature** | `http://localhost:3005/api/v1/telemetry (env INSIGHTFLOW_URL; INSIGHTFLOW_ENABLED=false default)` |
| **Authentication / Guard** | `Authorization: Bearer <INSIGHTFLOW_API_KEY> (env var defaults to local placeholder)` |
| **Classification Boundary** | `UNCLASSIFIED_DEV` |
| **Trace & Correlation Metadata** | trace_id and execution_id attached to InsightFlowTelemetryEvent |
| **Timeout & Retry Policy** | 2.0s httpx AsyncClient timeout; passive=True always |
| **Error Handling & Trapping** | Swallows all HTTP/network exceptions and returns False without disrupting CLO execution |
| **Request Schema** | `InsightFlowTelemetryEvent (source: str, trace_id: str, execution_id: str, event_type: str, status: str, payload: dict, timestamp: str, passive: bool)` |
| **Response Schema** | `Boolean HTTP 200/201/202 in forward_to_remote() (never called by api.py)` |
| **Test Invocation Command** | `python -m pytest tests/clo/test_tantra_and_insightflow_integration.py -v` |
| **Expected Test Outcome** | Passive event captured in memory with passive=True and trace_id intact |
| **Actual Test Result** | HISTORICAL: In-memory telemetry emission verified in BIQOS 26/26 suite (2026-11-13); TANTRA-01 (2026-12-03) verified TANTRA :3005 is an internal local_receiver.js JSONL sink (INTEGRATION_CONTRACT.md: no live external InsightFlow collector); live remote collector NOT RUN |
| **Evidence Reference File** | `tests/clo/test_tantra_and_insightflow_integration.py; docs/clo/LIMITATIONS_AND_DEPLOYMENT.md#L30-L31; TANTRA-01 (2026-12-03): bhiv-main-TANTRA services/insightflow/INTEGRATION_CONTRACT.md, adapter.js, local_receiver.js, services/observability/telemetry_emitter.js, docker-compose.yml, docs/API.md#L376` |
| **Active Blocker** | No external live InsightFlow collector exists (TANTRA INTEGRATION_CONTRACT.md: CONTRACT ONLY; :3005 is internal JSONL test sink only; 163.128.209.18:8122 is separate InsightBridge); INSIGHTFLOW_ENABLED=false default in BIQOS & TANTRA .env.example; TANTRA docker-compose enables InsightFlow only on tantra-bridge (not execution); passive:true top-level vs payload-nested mismatch |
| **Next Action / Accountable Owner** | Rayyan/Shivam/Vijay Dhawan/Tanvi to confirm whether external collector or TANTRA internal :3005 local_receiver.js is target, align top-level vs payload.passive schema, and supply live collector URL |

---
