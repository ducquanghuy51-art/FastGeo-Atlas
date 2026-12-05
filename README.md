# FastGeo-Atlas

Monorepo gồm:

| Thư mục | Vai trò |
| :--- | :--- |
| [`packages/fastgeo`](packages/fastgeo) | **FastGeo v2** – engine hình học 2D/3D thuần hàm (TypeScript, ESM). |
| [`apps/atlas`](apps/atlas) | **JSAtlas** – web app tra cứu API & chạy thử trực tiếp các lệnh của FastGeo (React + Vite). |

JSAtlas **sinh dữ liệu từ chính FastGeo**: `docs/reference/api-surface.json` (danh sách public API) + `dist/` đã build + các ví dụ trong `apps/atlas/scripts/mwe-registry/fastgeo.mjs`.

## Bắt đầu

```bash
npm install
npm run dev          # build fastgeo rồi chạy Atlas tại http://localhost:3001
```

## Quy trình thêm / sửa một lệnh FastGeo

1. Viết hàm trong `packages/fastgeo/src/...` và export ở `packages/fastgeo/src/index.ts` (hoặc subpath).
2. Thêm test trong `packages/fastgeo/tests/`.
3. Thêm tên hàm vào `packages/fastgeo/docs/reference/api-surface.json` (`subpaths["."].symbols` + `symbolKinds`, tăng `totalRuntimeSymbols`).
4. (Khuyến nghị) Viết ví dụ chạy được trong `apps/atlas/scripts/mwe-registry/fastgeo.mjs` (mỗi ví dụ phải `return` một giá trị).
5. `npm run sync:atlas` – build FastGeo và sinh lại `apps/atlas/src/data/libraries/fastgeo.ts`.
6. `npm run verify:atlas` – thực thi mọi ví dụ trong Atlas, phải 0 lỗi.

## Lệnh

| Lệnh | Tác dụng |
| :--- | :--- |
| `npm run lint` | Type-check FastGeo và Atlas |
| `npm run test:fastgeo` | Build + chạy test FastGeo (`node --test`) |
| `npm run sync:atlas` | Build FastGeo + sinh dữ liệu Atlas |
| `npm run verify:atlas` | Chạy thử toàn bộ ví dụ trong Atlas |
| `npm run build` | Build FastGeo + production build Atlas |
| `npm run check` | Chạy tất cả các bước trên (nên chạy trước khi push) |

## Ghi chú

- Atlas hiện chỉ gắn với FastGeo. Bộ sinh ví dụ (`scripts/mwe-generator.mjs`) và các registry của fastcalc/fastgraph/faststats vẫn được giữ làm mã dùng chung để có thể mở rộng thêm thư viện sau.
- Cần Node ≥ 20.11.
