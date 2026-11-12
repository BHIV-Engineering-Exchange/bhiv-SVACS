# SVACS 3D Model Guide

Audience: the person who takes over the 3D reference models after the 16 Nov demo.
Status today: every class is drawn as a generic hull for its category (destroyer, frigate, corvette, carrier, submarine, support). Sizes are approximate. The model is a reference preview, not an exact reconstruction, and the viewer says so in its caption.

## 1. What exists

| File | Purpose |
|---|---|
| frontend/src/domain/vesselModels.ts | One entry per class: key, label, category, lengthM, beamM, optional hump, skiJump, modelUrl, modelCredit. Aliases map backend class names to keys. |
| frontend/src/components/vessel3d/buildVessel.ts | Generates the generic hulls. Contains the `classBuilders` table where a class-specific model can be registered. |
| frontend/src/components/vessel3d/VesselViewer.tsx | Renders a model with orbit controls. Loads an OBJ if `modelUrl` is set. |
| frontend/src/pages/ModelPreview.tsx | Developer page at /model-preview. Pick a class, see the model, no photo upload needed. |
| frontend/public/models/ | Put OBJ files here (for example kolkata.obj). |

Rule from the mission brief: the renderer of record is TTG (Rudra's BHIV-ttg engine). The dashboard viewer is a preview only. Do not build a second full renderer. Anything proven here should be handed to TTG as an asset.

## 1a. How a model is chosen (read this first)

1. The backend detects each vessel and classifies it, for example "Kolkata Class".
2. The frontend passes that class name to `resolveVesselModel()` in vesselModels.ts, which finds the spec for the class (using ALIASES for spelling differences).
3. VesselViewer builds the model: an OBJ if `modelUrl` is set, otherwise a builder registered in `classBuilders`, otherwise the generic hull for the category.
4. The card also shows "Possible ships in this class" (for example INS Kolkata D63, INS Kochi D64, INS Chennai D65). These ships share one class, so one good model per class is the target. Per-ship differences (pennant number, small fit changes) are not modelled.

The goal of all improvement work: the model a user sees should look like the detected class when set next to a real photograph of it. Improve the classes in the priority order in section 4, not all at once.

## 2. Three ways to improve a class, in order of preference

1. Real asset. Obtain a licensed model, place it at frontend/public/models/<key>.obj, set `modelUrl: "/models/<key>.obj"` and `modelCredit` in vesselModels.ts. The viewer scales it to the standard length automatically. Record source, licence and date in the table in section 6 before committing.
2. Class-specific builder. Write a function in buildVessel.ts, register it as `classBuilders["kolkata"] = ...`. It must follow the conventions: length along +x, bow toward +x, starboard toward +z, return `{model, waterline}`. Reuse `hullGeometry`, `addMast`, `addGun`.
3. Tune the generic layout. Only for small fixes (mast position, gun count).

## 3. Process for each class

1. Collect 3 to 5 reference photos or drawings: side profile, bow-on, plan view if available. Use only sources whose licence allows use. Do not rely on memory.
2. Write down the distinguishing features (table in section 4) and verify each against the photos.
3. Check length and beam against backend/maritime_knowledge/ (knowledge pack). Update lengthM and beamM if they differ. The values in vesselModels.ts are approximate until this is done.
4. Build or import the model. Open /model-preview and select the class.
5. Run the pass test (section 5). Fix and repeat.
6. Commit with explicit paths only.

## 4. Priority classes and features to get right

These are the features that make the class recognisable in profile. Confirm every item against photographs before building. Items marked "check" are from general knowledge and must be verified.

| Class | Category | Features to show |
|---|---|---|
| Kolkata (Project 15A) | destroyer | Angular stealth superstructure, single large integrated mast block, VLS forward of bridge, 76 mm gun forward, helideck and hangar aft (check gun and VLS positions) |
| Delhi (Project 15) | destroyer | Older, less stealth-shaped superstructure than Kolkata, two funnels visible in profile, helideck aft (check) |
| Shivalik (Project 17) | frigate | Stealth hull, single mast tower, 76 mm gun forward, VLS, hangar aft with helideck (check) |
| Talwar | frigate | Russian-built lines, tall radar mast, angled VLS block forward, 100 mm gun forward (check) |
| Kora | corvette | Small hull, compact superstructure, missile launchers amidships, single mast (check) |
| Vikramaditya | carrier | Angled flight deck, ski jump at the bow, starboard island with tall mast (check) |
| Kalvari | submarine | Smooth teardrop hull, sail amidships, no deck gun, rear control surfaces (check) |
| Sindhughosh | submarine | Longer sail, more pronounced casing, bow planes on the sail (check) |

## 5. Pass test for a model

A model passes when all of these are true:
- Side profile matches the reference photo: main superstructure, mast and gun positions are in the correct order along the hull.
- Length to beam ratio is within about 10 percent of the knowledge pack values.
- A person who knows ships can tell it from the other priority classes without reading the label.
- No console errors, no floating parts, no parts below the waterline that should be above.
- Caption still says it is a representative model unless the asset is a verified model of that exact class.

## 6. Asset and provenance log (fill in when an asset is added)

| Class key | File | Source URL | Licence | Date added | Added by | Verified against |
|---|---|---|---|---|---|---|
| (none yet) | | | | | | |

## 7. Known limits

- Dimensions in vesselModels.ts are approximate and not yet verified against the knowledge pack.
- Thermal and low-light images are detected poorly by the model; this is a detection issue, not a 3D issue.
- Remaining 13 classes (non-priority) fall back to category hulls.
- A TTG route for the vessel asset (Part B) needs Rudra's input and is not done.

## 8. Reference sheet to fill in per class (copy for each class)

Create one short file per class, for example docs/ref/kolkata.md, before building anything.

- Class and sample ships:
- Reference photos used (URL, licence, date): side profile / bow-on / plan view
- Length and beam, with the knowledge pack field they came from:
- Hull: bow shape (raked, flared, bulbous), freeboard (high or low), stern (transom, flat, helideck)
- Superstructure: number of blocks, shape (angular or rounded), position along the hull as a fraction of length from the stern
- Masts and funnels: count, height relative to the beam, fraction of length from the stern
- Guns and launchers: type, count, fraction of length from the stern
- Aviation: helideck, hangar, flight deck (position and size)
- The three features that make this class different from the most similar class (for example Kolkata versus Delhi):
- Screenshot of the finished model next to the best reference photo (save in docs/ref/):

Using positions as fractions of the length makes them easy to code: x = (fraction - 0.5) * L.

## 9. Worked skeleton for a class-specific builder (untested starting point)

Place this in buildVessel.ts after the `classBuilders` declaration. It is a pattern to adapt, not a finished Kolkata model.

    classBuilders["kolkata"] = (spec, L, beam) => {
      const g = new THREE.Group();
      const hullMat = new THREE.MeshStandardMaterial({ color: 0x8a949e });
      // 1. hull: reuse hullGeometry with the class length and beam
      // 2. superstructure block at 0.45 of the length from the stern (from the reference sheet)
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(L * 0.22, beam * 0.5, beam * 0.55),
        hullMat,
      );
      block.position.set((0.45 - 0.5) * L, beam * 0.45, 0);
      g.add(block);
      // 3. mast with addMast(g, L, x, baseY, height), guns with addGun(...)
      return { model: g, waterline: 0 };
    };

Steps after pasting: open /model-preview, choose the class, adjust numbers until the profile matches the photo, then run the pass test in section 5.

## 10. Order of work for the successor

1. Verify lengthM and beamM for the eight priority classes against the knowledge pack.
2. Fill in the reference sheet for one class at a time, starting with Kolkata, Kalvari and Vikramaditya (most visually different categories).
3. Build or import the model, compare with the photo on /model-preview, pass the test in section 5.
4. Log the result in section 6, commit with explicit paths, move to the next class.
5. When models are stable, agree with Rudra how they become TTG assets so there is one renderer of record.
