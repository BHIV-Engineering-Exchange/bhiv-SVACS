"""Adds class_specs (length, beam, draught, height, displacement from the knowledge pack) to every
entry of ship_crops in backend/app/main.py.

Run from the project root, after apply_ship_fields_patch.py has been applied:
    backend\\venv\\Scripts\\python.exe apply_class_specs_patch.py

Makes a backup (main.py.bak-before-class-specs), checks its anchors, and changes nothing if the file
does not look as expected. Safe to run twice.
"""
import pathlib
import re
import sys

path = pathlib.Path("backend/app/main.py")
if not path.exists():
    sys.exit("backend/app/main.py was not found. Run this from the project root.")

text = path.read_text(encoding="utf-8")
if "def get_class_specs(" in text:
    sys.exit("The patch is already applied. Nothing to do.")

fn_anchor = "def ocr_text_for_detection("
if text.count(fn_anchor) != 1:
    sys.exit("Could not find the function anchor exactly once (found %d). Nothing was changed." % text.count(fn_anchor))

m = re.findall(r'^([ \t]*)ship_crops\[i\]\["risk_level"\] = get_risk_level\(det\.label\)\n', text, flags=re.M)
if len(m) != 1:
    sys.exit("Could not find the risk_level line exactly once (found %d). Run apply_ship_fields_patch.py first. Nothing was changed." % len(m))
indent = m[0]

function = '''def get_class_specs(vessel_class: str):
    """Dimensions for a vessel class from the knowledge pack, or None if the class is not in it.
    height_m is returned only if the pack has that field for the class."""
    try:
        for entry in load_knowledge_pack():
            if entry.get("class_name") == vessel_class:
                status = str(entry.get("validation_status", ""))
                return {
                    "class_name": entry.get("class_name"),
                    "vessel_names": entry.get("vessel_names", []),
                    "length_m": entry.get("length_m"),
                    "beam_m": entry.get("beam_m"),
                    "draft_m": entry.get("draft_m"),
                    "height_m": entry.get("height_m"),
                    "displacement_tons": entry.get("displacement_tons"),
                    "verified": not status.lower().startswith("unverified"),
                }
    except Exception:
        pass
    return None


'''

risk_line = indent + 'ship_crops[i]["risk_level"] = get_risk_level(det.label)\n'
new_line = risk_line + indent + 'ship_crops[i]["class_specs"] = get_class_specs(det.label)\n'

backup = path.with_name("main.py.bak-before-class-specs")
backup.write_text(text, encoding="utf-8")
text = text.replace(fn_anchor, function + fn_anchor, 1).replace(risk_line, new_line, 1)
path.write_text(text, encoding="utf-8")
print("Patched backend/app/main.py. Backup written to", backup)
