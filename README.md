# ⚡ Sub-15 CFOP Trainer | Speedcubing Reflex & Lookahead Mastery

Ứng dụng web chuyên sâu dành cho người chơi Rubik 3x3 muốn bứt phá rào cản **15 giây (Sub-15)** bằng phương pháp CFOP hiện đại. Giao diện Dark Mode tối ưu độ tương phản, tích hợp 3D Rubik Engine (`cubing/twisty`), chuẩn WCA Inspection và chẩn đoán điểm nghẽn dựa trên tỷ lệ vàng Sub-15.

---

## 🛠️ Công Nghệ & Kiến Trúc Kỹ Thuật

- **Frontend Core:** React 18+ + Vite + TypeScript.
- **Styling:** Tailwind CSS (Chế độ Dark Mode chuyên dụng cho Speedcuber).
- **3D Rubik Engine:** `cubing` (Lucas Garron) tích hợp qua custom React wrapper `Rubik3DViewer.tsx` với khả năng điều khiển động:
  - Mask dán nhãn (`experimentalStickering: 'Cross' | 'F2L' | 'OLL' | 'PLL' | 'dim' | 'full'`).
  - Khóa góc nhìn Camera (`cameraLatitude`, `cameraLongitude`).
  - Tốc độ mô phỏng (`tempoScale: 0.5x - 2.0x`).
  - Phương thức `addMove(move)` hỗ trợ chế độ Virtual Keyboard Cube chuẩn csTimer.
- **Zero-Truncation Policy:** Dữ liệu hoàn chỉnh 100% không cắt bớt:
  - `src/data/f2l.ts`: **41 trường hợp F2L** chuẩn quốc tế (Standard, Rotationless, Back-slot BR/BL, Fingertricks & Lookahead tips).
  - `src/data/oll.ts`: **57 trường hợp OLL** kèm sơ đồ 2D SVG mặt trên và các thanh bên.
  - `src/data/pll.ts`: **21 trường hợp PLL** kèm dữ liệu nhận diện 2 mặt (2-Sided Recognition) và mũi tên hoán vị chu kỳ.
- **Audio Synthesis:** Web Audio API tự tổng hợp tần số âm thanh (Zero external assets) cho cảnh báo 8s, 12s WCA và âm hiệu hoàn thành Sub-15.
- **Lưu trữ bền vững:** `localStorage` đồng bộ tiến trình học tập (`unlearned` | `learning` | `mastered`) và toàn bộ lịch sử bấm giờ split.

---

## 🚀 4 Module Chuyên Sâu

### 1. Cross & Blind Cross Trainer (Mục tiêu < 2.0s — 12%)
- **Smart Scramble:** Sinh scramble tối ưu từ 4 đến 8 moves (nghịch đảo chuỗi lời giải không trùng trục).
- **Inspection 15s WCA:** Đếm ngược với cảnh báo âm thanh ở mốc 8s và 12s.
- **Bộ điều khiển Solution Playback:**
  - Chạy mô phỏng lời giải mẫu tối ưu từng bước (Step Forward / Step Backward) hoặc chạy tự động (Play / Pause).
  - Tự động highlight (làm nổi bật) ký hiệu bước xoay đang chạy trên chuỗi lời giải để người học theo dõi đường đi của 4 viên cạnh Cross.
  - Tùy chỉnh tốc độ (0.5x, 1.0x, 1.5x) và hỗ trợ chạy mô phỏng lời giải ngay cả khi đang bật Blind Cross Mode để kiểm tra đối chiếu trí nhớ nhẩm.
- **Dual Color Neutral:** Đối chiếu lời giải tối ưu cho cả đáy Trắng (White) và đáy Vàng (Yellow).

### 2. F2L Thực Chiến & Lookahead Trainer (Mục tiêu < 7.5s — 50%)
- **Thư viện 41 Cases:** Phân loại 6 nhóm (Basic, Split Pair, Connected, Corner in Slot, Edge in Slot, Both in Slot).
- **Setup Scramble cho Rubik thật:** Tự động sinh công thức đảo (`invertAlgorithm`) kèm nút Copy và đổi góc AUF ngẫu nhiên để người dùng tạo thế trên khối thật.
- **Đồng bộ khối 3D:** Khối 3D hiển thị sẵn thế Scramble của case, hỗ trợ nút "Chạy giải (Solve)" để xem diễn giải cách đưa cặp vào slot.
- **Chế độ Custom Case Drill:** Cho phép tích chọn nhiều case F2L cùng lúc để luyện tập liên tục với Spacebar timer, ẩn công thức mặc định để ép tự nhớ và ghi nhận chuỗi thành tích (Streak).
- **Slot Switcher & Anti-Pause (0.6s):** Chuyển 4 góc cắm FR, FL, BR, BL và ẩn khối 3D sau 0.6s để luyện Lookahead.

### 3. Thư Viện OLL (57 Cases) & 2-Sided PLL Recognition (21 Cases)
- **Tra cứu trực quan:** Sơ đồ SVG 2D tự vẽ chính xác trạng thái lật/hoán vị của từng công thức.
- **Setup Scramble cho từng Case:** Sinh công thức tạo thế trên Rubik thật kèm nút đổi góc AUF và nút Copy.
- **Custom Case Drill cho OLL & PLL:** Chọn bất kỳ danh sách case nào (theo nhóm hoặc tự chọn) để luyện tập thực chiến với timer.
- **2-Sided PLL Recognition Quiz:** Khóa góc camera 3D đúng 2 mặt Front-Right với AUF ngẫu nhiên và thời gian giới hạn (1.0s, 1.5s, 2.0s) để luyện phản xạ tức thì không cần xoay khối.

### 4. Quy Chuẩn Ký Hiệu Rubik (WCA Notation Guide)
- **Truy cập nhanh:** Nút "Quy Chuẩn Ký Hiệu (Notation)" tích hợp trực tiếp tại Sidebar và Mobile Navbar, mở dưới dạng modal trượt mà không làm gián đoạn bài tập đang làm.
- **Đầy đủ 4 nhóm chuẩn quốc tế:**
  1. *6 mặt cơ bản:* `R`, `L`, `U`, `D`, `F`, `B` (giải thích quy tắc chiều kim đồng hồ khi nhìn trực diện).
  2. *Biến thể chiều xoay:* Thuận 90°, ngược `90°` (`'`), xoay `180°` (`2`).
  3. *Xoay 2 tầng & tầng giữa:* `Rw/r`, `Lw/l`, `Uw/u`, `Dw/d`, `Fw/f`, `Bw/b` và các tầng lát `M` (chiều `L`), `E` (chiều `D`), `S` (chiều `F`).
  4. *Xoay toàn khối:* `x` (chiều `R`), `y` (chiều `U`), `z` (chiều `F`).
- **Mô phỏng 3D tức thì:** Click vào bất kỳ thẻ ký hiệu nào, khối 3D tự động chạy mô phỏng trực quan bước xoay đó kèm thanh chỉnh tốc độ (0.5x - 1.2x) và mẹo ngón tay (Fingertricks).

### 5. Smart Split Timer & Phân Tích Tỷ Lệ Vàng Sub-15
- **WCA Timer:** Nhấn giữ Spacebar (đỏ trong 0.3s, chuyển xanh khi sẵn sàng, thả ra để chạy).
- **Tự xáo:** Chuyển từ "Theo scramble" sang "Tự xáo" để xáo khối tùy ý rồi bấm giờ; kết quả vẫn được lưu và tính vào thành tích. Dùng được cho cả 3x3 và các khối khác.
- **Split Mode:** Bấm Spacebar giữa chừng để chốt lần lượt 4 giai đoạn: `Cross` -> `F2L` -> `OLL` -> `PLL`.
- **Chẩn đoán điểm nghẽn:** So sánh trực tiếp với tỷ lệ vàng Sub-15 WCA (1.8s - 7.5s - 2.5s - 3.2s) và đưa ra lời khuyên chiến thuật cá nhân hóa.
- **Virtual Keyboard Cube:** Điều khiển trực tiếp khối 3D bằng bàn phím chuẩn csTimer (`J=U, F=U', I=R, K=R', D=L, E=L', H=F, G=F', S=D, L=D', ;=y, A=y', T=x, Y=x', N=z, B=z'`).

---

## 💻 Hướng Dẫn Cài Đặt & Khởi Chạy

```bash
# 1. Cài đặt dependencies
npm install

# 2. Khởi chạy môi trường phát triển (Dev server)
npm run dev

# 3. Build kiểm tra TypeScript & Vite
npm run build
```
Truy cập: `http://localhost:5173/`
