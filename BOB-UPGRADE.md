# Bob Studio upgrade (preview branch)

Web equivalents of the features listed by Bndrwe/bob, added to House Plan 3D without publishing to main.

| Bob feature | House Plan 3D equivalent |
|---|---|
| Photoreal path tracing, HDRI, physical skies | Photo mode: ACES tone mapping, soft shadows, time-of-day sun, clear/sunset/overcast/night skies |
| Real metals, glass, photo textures | Metal + glass finish, procedural brick/wood/marble textures, transparent/emissive glass |
| Depth of field / lens | Lens toggle (saturation/contrast treatment) |
| Fast preview | Fast preview render mode (lower pixel ratio, hard shadows) |
| Fur / grass | 900 instanced grass blades |
| Snow, rain, fog, wind | Animated weather particles and fog |
| Buildings with lit windows | Lit-windows toggle, auto-on at evening/night |
| Physics drops | Drop-bricks button: gravity, bounce, roll |
| Moving characters, skeletons, walk cycles, hair | 3 articulated walking people with swinging arms/legs and hair caps |
| GLB clips / export | Existing GLB/OBJ export plus Download Bob script (.bob) for the Bob binary |
| Agent checks, preview, batch variants | Preview checks, Test 20 maps, Load next test map, 20-map batch download |

## Bob binary test (Codespace, bob 1.4)
- `bob eval house.bob` - ok, 6 parts, 1.2k tris
- `--preview --render` - 1.1s, 960x540 PNG
- `--fast --render` - 0.4s, 1280x720 PNG
- photo `--render --out house.glb` - 6.8s, PNG + GLB written (use `--scene` to export the whole scene)

## Tests
- `node tests/maps.test.cjs` - 20/20 generated maps passed (bounds, overlaps, floors, doors/windows, Bob script generation)
- In-browser **Test 20 maps** - 20/20 passed, each map loaded and rendered in 3D, original plan restored

## Preview before publish
This work is on `preview/bob-upgrade`. Do not merge to `main` until the preview is approved.

## Full building model
Compound wall and gate with lamps, driveway and steps, plinth, main door, porch canopy and columns, name plate, facade windows with frames/sills/shutters on every floor, balcony railing (multi-floor), parapet, water tank, solar panels, AC units, external staircase, trees, hedges and a car. Toggle: **Full building** (on by default), scaled to match the house model in feet or metres.
