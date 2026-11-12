"""Adds risk_level, ocr_text and top_predictions to every entry of ship_crops in backend/app/main.py.

Run from the project root:
    backend\\venv\\Scripts\\python.exe apply_ship_fields_patch.py

The script makes a backup (main.py.bak-before-ship-fields), checks that its anchor line
appears exactly once, and changes nothing if the file does not look as expected.
"""
import pathlib
import sys

path = pathlib.Path("backend/app/main.py")
if not path.exists():
    sys.exit("backend/app/main.py was not found. Run this from the project root.")

text = path.read_text(encoding="utf-8")
if 'ship_crops[i]["risk_level"]' in text:
    sys.exit("The patch is already applied. Nothing to do.")

anchor = '                ship_crops[i]["pennant_type_check"] = det_pennant_check\n'
if text.count(anchor) != 1:
    sys.exit("Could not find the expected line exactly once (found %d). Nothing was changed." % text.count(anchor))

addition = (
    '                ship_crops[i]["risk_level"] = get_risk_level(det.label)\n'
    '                ship_crops[i]["ocr_text"] = det_ocr_text\n'
    '                ship_crops[i]["top_predictions"] = [\n'
    '                    {"class": p.class_name, "confidence": p.confidence}\n'
    '                    for p in (getattr(det, "top_predictions", None) or [])\n'
    '                ]\n'
)

backup = path.with_name("main.py.bak-before-ship-fields")
backup.write_text(text, encoding="utf-8")
path.write_text(text.replace(anchor, anchor + addition), encoding="utf-8")
print("Patched backend/app/main.py. Backup written to", backup)
