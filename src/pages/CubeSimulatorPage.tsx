import { useEffect, useRef, useState, type FC } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, RotateCcw, Shuffle, Undo2 } from 'lucide-react';
import { puzzles } from 'cubing/puzzles';
import { getPuzzleById, type PuzzleCatalogItem } from '../data/cubes';
import Rubik3DViewer, { type Rubik3DViewerHandle } from '../components/Rubik3DViewer';
import { AlgPlayer } from '../components/AlgPlayer';
import { CubeHeader } from '../components/CubeHeader';
import { Segmented } from '../components/ui';
import { invertPuzzleAlg, generatePuzzleScramble } from '../utils/multiPuzzleScrambler';
import { tokenizeAlgorithm } from '../utils/notationExplainer';
import { isSquare1Sliceable } from '../utils/square1State';
import { useCubeSettings } from '../context/CubeSettingsContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { sound } from '../utils/audio';
import { NotFoundPage } from './NotFoundPage';

export const CubeSimulatorPage: FC = () => {
  const { cubeId } = useParams<{ cubeId: string }>();
  const cube = getPuzzleById(cubeId);
  useDocumentTitle(cube && `Mô phỏng ${cube.shortName}`);
  return cube ? <Simulator key={cube.id} cube={cube} /> : <NotFoundPage />;
};

const Simulator: FC<{ cube: PuzzleCatalogItem }> = ({ cube }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { orientSetup } = useCubeSettings();
  const loadedAlg = searchParams.get('alg') || '';
  const loadedCase = cube.cases.find((c) => c.id === searchParams.get('case'));

  const [visFormat, setVisFormat] = useState<'auto' | '2D'>(cube.defaultVisualization);
  const [freeSetup, setFreeSetup] = useState(loadedCase?.setup ?? '');
  const [moves, setMoves] = useState<string[]>([]);
  const [resetTick, setResetTick] = useState(0);
  const [algInput, setAlgInput] = useState(loadedAlg);
  const [inputError, setInputError] = useState('');
  const [sliceBlocked, setSliceBlocked] = useState(false);

  const viewerRef = useRef<Rubik3DViewerHandle | null>(null);
  const pendingMoveRef = useRef<string | null>(null);

  // A move pressed while an algorithm is loaded is applied once the free cube has mounted.
  useEffect(() => {
    if (loadedAlg || !pendingMoveRef.current) return;
    viewerRef.current?.addMove(pendingMoveRef.current);
    pendingMoveRef.current = null;
  }, [loadedAlg]);

  const startFreePlay = (setup: string) => {
    setSearchParams(new URLSearchParams(), { replace: true });
    setFreeSetup(setup);
    setMoves([]);
    setSliceBlocked(false);
    setResetTick((t) => t + 1);
    sound.playSplitClick();
  };

  const loadAlg = async () => {
    const alg = algInput.trim().replace(/[’‘`]/g, "'");
    if (!alg) return;
    try {
      // Applying it to the puzzle also catches moves that parse but do not exist here.
      (await puzzles[cube.id].kpuzzle()).algToTransformation(alg);
    } catch {
      setInputError(
        `Có ký hiệu ${cube.shortName} không hiểu. Kiểm tra lại dấu cách, chữ hoa và ký tự lạ.`
      );
      return;
    }
    if (cube.id === 'square1' && !isSquare1Sliceable(invertPuzzleAlg(cube.id, alg))) {
      setInputError('Có nhát / cắt ngang một viên góc, khối thật không chém được. Kiểm tra lại các số trước nhát đó.');
      return;
    }
    setInputError('');
    setSearchParams({ alg }, { replace: true });
  };

  const pressMove = (move: string) => {
    if (cube.id === 'square1') {
      const played = loadedAlg
        ? invertPuzzleAlg(cube.id, loadedAlg)
        : `${freeSetup} ${moves.join(' ')}`;
      const blocked = !isSquare1Sliceable(`${played} ${move}`);
      setSliceBlocked(blocked);
      if (blocked) return;
    }
    sound.playSplitClick();
    if (loadedAlg) {
      pendingMoveRef.current = move;
      startFreePlay(invertPuzzleAlg(cube.id, loadedAlg));
    } else {
      viewerRef.current?.addMove(move);
    }
  };

  const formatToggle = (
    <Segmented
      label="Kiểu hiển thị"
      className="ml-auto"
      value={visFormat}
      onChange={setVisFormat}
      options={[
        { id: 'auto' as const, label: '3D' },
        { id: '2D' as const, label: '2D' },
      ]}
    />
  );

  return (
    <div className="space-y-6">
      <CubeHeader cube={cube} active="simulator" />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section className="card p-4 sm:p-5 lg:sticky lg:top-24">
          {loadedAlg ? (
            <AlgPlayer
              puzzle={cube.id}
              alg={loadedAlg}
              setup={orientSetup(cube.id, invertPuzzleAlg(cube.id, loadedAlg))}
              visualization={visFormat}
              cameraLatitude={cube.cameraLatitude}
              cameraLongitude={cube.cameraLongitude}
              toolbar={
                <>
                  <button
                    type="button"
                    onClick={() => startFreePlay('')}
                    className="btn btn-sm btn-ghost -ml-2"
                  >
                    <ArrowLeft size={16} /> Tự xoay
                  </button>
                  {formatToggle}
                </>
              }
            />
          ) : (
            <>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                {loadedCase && (
                  <Link
                    to={`/cubes/${cube.id}/cases/${loadedCase.id}`}
                    className="btn btn-sm btn-ghost -ml-2 min-w-0"
                  >
                    <ArrowLeft size={16} className="shrink-0" />
                    <span className="truncate">{loadedCase.name}</span>
                  </Link>
                )}
                {formatToggle}
              </div>
              <Rubik3DViewer
                ref={viewerRef}
                key={`${freeSetup}|${resetTick}|${orientSetup(cube.id)}`}
                puzzle={cube.id}
                visualization={visFormat}
                experimentalMovePressInput="basic"
                experimentalSetupAlg={orientSetup(cube.id, freeSetup)}
                cameraLatitude={cube.cameraLatitude}
                cameraLongitude={cube.cameraLongitude}
                onAlgChange={(alg) => setMoves(tokenizeAlgorithm(cube.id, alg))}
                className="h-[320px] w-full rounded-xl bg-page sm:h-[380px]"
              />
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => startFreePlay(generatePuzzleScramble(cube.id))}
                  className="btn btn-primary"
                >
                  <Shuffle size={16} /> Xáo khối
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSliceBlocked(false);
                    viewerRef.current?.removeLastMove();
                  }}
                  disabled={moves.length === 0}
                  className="btn btn-secondary"
                >
                  <Undo2 size={16} /> Hoàn tác
                </button>
                <button
                  type="button"
                  onClick={() => startFreePlay('')}
                  disabled={moves.length === 0 && !freeSetup}
                  className="btn btn-secondary"
                >
                  <RotateCcw size={16} /> Khối đã giải
                </button>
              </div>
              {sliceBlocked && (
                <p role="status" className="mt-4 text-[13px] leading-5 text-warn">
                  Chưa chém được: có viên góc nằm vắt qua đường cắt. Xoay tầng trên hoặc tầng dưới
                  thêm 1 nấc rồi chém lại.
                </p>
              )}
              <p className="mt-4 text-[13px] leading-5 text-muted">
                {moves.length > 0 ? (
                  <>
                    {moves.length} bước: <span className="alg text-[13px]">{moves.join(' ')}</span>
                  </>
                ) : (
                  cube.id === 'square1' || cube.id === 'clock'
                    ? 'Kéo để đổi góc nhìn. Dùng bảng nút để xoay.'
                    : 'Kéo để đổi góc nhìn. Chạm vào khối hoặc dùng bảng nút để xoay.'
                )}
              </p>
            </>
          )}
        </section>

        <div className="space-y-6">
          <section>
            <h2 className="text-sm font-semibold">Bảng nút xoay</h2>
            <div className="mt-3 space-y-4">
              {cube.movePad.map((grp) => (
                <div key={grp.label}>
                  <h3 className="mb-2 text-[13px] text-muted">{grp.label}</h3>
                  <div
                    className={`grid gap-1.5 ${
                      cube.id === 'square1'
                        ? 'grid-cols-[repeat(auto-fill,minmax(4.75rem,1fr))]'
                        : 'grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))]'
                    }`}
                  >
                    {grp.moves.map((mv) => (
                      <button
                        key={mv}
                        type="button"
                        onClick={() => pressMove(mv)}
                        className="min-h-11 rounded-[10px] border border-line bg-surface px-1 font-mono text-sm font-bold transition-colors hover:border-line-strong hover:bg-raised active:bg-accent active:text-on-accent"
                      >
                        {mv}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <form
            className="border-t border-line pt-5"
            onSubmit={(e) => {
              e.preventDefault();
              void loadAlg();
            }}
          >
            <label htmlFor="custom-alg" className="text-sm font-semibold">
              Chạy công thức của bạn
            </label>
            <input
              id="custom-alg"
              type="text"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              value={algInput}
              onChange={(e) => {
                setAlgInput(e.target.value);
                setInputError('');
              }}
              aria-invalid={inputError !== ''}
              aria-describedby="custom-alg-note"
              placeholder={cube.cases[0]?.algorithm}
              className="field mt-2 font-mono"
            />
            <p
              id="custom-alg-note"
              className={`mt-2 text-[13px] leading-5 ${inputError ? 'text-bad' : 'text-muted'}`}
            >
              {inputError || 'Khối sẽ được đặt sẵn ở thế mà công thức này giải được.'}
            </p>
            <div className="mt-3 flex gap-2">
              <button type="submit" disabled={!algInput.trim()} className="btn btn-primary">
                Chạy
              </button>
              <button
                type="button"
                disabled={!algInput.trim()}
                onClick={() => setAlgInput(invertPuzzleAlg(cube.id, algInput))}
                className="btn btn-secondary"
              >
                Đảo ngược
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CubeSimulatorPage;
