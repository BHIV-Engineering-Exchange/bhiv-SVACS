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

Run:

   powershell -ExecutionPolicy Bypass -File .\start_demo.ps1

Two PowerShell windows open (backend and frontend) and the browser opens http://localhost:5173. To stop everything, close the two windows.

The first image takes noticeably longer (about 20 to 30 seconds) because the models load on demand. Later images are faster.

## 5. Check that it works

1. Open the Signals page (the default page).
2. Choose Upload Vessel Image and select a ship photograph, then press Analyze.
3. Expected result: a vessel class with a confidence, an explanation, a detected-ships panel with a crop, a ship identification list, and under it a rotating 3D reference model.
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
5. The ship dimensions behind the 3D models are approximate and must be checked against the knowledge pack before being quoted.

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
