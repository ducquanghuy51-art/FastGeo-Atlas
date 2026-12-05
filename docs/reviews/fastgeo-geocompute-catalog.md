# Phân loại Khoa học Lệnh Dựng hình & Tính toán từ `GeoCompute` — Đối chiếu với `fastgeo`

- **Nguồn đối chiếu:** Tài liệu `guide-002_2026-12-05_phep-dung-hinh-va-lenh-geocompute_eb970e4d.md` (`GeoCompute` / `fastgeo.sty`, 205 mục thuộc 21 nhóm) đối chiếu trực tiếp với mã nguồn `packages/fastgeo` (`v2.0.0`, **160** runtime symbols).
- **Nguyên tắc lọc & sắp xếp:**
  1. **Loại bỏ hoàn toàn** các lệnh thuần vẽ TikZ, khung nhìn, cắt hình, lưới trục, đặt nhãn, ký hiệu đánh dấu, chú giải/trình bày LaTeX và hệ thống theme (Nhóm 15–21 cùng `\GeoLocusPlot`, `\GeoIfClipActive`, `\GeoIfThemesOn`).
  2. **Tái phân loại khoa học** toàn bộ các lệnh **Dựng hình**, **Tính toán – Đo lường**, **Kiểm chứng định lý** và **Quản lý ngữ cảnh** theo 10 nhóm logic từ cơ bản đến nâng cao (bao gồm cả các `type=` ẩn trong Phần I và Phần III của tài liệu gốc).
  3. **Đánh dấu trạng thái** hỗ trợ thực tế trong gói `fastgeo` (`v2.0.0`).

**Quy ước trạng thái trong `fastgeo`:**
- ✅ **Đã có**: Có hàm, tùy chọn hoặc thuộc tính `getValue(...)` công khai trực tiếp trong `fastgeo`.
- ⚠️ **Có một phần / Gián tiếp**: Có thể thực hiện bằng cách kết hợp 1–2 lệnh sẵn có, hoặc `fastgeo` mới hỗ trợ một phần tham số/dạng bài toán so với `GeoCompute`.
- ❌ **Chưa có**: Chưa có API công khai tương ứng trong `fastgeo`.

---

## Tóm tắt các nhóm lệnh Vẽ & Trình bày đã loại bỏ khỏi danh mục

| Nhóm trong `GeoCompute` | Các lệnh đã loại bỏ | Lý do loại bỏ |
| :--- | :--- | :--- |
| **Nhóm 6 (một phần)** | `\GeoLocusPlot` | Lệnh vẽ đường quỹ tích TikZ (chỉ giữ phần tính mẫu quỹ tích số `computeLocusSamples` ở mục VIII) |
| **Nhóm 14 (một phần)** | `\GeoIfClipActive`, `\GeoIfThemesOn` | Cờ kiểm tra trạng thái cắt hình và theme vẽ |
| **Nhóm 15. Vẽ Tổng hợp & Khung nhìn** | `\GeoClipVal`, `\GeoAutoClip`, `\GeoActivateLayers`, `\GeoExportCoords`, `\GeoViewport`, `\GeoGrid`, `\GeoDraw` | Thuần dựng cảnh, khung nhìn, lưới trục và xuất tọa độ vẽ |
| **Nhóm 16. Vẽ Điểm, Đường & Đa giác 2D** | `\GeoDrawPoint`, `\GeoDrawLine`, `\GeoDrawSegment`, `\GeoDrawRay`, `\GeoDrawVector`, `\GeoDrawPolygon` | Thuần vẽ hình 2D/3D trên TikZ |
| **Nhóm 17. Vẽ Đường tròn, Cung, Conic & Quỹ tích** | `\GeoDrawCircle`, `\GeoDrawArc`, `\GeoDrawSector`, `\GeoDrawConic`, `\GeoDrawLocus` | Thuần vẽ đường cong và tô miền |
| **Nhóm 18. Vẽ Hình học Không gian 3D** | `\GeoDrawPlane`, `\GeoDrawSphere`, `\GeoDrawSolid` | Thuần vẽ mặt và khối 3D |
| **Nhóm 19. Nhãn & Ký hiệu Hình học** | `\GeoDrawLabel`, `\GeoAutoLabel`, `\GeoMarkRightAngle`, `\GeoMarkEqualSegments`, `\GeoMarkAngle`, `\GeoMarkEqual`, `\GeoMarkParallel`, `\GeoMarkLength` | Thuần đặt nhãn và ký hiệu hình vẽ |
| **Nhóm 20. Chú giải & Trình bày** | `\GeoPrintLegend`, `\GeoLegendBox`, `\GeoCodeRule`, `\GeoVerbatimSetup` | Thuần trình bày bảng chú giải và mã nguồn LaTeX |
| **Nhóm 21. Hệ thống Theme** | `\GeoTheme`, `\GeoDefineTheme`, `\GeoThemeStyle` | Hệ thống style màu/nét vẽ |

---

## I. Khởi tạo Đối tượng Hình học Cơ bản (2D & 3D)

| Nhóm con | Lệnh / Khóa `GeoCompute` | Mô tả chức năng | Trạng thái `fastgeo` | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :--- | :---: | :--- |
| **Điểm & Vectơ** | `\GeoPoint` (tọa độ 2D/3D) | Tạo điểm $(x, y)$ hoặc $(x, y, z)$ | ✅ Đã có | `createPoint(id, x, y, z?)` |
| | `\GeoVector` (`type=vector`) | Tạo vectơ 2D/3D $(dx, dy, dz?)$ có thể kèm gốc | ✅ Đã có | `createVector(id, dx, dy, dz?, { origin? })` |
| **Đường thẳng** | `\GeoLine` (`through={A,B}`, `dir=`, `coeffs={a,b,c}`, `line3d`) | Tạo đường thẳng/đoạn thẳng 2D/3D từ 2 điểm, điểm + hướng, hoặc $ax+by+c=0$ | ✅ Đã có | `createLine(...)`, `createLine3D(...)` |
| | `\GeoLine` (`slope+intercept`, `intercepts`, `horizontal`, `vertical`, `angle`, `normal`, `parallel-to`, `perp-to`) | Tạo đường thẳng từ hệ số góc, đoạn chắn, đường ngang/dọc, góc nghiêng, pháp tuyến, song song/vuông góc | ✅ Đã có | `createLine({ id, slope, intercept, intercepts, horizontal, vertical, angle, normal, parallelTo, perpTo, point, segment })` |
| **Mặt phẳng 3D** | `\GeoPlane` (`through={A,B,C}`, `point+normal`, `coeffs`) | Tạo mặt phẳng $Oxyz$ từ 3 điểm hoặc điểm + pháp tuyến / phương trình | ✅ Đã có | `createPlane(...)` |
| | `\GeoPlane` (`dir1+dir2`, `intercepts`, `special=xy\|yz\|zx`, `perp-bisector`, `tangent-to`, `parallel-to`, `perp-to`, `line+point`, `lines`, `bisector`, `radical-plane`) | Tạo mặt phẳng theo cặp VTCP, đoạn chắn, mặt tọa độ, trung trực đoạn 3D, tiếp diện mặt cầu, song song/vuông góc, chứa đường/điểm, phân giác, trục đẳng phương 3D | ✅ Đã có | `createPlane({ id, dir1, dir2, intercepts, special, perpBisector, tangentTo, at, parallelTo, perpTo, line, lines, parallelLines, bisector, bisectorSign, radicalPlane })` |
| **Đường tròn & Mặt cầu** | `\GeoCircle` (`center+radius\|through`, `diameter`, `3 points`, `coeffs`, `concentric`, `tangent-to`, `center-on`) | Tạo đường tròn 2D/3D (tâm–bán kính, đi qua điểm, đường kính $AB$, qua 3 điểm, hệ số bậc 2, đồng tâm, tiếp xúc đường, tâm trên đường + 2 điểm) | ✅ Đã có | `createCircle({ id, center, radius, through, points, diameter, coefficients, concentricTo, tangentTo, centerOn, normal })`, `createCircleDiameter(...)`, `createCircleFromPoints(...)` |
| | `\GeoSphere` (`center+radius\|through`, `diameter`, `4 points`, `coeffs`, `concentric`, `tangent-to`) | Tạo mặt cầu $Oxyz$ (tâm–bán kính, qua điểm, đường kính, ngoại tiếp tứ diện, hệ số bậc 2, đồng tâm, tiếp xúc mặt phẳng) | ✅ Đã có | `createSphere({ id, center, radius, through, diameter, points, coefficients, concentricTo, tangentTo })` |
| **Cung & Miền tròn** | `\GeoArc` (`center+radius+angles`, `from+to`, `3 points`, `chord-arc`) | Tạo cung tròn theo tâm–bán kính–góc, theo đường tròn + 2 điểm mút (`major`/`anticlockwise`), qua 3 điểm, hoặc dây cung + bán kính | ✅ Đã có | `createArc({ id, center, radius, startAngle, endAngle, circle, from, to, major, points, through, anticlockwise })` |
| | `\GeoSector` (`type=sector\|segment\|annulus`) | Tạo quạt tròn (`sector`), viên phân (`segment`), vành khăn (`annulus`); tương thích `computeArea` và `getValue` | ✅ Đã có | `createSector({ id, ..., sectorType: 'sector' \| 'segment' \| 'annulus', innerRadius })` |
| **Tam giác** | `\GeoTriangle` | Tạo tam giác từ 3 đỉnh (2D/3D) | ✅ Đã có | `createTriangle(id, A, B, C)` |
| **Cô-nic** | `\GeoConic`, `\GeoEllipse`, `\GeoHyperbola`, `\GeoParabola` | Tạo Elip, Hypebol, Parabol từ tâm/bán trục/tiêu cự/góc xoay, hệ số bậc 2, 2 tiêu điểm, tiêu điểm + đường chuẩn + tâm sai, hoặc 5 điểm | ✅ Đã có | `createConic({ id, conicType?, center, semiMajor, semiMinor, focalLength, rotation, coefficients, foci, sumDistances, diffDistances, focus, directrix, eccentricity, points })` |

---

## II. Dựng hình Cơ bản & Hệ thống Đối tượng Tam giác THPT

| Lệnh / Khóa `GeoCompute` | Mô tả phép dựng | Trạng thái `fastgeo` | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| `\GeoMidpoint` (`type=midpoint`) | Trung điểm đoạn thẳng $AB$ (2D/3D) | ✅ Đã có | `createMidpoint(id, A, B)` |
| `\GeoDivideSegment` (`type=divide-segment`) | Chia đoạn thẳng theo tỉ số $t$ | ✅ Đã có | `createDivideSegment(id, A, B, ratio)` |
| `\GeoSolve{type=project}` (`type=projection`) | Hình chiếu vuông góc của điểm lên đường thẳng (2D/3D) hoặc mặt phẳng | ✅ Đã có | `projectPointOnLine(id, P, line)`, `projectPointOnPlane(id, P, plane)` |
| `\GeoLine` (`parallel-to=`) | Đường thẳng qua điểm $P$ song song đường thẳng $d$ (2D/3D) | ✅ Đã có | `createParallelLine(id, line, point)` |
| `\GeoLine` (`perp-to=`), `\GeoPerpendicularLineFromPoints` | Đường thẳng qua điểm $P$ vuông góc với đường thẳng $d$ hoặc $AB$ | ✅ Đã có | `createPerpendicularLine(id, line, point)` |
| `\GeoLine` (`perp-bisector` / trung trực) | Đường trung trực của đoạn thẳng $AB$ | ✅ Đã có | `createPerpendicularBisector(id, line \| p1, p2)` |
| `\GeoAngleBisector`, `\GeoAngleBisectorEx` | Đường phân giác trong / ngoài của góc $\widehat{ABC}$ | ✅ Đã có | `createAngleBisector(id, A, B, C, { external? })` |
| Chân đường phân giác / chân đường đối trung | Giao phân giác trong/ngoài hoặc đường đối trung với cạnh đối diện | ✅ Đã có | `createAngleBisectorFoot(...)`, `createSymmedianFoot(...)` |
| `\GeoLine` (`type=median\|altitude\|symmedian`), `\GeoMedian`, `\GeoAltitude` | Đường trung tuyến, đường cao trong tam giác | ✅ Đã có | `createMedian(id, tri, { vertex, segment? })`, `createAltitude(id, tri, { vertex, segment? })` *(chưa có đường đối trung dạng `LineEntity`, mới có điểm `Lemoine` & chân đối trung)* |
| Đường trung bình (`midsegment`) | Đường trung bình của tam giác hoặc hình thang/tứ giác | ✅ Đã có | `createMidsegment(id, tri \| A, B, C, D, opts?)` |
| `\GeoCircumcenterFromPoints`, `\GeoOrthocenter` | Tâm ngoại tiếp từ 3 điểm, trực tâm tam giác | ✅ Đã có | `createTriangleCenter(id, tri, 'circumcenter' \| 'orthocenter')` *(ngoại tiếp trực tiếp dùng `createCircleFromPoints(id, A, B, C).center`)* |
| `\GeoIncenterAndContacts` | Tâm nội tiếp và 3 tiếp điểm trên các cạnh $BC, CA, AB$ | ✅ Đã có | `createTriangleCenter(id, tri, 'incenter')` + `createTriangleTouchpoint(id, tri, 'incircle', { side })` |

---

## III. Bài toán Giao điểm (2D & 3D)

| Biến thể trong `\GeoSolve` | Mô tả phép dựng giao | Trạng thái `fastgeo` | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| `line-line-intersect` | Giao điểm của hai đường thẳng 2D hoặc đồng phẳng 3D | ✅ Đã có | `intersectLines(id, l1, l2, { domain?, tolerance? })` |
| `line-circle-intersect` | Giao điểm của đường thẳng 2D và đường tròn | ✅ Đã có | `intersectLineCircle(line, circle, { id?, idPrefix?, otherThan?, which?, filter?, nearTo?, domain?, tolerance? })` |
| `circle-circle-intersect` | Giao điểm của hai đường tròn 2D | ✅ Đã có | `intersectCircles(c1, c2, { id?, idPrefix?, otherThan?, which?, filter?, nearTo?, tolerance? })` |
| `plane-plane-intersect` | Giao tuyến (đường 3D) của hai mặt phẳng $Oxyz$ | ✅ Đã có | `intersectPlanes(id, plane1, plane2, { tolerance? })` |
| `plane-sphere-intersect` | Đường tròn giao tuyến 3D $(H, r)$ giữa mặt phẳng và mặt cầu | ✅ Đã có | `intersectSpherePlane(id, sphere, plane, { tolerance? })` |
| *(Mở rộng thêm trong `fastgeo`)* | Giao điểm của đường thẳng (2D/3D) và mặt cầu $Oxyz$ | ✅ Đã có | `intersectLineSphere(line, sphere, { id?, idPrefix?, otherThan?, which?, filter?, nearTo?, domain?, tolerance? })` |
| `segment-segment-intersect` | Giao điểm theo miền `segment \| ray \| line` của hai đoạn | ✅ Đã có | `intersectLines(id, l1, l2, { domain \| domain1 \| domain2: 'segment' \| 'ray' \| 'line' })` |
| `segment-circle-intersect` | Giao điểm của đoạn thẳng hoặc tia với đường tròn | ✅ Đã có | `intersectLineCircle(line, circle, { domain: 'segment' \| 'ray' \| 'line', which?, otherThan?, filter?, id? })` |
| `line-plane-intersect` | Giao điểm của đường thẳng 3D và mặt phẳng 3D | ✅ Đã có | `intersectLinePlane(id, line, plane, { domain?, tolerance?, meta? })` |
| `line-conic-intersect` | Giao điểm của đường thẳng và đường Cô-nic | ✅ Đã có | `intersectLineConic(line, conic, { id?, idPrefix?, domain?, otherThan?, which?, filter?, nearTo?, tolerance? })` |

---

## IV. Tiếp tuyến, Cát tuyến & Dây cung

| Lệnh / Biến thể `GeoCompute` | Mô tả phép dựng | Trạng thái `fastgeo` | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| `tangent-points` | Tìm tiếp điểm và đường tiếp tuyến kẻ từ điểm đến đường tròn / Cô-nic | ✅ Đã có | `computeTangentPoints(point, target)`, `computeTangentLines(point, target)` |
| `common-tangent` | Tiếp tuyến chung ngoài & trong của hai đường tròn | ✅ Đã có | `computeBitangents(c1, c2, { idPrefix?, branch?, which?, tolerance?, meta? })` |
| `arc-midpoint` | Điểm chính giữa cung $AB$ trên đường tròn hoặc cung đối diện đỉnh tam giác | ✅ Đã có | `createArcMidpoint(id, tri \| circle, ..., { major?, refPoint?, which? })` |
| `chord-of-contact` | Đường thẳng nối hai tiếp điểm kẻ từ điểm ngoài $P$ tới đường tròn / Cô-nic | ✅ Đã có | `createTheoremLine(id, { circle \| conic \| target, point }, 'chord-of-contact', { segment?, tolerance?, meta? })` |
| `line-bisector` | Đường phân giác thứ nhất / thứ hai (hoặc nhọn / tù) của hai đường thẳng cắt nhau 2D/3D | ✅ Đã có | `createAngleBisector(id, line1, line2, { which?, external?, tolerance?, meta? })` |
| `parallel-tangents` | Các đường tiếp tuyến với đường tròn / Cô-nic song song với đường thẳng, vectơ hoặc góc cho trước | ✅ Đã có | `computeParallelTangents(directionOrLine, target, { idPrefix?, which?, nearTo?, tolerance?, meta? })` |
| `secant` | Cát tuyến đi qua điểm $P$, cắt đường tròn / Cô-nic theo góc, hướng, tham số `param` hoặc `chordLength` | ✅ Đã có | `createSecant(id, point, target, { angle?, direction?, line?, param?, chordLength?, solution?, segment?, tolerance?, meta? })` |
| `chord-of-length` | Dựng dây cung của đường tròn có độ dài $l$ cho trước (đi qua điểm hoặc theo hướng) | ✅ Đã có | `createChordOfLength(id, circle, length, { point?, angle?, direction?, line?, solution?, segment?, tolerance?, meta? })` |
| `butterfly-chord` | Dựng dây cung qua trung điểm $M$ và cặp điểm/đoạn đối xứng trong cấu hình định lý con bướm | ✅ Đã có | `createTheoremLine(id, { circle, mid, lines?, chord?, point? }, 'butterfly-chord', { segment?, tolerance?, meta? })` |

---

## V. Đường tròn Tiếp xúc & Bài toán Apollonius

| Lệnh / Biến thể `GeoCompute` | Mô tả bài toán dựng đường tròn | Trạng thái `fastgeo` | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| `apollonius-circle` (`type=apollonius`) | Quỹ tích $M$ thỏa $MA/MB = k$ (hoặc gắn theo đỉnh tam giác) | ✅ Đã có | `createSpecialCircle(id, { a, b, ratio } \| tri, 'apollonius', { vertex })` |
| `circle-tangent-ppl` | Đường tròn đi qua 2 điểm $A, B$ và tiếp xúc đường thẳng $d$ (PPL) | ✅ Đã có | `computeTangentCircles({ kind?: 'ppl', p1, p2, line })`, `createSpecialCircle(id, ..., 'tangent-ppl', { solution? })` |
| `circle-tangent-pll` | Đường tròn đi qua 1 điểm $P$ và tiếp xúc 2 đường thẳng $d_1, d_2$ (PLL) | ✅ Đã có | `computeTangentCircles({ kind?: 'pll', point, line1, line2 })`, `createSpecialCircle(id, ..., 'tangent-pll', { solution? })` |
| `circle-tangent-ppc` | Đường tròn đi qua 2 điểm $A, B$ và tiếp xúc đường tròn $(C)$ (PPC) | ✅ Đã có | `computeTangentCircles({ kind?: 'ppc', p1, p2, circle })`, `createSpecialCircle(id, ..., 'tangent-ppc', { solution? })` |
| `circle-tangent-llr` | Đường tròn bán kính $R$ cho trước tiếp xúc 2 đường thẳng $d_1, d_2$ (LLR) | ✅ Đã có | `computeTangentCircles({ kind?: 'llr', line1, line2, radius })`, `createSpecialCircle(id, ..., 'tangent-llr', { solution? })` |
| `circle-tangent-ccc` | Đường tròn tiếp xúc với cả 3 đường tròn (Apollonius CCC) | ✅ Đã có | `computeTangentCircles({ kind?: 'ccc', c1, c2, c3 }, { contact? })`, `createSpecialCircle(id, ..., 'tangent-ccc', { contact?, solution? })` |

---

## VI. Phép Biến hình Hình học & Hình học Xạ ảnh

| Lệnh / Biến thể `GeoCompute` | Mô tả phép biến đổi | Trạng thái `fastgeo` | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| `\GeoTranslation` (`type=translation`) | Phép tịnh tiến theo vectơ $(\Delta x, \Delta y, \Delta z?)$ | ✅ Đã có | `translate(entity, dx, dy, dz?)` hoặc `translate(entity, vector)` (2D/3D, hỗ trợ `vector`, `plane`, `conic`) và `transformGeo(entity, { type: 'translate', vector \| dx, dy, dz? })` |
| `\GeoPointReflect`, `\GeoReflection` (`type=reflect`) | Phép đối xứng qua điểm, đường thẳng 2D/3D, mặt phẳng, trục `{point, direction}` | ✅ Đã có | `reflect(entity, target)` (hỗ trợ điểm, đường, tam giác, cung, quạt, vectơ, mặt phẳng, cô-nic, đường tròn 3D) hoặc `transformGeo` |
| `\GeoHomothety` (`type=homothety`) | Phép vị tự tâm $O$, tỉ số $k$ (2D/3D) | ✅ Đã có | `homothety(entity, center, k)` (hỗ trợ cả `arc`/`sector` kể cả $k < 0$, `vector`, `plane`, `conic`) hoặc `transformGeo` |
| `\GeoHomothetyCenter` (`type=homothety-center`) | Tâm vị tự ngoài / trong của 2 đường tròn hoặc 2 mặt cầu | ✅ Đã có | `createSimilarityCenter(id, c1, c2, { kind: 'external' \| 'internal' })` |
| `\GeoHarmonicConjugate` (`type=harmonic-conjugate`) | Điểm $D$ liên hợp điều hòa với $C$ qua $A, B$: $(A, B; C, D) = -1$ | ✅ Đã có | `createConjugatePoint(id, { a, b, c }, 'harmonic')` |
| `\GeoPolarLine` (`type=polar`), `\GeoPolePoint` (`type=pole`) | Đường/mặt phẳng đối cực của điểm và điểm cực của đường thẳng/mặt phẳng qua đường tròn, cô-nic, mặt cầu | ✅ Đã có | `createTheoremLine(id, { circle \| conic, point }, 'polar')`, `createPlane({ id, polarOf: { sphere, point } })`, `createConjugatePoint(id, { circle \| conic, line } \| { sphere, plane }, 'pole')` |
| `\GeoRotation` (`type=rotation`) | Phép quay 2D quanh tâm $O$ góc $\alpha$ & quay 3D quanh trục `axis` (Rodrigues, `rad`/`deg`) | ✅ Đã có | `rotate(entity, angle, center \| LineEntity \| { point, direction } \| { center?, axis?, unit?: 'rad' \| 'deg' })` (hỗ trợ `plane`, `conic`, 3D `circle`, `arc`, `sector`, `vector`, `sphere`) hoặc `transformGeo` |
| `\GeoInversion` (`type=inversion`) | Phép nghịch đảo 2D/3D qua đường tròn, mặt cầu hoặc `{ center, radius \| power }` (kể cả phương tích âm) | ✅ Đã có | `invert(entity, circle \| sphere \| { center, radius?, power? })` hỗ trợ `point` (2D/3D), `line` (2D/3D), `circle` (2D/3D), `plane`, `sphere` |
| `\GeoGlideReflection` | Phép dời hình đối xứng trượt 2D/3D trong một bước | ✅ Đã có | `transformGeo(entity, { type: 'glide-reflection', axis, vector?, distance? })` (hỗ trợ trục 2D/3D, mặt phẳng, điểm) |
| `\GeoSpiral` (`type=spiral`) | Phép đồng dạng xoắn (vị tự quay) 2D/3D trong một bước | ✅ Đã có | `transformGeo(entity, { type: 'spiral', center, ratio, angleRad \| angle, unit?, axis? })` |
| `angle-copy` | Quay thực thể quanh đỉnh một góc bằng góc có hướng $\widehat{ABC}$ (2D & 3D) | ✅ Đã có | `transformGeo(entity, { type: 'angle-copy', between: [A, B, C], vertex?, sign?: 1 \| -1 })` |
| `\GeoSpiralCenter` (`type=spiral-center`) | Tâm đồng dạng thuận (Miquel / Spiral center) biến đoạn $AB$ thành đoạn $CD$ | ✅ Đã có | `createSimilarityCenter(id, seg1, seg2)` / `createSimilarityCenter(id, A, B, C, D)` / `createSimilarityCenter(id, { a, b, c, d } \| { segment1, segment2 })` (2D & 3D đồng phẳng) |
| `polar-triangle` | Dựng tam giác đối cực của tam giác qua đường tròn hoặc cô-nic | ✅ Đã có | `createTriangle({ id, polarOf: { triangle, wrt \| circle \| conic } })` |

---

## VII. Điểm, Đường thẳng & Đường tròn Đặc biệt (HSG & Olympic Toán)

### 7.1 Điểm, Tâm Tam giác & Điểm Đặc biệt

| Đối tượng / `type=` trong `GeoCompute` | Mô tả toán học | Trạng thái `fastgeo` | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| `centroid`, `circumcenter`, `incenter`, `orthocenter`, `excenter`, `nine-point`, `symmedian`, `gergonne`, `nagel`, `feuerbach`, `fermat`, `fermat1`, `fermat2`, `spieker`, `bevan`, `brocard-1/2`, `schiffler`, `kosnita`, `steiner`, `tarry` | Bộ 21 tâm tam giác kinh điển & nâng cao | ✅ Đã có | `createTriangleCenter(id, tri, centerType, { vertex? })` |
| `\GeoPointBarycentric`, `\GeoPointTrilinear` | Tạo điểm từ tọa độ tỷ cự / tam tuyến $(u : v : w)$ | ✅ Đã có | `fromBarycentric(id, tri, u, v, w)`, `createPointCoordinates(id, tri, coords, 'barycentric' \| 'trilinear')` |
| `isogonal`, `isotomic`, `cyclocevian` | Điểm liên hợp đẳng giác, đẳng cự, cyclocevian của $P$ trong $\triangle ABC$ | ✅ Đã có | `createConjugatePoint(id, { triangle, point }, kind)` |
| `\GeoMiquelPoint` | Điểm Miquel của tứ giác toàn phần (4 điểm hoặc 4 đường thẳng) | ✅ Đã có | `createMiquelPoint(id, p1..p4 \| l1..l4)` |
| `\GeoOrthopole` | Cực trực giao của đường thẳng đối với tam giác | ✅ Đã có | `createOrthopole(id, tri, line)` |
| `radical-center` | Tâm đẳng phương của ba đường tròn | ✅ Đã có | `computeRadicalCenter(c1, c2, c3)` |
| `taylor` (điểm tâm đường tròn Taylor) | Tâm đường tròn Taylor | ✅ Đã có | `createTriangleCenter(id, tri, 'taylor')` (trùng tâm `createSpecialCircle(id, tri, 'taylor').center`) |
| `perspective-triangles` (tâm thấu xạ) | Giao của $AA', BB', CC'$ của hai tam giác phối cảnh | ✅ Đã có | `createPoint({ id, perspectiveCenter: { t1, t2 } })` |
| `isodynamic1 \| isodynamic2` | Hai điểm đẳng động $X(15), X(16)$ của tam giác | ✅ Đã có | `createTriangleCenter(id, tri, 'isodynamic-1' \| 'isodynamic-2' \| 'isodynamic1' \| 'isodynamic2')` |
| `\GeoTerquemPoint` / `terquem-point` | Điểm Terquem từ giao điểm thứ hai của đường tròn cevian | ✅ Đã có | `createTriangleCenter(id, tri, 'terquem' \| 'terquem-point', { point? })` và `createConjugatePoint(id, { triangle, point }, 'terquem' \| 'terquem-point')` |
| `poncelet`, `musselman`, `johnson` | Điểm Poncelet, điểm Musselman, điểm Johnson | ✅ Đã có | `createPoint({ id, poncelet })`, `createTriangleCenter(id, tri, 'musselman')`, `createTriangleCenter(id, tri, 'johnson', { vertex? })` & `createPoint({ id, johnson: [c1, c2, c3] })` |
| `parallelogram` | Dựng đỉnh thứ tư hoàn thành hình bình hành $ABCD$ | ✅ Đã có | `createPoint({ id, parallelogram: [A, B, C] })` ($D = A + C - B$, hỗ trợ 2D & 3D) |

### 7.2 Đường thẳng Định lý & Đặc biệt

| Đối tượng / Lệnh trong `GeoCompute` | Mô tả toán học | Trạng thái `fastgeo` | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| `euler` | Đường thẳng Euler ($O, G, N, H$) | ✅ Đã có | `createTheoremLine(id, tri, 'euler')` |
| `\GeoSimsonLine` (`simson`), `\GeoSteinerLine` (`steiner`) | Đường thẳng Simson & Steiner ứng với $P \in (O)$ | ✅ Đã có | `createTheoremLine(id, { triangle, point }, 'simson' \| 'steiner')` |
| `radical-axis` | Trục đẳng phương của hai đường tròn | ✅ Đã có | `computeRadicalAxis(c1, c2)` / `createTheoremLine(id, { c1, c2 }, 'radical-axis')` |
| `\GeoNewtonLine` (`newton` / `newton-gauss`) | Đường thẳng Newton–Gauss của tứ giác toàn phần | ✅ Đã có | `createTheoremLine(id, { quad } \| { lines }, 'newton')` |
| `\GeoPascalLine` (`pascal`), `\GeoPappusLine` (`pappus`) | Đường thẳng Pascal (6 điểm trên cô-nic) & Pappus | ✅ Đã có | `createTheoremLine(id, { points }, 'pascal')`, `createTheoremLine(id, { line1, line2 }, 'pappus')` |
| `\GeoDesarguesAxis` (`desargues`) | Trục phối cảnh Desargues của hai tam giác | ✅ Đã có | `createTheoremLine(id, { t1, t2 }, 'desargues')` |
| `\GeoLemoineAxis` (`lemoine-axis`), `orthic-axis` | Trục Lemoine & Trục trực tâm của tam giác | ✅ Đã có | `createTheoremLine(id, tri, 'lemoine-axis' \| 'orthic-axis')` |
| `\GeoDrozFarnyLine` (`droz-farny`) | Đường thẳng Droz–Farny đi qua trực tâm $H$ | ✅ Đã có | `createTheoremLine(id, tri \| { triangle, line?, angle? }, 'droz-farny')` |
| `\GeoMongeLine` (`monge`) | Đường thẳng Monge qua 3 tâm vị tự ngoài của 3 đường tròn | ✅ Đã có | `createTheoremLine(id, { c1, c2, c3 }, 'monge')` |
| `trilinear-polar` | Đường đối cực tam tuyến của điểm $P$ đối với $\triangle ABC$ | ✅ Đã có | `createTheoremLine(id, { triangle, point }, 'trilinear-polar')` |
| `isogonal-line` | Đường thẳng đẳng giác của một đường thẳng qua đỉnh góc | ✅ Đã có | `createTheoremLine(id, { line, triangle \| points, vertex? }, 'isogonal-line')` |
| `splitter`, `cleaver`, `external-bisector-axis` | Đường chia đôi chu vi qua đỉnh / trung điểm cạnh, trục phân giác ngoài | ✅ Đã có | `createTheoremLine(id, tri \| { triangle, vertex? }, 'splitter' \| 'cleaver' \| 'external-bisector-axis', { vertex? })` |

### 7.3 Đường tròn Đặc biệt

| Đối tượng / Lệnh trong `GeoCompute` | Mô tả toán học | Trạng thái `fastgeo` | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| `circumcircle`, `incircle`, `excircle`, `nine-point` | Ngoại tiếp, nội tiếp, bàng tiếp, Euler 9 điểm | ✅ Đã có | `createSpecialCircle(id, tri, kind, { vertex? })` |
| `mixtilinear`, `\GeoExMixtilinearCircle` (`mixtilinear-excircle`) | Đường tròn Mixtilinear nội tiếp & bàng tiếp tại đỉnh | ✅ Đã có | `createSpecialCircle(id, tri, 'mixtilinear' \| 'mixtilinear-excircle', { vertex })` |
| `spieker`, `fuhrmann`, `brocard`, `first-lemoine`, `second-lemoine`, `taylor`, `tucker`, `adams`, `\GeoHaggeCircle` (`hagge`), `pedal`, `orthogonal` | Hệ thống đường tròn nâng cao của tam giác và chùm trực giao | ✅ Đã có | `createSpecialCircle(id, ..., kind, opts?)` |
| `\GeoTerquemCircle` (`terquem-circle`) | Đường tròn Cevian đi qua 3 chân cevian của $P$ đối với $\triangle ABC$ | ✅ Đã có | `createSpecialCircle(id, { triangle, point }, 'terquem-circle')` |
| `coaxial` | Đường tròn thuộc chùm đồng trục với 2 đường tròn cho trước | ✅ Đã có | `createSpecialCircle(id, { c1, c2, t?, lambda?, point? }, 'coaxial', { t?, lambda? })` |

### 7.4 Không gian $Oxyz$ nâng cao & Sinh điểm Ngẫu nhiên

| Biến thể `GeoCompute` | Mô tả chức năng | Trạng thái `fastgeo` | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| `skew-lines \| common-perpendicular` | Khoảng cách, đường vuông góc chung & 2 chân $H_1, H_2$ của 2 đường chéo nhau 3D | ✅ Đã có | `createPerpendicularLine(id, l1, l2)` / `createTheoremLine(id, { l1, l2 }, 'common-perpendicular')` trả về đoạn vuông góc chung ($p_1 = H_1, p_2 = H_2$); `computeDistance(l1, l2)` tính khoảng cách |
| `random-points`, `random-on-*`, `random-in-*` | Sinh điểm ngẫu nhiên có hạt giống trên/trong đoạn, đường, tròn, tam giác, cung, cô-nic, hộp, mặt cầu | ✅ Đã có | `createPoint({ id, random })` (1 điểm) và `computeLocusSamples(spec, count?, { seed?, idPrefix?, signal? })` (nhiều điểm, hỗ trợ đủ 12 mode `on-*` / `in-*`) |

---

## VIII. Lệnh Tính toán, Đo lường, Tối ưu & Truy xuất Giá trị *(Trọng tâm Tính toán)*

| Nhóm tính toán | Lệnh trong `GeoCompute` | Mô tả toán học & Giá trị trả về | Trạng thái `fastgeo` | Lệnh tương ứng trong `fastgeo` (và phần mở rộng vượt trội) |
| :--- | :--- | :--- | :---: | :--- |
| **Khoảng cách** | `\GeoDistanceVal`, `\GeoSolve{type=distance}` | Khoảng cách giữa 2 điểm, điểm–đường, điểm–mặt phẳng, 2 đường song song/chéo nhau, 2 mặt phẳng | ✅ Đã có | `computeDistance(a, b)` + `computePointToSegmentDistance(P, A, B)` |
| **Góc & Lượng giác** | `\GeoSolve{type=angle}` | Góc giữa 3 điểm, 2 vectơ, 2 đường, 2 mặt phẳng, đường–mặt phẳng kèm `sin/cos/tan/cot`, góc định hướng & đơn vị độ/radian | ✅ Đã có | `computeAngle(..., { unit?: 'rad' \| 'deg', directed?, signed?, normal? })` + `computeTrigRatios(...)` + `solveRightTriangle(...)` + `solveGeo({ type: 'angle', ... })` |
| **Chu vi & Diện tích** | `\GeoPolygonArea`, `\GeoSolve{type=triangle-area\|area\|perimeter\|polygon-area}` | Chu vi, diện tích tam giác, đa giác 2D/3D (dây giày / 3D planar), hình tròn, quạt, elip | ✅ Đã có | `computeArea(...)`, `computePolygonArea(...)`, `computePolygonPerimeter(...)`, `computeCircularSegmentArea(...)`, `computeAnnulusArea(...)`, `getValue(..., 'perimeter' \| 'circumference' \| 'semiperimeter')`, `getValue(ellipse, 'perimeter')` *(AGM chính xác)* |
| **Diện tích có hướng** | `\GeoSolve{type=area\|polygon-area, signed=true}` | Diện tích đại số mang dấu theo chiều quay đỉnh (2D dây giày & 3D theo vectơ pháp tuyến `normal`) | ✅ Đã có | `computeArea(tri, { signed: true, normal? })`, `computePolygonArea(pts, { signed: true, normal? })`, `getValue(tri, 'signedArea')`, `solveGeo({ type: 'area' \| 'polygon-area', signed: true })` *(kèm `computeTetrahedronVolume(..., { signed: true })`)* |
| **Phương tích & Tiếp tuyến** | `\GeoPower`, `\GeoTangentLength`, `\GeoSolve{type=power\|tangent-length}` | Phương tích $PO^2 - R^2$ và độ dài tiếp tuyến $\sqrt{\mathcal{P}}$ (đường tròn 2D & mặt cầu 3D) | ✅ Đã có | `computePower(P, circle \| sphere)`, `computeTangentLength(P, circle \| sphere)`, `solveGeo({ type: 'power' \| 'tangent-length', ... })` |
| **Thể tích & Hình không gian** | `\GeoSolve{type=tetrahedron-volume}` | Thể tích tứ diện $Oxyz$ (có dấu/không dấu) và hình hộp, thiết diện mặt cầu, đa diện, khối tròn xoay | ✅ Đã có | `computeTetrahedronVolume(A, B, C, D, { signed? })` + **Mở rộng trong `fastgeo`:** `computeParallelepipedVolume`, `computeSphereSectionRadius`, `computeChordLength(sphere, ...)`, `computeSolidMetrics`, `computeDotProduct`, `computeCrossProduct`, `computeTripleProduct` |
| **Tọa độ tỷ cự** | `\GeoToBarycentric`, `\GeoSolve{type=barycentric-coords}` | Quy đổi điểm sang bộ tọa độ tỷ cự chuẩn hóa $(u, v, w)$ với $u+v+w=1$ (cả 2D & tam giác 3D) | ✅ Đã có | `toBarycentric(tri, P)` *(2D/3D)*, `fromBarycentric(id, tri, u, v, w)` & `solveGeo({ type: 'barycentric-coords', ... })` |
| **Tối ưu & Quét tham số** | `\GeoOptimize`, `\GeoSweep` *(+ phần tính của quỹ tích)* | Tìm GTNN/GTLN bằng quét lưới & tìm kiếm tỉ lệ vàng; giải đo lường & tìm nghiệm; bảng giá trị theo tham số | ✅ Đã có | `solveOptimization(fn, bounds, { mode?, samples? })`, `solveGeo`, `computeSweep`, `computeLocusSamples` + **Mở rộng:** `computeDistanceExtrema`, `solveLinePlaneExtrema` |
| **Biểu thức & Truy xuất** | `\GeoCalc`, `\GeoNum`, `\GeoVal`, `\GeoValP`, `\GeoValStrict`, `\GeoValCheck`, `\GeoTypeOf`, `\GeoPrint`, `\GeoGet` | Đánh giá biểu thức toán học (`id.attr`), đọc thuộc tính số (`strict`, `deg`, `format`), kiểm tra kiểu/giá trị, định dạng `surd`/`frac`/`dec`/`raw` | ✅ Đã có | `evalExpr(expr, scope)` *(hỗ trợ `A.x`, `tri.area`, `rad/deg`, `cot/sec/csc`)*, `getValue(entity, prop, { strict?, unit?, format?, parenthesized? })`, `checkValue(a, b)` *(`number \| MathValue \| BigRat`)*, `getTypeOf(entity)`, `formatGeo(target, { format?: 'dec' \| 'frac' \| 'surd' \| 'raw', parenthesized? })` |
| **Mở rộng tính toán sẵn có thêm trong `fastgeo`** | *(Không có lệnh tương đương trực tiếp trong danh mục `GeoCompute`)* | Các hàm tính nhanh bổ sung phục vụ bài toán THCS/THPT Việt Nam | ✅ Đã có | `computeTriangleSides`, `computeTriangleLengths`, `computeChordLength`, `computeSegmentRatio`, `computeRegularPolygon`, `computeQuadrilateralMetrics`, `computeFocalRadii` |

---

## IX. Điều kiện Logic, Quan hệ Hình học & Kiểm chứng Định lý

| Lệnh trong `GeoCompute` | Mô tả phép kiểm chứng / nhánh điều kiện | Trạng thái `fastgeo` | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| `\GeoIfDefined` | Kiểm tra đối tượng/thuộc tính tồn tại và hữu hạn | ✅ Đã có | `isDefined(value, prop?)` *(hỗ trợ thực thể, số, `MathValue`, `BigRat` và đường dẫn thuộc tính `prop`)* |
| `\GeoIfType` | Kiểm tra kiểu thực thể | ✅ Đã có | `isType(entity, kind)` *(hỗ trợ `CoreEntityKind`, chuỗi `'a,b'`, mảng và phân loại `point2d/3d`, `line2d/3d`, `segment`, `circle2d/3d`, `vector2d/3d`, `ellipse/hyperbola/parabola`, `annulus`, `circular-segment`)* |
| `\GeoIfCollinear`, `\GeoAssertCollinear` | Kiểm tra / định lượng thẳng hàng | ✅ Đã có | `isCollinear(...pts, tol?)` *(nhận mảng hoặc ≥ 3 điểm trong 2D & 3D)*, `assertRelation('collinear', pts, opts?)` |
| `\GeoIfConcyclic`, `\GeoAssertConcyclic` | Kiểm tra / định lượng đồng viên | ✅ Đã có | `isConcyclic(...pts, tol?)` *(nhận mảng hoặc ≥ 4 điểm trong 2D & đồng phẳng 3D)*, `assertRelation('concyclic', pts, opts?)` |
| `\GeoIfConcurrent`, `\GeoAssertConcurrent` | Kiểm tra / định lượng đồng quy ≥ 3 đường thẳng | ✅ Đã có | `isConcurrent(...lines, tol?)` *(nhận mảng hoặc ≥ 3 đường 2D & 3D, an toàn với đường trùng/chéo nhau)*, `assertRelation('concurrent', lines, opts?)` |
| `\GeoIfParallel`, `\GeoAssertParallel` | Kiểm tra song song (đường–đường, vectơ–vectơ, mặt–mặt, đường–mặt) | ✅ Đã có | `isParallel(a, b, tol?)`, `assertRelation('parallel', entities, opts?)` *(kèm `residual` thực tế)* |
| `\GeoIfPerpendicular`, `\GeoAssertOrthogonal` | Kiểm tra vuông góc (2D/3D) | ✅ Đã có | `isPerpendicular(a, b, tol?)`, `assertRelation('orthogonal' \| 'perpendicular', [a, b], opts?)` *(kèm `residual` thực tế)* |
| `\GeoIfTangent`, `\GeoAssertTangent` | Kiểm tra tiếp xúc (đường–tròn, tròn–tròn, đường–cô-nic, đường–cầu, mặt–cầu, cầu–cầu) | ✅ Đã có | `isTangent(a, b, tol?)`, `assertRelation('tangent', [a, b], opts?)` *(kèm `residual` thực tế)* |
| `\GeoIfInside`, `\GeoAssertInside` | Kiểm tra điểm nằm trong tam giác, hình tròn, mặt cầu, hình elip, đa giác 2D/3D | ✅ Đã có | `isInside(point, region, tol \| { tolerance?, strict? })`, `assertRelation('inside', [point, region], { strict?, tolerance? })` |
| `\GeoAssertBetween` | Kiểm tra điểm $M$ nằm trên đoạn $AB$ | ✅ Đã có | `isPointOnSegment(M, A, B, tol \| { strict? })`, `isPointOnSegment(M, segLine, opts?)`, `assertRelation('between' \| 'on-segment', [M, A, B] \| [M, segLine], { strict?, tolerance? })` |
| `\GeoAssertEqualDistances` | Kiểm tra các khoảng cách bằng nhau | ✅ Đã có | `assertRelation('equal-distances', [[A, B], [C, D]] \| [A, B, C, D] \| values, { tolerance?, relative? })`, `checkValue(a, b, { tolerance?, relative? })` |
| `\GeoAssertPower`, `\GeoAssertEqualPower` | Kiểm tra phương tích điểm với đường tròn/mặt cầu bằng giá trị hoặc bằng nhau | ✅ Đã có | `assertRelation('power', [P, circleOrSphere, val])` & `assertRelation('equal-power', [P, C1, Q, C2] \| [[P, C1], [Q, C2]])` |
| `\GeoAssertMidpoint` | Kiểm tra $M$ là trung điểm $AB$ | ✅ Đã có | `assertRelation('midpoint', [M, A, B] \| [M, segmentLine], opts?)` *(2D & 3D)* |
| `\GeoAssertBisector` | Kiểm tra điểm/tia/đường là phân giác trong hoặc ngoài của góc | ✅ Đã có | `assertRelation('bisector', [P, A, B, C] \| [line, A, B, C] \| [bisLine, l1, l2], { external?, tolerance? })` *(2D & 3D)* |
| `\GeoAssertSupplementary` | Kiểm tra hai góc bù nhau ($\widehat{ABC} + \widehat{DEF} = 180^\circ$) | ✅ Đã có | `assertRelation('supplementary', [A, B, C, D, E, F] \| [ang1, ang2], { unit?: 'rad' \| 'deg', tolerance? })` |

---

## X. Cấu hình, Phiên bản & Quản lý Ngữ cảnh (Workspace / Scope)

| Lệnh trong `GeoCompute` | Mô tả chức năng | Trạng thái `fastgeo` | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| `\GeoVersion`, `\GeoVersionDate`, `\GeoRequireVersion` | Truy xuất phiên bản, ngày phát hành và ràng buộc phiên bản tối thiểu | ✅ Đã có | `VERSION`, `VERSION_DATE`, `requireVersion(minVersion)` |
| `\GeoSetup` | Thiết lập dung sai mặc định, ngôn ngữ, theme, hạt giống, góc & độ chính xác | ✅ Đã có | `configureGlobal(opts)`, `getGlobalSetup()`, `ctx.configure(opts)`, `ctx.getSettings()` *(dung sai toàn cục liên kết trực tiếp tới bộ kiểm tra quan hệ/predicates)* |
| `\GeoClearWorkspace` | Xóa toàn bộ thực thể trong workspace hiện tại | ✅ Đã có | `ctx.clear()` trên `FastGeoContext` |
| `\GeoRealize` | Hiện thực hóa các đối tượng từ kích thước/ràng buộc cấu trúc | ✅ Đã có | `createRealizedTriangle(opts)` *(SSS, SAS, ASA/AAS, `equilateral`, `anchor`, `rotation`, `orientation`, `rad`/`deg`)* & `ctx.realize(spec \| spec[])` *(tam giác, đường tròn, mặt cầu, điểm, đa giác đều)* |
| `\GeoSetupPush`, `\GeoSetupPop` | Ngăn xếp lưu/khôi phục cấu hình tạm thời | ✅ Đã có | `configureGlobal.push(opts)`, `.pop()`, `.withSetup(opts, fn)`, `.getDepth()` & `ctx.pushSetup()`, `.popSetup()`, `.withSetup()`, `.getSetupDepth()` |
| `\GeoScopeBegin`, `\GeoScopeEnd` | Phạm vi cô lập các đối tượng tạo tạm và hoàn tác trạng thái | ✅ Đã có | `ctx.beginScope(opts?)`, `ctx.endScope()`, `ctx.withScope(fn, opts?)`, `ctx.getScopeDepth()` *(hỗ trợ `restoreSetup`, `isolateSeed`)* |
| `\GeoSetSeed` | Đặt hạt giống PRNG cho bộ sinh ngẫu nhiên xác định | ✅ Đã có | `configureGlobal.setSeed(seed)`, `.nextRandom()` & `ctx.setSeed(seed)`, `.nextRandom()`, `.randomPoint(id, spec)` |

---

## XI. Tổng kết

1. **Tình trạng bao phủ của `fastgeo` so với danh mục `GeoCompute` (bao phủ trọn vẹn từ Mục I đến Mục X):**
   - **Cấu hình, Phiên bản & Quản lý Ngữ cảnh (Mục X):** Đã phủ 100% quản lý phiên bản (`VERSION`, `VERSION_DATE`, `requireVersion`), ngăn xếp cấu hình toàn cục và theo context (`configureGlobal.push/pop/withSetup`, `ctx.pushSetup/popSetup/withSetup`) kết nối động với dung sai tính toán, phạm vi cô lập thực thể (`ctx.beginScope/endScope/withScope`), bộ sinh ngẫu nhiên xác định (`configureGlobal.setSeed`, `ctx.setSeed/nextRandom/randomPoint`), và hiện thực hóa thực thể từ ràng buộc hình học (`createRealizedTriangle` đa chế độ SSS/SAS/ASA/AAS, `ctx.realize`).
   - **Phép Biến hình Hình học & Hình học Xạ ảnh (Mục VI):** Đã phủ 100% phép tịnh tiến vectơ, quay 2D/3D quanh trục (`Rodrigues`, `rad`/`deg`), đối xứng & vị tự trên mọi thực thể (gồm `plane`, `conic`, `arc`, `sector`, `vector`, `circle` 3D), nghịch đảo 2D/3D (đường tròn, mặt cầu, phương tích âm `{ center, power }`), `spiral`, `glide-reflection`, `angle-copy`, tâm đồng dạng xoắn 2 đoạn 2D/3D (`createSimilarityCenter`), cực–đối cực trên cô-nic & mặt cầu (`polar`, `createPlane({ polarOf })`, `pole`), và tam giác đối cực (`createTriangle({ polarOf })`).
   - **Tính toán định lượng THCS, THPT & Trọng tâm Tính toán (Mục VIII):** Đã phủ 100% các phép đo không gian/phẳng và tính toán có hướng: diện tích có hướng (`{ signed: true, normal? }` trên `computeArea`/`computePolygonArea` & `signedArea`), thể tích tứ diện có hướng, góc định hướng & đơn vị độ/radian (`computeAngle`), tỉ số đơn & tỉ số kép (`computeSegmentRatio(..., { mode: 'cross-ratio' | 'simple-ratio' })`), tọa độ tỷ cự 3D (`toBarycentric`), phương tích mặt cầu, biểu thức `evalExpr` truy cập `id.attr`, truy xuất `getValue(..., { strict, unit, format, parenthesized })`, định dạng `formatGeo(..., { format: 'dec'|'frac'|'surd'|'raw' })`, và bộ giải đa năng `solveGeo`.
   - **Điều kiện Logic, Quan hệ Hình học & Kiểm chứng Định lý (Mục IX):** Đã phủ 100% qua các predicate chuẩn (`isDefined(val, prop?)`, `isType` đa kiểu/2D-3D, `isCollinear`/`isConcyclic`/`isConcurrent` đa điểm/đa đường 2D & 3D, `isInside`/`isPointOnSegment` hỗ trợ `strict` và đa giác 2D/3D, `checkValue` hỗ trợ `relative`) cùng `assertRelation` trả về `residual` thực tế cho tất cả 17 quan hệ (`collinear`, `concyclic`, `concurrent`, `parallel`, `perpendicular`, `orthogonal`, `tangent`, `inside`, `between`, `on-segment`, `midpoint`, `equal`, `equal-distances`, `power`, `equal-power`, `bisector`, `supplementary`).
   - **Điểm, Đường thẳng & Đường tròn Olympic cốt lõi (Mục VII):** Đã hoàn thiện đầy đủ các tâm tam giác & điểm đặc biệt (`taylor`, `isodynamic-1/2`, `terquem`, `musselman`, `johnson`, `poncelet`, `perspectiveCenter`, `parallelogram`), đường thẳng định lý (`trilinear-polar`, `isogonal-line`, `splitter`, `cleaver`, `external-bisector-axis`), đường tròn (`terquem-circle`, `coaxial`), đoạn vuông góc chung 3D (`common-perpendicular`), và sinh điểm ngẫu nhiên có hạt giống (`computeLocusSamples`, `createPoint({ random })`).


