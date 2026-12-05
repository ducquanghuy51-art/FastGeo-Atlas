# Danh mục các Đại lượng Tính toán quen thuộc (THCS, THPT, HSG & Olympic) — Đối chiếu với `fastgeo`

Tài liệu tổng hợp các đại lượng đo lường, tính toán và kiểm định định lượng quen thuộc từ bậc THCS, THPT đến các kỳ thi Học sinh giỏi và Olympic Toán, kèm trạng thái hỗ trợ hiện tại trong gói `fastgeo` (`v2.0.0`).

**Quy ước trạng thái:**
- ✅ **Đã có**: `fastgeo` có hàm, thuộc tính `getValue(...)` hoặc bộ giải công khai trực tiếp.
- ⚠️ **Có gián tiếp**: Có thể tính nhanh bằng cách kết hợp 1–2 lệnh sẵn có (ví dụ `getValue` trên thực thể dựng sẵn, `computeTriangleSides`, `evalExpr`, hoặc hiệu/tỉ số các đại lượng đã có), nhưng chưa có hàm/thuộc tính riêng biệt.
- ❌ **Chưa có**: Chưa có API công khai trực tiếp trong `fastgeo`.

---

## I. Cấp THCS — Độ dài, Góc, Chu vi, Diện tích & Hệ thức lượng cơ bản

| Đại lượng | Công thức / Mô tả ngắn | Trạng thái | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| Khoảng cách hai điểm / Độ dài đoạn thẳng | $AB = \sqrt{(x_B-x_A)^2+(y_B-y_A)^2}$ | ✅ Đã có | `computeDistance(A, B)` hoặc `getValue(line, 'length')` |
| Khoảng cách từ điểm đến đường thẳng | $d(P, \Delta) = \dfrac{\|ax_0+by_0+c\|}{\sqrt{a^2+b^2}}$ | ✅ Đã có | `computeDistance(P, line)` |
| Khoảng cách từ điểm đến đoạn thẳng hữu hạn | $\min_{M \in AB} PM$ (khác khoảng cách tới đường thẳng vô hạn) | ✅ Đã có | `computePointToSegmentDistance(P, A, B)` |
| Độ lớn (mô-đun) vectơ | $\|\vec{u}\| = \sqrt{dx^2+dy^2}$ | ✅ Đã có | `getValue(vec, 'length')` hoặc `getValue(vec, 'magnitude')` |
| Góc tạo bởi 3 điểm $\widehat{ABC}$ hoặc 2 đường thẳng | Số đo góc (radian) trong $[0, \pi]$ hoặc $[0, \pi/2]$ | ✅ Đã có | `computeAngle(A, B, C)` / `computeAngle(l1, l2)` |
| Độ dài 3 cạnh tam giác $(a, b, c)$ | $[BC, CA, AB]$ | ✅ Đã có | `computeTriangleSides(tri)` |
| Chu vi tam giác | $2p = a + b + c$ | ✅ Đã có | `getValue(tri, 'perimeter')` |
| Nửa chu vi tam giác ($p$ / $s$) | $p = \dfrac{a + b + c}{2}$ | ✅ Đã có | `getValue(tri, 'semiperimeter')` |
| Diện tích tam giác | $S = \frac{1}{2}ah_a = \sqrt{p(p-a)(p-b)(p-c)}$ | ✅ Đã có | `computeArea(tri)` hoặc `getValue(tri, 'area')` (hỗ trợ 2D & 3D) |
| Diện tích đa giác bất kỳ ($n$-giác) | Công thức dây giày (Shoelace) cho tứ giác, ngũ giác, ... | ✅ Đã có | `computePolygonArea(points)` |
| Chu vi đa giác bất kỳ ($n$-giác) | Tổng độ dài các cạnh $\sum P_i P_{i+1}$ | ✅ Đã có | `computePolygonPerimeter(points)` |
| Đường kính, Chu vi & Diện tích hình tròn | $d = 2R,\; C = 2\pi R,\; S = \pi R^2$ | ✅ Đã có | `getValue(circle, 'diameter' \| 'circumference' \| 'perimeter' \| 'area')`, `computeArea(circle)` |
| Độ dài cung tròn | $l = R\alpha$ ($\alpha$ tính bằng radian) | ✅ Đã có | `getValue(arc, 'length')`, `getValue(sector, 'arcLength')` |
| Diện tích hình quạt tròn | $S_{\text{quạt}} = \frac{1}{2}R^2\alpha$ | ✅ Đã có | `computeArea(sector)` hoặc `getValue(sector, 'area')` |
| Chu vi hình quạt tròn | $C_{\text{quạt}} = 2R + R\alpha$ | ✅ Đã có | `getValue(sector, 'perimeter' \| 'circumference')` |
| Diện tích hình viên phân & hình vành khăn | $S_{\text{viên phân}} = S_{\text{quạt}} - S_{\triangle}$, $S_{\text{vành khăn}} = \pi(R^2-r^2)$ | ✅ Đã có | `computeCircularSegmentArea(...)`, `computeAnnulusArea(...)` |
| Độ dài đường cao ($h_a, h_b, h_c$), trung tuyến ($m_a, m_b, m_c$), phân giác ($l_a, l_b, l_c$) | Các đoạn đặc biệt xuất phát từ đỉnh tam giác | ✅ Đã có | `computeTriangleLengths(tri, 'altitude' \| 'median' \| 'bisector' \| 'external-bisector')` hoặc `getValue(tri, 'ha' \| 'ma' \| 'la' \| ...)` |
| Diện tích & Chu vi các tứ giác đặc biệt (hình thang, hình thoi, hình bình hành, chữ nhật, vuông) | $S = \frac{a+b}{2}h$, $S = \frac{1}{2}d_1 d_2$, ... | ✅ Đã có | `computeQuadrilateralMetrics(kind, spec)` (theo kích thước) hoặc `computePolygonArea` / `computePolygonPerimeter` (theo đỉnh) |
| Diện tích & Chu vi đa giác đều $n$ cạnh nội/ngoại tiếp $(O, R)$ | $S = \frac{n}{2}R^2\sin\frac{2\pi}{n}$, cạnh $2R\sin\frac{\pi}{n}$ | ✅ Đã có | `computeRegularPolygon(sides, { side \| circumradius \| inradius })` |
| Tỉ số lượng giác góc nhọn ($\sin, \cos, \tan, \cot$) | Tính từ góc $\alpha$ hoặc 3 điểm $A-B-C$ | ✅ Đã có | `computeTrigRatios(angle \| A, B, C)` |
| Hệ thức lượng tam giác vuông ($a, b, c, h, b', c', \widehat{B}, \widehat{C}$) | $a^2=b^2+c^2,\; b^2=ab',\; h^2=b'c',\; ah=bc$ | ✅ Đã có | `solveRightTriangle(triangle \| { a, b, c, h, bPrime, cPrime, angleB, angleC })` |
| Độ dài đoạn dây cung cắt bởi đường thẳng và đường tròn | $AB = 2\sqrt{R^2 - d(O, \Delta)^2} = 2R\sin\frac{\alpha}{2}$ | ✅ Đã có | `computeChordLength(circle \| arc \| sector, line \| dist \| angle)` |
| Tỉ số hai đoạn thẳng ($AB / CD$) | Dùng trong định lý Talet, tính chất đường phân giác | ✅ Đã có | `computeSegmentRatio(seg1, seg2)` hoặc `computeSegmentRatio(A, B, C, D)` |
| Tính giá trị biểu thức số học / lượng giác | Biểu thức đại số an toàn với hằng số & biến | ✅ Đã có | `evalExpr(expr, scope)` |

---

## II. Cấp THPT — Giải tích phẳng $Oxy$, Cô-nic, Hình học không gian $Oxyz$ & Cực trị

### 1. Giải tích phẳng ($Oxy$) & Đường Cô-nic
| Đại lượng | Công thức / Mô tả ngắn | Trạng thái | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| Tọa độ điểm ($x, y, z$) & thành phần vectơ ($dx, dy, dz$) | Trích xuất tọa độ thành phần của điểm/vectơ | ✅ Đã có | `getValue(point, 'x' \| 'y' \| 'z')`, `getValue(vec, 'dx' \| 'dy' \| 'dz')` |
| Hệ số góc của đường thẳng (Slope) | $k = -a/b = \tan\alpha$ | ✅ Đã có | `getValue(line, 'slope')` |
| Góc giữa hai vectơ / hai đường thẳng | $\cos\varphi = \frac{\|\vec{u}_1\cdot\vec{u}_2\|}{\|\vec{u}_1\|\|\vec{u}_2\|}$ | ✅ Đã có | `computeAngle(v1, v2)` / `computeAngle(l1, l2)` |
| Bán kính ngoại tiếp ($R$), nội tiếp ($r$), 9 điểm ($R_9$) tam giác | $R = \frac{abc}{4S},\; r = \frac{S}{p},\; R_9 = \frac{R}{2}$ | ✅ Đã có | `getValue(tri, 'circumradius' \| 'inradius' \| 'ninePointRadius')` (2D & 3D) |
| Tâm sai của Cô-nic ($e$) | $e = c/a$ (Elip $e<1$, Parabol $e=1$, Hypebol $e>1$) | ✅ Đã có | `getValue(conic, 'eccentricity')` |
| Bán trục lớn ($a$), bán trục nhỏ ($b$), tiêu cự ($c$ / $f$) | Các thông số chính tắc (hỗ trợ cả phương trình bậc 2 tổng quát) | ✅ Đã có | `getValue(conic, 'semiMajor' \| 'semiMinor' \| 'focalLength')` |
| Diện tích Elip | $S = \pi a b$ | ✅ Đã có | `computeArea(conic)` hoặc `getValue(conic, 'area')` |
| Bán kính qua tiêu của điểm $M$ trên Cô-nic ($MF_1, MF_2$) | Khoảng cách từ điểm $M$ tới các tiêu điểm | ✅ Đã có | `computeFocalRadii(conic, point, { requireOnConic? })` |
| Độ dài dây cung đi qua tiêu / Tham số tiêu (Latus rectum) | $\frac{2b^2}{a}$ (Elip/Hypebol) hoặc $4\|f\| = 2p$ (Parabol) | ✅ Đã có | `getValue(conic, 'latusRectum' \| 'focalParameter')` |
| Khoảng cách từ tâm đến đường chuẩn / đỉnh đến đường chuẩn | $d = a/e = a^2/c$ (Elip/Hypebol) hoặc $\|f\|$ (Parabol) | ✅ Đã có | `getValue(conic, 'directrixDistance')` |
| Góc giữa hai tiệm cận của Hypebol | $\arccos\frac{\|a^2-b^2\|}{a^2+b^2}$ ($\in [0, \pi/2]$) | ✅ Đã có | `getValue(conic, 'asymptoteAngle')` |
| Chu vi Elip | Tích phân Elliptic loại 2 chính xác bằng phương pháp AGM ($4aE(e)$) | ✅ Đã có | `getValue(conic, 'perimeter' \| 'circumference')` |
| Tích vô hướng 2 vectơ trong $Oxy$ ($\vec{u} \cdot \vec{v}$) | $x_1 x_2 + y_1 y_2$ | ✅ Đã có | `computeDotProduct(u, v)` |

### 2. Hình học không gian ($Oxyz$), Khối tròn xoay & Cực trị
| Đại lượng | Công thức / Mô tả ngắn | Trạng thái | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| Khoảng cách 2 điểm, điểm–đường, điểm–mặt phẳng ($Oxyz$) | $d(M, \Delta),\; d(M, (P))$ trong không gian 3D | ✅ Đã có | `computeDistance(A, B \| line3D \| plane)` |
| Khoảng cách 2 đường thẳng chéo nhau / song song ($Oxyz$) | $d(\Delta_1, \Delta_2) = \dfrac{\|[\vec{u}_1, \vec{u}_2]\cdot\overrightarrow{M_1 M_2}\|}{\|[\vec{u}_1, \vec{u}_2]\|}$ | ✅ Đã có | `computeDistance(line3D_1, line3D_2)` |
| Khoảng cách 2 mặt phẳng song song / đường thẳng song song mặt phẳng | $d((P), (Q))$, $d(\Delta, (P))$ | ✅ Đã có | `computeDistance(plane1, plane2)` / `computeDistance(line, plane)` |
| Góc giữa 2 đường, 2 mặt phẳng, đường thẳng và mặt phẳng ($Oxyz$) | $\cos(\Delta_1,\Delta_2),\; \cos((P),(Q)),\; \sin(\Delta,(P))$ | ✅ Đã có | `computeAngle(l1, l2)` / `computeAngle(p1, p2)` / `computeAngle(line, plane)` |
| Bán kính, đường kính, chu vi đường tròn lớn mặt cầu | $R,\; 2R,\; 2\pi R$ | ✅ Đã có | `getValue(sphere, 'radius' \| 'diameter' \| 'circumference')` |
| Diện tích mặt cầu & Thể tích khối cầu | $S = 4\pi R^2,\; V = \frac{4}{3}\pi R^3$ | ✅ Đã có | `getValue(sphere, 'surfaceArea' \| 'volume')` |
| Bán kính đường tròn giao tuyến mặt cầu và mặt phẳng | $r = \sqrt{R^2 - d(I, (P))^2}$ | ✅ Đã có | `computeSphereSectionRadius(sphere, plane)` |
| Độ dài dây cung giao tuyến đường thẳng và mặt cầu | $AB = 2\sqrt{R^2 - d(I, \Delta)^2}$ | ✅ Đã có | `computeChordLength(sphere, line \| distance)` |
| Tích vô hướng ($\vec{u}\cdot\vec{v}$), tích có hướng ($[\vec{u}, \vec{v}]$), tích hỗn tạp ($[\vec{u}, \vec{v}]\cdot\vec{w}$) | Các phép toán vectơ $Oxyz$ | ✅ Đã có | `computeDotProduct(u, v)`, `computeCrossProduct(u, v)`, `computeTripleProduct(u, v, w)` |
| Thể tích tứ diện / hình hộp ($Oxyz$) | $V_{ABCD} = \frac{1}{6}\|[\overrightarrow{AB}, \overrightarrow{AC}]\cdot\overrightarrow{AD}\|$, $V_{\text{hộp}} = \|[\vec{u}, \vec{v}]\cdot\vec{w}\|$ | ✅ Đã có | `computeTetrahedronVolume(A, B, C, D)`, `computeParallelepipedVolume(...)` |
| Diện tích xung quanh, toàn phần & thể tích khối tròn xoay / đa diện | Nón, trụ, nón cụt, cầu, lập phương, hộp chữ nhật, lăng trụ, chóp, tứ diện | ✅ Đã có | `computeSolidMetrics(kind, spec)` (hỗ trợ cả tọa độ 3D `basePoints`/`apex`/`vertices`) |
| Cực trị khoảng cách điểm tới đường tròn, mặt cầu, Cô-nic | $PM_{\min},\; PM_{\max}$ và tọa độ điểm đạt cực trị | ✅ Đã có | `computeDistanceExtrema(point, circle \| sphere \| conic)` |
| Cực trị tổng/hiệu khoảng cách & tâm tỉ cự trên đường thẳng / mặt phẳng | $\min(MA+MB)$, $\max\|MA-MB\|$, $\min\sum w_i MP_i^2$, $\min\|\sum w_i \overrightarrow{MP_i}\|$ | ✅ Đã có | `solveLinePlaneExtrema(line \| plane, points, { objective, weights })` |
| Giá trị cực trị hình học tổng quát (GTLN / GTNN đa biến) | Tối ưu `min` / `max` với `mode` và khởi tạo đa điểm `samples` | ✅ Đã có | `solveOptimization(objective, bounds, { mode?, samples?, ... })` & `computeSweep` |

---

## III. Học sinh giỏi & Olympic Toán — Tam giác học, Phương tích, Nghịch đảo & Bất biến

| Đại lượng | Công thức / Mô tả ngắn | Trạng thái | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| Phương tích của điểm $P$ đối với đường tròn $(O, R)$ | $\mathcal{P}_{P/(O)} = PO^2 - R^2$ | ✅ Đã có | `computePower(P, circle)` |
| Độ dài đoạn tiếp tuyến từ điểm $P$ tới đường tròn $(O, R)$ | $\sqrt{\mathcal{P}_{P/(O)}} = \sqrt{PO^2 - R^2}$ | ✅ Đã có | `computeTangentLength(P, circle)` |
| Hiệu phương tích đối với 2 đường tròn | $\mathcal{P}_{P/(O_1)} - \mathcal{P}_{P/(O_2)} = 2\overline{O_1 O_2}\cdot\overline{HP'}$ | ⚠️ Có gián tiếp | `computePower(P, c1).value - computePower(P, c2).value` |
| Tọa độ tỷ cự chuẩn hóa (Barycentric coordinates) | Bộ $(u, v, w)$ với $u+v+w=1$, $P = uA + vB + wC$ | ✅ Đã có | `toBarycentric(tri, P)` |
| Tọa độ tam tuyến (Trilinear coordinates) | Bộ $(\alpha : \beta : \gamma)$ tỉ lệ khoảng cách có dấu tới 3 cạnh | ⚠️ Có gián tiếp | Chưa có `toTrilinear`, có thể chia kết quả `toBarycentric` cho $(a, b, c)$ từ `computeTriangleSides`; đã có chiều ngược `createPointCoordinates(..., 'trilinear')` |
| Bán kính đường tròn ngoại tiếp ($R$), nội tiếp ($r$), 9 điểm ($R_9 = R/2$) | $R = \frac{abc}{4S},\; r = \frac{S}{p}$ | ✅ Đã có | `getValue(tri, 'circumradius' \| 'inradius' \| 'ninePointRadius')` hoặc `getValue(createSpecialCircle(id, tri, ...), 'radius')` |
| Bán kính các đường tròn bàng tiếp ($r_a, r_b, r_c$) | $r_a = \frac{S}{p-a}$ | ✅ Đã có | `getValue(tri, 'exradiusA' \| 'exradiusB' \| 'exradiusC')` hoặc `getValue(createSpecialCircle(id, tri, 'excircle', { vertex }), 'radius')` |
| Khoảng cách giữa các tâm đặc biệt ($OI, OH, IH, ON, OK, IG...$) | Ví dụ Euler $OI^2 = R^2 - 2Rr$, $OH^2 = 9R^2 - (a^2+b^2+c^2)$ | ⚠️ Có gián tiếp | Dựng tâm bằng `createTriangleCenter` rồi gọi `computeDistance(c1, c2)` |
| Góc Brocard ($\omega$) | $\cot\omega = \cot A + \cot B + \cot C = \frac{a^2+b^2+c^2}{4S}$ | ⚠️ Có gián tiếp | `computeAngle(B, A, createTriangleCenter(..., 'brocard-1'))` hoặc từ `computeTriangleSides` & `computeArea` |
| Số đo góc định hướng modulo $\pi$ / $2\pi$ (Directed Angle) | $\measuredangle(d_1, d_2) \pmod{\pi}$ dùng trong biến hình/tâm đẳng giác | ❌ Chưa có | `computeAngle` luôn trả giá trị không âm $[0, \pi]$ hoặc $[0, \pi/2]$ |
| Diện tích có hướng của tam giác / đa giác (Signed Area) | $S[\triangle ABC] = \frac{1}{2}\det(\overrightarrow{AB}, \overrightarrow{AC})$ (phân biệt chiều quay) | ❌ Chưa có | `computeArea` và `computePolygonArea` đều lấy giá trị tuyệt đối |
| Độ dài đại số (tỉ số đơn có hướng $\overline{PA}/\overline{PB}$) | Tỉ số có dấu phục vụ định lý Menelaus, Ceva, Thales | ❌ Chưa có | `computeDistance` chỉ trả độ dài không âm; mới hỗ trợ chia tỉ số có dấu khi dựng `createDivideSegment` |
| Tỉ số kép của 4 điểm thẳng hàng / đồng viên $(A, B; C, D)$ | $(A, B; C, D) = \dfrac{\overline{CA}}{\overline{CB}} : \dfrac{\overline{DA}}{\overline{DB}}$ | ❌ Chưa có | Mới hỗ trợ dựng điểm liên hợp điều hòa ($=-1$) qua `createConjugatePoint(..., 'harmonic')`, chưa có hàm tính giá trị tỉ số kép |
| Góc giao giữa hai đường tròn cắt nhau | Góc giữa 2 tiếp tuyến tại giao điểm ($\cos\theta = \frac{\|R_1^2+R_2^2-d^2\|}{2R_1 R_2}$) | ❌ Chưa có | Có thể tính gián tiếp qua `intersectCircles` + `computeTangentLines` + `computeAngle` |
| Đường kính đường tròn ngoại tiếp tam giác bàn đạp / tam giác hình chiếu | Dùng trong bất đẳng thức hình học & phép vị tự | ⚠️ Có gián tiếp | Dựng hình chiếu bằng `projectPointOnLine`, tạo tam giác rồi dựng `circumcircle` để lấy `diameter` |
| Bán kính ảnh đường tròn qua phép nghịch đảo / phép vị tự | $R' = \|k\|R$ hoặc $R' = \dfrac{R_{\text{inv}}^2 R}{\|OP^2 - R^2\|}$ | ⚠️ Có gián tiếp | `getValue(invert(c, cInv), 'radius')` hoặc `getValue(homothety(c, O, k), 'radius')` |
| Quỹ tích & khảo sát tham số (Locus & Parameter Sweep) | Lấy mẫu quỹ tích $M(t)$ hoặc bảng biến thiên đại lượng theo $t$ | ✅ Đã có | `computeLocusSamples`, `computeSweep` |
| Bộ kiểm định quan hệ / bất biến định lý hình học | Thẳng hàng, đồng quy, đồng viên, vuông góc, song song, tiếp xúc, bằng nhau | ✅ Đã có | `isCollinear`, `isConcurrent`, `isConcyclic`, `isPerpendicular`, `isParallel`, `isTangent`, `checkValue`, `assertRelation` |

---

## IV. Tổng kết nhanh: Nhóm đại lượng gợi ý ưu tiên bổ sung tiếp

Các nhóm THCS & THPT đã được hoàn thiện; phần còn lại tập trung chủ yếu vào nhóm đại lượng có hướng và xạ ảnh cấp HSG / Olympic Toán:
1. **Nhóm đại lượng có hướng & Xạ ảnh (HSG / Olympic)**:
   - `computeSignedArea(A, B, C)` / `computeSignedPolygonArea(points)` (diện tích có dấu).
   - `computeDirectedAngle(d1, d2)` / `computeDirectedAngle(A, B, C)` (góc định hướng modulo $\pi$ và $2\pi$).
   - `computeCrossRatio(A, B, C, D)` (tỉ số kép của 4 điểm thẳng hàng hoặc 4 điểm đồng viên) và `computeSignedRatio(P, A, B)` ($\overline{PA}/\overline{PB}$).
2. **Tọa độ tam tuyến & góc giao hai đường tròn (HSG / Olympic)**:
   - `toTrilinear(tri, point)` và `computeCircleAngle(c1, c2)`.
