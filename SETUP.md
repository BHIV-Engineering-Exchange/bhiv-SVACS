# SVACS Image Intelligence: Setup and Run Guide

This guide sets up and runs the SVACS image-intelligence demo on a Windows laptop. The system takes a vessel photograph, detects the ship, reads text on the hull, classifies the vessel class, shows the evidence, and displays a representative 3D model of the identified class. It runs fully locally after setup.

## 1. What is in the project

- backend/ : the FastAPI service on port 8000 (detection, OCR, classification, replay, 3D class data). This is the only data source for the dashboard.
- frontend/ : the React dashboard on port 5173. Pages: Signals (image upload and results, titled Vessel Image Intelligence), Bucket Status, System Health, Settings.
- backend/efficientnet_vessel_best.pth : trained 21-class classifier.
- backend/vessel_front_model.pt and backend/yolov8n.pt : detection models.
- backend/ocr_models/ : bundled OCR models.
- backend/maritime_knowledge/ : the Indian naval knowledge pack and ship registry (JSON) used for identification.

## 2. What the laptop needs

1. Windows 10 or 11.
2. Python 3.11 installed with the py launcher. Other versions (for example 3.13) will fail to install the pinned packages.
3. Node 18 or newer.
4. About 3 GB of free disk space after installation, and internet access for the first setup only (unless a wheelhouse folder is supplied, see section 6).

To check: open PowerShell and run `py -3.11 --version` and `node --version`.

## 3. First-time setup

1. Unzip SVACS-office-bundle.zip to a short path, for example C:\SVACS.
2. Open PowerShell in that folder.
3. Run:

   powershell -ExecutionPolicy Bypass -File .\setup_first_time.ps1

   This creates the backend virtual environment, installs the backend packages (several minutes, the machine-learning packages are large), creates frontend\.env.local, and runs npm install.

If the script stops, it prints the reason in red. Fix that and run it again; it is safe to repeat.

## 4. Start the system

Desktop icons (recommended for the demo): run once from the project folder:

   powershell -ExecutionPolicy Bypass -File .\create_desktop_shortcuts.ps1

This puts three items on the desktop: "Open SVACS" (starts everything and opens the website by itself), "Stop SVACS" (closes everything) and a short read-me note. If the icons are created for one Windows account only, run the script again while logged in as the other account.

Without icons, run:

   powershell -ExecutionPolicy Bypass -File .\start_demo.ps1

Two minimized PowerShell windows start (backend and frontend) and the browser opens http://localhost:5173 once the site is ready. Running it again while SVACS is already running only opens the browser. To stop everything, use the Stop SVACS icon, or run stop_demo.ps1, or close the two windows.

The first image takes noticeably longer because the models load on demand into memory and run on the processor. It was about 20 to 30 seconds on the development laptop and about 2 to 3 minutes on the office laptop. Later images are faster.

## 5. Check that it works

1. Open the Signals page (the default page).
2. Choose Upload Vessel Image and select a ship photograph, then press Analyze.
3. Expected result: one result card per detected vessel (crop, ship type, confidence, top predictions, risk level, OCR text, ship identification). Each card has a Show 3D reference model toggle. The model rotates, has red dimension lines for length and width (and height, when the knowledge pack has it), and a panel below it with the name, length, width, height, draught and displacement.
4. Test offline: turn Wi-Fi off and repeat steps 2 and 3. The result should be the same. The only expected warning is in the backend window: Stage 7 (bucket write) FAILED (non-fatal): HTTP 503.

## 6. If the laptop has no internet

On a machine that has internet and the same Python version, run once in the backend folder:

   .\venv\Scripts\python.exe -m pip download -r requirements.txt -d ..\wheelhouse

Copy the resulting wheelhouse folder next to setup_first_time.ps1. The script detects it and installs without internet. For the frontend, either run npm install on a machine with internet and copy the frontend\node_modules folder, or run the setup once on the target laptop while it is online.

## 7. Settings that matter

- Backend port 8000 and frontend port 5173 are fixed. The backend allows requests only from the local dashboard ports, so do not change the frontend port.
- frontend\.env.local must contain VITE_API_URL=http://localhost:8000 and VITE_USE_MOCK=false (the setup script creates it).
- Authentication is off unless the SVACS_API_KEY environment variable is set. If it is set on the backend, the same value must be set as VITE_API_KEY in frontend\.env.local. Do not put keys in documents or messages.
- Replay files are saved under REPLAY_STORAGE_DIR (default C:\tmp\svacs_replays on Windows).

## 8. Known limitations (current state)

1. The Bucket service is suspended (HTTP 503). The pipeline continues without it; the Bucket write is a non-fatal failure. Bucket Status will show it as unreachable.
2. Samachar is not connected. Image analysis runs entirely in the local backend.
3. The 3D model is a representative generic hull for the identified class, not an exact model of the photographed ship. It is always labelled that way on screen.
4. Thermal and low-light images may not locate a vessel. In that case the system classifies the whole frame and marks the result as less reliable. This is expected behaviour.
5. The dimensions shown with the 3D model come from the knowledge pack (backend/maritime_knowledge), whose entries are marked unverified pending domain review. The pack has no height values yet, so Height shows Not available. To add one, add a height_m field (in metres, with a source) to the class entry in indian_naval_knowledge_pack.json; it then appears on screen with no code change. Classes not in the pack use approximate values and say so on screen.

## 9. Troubleshooting

- Page says it cannot connect to the backend: the backend window is not running, or the frontend is not on port 5173. Close both windows and run start_demo.ps1 again.
- start_demo.ps1 says the environment is missing: run setup_first_time.ps1 first.
- Setup fails installing packages: confirm `py -3.11 --version` works and the laptop is online, then run the setup again.
- Browser shows a blank 3D area: the browser does not support WebGL. Use a current Chrome or Edge.
- A result looks wrong: do not edit the code. Record the image name and the result and report it.

## 10. Open items for the team (not part of the demo)

- Replace the generic 3D hulls with accurate models for the eight priority classes (Kolkata, Vikramaditya, Kalvari, Kora, Shivalik, Delhi, Talwar, Sindhughosh), with the source and licence of every asset recorded.
- Route vessel models through the TTG engine, which is the only approved renderer in the mission brief. This needs Rudra.
- Restore or replace the Bucket service so that the Bucket write can succeed.
- Verify the class dimensions against the knowledge pack.
