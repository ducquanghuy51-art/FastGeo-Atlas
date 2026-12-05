# Danh mục Điểm, Đường thẳng & Đường tròn quen thuộc (THCS, THPT, HSG & Olympic) — Đối chiếu với `fastgeo`

Tài liệu tổng hợp các đối tượng hình học phẳng kinh điển thường gặp từ bậc THCS, THPT đến các kỳ thi Học sinh giỏi và Olympic Toán, kèm trạng thái hỗ trợ hiện tại trong gói `fastgeo` (`v2.0.0`).

**Quy ước trạng thái:**
- ✅ **Đã có**: `fastgeo` có hàm/tùy chọn công khai trực tiếp.
- ⚠️ **Có gián tiếp**: Có thể lấy trực tiếp từ một thuộc tính của thực thể sẵn có hoặc ghép 1–2 lệnh có sẵn, nhưng chưa có hàm/preset chuyên biệt.
- ❌ **Chưa có**: Chưa có lệnh/preset trực tiếp trong `fastgeo`.

---

## I. Cấp THCS — Hình học phẳng cơ bản & Tam giác, Đường tròn

### 1. Điểm (THCS)
| Đối tượng | Mô tả ngắn | Trạng thái | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| Trung điểm đoạn thẳng | Chia đôi đoạn $AB$ | ✅ Đã có | `createMidpoint(id, A, B)` |
| Điểm chia đoạn theo tỉ số | Chia đoạn $AB$ theo tỉ số $t$ | ✅ Đã có | `createDivideSegment(id, A, B, ratio)` |
| Hình chiếu vuông góc / Chân đường cao | Hạ từ điểm $P$ xuống đường thẳng $d$ | ✅ Đã có | `projectPointOnLine(id, P, line)` |
| Điểm đối xứng qua điểm / đường thẳng | Đối xứng tâm hoặc đối xứng trục | ✅ Đã có | `reflect(point, axisOrCenter)` |
| Trọng tâm tam giác ($G$) | Giao 3 đường trung tuyến | ✅ Đã có | `createTriangleCenter(id, tri, 'centroid')` |
| Trực tâm tam giác ($H$) | Giao 3 đường cao | ✅ Đã có | `createTriangleCenter(id, tri, 'orthocenter')` |
| Tâm đường tròn ngoại tiếp ($O$) | Giao 3 đường trung trực | ✅ Đã có | `createTriangleCenter(id, tri, 'circumcenter')` |
| Tâm đường tròn nội tiếp ($I$) | Giao 3 đường phân giác trong | ✅ Đã có | `createTriangleCenter(id, tri, 'incenter')` |
| Chân đường phân giác trong / ngoài | Giao phân giác tại một đỉnh với cạnh đối diện | ✅ Đã có | `createAngleBisectorFoot(...)` |
| Tiếp điểm đường tròn nội tiếp | 3 tiếp điểm của $(I)$ trên $BC, CA, AB$ | ✅ Đã có | `createTriangleTouchpoint(id, tri, 'incircle', { side })` |
| Tâm đường tròn bàng tiếp ($I_a, I_b, I_c$) | Giao 1 phân giác trong và 2 phân giác ngoài | ✅ Đã có | `createTriangleCenter(id, tri, 'excenter', { vertex })` |
| Giao điểm hai đường thẳng | Giao $d_1 \cap d_2$ | ✅ Đã có | `intersectLines(id, l1, l2, options?)` |
| Giao đường thẳng & đường tròn | Giao $d \cap (O, R)$ | ✅ Đã có | `intersectLineCircle(line, circle, options?)` |
| Giao hai đường tròn | Giao $(O_1, R_1) \cap (O_2, R_2)$ | ✅ Đã có | `intersectCircles(c1, c2, options?)` |
| Tiếp điểm kẻ từ điểm ngoài tới đường tròn | 1 hoặc 2 tiếp điểm của tiếp tuyến từ $P$ tới $(O)$ | ✅ Đã có | `computeTangentPoints(point, circle, options?)` |

### 2. Đường thẳng (THCS)
| Đối tượng | Mô tả ngắn | Trạng thái | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| Đường thẳng / Đoạn thẳng qua 2 điểm | Qua $A, B$ hoặc dạng $ax+by+c=0$ | ✅ Đã có | `createLine(...)` |
| Đường vuông góc qua một điểm | Qua $P$ và $\perp d$ | ✅ Đã có | `createPerpendicularLine(id, line, P)` |
| Đường phân giác trong / ngoài | Tia/đường phân giác $\angle ABC$ | ✅ Đã có | `createAngleBisector(id, A, B, C, { external })` |
| Đường song song qua một điểm | Qua $P$ và $\parallel d$ | ✅ Đã có | `createParallelLine(id, line, P)` |
| Đường trung trực đoạn thẳng | Vuông góc $AB$ tại trung điểm | ✅ Đã có | `createPerpendicularBisector(id, line \| A, B?)` |
| Đường trung tuyến tam giác | Nối đỉnh tới trung điểm cạnh đối diện | ✅ Đã có | `createMedian(id, tri, { vertex, segment? })` |
| Đường cao tam giác | Hạ từ đỉnh vuông góc cạnh đối diện | ✅ Đã có | `createAltitude(id, tri, { vertex, segment? })` |
| Đường trung bình tam giác / hình thang | Nối trung điểm hai cạnh | ✅ Đã có | `createMidsegment(id, tri \| A, B, C, D, opts?)` |
| Tiếp tuyến của đường tròn tại điểm / từ điểm ngoài | Tiếp tuyến tại $T \in (O)$ hoặc qua $P$ ngoài $(O)$ | ✅ Đã có | `computeTangentLines(point, circle, options?)` |

### 3. Đường tròn (THCS)
| Đối tượng | Mô tả ngắn | Trạng thái | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| Đường tròn biết tâm và bán kính / đi qua điểm | $(O, R)$ hoặc $(O; OA)$ | ✅ Đã có | `createCircle(id, center, radius \| throughPoint)` |
| Đường tròn ngoại tiếp tam giác | Qua 3 đỉnh $A, B, C$ | ✅ Đã có | `createSpecialCircle(id, tri, 'circumcircle')` |
| Đường tròn nội tiếp tam giác | Tiếp xúc trong 3 cạnh | ✅ Đã có | `createSpecialCircle(id, tri, 'incircle')` |
| Đường tròn bàng tiếp tam giác | Tiếp xúc 1 cạnh và 2 cạnh kéo dài | ✅ Đã có | `createSpecialCircle(id, tri, 'excircle', { vertex })` |
| Đường tròn đường kính $AB$ | Tâm là trung điểm $AB$, bán kính $AB/2$ | ✅ Đã có | `createCircleDiameter(id, line \| A, B?)` |
| Đường tròn qua 3 điểm (trực tiếp) | Không cần tạo `TriangleEntity` trung gian | ✅ Đã có | `createCircleFromPoints(id, A, B, C)` |

---

## II. Cấp THPT — Hình học giải tích, Phép biến hình & Đường cô-nic

### 1. Điểm (THPT)
| Đối tượng | Mô tả ngắn | Trạng thái | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| Điểm 3D, tọa độ $(x, y, z)$ | Điểm trong không gian $Oxyz$ | ✅ Đã có | `createPoint(id, x, y, z)` |
| Ảnh qua phép biến hình phẳng | Tịnh tiến, quay, đối xứng, vị tự | ✅ Đã có | `translate`, `rotate`, `reflect`, `homothety`, `transformGeo` |
| Điểm từ tọa độ tỷ cự / tam tuyến | Barycentric / Trilinear | ✅ Đã có | `fromBarycentric`, `createPointCoordinates` |
| Hình chiếu điểm lên mặt phẳng ($Oxyz$) | Chân đường vuông góc từ $M$ xuống $(P)$ | ✅ Đã có | `projectPointOnPlane(id, point, plane)` |
| Điểm đối xứng qua mặt phẳng / đường 3D | Phép đối xứng trong $Oxyz$ | ✅ Đã có | `reflect(entity, plane \| line3D \| { point, direction })` |
| Tiêu điểm đường cô-nic | Tiêu điểm $F_1, F_2$ của Elip, Hypebol, Parabol | ✅ Đã có | `computeConicFoci(conic, options?)` |

### 2. Đường thẳng & Mặt phẳng (THPT)
| Đối tượng | Mô tả ngắn | Trạng thái | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| Phương trình tổng quát đường thẳng | $ax + by + c = 0$ | ✅ Đã có | `createLine({ id, a, b, c })` |
| Mặt phẳng trong không gian $Oxyz$ | Qua 3 điểm hoặc vectơ pháp tuyến | ✅ Đã có | `createPlane(...)` |
| Tiếp tuyến chung hai đường tròn | Tiếp tuyến chung ngoài & trong | ✅ Đã có | `computeBitangents(c1, c2)` |
| Đường thẳng trong không gian $Oxyz$ | Dạng tham số / chính tắc 3D | ✅ Đã có | `createLine3D(...)`, `createLine({ id, point, direction })` |
| Giao tuyến hai mặt phẳng | Giao $(P) \cap (Q)$ trong $Oxyz$ | ✅ Đã có | `intersectPlanes(id, plane1, plane2)` |
| Tiệm cận của Hypebol / Đường chuẩn cô-nic | Asymptotes & Directrices | ✅ Đã có | `computeConicAsymptotes`, `computeConicDirectrices` |

### 3. Đường tròn, Mặt cầu & Cô-nic (THPT)
| Đối tượng | Mô tả ngắn | Trạng thái | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| Đường cô-nic (Elip, Hypebol, Parabol) | Khai báo theo bán trục / hệ số bậc 2, tiếp tuyến & kiểm tra tiếp xúc | ✅ Đã có | `createConic(...)`, `computeTangentPoints`, `computeTangentLines`, `isTangent`, `isInside` |
| Mặt cầu trong $Oxyz$ | Tâm-bán kính / đi qua điểm / đường kính $AB$ / ngoại tiếp tứ diện; giao với đường thẳng | ✅ Đã có | `createSphere(...)`, `intersectLineSphere`, `isTangent` |
| Giao tuyến mặt cầu và mặt phẳng | Đường tròn giao tuyến 3D $(H, r)$ trong $Oxyz$ | ✅ Đã có | `intersectSpherePlane(id, sphere, plane, options?)` |

---

## III. Học sinh giỏi & Olympic Toán

### 1. Điểm đặc biệt & Điểm liên hợp (HSG / Olympic)
| Đối tượng | Mô tả ngắn | Trạng thái | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| Tâm đường tròn 9 điểm (Euler $N$ / $E_9$) | Trung điểm $OH$ | ✅ Đã có | `createTriangleCenter(id, tri, 'nine-point')` |
| Điểm đối trung / Điểm Lemoine ($K$) | Giao 3 đường đối trung, $X(6)$ | ✅ Đã có | `createTriangleCenter(id, tri, 'symmedian')` |
| Chân đường đối trung | Giao đường đối trung với cạnh đối diện | ✅ Đã có | `createSymmedianFoot(id, tri, { vertex })` |
| Điểm Gergonne ($Ge$) | Giao các đường nối đỉnh tới tiếp điểm $(I)$, $X(7)$ | ✅ Đã có | `createTriangleCenter(id, tri, 'gergonne')` |
| Điểm Nagel ($Na$) | Giao các đường nối đỉnh tới tiếp điểm $(I_a, I_b, I_c)$, $X(8)$ | ✅ Đã có | `createTriangleCenter(id, tri, 'nagel')` |
| Tiếp điểm đường tròn bàng tiếp | Cả tiếp điểm trên cạnh đối và 2 cạnh kéo dài | ✅ Đã có | `createTriangleTouchpoint(id, tri, 'excircle', { vertex, side })` |
| Điểm liên hợp đẳng giác (Isogonal) | Ảnh đẳng giác của $P$ trong $\triangle ABC$ | ✅ Đã có | `createConjugatePoint(id, { triangle, point }, 'isogonal')` |
| Điểm liên hợp đẳng cự (Isotomic) | Ảnh đẳng cự của $P$ trong $\triangle ABC$ | ✅ Đã có | `createConjugatePoint(id, { triangle, point }, 'isotomic')` |
| Điểm liên hợp điều hòa | Điểm $D$ thỏa $(A, B; C, D) = -1$ | ✅ Đã có | `createConjugatePoint(id, { a, b, c }, 'harmonic')` |
| Cực của đường thẳng đối với đường tròn | Pole của đường thẳng $d$ qua phép cực-đối cực | ✅ Đã có | `createConjugatePoint(id, { circle, line }, 'pole')` |
| Tâm đẳng phương (Radical Center) | Giao 3 trục đẳng phương của 3 đường tròn | ✅ Đã có | `computeRadicalCenter(c1, c2, c3)` |
| Ảnh phép nghịch đảo | Nghịch đảo điểm, đường thẳng, đường tròn qua $(O, R)$ | ✅ Đã có | `invert(entity, circle)` |
| Điểm Feuerbach ($Fe$) | Tiếp điểm $(I)$ và đường tròn 9 điểm, $X(11)$ | ✅ Đã có | `createTriangleCenter(id, tri, 'feuerbach')` |
| Điểm Fermat–Torricelli ($X(13), X(14)$) | Điểm Fermat thứ nhất & thứ hai | ✅ Đã có | `createTriangleCenter(id, tri, 'fermat' \| 'fermat-1' \| 'fermat-2')` |
| Điểm Spieker ($Sp$), Tâm Bevan ($Be$) | Tâm nội tiếp tam giác trung bình / ngoại tiếp $I_aI_bI_c$ | ✅ Đã có | `createTriangleCenter(id, tri, 'spieker' \| 'bevan')` |
| Hai điểm Brocard ($\Omega_1, \Omega_2$) | $\angle \Omega_1 AB = \angle \Omega_1 BC = \angle \Omega_1 CA$ | ✅ Đã có | `createTriangleCenter(id, tri, 'brocard-1' \| 'brocard-2')` |
| Điểm Miquel ($M$) | Tâm đường tròn/điểm đồng quy của tứ giác toàn phần | ✅ Đã có | `createMiquelPoint(id, p1, p2, p3, p4)` hoặc 4 `LineEntity` |
| Điểm chính giữa cung $(O)$ (Arc Midpoint) | Giao phân giác trong/ngoài với $(O)$ (bổ đề Sawayama–Thébault, tâm $I$-bàng tiếp) | ✅ Đã có | `createArcMidpoint(id, tri, { vertex, external })` hoặc `(id, circle, p1, p2, { major })` |
| Tâm vị tự trong & ngoài của 2 đường tròn | Tâm $S_+, S_-$ của $(O_1, R_1)$ và $(O_2, R_2)$ | ✅ Đã có | `createSimilarityCenter(id, c1, c2, { kind: 'external' \| 'internal' })` |
| Điểm trực cực (Orthopole) | Điểm đồng quy của 3 đường thẳng hạ từ hình chiếu các đỉnh | ✅ Đã có | `createOrthopole(id, tri, line)` |
| Điểm Schiffler ($X(21)$), Kosnita ($X(54)$), Steiner, Tarry | Các tâm tam giác nâng cao | ✅ Đã có | `createTriangleCenter(id, tri, 'schiffler' \| 'kosnita' \| 'steiner' \| 'tarry')` |
| Điểm liên hợp đẳng giác dạng Cevian / Cyclocevian | Cyclocevian conjugate của điểm $P$ | ✅ Đã có | `createConjugatePoint(id, { triangle, point }, 'cyclocevian')` |

### 2. Đường thẳng đặc biệt (HSG / Olympic)
| Đối tượng | Mô tả ngắn | Trạng thái | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| Đường thẳng Euler | Đi qua $O, G, N, H$ | ✅ Đã có | `createTheoremLine(id, tri, 'euler')` |
| Đường thẳng Simson | Qua hình chiếu của $P \in (O)$ lên 3 cạnh | ✅ Đã có | `createTheoremLine(id, { triangle, point }, 'simson')` |
| Đường đối cực (Polar Line) | Đường đối cực của $P$ đối với $(O)$ | ✅ Đã có | `createTheoremLine(id, { circle, point }, 'polar')` |
| Trục đẳng phương (Radical Axis) | Quỹ tích điểm có cùng phương tích tới $c_1, c_2$ | ✅ Đã có | `createTheoremLine(id, { c1, c2 }, 'radical-axis')` hoặc `computeRadicalAxis` |
| Đường thẳng Steiner | Ảnh vị tự tâm $H$ tỉ số $2$ của đường thẳng Simson | ✅ Đã có | `createTheoremLine(id, { triangle, point }, 'steiner')` |
| Đường thẳng Newton / Newton–Gauss | Đi qua trung điểm hai đường chéo (và đoạn nối 2 giao điểm đối diện) | ✅ Đã có | `createTheoremLine(id, { quad } \| { lines }, 'newton')` |
| Đường thẳng Pascal / Pappus | Đường thẳng thẳng hàng trong lục giác nội tiếp / 2 bộ 3 điểm | ✅ Đã có | `createTheoremLine(id, { points }, 'pascal')` / `createTheoremLine(id, { line1, line2 }, 'pappus')` |
| Trục Desargues | Trục phối cảnh của hai tam giác phối cảnh | ✅ Đã có | `createTheoremLine(id, { t1, t2 }, 'desargues')` |
| Trục Lemoine (Lemoine Axis) | Đường đối cực tam tuyến của điểm Lemoine $K$ | ✅ Đã có | `createTheoremLine(id, tri, 'lemoine-axis')` |
| Trục trực tâm (Orthic Axis) | Đường thẳng đi qua 3 giao điểm của cạnh tam giác trực tâm và cạnh gốc | ✅ Đã có | `createTheoremLine(id, tri, 'orthic-axis')` |
| Đường thẳng Droz–Farny | Đường thẳng đi qua trực tâm $H$ cắt các cạnh tạo thành 3 đoạn có trung điểm thẳng hàng | ✅ Đã có | `createTheoremLine(id, tri \| { triangle, line?, angle? }, 'droz-farny')` |
| Đường thẳng Monge (Monge's line) | Đường thẳng qua 3 tâm vị tự ngoài của 3 đường tròn | ✅ Đã có | `createTheoremLine(id, { c1, c2, c3 }, 'monge')` |

### 3. Đường tròn đặc biệt (HSG / Olympic)
| Đối tượng | Mô tả ngắn | Trạng thái | Lệnh / Ghi chú trong `fastgeo` |
| :--- | :--- | :---: | :--- |
| Đường tròn 9 điểm (Euler / Feuerbach) | Qua 3 trung điểm cạnh, 3 chân đường cao, 3 trung điểm $HA, HB, HC$ | ✅ Đã có | `createSpecialCircle(id, tri, 'nine-point')` |
| Đường tròn Apollonius | Quỹ tích $M$ sao cho $MA/MB = k \neq 1$ | ✅ Đã có | `createSpecialCircle(id, { a, b, ratio } \| tri, 'apollonius', { vertex })` |
| Đường tròn trực giao | Đường tròn cắt trực giao 2 hoặc 3 đường tròn cho trước | ✅ Đã có | `createSpecialCircle(id, { c1, c2, c3 } \| { c1, c2, point } \| { c1, p1, p2 }, 'orthogonal')` |
| Đường tròn Mixtilinear (nội tiếp & bàng tiếp) | Tiếp xúc 2 cạnh góc và tiếp xúc trong/ngoài với $(O)$ | ✅ Đã có | `createSpecialCircle(id, tri, 'mixtilinear' \| 'mixtilinear-excircle', { vertex })` |
| Đường tròn Spieker | Nội tiếp tam giác trung bình | ✅ Đã có | `createSpecialCircle(id, tri, 'spieker')` |
| Đường tròn Fuhrmann | Có đường kính nối trực tâm $H$ và điểm Nagel $Na$ | ✅ Đã có | `createSpecialCircle(id, tri, 'fuhrmann')` |
| Đường tròn Brocard | Có đường kính $OK$ (nối tâm ngoại tiếp và điểm Lemoine) | ✅ Đã có | `createSpecialCircle(id, tri, 'brocard')` |
| Đường tròn Lemoine thứ nhất & thứ hai | Đường tròn qua 6 điểm cắt của các đường song song / đối song qua $K$ | ✅ Đã có | `createSpecialCircle(id, tri, 'first-lemoine' \| 'second-lemoine')` |
| Đường tròn Tucker & Đường tròn Taylor | Các đường tròn đồng tâm với tâm đường tròn nội tiếp tam giác trung bình / qua 6 hình chiếu | ✅ Đã có | `createSpecialCircle(id, tri, 'tucker', { t })` / `createSpecialCircle(id, tri, 'taylor')` |
| Đường tròn Adams | Đồng tâm $I$, bán kính đi qua 6 giao điểm từ điểm Gergonne | ✅ Đã có | `createSpecialCircle(id, tri, 'adams')` |
| Đường tròn Hagge | Qua $H$ và 3 ảnh đối xứng của giao điểm $AP, BP, CP$ với $(O)$ | ✅ Đã có | `createSpecialCircle(id, { triangle, point }, 'hagge')` |
| Đường tròn ngoại tiếp tam giác bàn đạp (Pedal Circle) | Ngoại tiếp tam giác hình chiếu của $P$ xuống 3 cạnh | ✅ Đã có | `createSpecialCircle(id, { triangle, point }, 'pedal')` |

---

## IV. Tổng kết nhanh: Nhóm lệnh gợi ý ưu tiên bổ sung tiếp

Nếu mở rộng `fastgeo` theo mức độ dùng nhiều nhất trong bài toán THCS/THPT/Olympic:
1. **Nhóm phép giao cơ bản (nền tảng cho hầu hết dựng hình)**: `intersectLines`, `intersectLineCircle`, `intersectCircles`.
2. **Nhóm dựng hình cơ bản THCS/THPT**: `createParallelLine`, `createPerpendicularBisector`, `createTangentLines` (tiếp tuyến từ điểm ngoài tới đường tròn), `createCircleDiameter` / `createCircleFromPoints`.
3. **Nhóm Olympic cốt lõi**:
   - Tâm vị tự trong/ngoài 2 đường tròn (`createSimilarityCenter` / `createHomothetyCenter`).
   - Điểm chính giữa cung trên $(O)$, đường tròn Apollonius, đường tròn Mixtilinear.
   - Mở rộng `TriangleCenterKind` thêm `'excenter'` / `'feuerbach'` / `'fermat'` / `'spieker'` / `'brocard'` và `TheoremLineKind` thêm `'steiner'` / `'newton'` / `'pascal'` / `'orthic-axis'` / `'lemoine-axis'`.
