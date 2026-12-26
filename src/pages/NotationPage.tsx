import { useEffect, type FC } from 'react';
import { useLocation } from 'react-router-dom';
import { NotationExplorer } from '../components/NotationExplorer';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const SPECIAL_PUZZLE_NOTATIONS = [
  {
    puzzle: 'Big Cube (4x4x4 & 5x5x5)',
    items: [
      { sym: 'Rw / Uw / Lw', desc: 'Xoay đồng thời 2 tầng ngoài (Wide Move).' },
      { sym: '3Rw / 3Lw / 3Uw', desc: 'Xoay đồng thời 3 tầng trên 5x5x5 (dùng trong 5x5 Edge Parity).' },
      { sym: '2R2 / 2U2', desc: 'Chỉ xoay riêng lát trong thứ 2 (dùng trong 4x4 PLL Parity & 5x5 L2E).' },
    ],
  },
  {
    puzzle: 'Pyraminx & Master Pyraminx (4 Tầng)',
    items: [
      { sym: 'R, L, U, B', desc: 'Xoay 120° tầng đỉnh ngoài Phải / Trái / Trên / Sau.' },
      { sym: 'r, l, u, b (chữ thường)', desc: 'Pyraminx: chỉ xoay phần chóp đỉnh nhỏ (Tip) 120°. Master Pyraminx: xoay hai tầng cùng lúc, không tách các cạnh đã ghép.' },
      { sym: '2R, 2L, 2U, 2B', desc: 'Master Pyraminx: chỉ xoay lát thứ hai, tầng đỉnh ngoài cùng đứng yên. Dùng để ghép wing.' },
    ],
  },
  {
    puzzle: 'Megaminx & Kilominx',
    items: [
      { sym: "U / U' / U2 / U2'", desc: 'Xoay mặt ngũ giác 72° (1 nấc) hoặc 144° (2 nấc thuận U2 / ngược U2\').' },
      { sym: 'FR / BR / BL', desc: 'Các mặt ngũ giác kề phía Trước-Phải, Sau-Phải và Sau-Trái.' },
      { sym: 'R++ / R-- / D++ / D--', desc: 'Ký hiệu Scramble Pochmann: giữ đỉnh Trái-Trên, xoay khối rộng 144°.' },
    ],
  },
  {
    puzzle: 'Skewb & Redi Cube (Trục Góc 120°)',
    items: [
      { sym: "R, L, U, B (hoặc r, l, b)", desc: "Skewb: xoay nửa khối 120° quanh 1 góc. R, L, U, B là 4 góc trong scramble WCA. Công thức trong app xoay 4 góc trên F, UR, U, UL (Sledge: UR' F UR F')." },
      { sym: 'F, UR, UL, U', desc: 'Redi Cube: xoay 120° một đỉnh trên. F là đỉnh Trước-Phải, UR Sau-Phải, UL Trước-Trái, U Sau-Trái.' },
      { sym: 'D, R, L, B', desc: 'Redi Cube: xoay 120° một đỉnh dưới. D nằm dưới F, R dưới UR, L dưới UL, B dưới U.' },
    ],
  },
  {
    puzzle: 'Square-1 & Clock (WCA)',
    items: [
      { sym: '(u, d) và /', desc: 'Square-1: xoay tầng U u×30°, tầng D d×30°, rồi chém nửa phải 180° qua "/".' },
      { sym: 'UR+, DR-, DL+, UL-', desc: 'Clock: nâng 1 chốt Pin góc lên rồi xoay bánh răng theo số giờ (+ thuận / - ngược).' },
      { sym: 'U, R, D, L, ALL, y2', desc: 'Clock (Flip & 7-Simul): nâng cặp 2 Pin / 4 Pin ALL; y2 lật sang mặt đối diện.' },
    ],
  },
  {
    puzzle: 'FTO (Face-Turning Octahedron)',
    items: [
      { sym: 'U, D, F, B, R, L, BR, BL', desc: 'Xoay 1 trong 8 mặt tam giác 120° (chỉ có X thuận và X\' ngược, không có X2).' },
      { sym: '2R, 2L', desc: 'Chỉ xoay lát giữa nằm sát mặt R hoặc L, dùng cho các tam giác cuối (LT).' },
      { sym: 'S, H, S⁻¹, H⁻¹', desc: "Tên bốn trigger: S = R' L R L', H = R B' R' B. S⁻¹ và H⁻¹ là bản đảo ngược." },
    ],
  },
];

export const NotationPage: FC = () => {
  useDocumentTitle('Ký hiệu xoay');
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <div className="space-y-12">
      <section>
        <h1 className="text-2xl font-bold sm:text-3xl">Ký hiệu xoay</h1>
        <p className="mt-2 max-w-prose text-base leading-7 text-muted">
          Chọn một ký hiệu để xem khối xoay thế nào. Phần này áp dụng cho 3x3 và cả các khối NxN khác.
        </p>
        <div className="card mt-6 p-4 sm:p-6">
          <NotationExplorer />
        </div>
      </section>

      <section id="bien-the" className="scroll-mt-24">
        <h2 className="text-xl font-bold">Ký hiệu riêng của từng khối</h2>
        <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2">
          {SPECIAL_PUZZLE_NOTATIONS.map((sec) => (
            <div key={sec.puzzle}>
              <h3 className="font-semibold">{sec.puzzle}</h3>
              <dl className="mt-2 divide-y divide-line border-y border-line">
                {sec.items.map((it) => (
                  <div key={it.sym} className="py-3">
                    <dt className="font-mono text-sm font-bold">{it.sym}</dt>
                    <dd className="mt-0.5 text-sm leading-6 text-muted">{it.desc}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default NotationPage;
