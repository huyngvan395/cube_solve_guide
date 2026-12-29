# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install
npm run dev        # Vite dev server, http://localhost:5173/
npm run build      # tsc -b && vite build
npx tsc -b         # type-check only (faster than a full build)
npm run lint       # oxlint; npx oxlint <path> for a single file
npm run preview    # serve dist/
```

There is no test framework. Type-check, lint and the browser are the only verification. Lint exits 0 with three known warnings (`no-constant-condition`, `exhaustive-deps` in `Rubik3DViewer`, `only-export-components`); add none.

`tsconfig.app.json` enables `verbatimModuleSyntax` (use `import type`), `erasableSyntaxOnly` (no enums or parameter properties) and `noUnusedLocals`/`noUnusedParameters`, all of which fail the build.

## What this is

A client-only React 19 + Vite + Tailwind 3 speedcubing trainer. There is no backend: all state is in `localStorage`. It deploys to Vercel, where `vercel.json` rewrites every path to `index.html` for `BrowserRouter`. UI copy and case descriptions are in Vietnamese; the theme is dark only.

## Architecture

The app has two parallel halves with separate data models, storage and scramble code:

| | CFOP trainer (3x3 only) | Multi-puzzle catalog (13 puzzles) |
|---|---|---|
| Routes | `/cfop/:section` (`cross`, `f2l`, `oll-pll`, `timer`) | `/cubes/:cubeId`, plus `/cases`, `/cases/:caseId`, `/simulator`, `/timer` |
| UI | `src/components/modules/*`, switched by `CfopPage`; F2L, OLL and PLL are configurations of `CaseTrainer` | `src/pages/Cube*Page.tsx`, `CaseDetailPage` |
| Data | `src/data/{f2l,oll,pll}.ts` (41 + 57 + 21 cases) | `src/data/cubes/*.ts` (one `PuzzleCatalogItem` each) |
| Types | `src/types/cfop.ts` | `src/types/cubes.ts` |
| Inversion | `invertAlgorithm` in `scrambleGenerator.ts` | `invertPuzzleAlg` in `multiPuzzleScrambler.ts` |
| Scrambles | `cubeScrambler.ts` | `generatePuzzleScramble` in `multiPuzzleScrambler.ts` |
| Solve history | `sub15_cfop_solves_v1` via `storage.ts` | `multi_rubik_solves_v1` via `multiPuzzleScrambler.ts` |

`/cubes/3x3x3` holds only the 16 two-look last-layer cases; the full CFOP sets live on the `/cfop` side. `HomePage` and `SearchDialog` (Ctrl+K) combine both halves. CFOP cases are addressable by query: `/cfop/f2l?case=1`, `/cfop/oll-pll?case=1`, `/cfop/oll-pll?tab=pll&case=T`, `?tab=quiz`.

`src/components/modules/MultiRubikHub.tsx` is not imported anywhere: the routed `Cube*Page` files cover the multi-puzzle UI. `src/data/puzzles.ts` is a re-export used only by it. Make multi-puzzle changes in the pages.

### Puzzle catalog

- `SupportedPuzzleId` is declared in `Rubik3DViewer.tsx` and is used as the `cubing` puzzle ID and the `:cubeId` URL segment.
- Define cases with `createCase(puzzleId, input)` from `src/data/cubes/helpers.ts`. It derives `setup` as the inverse of `algorithm` when omitted and fills the alias fields (`alg`, `recognitionCue`, `tip`).
- A case `id` is both its URL slug and its learning-progress key, so renaming one breaks links and loses saved progress.
- `visual` is a discriminated union (`CaseVisualSpec`) rendered as SVG by `PuzzleCaseDiagram` in `MultiPuzzleDiagram.tsx`. `2x2-iso` and `3x3-iso` diagrams are computed from the algorithm by `cube3x3Simulator.ts`; the other kinds are drawn from hand-specified submodes or parameters, so a new submode needs both a type entry and a rendering branch. `rims` (4x4 PLL), `centers`/`edges` (5x5), `top`/`sides` (Skewb and Redi), `faces` (`tetra-net` for Pyraminx and Master Pyraminx, `fto-case`) and `top`/`bottom` (Square-1) are literal stickers or pieces: compute them from the state after `setup`, not after `algorithm`. The two differ unless the algorithm is its own inverse. In `tetra-net`, `redi-case` and `fto-case` a lowercase letter marks a solved piece, drawn dimmed.
- Double turns are self-inverse only on NxN cubes; on Megaminx/Kilominx the inverse of `U2` is `U2'`.
- Notation differs by puzzle (Square-1 `(u, d) /`, Clock `+`/`-` and pins, Megaminx `++`/`--`, lowercase tips on Pyraminx). Inversion, tokenizing and move explanations branch on puzzle ID in `multiPuzzleScrambler.ts` and `notationExplainer.ts`. Never use the 3x3 `invertAlgorithm` for other puzzles.
- `2R` is the second slice alone; both layers together is `r` (`Uw` is invalid on `master_tetraminx`). On Master Pyraminx only the lowercase moves keep paired edges together.
- Skewb letters are the `cubing` ones: each turns half the cube around a corner (top `F` = UFR, `UR` = UBR, `U` = UBL, `UL` = UFL; bottom `D` = DFR, `R` = DBR, `B` = DBL, `L` = DFL). Case algorithms use only the top four, so the bottom layer stays solved.
- Square-1: every `/` must be legal in the actual shape, and an odd number of slices flips the middle layer, so cases outside CS need an even count. The front is red. Piece lists run clockwise from the slice line, each layer seen from outside.
- Clock has no notation for three raised pins, and two raised pins always turn together.
- Check a new or changed algorithm against the `cubing` kpuzzle before describing it (`algToTransformation`): the recognition text, arrows and `corners` mask must match the setup state. In Kilominx, Megaminx and FTO texts, "A → B" means the piece at A has to go to B, and clockwise is seen from above.
- `megaminx-ll` corners run clockwise from the back corner (index 2 is front-right, 3 front-left). Values: 1 oriented, 0 twisted, 2/3 twisted with the top colour on the corner's right/left side. `cornerMoves` draws arrows.
- Adding a puzzle touches `SupportedPuzzleId`, a data file registered in `PUZZLE_CATALOG`, `generatePuzzleScramble`, `PuzzleEmblemIcon`, and `notationExplainer.ts` if its notation is new.

### 3D viewer

`Rubik3DViewer` wraps the imperative `TwistyPlayer` from `cubing/twisty`. The player is created once on mount, and an effect then diffs props against `prevPropsRef` and assigns only what changed.

- Only write to player properties; never read its getters. Previous values come from `prevPropsRef`. Playback state (playing, current move, alg) comes from `player.experimentalModel` listeners through `onPlayingChange`, `onLeafChange` and `onAlgChange`; do not guess it from timers.
- To show an algorithm with controls, use `AlgPlayer`, which keeps the move strip in sync. It maps moves to tokens via `algTokens.ts` (a Square-1 `(u, d)` token is two moves).
- A new dynamic prop must be added to the constructor, the diff effect, both `prevPropsRef` objects and the dependency array. `hintFacelets` and `backView` are applied only at mount.
- Drive playback from parents through `Rubik3DViewerHandle` (`addMove`, `play`, `stepForward`, ...).
- `experimentalStickering` masks apply only to `3x3x3`.
- `cubing` has no 3D model for the Redi Cube and forces the ID `redi_cube` to 2D. `src/utils/rediCube3D.ts` registers `redi_cube_3d` (same moves and net, plus a hand-built model), and the viewer swaps the ID in. Redi letters are corners with `F` as the front corner: top `F UR UL U`, bottom `D R L B`. Its edges can never flip in place, so there are no flip cases.
- The library's 3D renderer only recolours fixed stickers, so it cannot show Square-1 changing shape or Clock hands turning. `registerOwnModelPuzzle` (`ownModelPuzzle.ts`) registers `square1_3d` and `clock_3d` with an empty 3D object, and `square1Model.ts` / `clockModel.ts` (loaded on demand, sharing `modelMesh.ts`) fill it with their own meshes and replace its `onPositionChange`. This relies on undocumented player internals: recheck it after updating `cubing`, and keep `three` on the version range that `cubing` uses. Another puzzle drawn this way also goes in `PUZZLES_WITH_OWN_3D` and `OWN_MODELS` in the viewer.
- The Clock state does not record which pins are up, so the model raises them (orange) only while a move is playing, from the move's name; otherwise all four rest half-way. Hands take their hours from the move's `kpuzzle` transformation, so every Clock move works.
- The library accepts a Square-1 `/` that cuts through a corner. Check user input with `isSquare1Sliceable` (`square1State.ts`). `(u, d)` is not a single move for the player, so `addMove` adds it as a group.

### Bottom color orientation

`CubeSettingsContext` stores the user's bottom color (`white` by default). `cubing` starts with white on top, so white-bottom means prefixing the setup with `z2`. Use `orientSetup(puzzleId, setup)` for any catalog puzzle (it covers the NxN cubes and Skewb and leaves the rest alone) and `getSetupWithBottomColor` when the puzzle is always 3x3. The 2D diagrams apply the same rule separately (`faceFill` in `MultiPuzzleDiagram.tsx` for 4x4, 5x5 and Skewb), so keep them consistent with the 3D view.

### Shared UI

- Colours are the Tailwind tokens in `tailwind.config.js` (`page`, `surface`, `raised`, `line`, `ink`, `muted`, `faint`, `accent`, `good`, `warn`, `bad`). `good`/`warn`/`bad` are only for status. The old `slate`/`cyan` classes remain only in `MultiRubikHub`.
- Component classes (`card`, `btn`, `chip`, `tab`, `field`, `alg`, `digits`) are in `src/index.css`; shared React controls are in `src/components/ui.tsx`.
- Timers use `useSolveTimer` + `TimerStage` (Space or touch hold); case drills use `useDrill`. Both solve timers pick between a generated scramble and free scrambling with `TimerScramble` + `useFreeScramble`; a free solve is saved without `scramble` and counts in the same stats. Global key handlers must call `ignoresShortcut(e)` first so they do not fire while typing or in a dialog.

### Learning progress

Both halves share one map (`sub15_cfop_learning_v1`) of `unlearned | learning | mastered`, with prefixed keys: `f2l-<id>`, `oll-<id>`, `pll-<id>`, and `multi-<caseId>` for catalog cases. Write through `saveCaseLearningState`, which dispatches `LEARNING_UPDATED_EVENT` so that `useLearningProgress` consumers update. That hook's `getStatus`/`setStatus` add the `multi-` prefix themselves.

### Data and timing conventions

- The README sets a "Zero-Truncation Policy": case datasets stay complete, so never shorten or stub them when editing.
- `sub15_cfop_solves_v1` also holds drill attempts, with ids prefixed `cross-`, `f2l-`, `oll-` or `pll-`. Use `getFullSolves()` for records, averages and history.
- Sub-15 split targets are in `SUB_15_BENCHMARKS` (Cross 1.8s, F2L 7.5s, OLL 2.5s, PLL 3.2s) and drive the bottleneck diagnosis in `computeStats`.
- Sounds are synthesized with the Web Audio API in `src/utils/audio.ts`; there are no audio assets.
