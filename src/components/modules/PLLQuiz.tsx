import { useCallback, useEffect, useState, type FC } from 'react';
import { Check, X } from 'lucide-react';
import Rubik3DViewer from '../Rubik3DViewer';
import { PLLDiagram } from '../TopDownDiagram';
import { Segmented } from '../ui';
import { PLL_CASES } from '../../data/pll';
import type { PLLCase } from '../../types/cfop';
import { getRandomAUF, invertAlgorithm } from '../../utils/scrambleGenerator';
import { useCubeSettings } from '../../context/CubeSettingsContext';
import { ignoresShortcut } from '../../utils/keyboard';
import { sound } from '../../utils/audio';

interface Question {
  target: PLLCase;
  setup: string;
  options: PLLCase[];
}

function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function newQuestion(previousId?: string): Question {
  const pool = shuffle(PLL_CASES.filter((p) => p.id !== previousId));
  const [target, ...rest] = pool;
  return {
    target,
    setup: [invertAlgorithm(target.alg), getRandomAUF()].filter(Boolean).join(' '),
    options: shuffle([target, ...rest.slice(0, 3)]),
  };
}

const LIMITS = [
  { id: 1, label: '1s' },
  { id: 1.5, label: '1,5s' },
  { id: 2, label: '2s' },
  { id: 0, label: 'Không giới hạn' },
];

export const PLLQuiz: FC = () => {
  const { getSetupWithBottomColor } = useCubeSettings();
  const [limit, setLimit] = useState(1.5);
  const [question, setQuestion] = useState<Question | null>(null);
  const [answer, setAnswer] = useState<PLLCase | null>(null);
  const [hidden, setHidden] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0, streak: 0 });

  const next = useCallback(() => {
    setAnswer(null);
    setHidden(false);
    setQuestion((q) => newQuestion(q?.target.id));
  }, []);

  // Hide the cube when the viewing time runs out; answering early is allowed and stops it.
  useEffect(() => {
    if (!question || answer || limit === 0) return;
    const timeout = window.setTimeout(() => setHidden(true), limit * 1000);
    return () => clearTimeout(timeout);
  }, [question, answer, limit]);

  const choose = useCallback(
    (option: PLLCase) => {
      if (!question || answer) return;
      const correct = option.id === question.target.id;
      setAnswer(option);
      setHidden(false);
      setScore((s) => ({
        correct: s.correct + (correct ? 1 : 0),
        total: s.total + 1,
        streak: correct ? s.streak + 1 : 0,
      }));
      if (correct) sound.playCorrect();
      else sound.playWrong();
    },
    [question, answer]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (ignoresShortcut(e) || e.repeat) return;
      const option = question?.options[Number(e.key) - 1];
      if (option) choose(option);
      else if (e.code === 'Space') {
        e.preventDefault();
        if (!question || answer) next();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [question, answer, choose, next]);

  const isCorrect = answer !== null && answer.id === question?.target.id;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[13px] text-muted">Thời gian nhìn</span>
          <Segmented
            label="Thời gian nhìn"
            value={limit}
            onChange={(value) => {
              setLimit(value);
              if (question) next();
            }}
            options={LIMITS}
          />
        </div>
        <p className="text-sm text-muted">
          Đúng{' '}
          <strong className="font-mono text-ink">
            {score.correct}/{score.total}
          </strong>
          , chuỗi <strong className="font-mono text-ink">{score.streak}</strong>
        </p>
      </div>

      <section className="card p-4 sm:p-6">
        {!question ? (
          <div className="flex flex-col items-center gap-3 py-14 text-center">
            <h2 className="text-lg font-semibold">Nhìn hai mặt, gọi tên PLL</h2>
            <p className="max-w-sm text-sm leading-6 text-muted">
              Khối hiện ra trong thời gian đã chọn rồi biến mất. Chọn một trong bốn đáp án, có thể trả
              lời ngay khi nhận ra.
            </p>
            <button type="button" onClick={next} className="btn btn-primary mt-2">
              Bắt đầu
            </button>
          </div>
        ) : (
          <>
            <Rubik3DViewer
              key={question.setup}
              experimentalSetupAlg={getSetupWithBottomColor(question.setup)}
              experimentalDragInput={answer ? 'auto' : 'none'}
              cameraLatitude={30}
              cameraLongitude={45}
              blindMode={hidden}
              className="h-[280px] w-full rounded-xl bg-page"
            />
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {question.options.map((option, idx) => {
                const right = answer && option.id === question.target.id;
                const wrong = answer && !right && option.id === answer.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={answer !== null}
                    onClick={() => choose(option)}
                    className={`flex min-h-14 items-center justify-center gap-2 rounded-xl border text-[15px] font-semibold transition-colors ${
                      right
                        ? 'border-good bg-good/10 text-good'
                        : wrong
                          ? 'border-bad bg-bad/10 text-bad'
                          : answer
                            ? 'border-line text-faint'
                            : 'border-line hover:border-line-strong hover:bg-raised'
                    }`}
                  >
                    {!answer && <span className="kbd hidden lg:inline-flex">{idx + 1}</span>}
                    {option.name}
                    {right && <Check size={18} />}
                    {wrong && <X size={18} />}
                  </button>
                );
              })}
            </div>
            {answer && (
              <div className="mt-5 border-t border-line pt-5">
                <div className="flex items-start gap-4">
                  <PLLDiagram pll={question.target} size={72} className="shrink-0" />
                  <div>
                    <p aria-live="polite" className="font-semibold">
                      {isCorrect ? 'Chính xác.' : 'Chưa đúng.'} Đây là {question.target.name}.
                    </p>
                    <p className="mt-1 text-sm leading-6 text-ink">
                      Ở góc nhìn chuẩn:{' '}
                      {question.target.twoSidedClues.frontRight}
                    </p>
                    <p className="text-sm leading-6 text-muted">
                      {question.target.twoSidedClues.description}
                    </p>
                  </div>
                </div>
                <button type="button" onClick={next} className="btn btn-primary mt-4 w-full">
                  Câu tiếp theo
                  <span className="kbd hidden !border-on-accent/30 !bg-transparent !text-on-accent lg:inline-flex">
                    Space
                  </span>
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};
