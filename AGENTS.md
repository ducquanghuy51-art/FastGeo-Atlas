# AGENTS.md

Các nguyên tắc bắt buộc khi làm việc trên monorepo **FastGeo-Atlas**:

## 1. Luôn cập nhật public API mới của `fastgeo` vào `atlas`
- Mọi lệnh/biểu tượng public API mới được thêm hoặc thay đổi trong `packages/fastgeo` đều phải được đồng bộ đầy đủ vào **JSAtlas** (`apps/atlas`).
- Quy trình bắt buộc sau khi thêm/sửa public API của `fastgeo`:
  1. Cập nhật `packages/fastgeo/docs/reference/api-surface.json` (`subpaths`, `symbolKinds`, `totalRuntimeSymbols` / thống kê liên quan).
  2. Bổ sung hoặc cập nhật ví dụ chạy được (MWE, có `return` giá trị) trong `apps/atlas/scripts/mwe-registry/fastgeo.mjs`.
  3. Chạy `npm run sync:atlas` để build `fastgeo` và sinh lại dữ liệu cho `apps/atlas/src/data/libraries/fastgeo.ts`.
  4. Chạy `npm run verify:atlas` (và `npm run check` nếu cần kiểm tra toàn bộ) để đảm bảo mọi ví dụ chạy sạch, 0 lỗi.

## 2. Tìm hiểu các lệnh tương tự trước khi xây dựng lệnh mới của `fastgeo`
- Trước khi thiết kế hoặc implement bất kỳ lệnh mới nào trong `packages/fastgeo`, luôn đọc và phân tích các lệnh tương tự sẵn có trong `packages/fastgeo/src/` (và các bộ test tương ứng trong `packages/fastgeo/tests/`).
- Mục tiêu là đảm bảo tính nhất quán và đạt chuẩn của `fastgeo` về:
  - **Cú pháp & Signature**: cách đặt tên hàm, thứ tự tham số, kiểu trả về, overload/options, và cách export qua `src/index.ts` hoặc các subpath (`ir`, `svg`, `canvas`, `themes`, `errors`, `serialization`, `types`).
  - **Tư duy thiết kế**: thuần hàm (pure functional), bất biến (immutable / `freeze`), xử lý hình học 2D/3D chính xác và nhất quán với hệ tọa độ/entity hiện có.
  - **Kiến trúc & Độ tin cậy**: tái sử dụng helper nội bộ (`src/internal/`), chuẩn hóa validation đầu vào, sử dụng đúng hệ thống lỗi (`src/errors/`), và viết unit test tương ứng trong `packages/fastgeo/tests/`.
