# Toàn tập Phép Dựng hình, `\GeoSolve` và Danh mục Lệnh `GeoCompute` (`fastgeo.sty`)

- **Ngày tạo:** `2026-12-05`
- **Nguồn dữ liệu:** Trích xuất trực tiếp từ mã nguồn `GeoCompute/src/` và `TeXAtlas/src/data/libraries/geoCompute.ts`
- **Quy mô:** **205 mục công khai** thuộc **21 nhóm chuyên đề** (bao gồm **57 biến thể `type=`** trong `\GeoSolve`).

---

## Phần I — Bảng tra nhanh các Phép dựng hình Kinh điển

| Nhu cầu dựng hình | Lệnh / Cú pháp chuẩn trong `GeoCompute` | Ghi chú |
| :--- | :--- | :--- |
| **Đường thẳng qua điểm $P$ song song với đường thẳng $d$** | `\GeoLine{id=d2, point=P, parallel-to=d}` | Cũng có thể dùng `through=P, parallel-to=d` |
| **Đường thẳng qua điểm $P$ vuông góc với đường thẳng $d$** | `\GeoLine{id=d2, point=P, perp-to=d}` | Hoặc dùng góc nghiêng `angle=`, vector `dir=` / `normal=` |
| **Đường thẳng qua 2 điểm $A, B$** | `\GeoLine{id=d, through={A,B}}` | Hỗ trợ cả 2D và 3D |
| **Đường thẳng từ phương trình / hệ số góc / đoạn chắn** | `\GeoLine{id=d, coeffs={a,b,c}}` hoặc `slope=k, intercept=m` hoặc `intercepts={a,b}` | Hỗ trợ `horizontal=y0`, `vertical=x0` |
| **Trung điểm đoạn $AB$** | `\GeoMidpoint{id=M, points={A,B}}` | Hoặc `\GeoPoint{id=M, type=midpoint, points={A,B}}` |
| **Chia đoạn $AB$ theo tỉ số $k$** | `\GeoDivideSegment{...}` hoặc `\GeoPoint{id=M, type=divide-segment, ...}` | Tạo điểm $M$ thỏa $\overrightarrow{MA} = k\overrightarrow{MB}$ |
| **Hình chiếu vuông góc của điểm $P$ lên $d$ / mặt phẳng $\Pi$** | `\GeoProject{...}` hoặc `\GeoSolve{H}[type=project, point=P, on=d]` | Trả về điểm hình chiếu $H$ |
| **Điểm / hình đối xứng qua điểm, đường thẳng hoặc mặt phẳng** | `\GeoReflect{...}` hoặc `\GeoSolve{P1}[type=reflect, obj=P, wrt=d]` | Hỗ trợ đối xứng tâm, trục, mặt phẳng |
| **Đường phân giác góc / trung trực đoạn thẳng** | `\GeoBisector{...}` hoặc `\GeoSolve{id=b, type=line-bisector, line1=d1, line2=d2}` | Có `type=internal-bisector` / `external-bisector` trong `\GeoLine` |
| **Đường cao, trung tuyến, đường đối trung trong tam giác** | `\GeoAltitude`, `\GeoMedian`, `\GeoSymmedian` hoặc `\GeoLine{type=altitude\|median\|symmedian, triangle=T, vertex=A}` | Gắn trực tiếp với tam giác hoặc 3 đỉnh |
| **Giao điểm (2 đường, đường–tròn, 2 tròn, đường–mặt phẳng, 2 mặt phẳng...)** | `\GeoIntersect{...}` hoặc `\GeoSolve{...}[type=line-line-intersect\|line-circle-intersect\|...]` | Xem đầy đủ 10 kiểu giao điểm ở Phần II |
| **Tiếp tuyến từ điểm đến đường tròn / tiếp tuyến chung 2 đường tròn** | `\GeoTangent{...}` hoặc `\GeoSolve{...}[type=tangent-points\|common-tangent\|parallel-tangents]` | Có tiếp tuyến song song với đường cho trước |
| **Đường tròn ngoại tiếp, nội tiếp, bàng tiếp, Euler, Apollonius, tiếp xúc** | `\GeoCircumcircle`, `\GeoIncircle`, `\GeoExcircle`, `\GeoNinePointCircle`, `\GeoSolve{...}[type=circle-tangent-*]` | Đủ 5 bài toán tiếp xúc PPL, PLL, PPC, LLR, CCC |
| **Phép biến hình (tịnh tiến, quay, vị tự, nghịch đảo, đồng dạng xoắn, xạ ảnh)** | `\GeoTranslate`, `\GeoRotate`, `\GeoHomothety`, `\GeoInversion`, `\GeoSpiral`, `\GeoCrossRatio`, `\GeoHarmonic` | Biến đổi điểm, đường, tròn, tam giác |
| **Mặt phẳng 3D song song / vuông góc / trung trực / tiếp diện mặt cầu** | `\GeoPlane{id=Q, point=P, parallel-to=Pi}` hoặc `perp-to=d` hoặc `perp-bisector={A,B}` hoặc `tangent-to=S, at=M` | Đầy đủ dựng hình không gian 3D |

---

## Phần II — Toàn bộ 57 Phép dựng & Giải toán trong `\GeoSolve` (Nhóm 7–12)

### 7. GeoSolve: Giao điểm 2D & 3D (10 mục)

- **GeoSolve (Tổng quan)** — `\GeoSolve{type=<type>, id=<id>, out=<out>, result=<result>, point-out=<point-out>, points-out=<points-out>, line-out=<line-out>, lines-out=<lines-out>, circle-out=<circle-out>, circles-out=<circles-out>, center-out=<center-out>, radius-out=<radius-out>}`
  - *Mô tả:* Lệnh tổng hợp giải giao điểm, hình chiếu, đối xứng, tiếp tuyến, đo lường và bài toán tam giác theo khóa type=<tên-bộ-giải>. Xem các mục bên dưới cho từng type cụ thể.
  - *Khóa tham số:* `type=<type>`, `id=<id>`, `out=<out>`, `result=<result>`, `point-out=<point-out>`, `points-out=<points-out>`, `line-out=<line-out>`, `lines-out=<lines-out>`, `circle-out=<circle-out>`, `circles-out=<circles-out>`, `center-out=<center-out>`, `radius-out=<radius-out>`
- **GeoSolve: line-line-intersect** — `\GeoSolve{type=line-line-intersect, line1=<line1>, line2=<line2>, lines=<lines>, point-out=<point-out>, id=<id>}`
  - *Mô tả:* Tìm giao điểm của hai đường thẳng 2D hoặc 3D.
  - *Khóa tham số:* `type=<type>`, `line1=<line1>`, `line2=<line2>`, `lines=<lines>`, `point-out=<point-out>`, `id=<id>`
- **GeoSolve: line-plane-intersect** — `\GeoSolve{type=line-plane-intersect, line=<line>, plane=<plane>, point-out=<point-out>, id=<id>}`
  - *Mô tả:* Tìm giao điểm của đường thẳng 3D và mặt phẳng 3D.
  - *Khóa tham số:* `type=<type>`, `line=<line>`, `plane=<plane>`, `point-out=<point-out>`, `id=<id>`
- **GeoSolve: plane-plane-intersect** — `\GeoSolve{type=plane-plane-intersect, plane1=<plane1>, plane2=<plane2>, line-out=<line-out>, id=<id>}`
  - *Mô tả:* Tìm giao tuyến của hai mặt phẳng 3D.
  - *Khóa tham số:* `type=<type>`, `plane1=<plane1>`, `plane2=<plane2>`, `line-out=<line-out>`, `id=<id>`
- **GeoSolve: plane-sphere-intersect** — `\GeoSolve{type=plane-sphere-intersect, plane=<plane>, sphere=<sphere>, center-out=<center-out>, radius-out=<radius-out>}`
  - *Mô tả:* Tìm tâm và bán kính đường tròn giao tuyến giữa mặt phẳng và mặt cầu 3D.
  - *Khóa tham số:* `type=<type>`, `plane=<plane>`, `sphere=<sphere>`, `center-out=<center-out>`, `radius-out=<radius-out>`
- **GeoSolve: line-conic-intersect** — `\GeoSolve{type=line-conic-intersect, line=<line>, conic=<conic>, points-out=<points-out>}`
  - *Mô tả:* Tìm các giao điểm của đường thẳng và đường Conic (Elip/Hypebol/Parabol).
  - *Khóa tham số:* `type=<type>`, `line=<line>`, `conic=<conic>`, `points-out=<points-out>`
- **GeoSolve: line-circle-intersect** — `\GeoSolve{type=line-circle-intersect, line=<line>, line1=<line1>, circle=<circle>, circle1=<circle1>, which=<which>, other-than=<other-than>, filter=<filter>, point-out=<point-out>, points-out=<points-out>, id=<id>}`
  - *Mô tả:* Tìm giao điểm của đường thẳng và đường tròn (hoặc giao điểm thứ hai khác điểm đã biết qua other-than).
  - *Khóa tham số:* `type=<type>`, `line=<line>`, `line1=<line1>`, `circle=<circle>`, `circle1=<circle1>`, `which=<which>`, `other-than=<other-than>`, `filter=<filter>`, `point-out=<point-out>`, `points-out=<points-out>`, `id=<id>`
- **GeoSolve: circle-circle-intersect** — `\GeoSolve{type=circle-circle-intersect, circle=<circle>, circle1=<circle1>, circle2=<circle2>, circles=<circles>, which=<which>, other-than=<other-than>, filter=<filter>, point-out=<point-out>, points-out=<points-out>, id=<id>}`
  - *Mô tả:* Tìm giao điểm của hai đường tròn (hoặc giao điểm thứ hai khác điểm đã biết qua other-than).
  - *Khóa tham số:* `type=<type>`, `circle=<circle>`, `circle1=<circle1>`, `circle2=<circle2>`, `circles=<circles>`, `which=<which>`, `other-than=<other-than>`, `filter=<filter>`, `point-out=<point-out>`, `points-out=<points-out>`, `id=<id>`
- **GeoSolve: segment-segment-intersect** — `\GeoSolve{type=segment-segment-intersect, segment1=<segment1>, segment2=<segment2>, domain=<domain>, point-out=<point-out>, id=<id>}`
  - *Mô tả:* Tìm giao điểm của hai đoạn thẳng (hoặc tia/đường thẳng tùy khóa domain=segment|ray|line).
  - *Khóa tham số:* `type=<type>`, `segment1=<segment1>`, `segment2=<segment2>`, `domain=<domain>`, `point-out=<point-out>`, `id=<id>`
- **GeoSolve: segment-circle-intersect** — `\GeoSolve{type=segment-circle-intersect, segment1=<segment1>, circle=<circle>, domain=<domain>, which=<which>, point-out=<point-out>, points-out=<points-out>, id=<id>}`
  - *Mô tả:* Tìm giao điểm của đoạn thẳng (hoặc tia/đường thẳng qua domain) với đường tròn.
  - *Khóa tham số:* `type=<type>`, `segment1=<segment1>`, `circle=<circle>`, `domain=<domain>`, `which=<which>`, `point-out=<point-out>`, `points-out=<points-out>`, `id=<id>`

### 8. GeoSolve: Chiếu, Đối xứng & Biến hình (8 mục)

- **GeoSolve: project** — `\GeoSolve{type=project, point=<point>, onto=<onto>, point-out=<point-out>, dist-out=<dist-out>, id=<id>}`
  - *Mô tả:* Tìm hình chiếu vuông góc của điểm lên đường thẳng (2D/3D) hoặc mặt phẳng.
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `onto=<onto>`, `point-out=<point-out>`, `dist-out=<dist-out>`, `id=<id>`
- **GeoSolve: reflect** — `\GeoSolve{type=reflect, point=<point>, line=<line>, across=<across>, point-out=<point-out>, line-out=<line-out>, id=<id>}`
  - *Mô tả:* Tìm ảnh đối xứng của điểm (point) hoặc đường thẳng (line) qua điểm/đường thẳng/mặt phẳng (across).
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `line=<line>`, `across=<across>`, `point-out=<point-out>`, `line-out=<line-out>`, `id=<id>`
- **GeoSolve: inversion** — `\GeoSolve{type=inversion, point=<point>, line=<line>, circle=<circle>, circle1=<circle1>, circle2=<circle2>, sphere=<sphere>, of=<of>, wrt=<wrt>, center=<center>, radius=<radius>, power=<power>, point-out=<point-out>, line-out=<line-out>, circle-out=<circle-out>, center-out=<center-out>, radius-out=<radius-out>, id=<id>}`
  - *Mô tả:* Tìm ảnh của điểm, đường thẳng hoặc đường tròn qua phép nghịch đảo.
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `line=<line>`, `circle=<circle>`, `circle1=<circle1>`, `circle2=<circle2>`, `sphere=<sphere>`, `of=<of>`, `wrt=<wrt>`, `center=<center>`, `radius=<radius>`, `power=<power>`, `point-out=<point-out>`, `line-out=<line-out>`, `circle-out=<circle-out>`, `center-out=<center-out>`, `radius-out=<radius-out>`, `id=<id>`
- **GeoSolve: spiral** — `\GeoSolve{type=spiral, point=<point>, line=<line>, circle=<circle>, of=<of>, center=<center>, ratio=<ratio>, angle=<angle>, point-out=<point-out>, line-out=<line-out>, circle-out=<circle-out>, center-out=<center-out>, radius-out=<radius-out>, id=<id>}`
  - *Mô tả:* Tìm ảnh của điểm, đường thẳng hoặc đường tròn qua phép vị tự quay (tâm center, tỉ số ratio, góc angle).
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `line=<line>`, `circle=<circle>`, `of=<of>`, `center=<center>`, `ratio=<ratio>`, `angle=<angle>`, `point-out=<point-out>`, `line-out=<line-out>`, `circle-out=<circle-out>`, `center-out=<center-out>`, `radius-out=<radius-out>`, `id=<id>`
- **GeoSolve: spiral-center** — `\GeoSolve{type=spiral-center, segment1=<segment1>, segment2=<segment2>, point-out=<point-out>, center-out=<center-out>, ratio-out=<ratio-out>, angle-out=<angle-out>, id=<id>}`
  - *Mô tả:* Tìm tâm, tỉ số và góc của phép vị tự quay biến segment1 thành segment2.
  - *Khóa tham số:* `type=<type>`, `segment1=<segment1>`, `segment2=<segment2>`, `point-out=<point-out>`, `center-out=<center-out>`, `ratio-out=<ratio-out>`, `angle-out=<angle-out>`, `id=<id>`
- **GeoSolve: angle-copy** — `\GeoSolve{type=angle-copy, between=<between>, vertex=<vertex>, point=<point>, point-out=<point-out>, id=<id>}`
  - *Mô tả:* Quay điểm point quanh vertex một góc có hướng bằng góc between={X,Y,Z}.
  - *Khóa tham số:* `type=<type>`, `between=<between>`, `vertex=<vertex>`, `point=<point>`, `point-out=<point-out>`, `id=<id>`
- **GeoSolve: skew-lines | common-perpendicular** — `\GeoSolve{type=skew-lines, line1=<line1>, line2=<line2>, dist-out=<dist-out>, foot1-out=<foot1-out>, foot2-out=<foot2-out>, perp-line-out=<perp-line-out>, mid-out=<mid-out>}`
  - *Mô tả:* Tìm khoảng cách, hai chân đường vuông góc chung, đường vuông góc chung và trung điểm của hai đường chéo nhau 3D.
  - *Khóa tham số:* `type=<type>`, `line1=<line1>`, `line2=<line2>`, `dist-out=<dist-out>`, `foot1-out=<foot1-out>`, `foot2-out=<foot2-out>`, `perp-line-out=<perp-line-out>`, `mid-out=<mid-out>`
- **GeoSolve: random-points** — `\GeoSolve{type=random-points, on=<on>, in=<in>, of=<of>, circle=<circle>, sphere=<sphere>, segment1=<segment1>, segment2=<segment2>, center=<center>, radius=<radius>, ratio=<ratio>, angle=<angle>, power=<power>, wrt=<wrt>, count=<count>, prefix=<prefix>, range=<range>, angle-range=<angle-range>, range-x=<range-x>, range-y=<range-y>, range-z=<range-z>, point=<point>, point-out=<point-out>, center-out=<center-out>, ratio-out=<ratio-out>, angle-out=<angle-out>}`
  - *Mô tả:* Sinh count điểm ngẫu nhiên trên/trong đối tượng (on, in, circle, sphere, ...) với tiền tố prefix.
  - *Khóa tham số:* `type=<type>`, `on=<on>`, `in=<in>`, `of=<of>`, `circle=<circle>`, `sphere=<sphere>`, `segment1=<segment1>`, `segment2=<segment2>`, `center=<center>`, `radius=<radius>`, `ratio=<ratio>`, `angle=<angle>`, `power=<power>`, `wrt=<wrt>`, `count=<count>`, `prefix=<prefix>`, `range=<range>`, `angle-range=<angle-range>`, `range-x=<range-x>`, `range-y=<range-y>`, `range-z=<range-z>`, `point=<point>`, `point-out=<point-out>`, `center-out=<center-out>`, `ratio-out=<ratio-out>`, `angle-out=<angle-out>`

### 9. GeoSolve: Tiếp tuyến, Dây cung & Phân giác (9 mục)

- **GeoSolve: tangent-points** — `\GeoSolve{type=tangent-points, point=<point>, circle=<circle>, points-out=<points-out>, lines-out=<lines-out>}`
  - *Mô tả:* Tìm hai tiếp điểm (points-out) và hai đường tiếp tuyến (lines-out) kẻ từ điểm point tới đường tròn circle.
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `circle=<circle>`, `points-out=<points-out>`, `lines-out=<lines-out>`
- **GeoSolve: parallel-tangents** — `\GeoSolve{type=parallel-tangents, line=<line>, circle=<circle>, lines-out=<lines-out>}`
  - *Mô tả:* Tìm hai đường tiếp tuyến với circle cùng song song với đường thẳng line.
  - *Khóa tham số:* `type=<type>`, `line=<line>`, `circle=<circle>`, `lines-out=<lines-out>`
- **GeoSolve: common-tangent** — `\GeoSolve{type=common-tangent, circle1=<circle1>, circle2=<circle2>, circles=<circles>, branch=<branch>, which=<which>, line-out=<line-out>, points-out=<points-out>}`
  - *Mô tả:* Tìm tiếp tuyến chung ngoài/trong (branch=external|internal, which=1|2) của hai đường tròn.
  - *Khóa tham số:* `type=<type>`, `circle1=<circle1>`, `circle2=<circle2>`, `circles=<circles>`, `branch=<branch>`, `which=<which>`, `line-out=<line-out>`, `points-out=<points-out>`
- **GeoSolve: secant** — `\GeoSolve{type=secant, point=<point>, circle=<circle>, angle=<angle>, param=<param>, chord-length=<chord-length>, point-out=<point-out>, points-out=<points-out>, line-out=<line-out>, id=<id>}`
  - *Mô tả:* Dựng cát tuyến đi qua point, cắt circle theo góc angle hoặc tham số param / độ dài dây cung chord-length.
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `circle=<circle>`, `angle=<angle>`, `param=<param>`, `chord-length=<chord-length>`, `point-out=<point-out>`, `points-out=<points-out>`, `line-out=<line-out>`, `id=<id>`
- **GeoSolve: chord-of-contact** — `\GeoSolve{type=chord-of-contact, point=<point>, circle=<circle>, point-out=<point-out>, points-out=<points-out>, line-out=<line-out>}`
  - *Mô tả:* Tìm đường thẳng nối hai tiếp điểm kẻ từ point tới circle.
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `circle=<circle>`, `point-out=<point-out>`, `points-out=<points-out>`, `line-out=<line-out>`
- **GeoSolve: chord-of-length** — `\GeoSolve{type=chord-of-length, point=<point>, line=<line>, circle=<circle>, angle=<angle>, chord-length=<chord-length>, point-out=<point-out>, points-out=<points-out>, line-out=<line-out>}`
  - *Mô tả:* Dựng dây cung của circle có độ dài chord-length đi qua point hoặc theo góc angle / đường thẳng line.
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `line=<line>`, `circle=<circle>`, `angle=<angle>`, `chord-length=<chord-length>`, `point-out=<point-out>`, `points-out=<points-out>`, `line-out=<line-out>`
- **GeoSolve: butterfly-chord** — `\GeoSolve{type=butterfly-chord, point=<point>, circle=<circle>, lines=<lines>, mid=<mid>, which=<which>, point-out=<point-out>, points-out=<points-out>, line-out=<line-out>, id=<id>}`
  - *Mô tả:* Dựng dây cung/điểm đối xứng trong cấu hình định lý con bướm trên đường tròn.
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `circle=<circle>`, `lines=<lines>`, `mid=<mid>`, `which=<which>`, `point-out=<point-out>`, `points-out=<points-out>`, `line-out=<line-out>`, `id=<id>`
- **GeoSolve: arc-midpoint** — `\GeoSolve{type=arc-midpoint, circle=<circle>, from=<from>, to=<to>, ref-point=<ref-point>, which=<which>, point-out=<point-out>, id=<id>}`
  - *Mô tả:* Tìm điểm chính giữa cung từ from đến to trên circle (chọn cung không chứa ref-point hoặc theo which=1|2).
  - *Khóa tham số:* `type=<type>`, `circle=<circle>`, `from=<from>`, `to=<to>`, `ref-point=<ref-point>`, `which=<which>`, `point-out=<point-out>`, `id=<id>`
- **GeoSolve: line-bisector** — `\GeoSolve{type=line-bisector, lines=<lines>, which=<which>, line-out=<line-out>, id=<id>}`
  - *Mô tả:* Tìm đường phân giác thứ nhất hoặc thứ hai (which=1|2) của hai đường thẳng lines={L1,L2}.
  - *Khóa tham số:* `type=<type>`, `lines=<lines>`, `which=<which>`, `line-out=<line-out>`, `id=<id>`

### 10. GeoSolve: Đường tròn Tiếp xúc (Apollonius) (6 mục)

- **GeoSolve: apollonius-circle** — `\GeoSolve{type=apollonius-circle, points=<points>, ratio=<ratio>, triangle=<triangle>, vertex=<vertex>, circle-out=<circle-out>, center-out=<center-out>, radius-out=<radius-out>, id=<id>}`
  - *Mô tả:* Tìm đường tròn Apollonius ứng với hai điểm points={A,B} và tỉ số ratio (hoặc tam giác + đỉnh vertex).
  - *Khóa tham số:* `type=<type>`, `points=<points>`, `ratio=<ratio>`, `triangle=<triangle>`, `vertex=<vertex>`, `circle-out=<circle-out>`, `center-out=<center-out>`, `radius-out=<radius-out>`, `id=<id>`
- **GeoSolve: circle-tangent-ppl** — `\GeoSolve{type=circle-tangent-ppl, points=<points>, line=<line>, solution=<solution>, circle-out=<circle-out>, circles-out=<circles-out>, center-out=<center-out>, radius-out=<radius-out>, touch-out=<touch-out>, id=<id>}`
  - *Mô tả:* Dựng đường tròn đi qua 2 điểm points={A,B} và tiếp xúc đường thẳng line (chọn nghiệm solution=1|2).
  - *Khóa tham số:* `type=<type>`, `points=<points>`, `line=<line>`, `solution=<solution>`, `circle-out=<circle-out>`, `circles-out=<circles-out>`, `center-out=<center-out>`, `radius-out=<radius-out>`, `touch-out=<touch-out>`, `id=<id>`
- **GeoSolve: circle-tangent-pll** — `\GeoSolve{type=circle-tangent-pll, point=<point>, line1=<line1>, line2=<line2>, lines=<lines>, solution=<solution>, circle-out=<circle-out>, center-out=<center-out>, radius-out=<radius-out>, id=<id>}`
  - *Mô tả:* Dựng đường tròn đi qua điểm point và tiếp xúc cả hai đường thẳng line1, line2 (hoặc lines).
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `line1=<line1>`, `line2=<line2>`, `lines=<lines>`, `solution=<solution>`, `circle-out=<circle-out>`, `center-out=<center-out>`, `radius-out=<radius-out>`, `id=<id>`
- **GeoSolve: circle-tangent-ppc** — `\GeoSolve{type=circle-tangent-ppc, points=<points>, circle=<circle>, sphere=<sphere>, solution=<solution>, circle-out=<circle-out>, center-out=<center-out>, radius-out=<radius-out>, touch-out=<touch-out>, id=<id>}`
  - *Mô tả:* Dựng đường tròn đi qua 2 điểm points={A,B} và tiếp xúc đường tròn circle (hoặc sphere).
  - *Khóa tham số:* `type=<type>`, `points=<points>`, `circle=<circle>`, `sphere=<sphere>`, `solution=<solution>`, `circle-out=<circle-out>`, `center-out=<center-out>`, `radius-out=<radius-out>`, `touch-out=<touch-out>`, `id=<id>`
- **GeoSolve: circle-tangent-llr** — `\GeoSolve{type=circle-tangent-llr, line1=<line1>, line2=<line2>, lines=<lines>, radius=<radius>, solution=<solution>, circle-out=<circle-out>, center-out=<center-out>, radius-out=<radius-out>, id=<id>}`
  - *Mô tả:* Dựng đường tròn có bán kính radius cho trước và tiếp xúc hai đường thẳng line1, line2.
  - *Khóa tham số:* `type=<type>`, `line1=<line1>`, `line2=<line2>`, `lines=<lines>`, `radius=<radius>`, `solution=<solution>`, `circle-out=<circle-out>`, `center-out=<center-out>`, `radius-out=<radius-out>`, `id=<id>`
- **GeoSolve: circle-tangent-ccc** — `\GeoSolve{type=circle-tangent-ccc, circle1=<circle1>, circle2=<circle2>, circle3=<circle3>, circles=<circles>, contact=<contact>, mode=<mode>, circle-out=<circle-out>, center-out=<center-out>, radius-out=<radius-out>, id=<id>}`
  - *Mô tả:* Dựng đường tròn tiếp xúc với cả ba đường tròn circle1, circle2, circle3 (hoặc circles), điều khiển tiếp xúc ngoài/trong qua contact và mode.
  - *Khóa tham số:* `type=<type>`, `circle1=<circle1>`, `circle2=<circle2>`, `circle3=<circle3>`, `circles=<circles>`, `contact=<contact>`, `mode=<mode>`, `circle-out=<circle-out>`, `center-out=<center-out>`, `radius-out=<radius-out>`, `id=<id>`

### 11. GeoSolve: Đo lường 2D & 3D (8 mục)

- **GeoSolve: distance** — `\GeoSolve{type=distance, from=<from>, to=<to>, out=<out>, id=<id>}`
  - *Mô tả:* Tính khoảng cách giữa hai đối tượng bất kỳ (điểm–điểm, điểm–đường, điểm–mặt phẳng, hai đường song song).
  - *Khóa tham số:* `type=<type>`, `from=<from>`, `to=<to>`, `out=<out>`, `id=<id>`
- **GeoSolve: angle** — `\GeoSolve{type=angle, between=<between>, out=<out>, cos-out=<cos-out>, sin-out=<sin-out>, id=<id>}`
  - *Mô tả:* Tính số đo góc (độ), cos và sin qua khóa between, out, cos-out, sin-out.
  - *Khóa tham số:* `type=<type>`, `between=<between>`, `out=<out>`, `cos-out=<cos-out>`, `sin-out=<sin-out>`, `id=<id>`
- **GeoSolve: triangle-area** — `\GeoSolve{type=triangle-area, points=<points>, out=<out>, id=<id>}`
  - *Mô tả:* Tính diện tích tam giác từ 3 điểm points={A,B,C}.
  - *Khóa tham số:* `type=<type>`, `points=<points>`, `out=<out>`, `id=<id>`
- **GeoSolve: tetrahedron-volume** — `\GeoSolve{type=tetrahedron-volume, points=<points>, out=<out>, id=<id>}`
  - *Mô tả:* Tính thể tích khối tứ diện từ 4 đỉnh points={A,B,C,D}.
  - *Khóa tham số:* `type=<type>`, `points=<points>`, `out=<out>`, `id=<id>`
- **GeoSolve: area** — `\GeoSolve{type=area, of=<of>, points=<points>, vertices=<vertices>, sphere=<sphere>, signed=<signed>, out=<out>, into=<into>, point-out=<point-out>, id=<id>}`
  - *Mô tả:* Tính diện tích đối tượng 2D (of) hoặc đa giác (points/vertices), có tùy chọn signed=true|false.
  - *Khóa tham số:* `type=<type>`, `of=<of>`, `points=<points>`, `vertices=<vertices>`, `sphere=<sphere>`, `signed=<signed>`, `out=<out>`, `into=<into>`, `point-out=<point-out>`, `id=<id>`
- **GeoSolve: perimeter** — `\GeoSolve{type=perimeter, of=<of>, sphere=<sphere>, out=<out>, into=<into>, id=<id>}`
  - *Mô tả:* Tính chu vi của đường cong kín 2D (of).
  - *Khóa tham số:* `type=<type>`, `of=<of>`, `sphere=<sphere>`, `out=<out>`, `into=<into>`, `id=<id>`
- **GeoSolve: polygon-area** — `\GeoSolve{type=polygon-area, of=<of>, points=<points>, vertices=<vertices>, signed=<signed>, out=<out>, into=<into>, point-out=<point-out>, id=<id>}`
  - *Mô tả:* Tính diện tích đa giác từ danh sách đỉnh points/vertices hoặc đối tượng of.
  - *Khóa tham số:* `type=<type>`, `of=<of>`, `points=<points>`, `vertices=<vertices>`, `signed=<signed>`, `out=<out>`, `into=<into>`, `point-out=<point-out>`, `id=<id>`
- **GeoSolve: power | tangent-length** — `\GeoSolve{type=power, point=<point>, from=<from>, circle=<circle>, circle1=<circle1>, of=<of>, in=<in>, wrt=<wrt>, out=<out>, into=<into>, point-out=<point-out>, power-out=<power-out>, tangent-length=<tangent-length>, id=<id>}`
  - *Mô tả:* Tính phương tích của điểm (point/from) đối với đường tròn (circle/wrt/of) và độ dài đoạn tiếp tuyến.
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `from=<from>`, `circle=<circle>`, `circle1=<circle1>`, `of=<of>`, `in=<in>`, `wrt=<wrt>`, `out=<out>`, `into=<into>`, `point-out=<point-out>`, `power-out=<power-out>`, `tangent-length=<tangent-length>`, `id=<id>`

### 12. GeoSolve: Tam giác Olympiad & Cực – Đối cực (16 mục)

- **GeoSolve: perspective-triangles** — `\GeoSolve{type=perspective-triangles, tri1=<tri1>, tri2=<tri2>, point-out=<point-out>, center-out=<center-out>, line-out=<line-out>, axis-out=<axis-out>}`
  - *Mô tả:* Tìm tâm thấu xạ (center-out/point-out) và trục thấu xạ (axis-out/line-out) của hai tam giác tri1, tri2.
  - *Khóa tham số:* `type=<type>`, `tri1=<tri1>`, `tri2=<tri2>`, `point-out=<point-out>`, `center-out=<center-out>`, `line-out=<line-out>`, `axis-out=<axis-out>`
- **GeoSolve: isogonal-conjugate** — `\GeoSolve{type=isogonal-conjugate, point=<point>, triangle=<triangle>, point-out=<point-out>, id=<id>}`
  - *Mô tả:* Tìm điểm liên hợp đẳng giác của point đối với tam giác triangle.
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `triangle=<triangle>`, `point-out=<point-out>`, `id=<id>`
- **GeoSolve: isotomic-conjugate** — `\GeoSolve{type=isotomic-conjugate, point=<point>, triangle=<triangle>, point-out=<point-out>, id=<id>}`
  - *Mô tả:* Tìm điểm liên hợp đẳng cự của point đối với tam giác triangle.
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `triangle=<triangle>`, `point-out=<point-out>`, `id=<id>`
- **GeoSolve: cyclocevian-conjugate** — `\GeoSolve{type=cyclocevian-conjugate, point=<point>, triangle=<triangle>, point-out=<point-out>, id=<id>}`
  - *Mô tả:* Tìm điểm liên hợp cyclocevian của point đối với tam giác triangle.
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `triangle=<triangle>`, `point-out=<point-out>`, `id=<id>`
- **GeoSolve: isogonal-line** — `\GeoSolve{type=isogonal-line, line=<line>, points=<points>, line-out=<line-out>, id=<id>}`
  - *Mô tả:* Dựng đường thẳng đẳng giác của line qua đỉnh đầu tiên của bộ 3 điểm points={A,B,C}.
  - *Khóa tham số:* `type=<type>`, `line=<line>`, `points=<points>`, `line-out=<line-out>`, `id=<id>`
- **GeoSolve: simson-line** — `\GeoSolve{type=simson-line, point=<point>, triangle=<triangle>, line-out=<line-out>, id=<id>}`
  - *Mô tả:* Dựng đường thẳng Simson ứng với điểm point (trên đường tròn ngoại tiếp) và tam giác triangle.
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `triangle=<triangle>`, `line-out=<line-out>`, `id=<id>`
- **GeoSolve: steiner-line** — `\GeoSolve{type=steiner-line, point=<point>, triangle=<triangle>, line-out=<line-out>, id=<id>}`
  - *Mô tả:* Dựng đường thẳng Steiner ứng với điểm point trên đường tròn ngoại tiếp tam giác triangle.
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `triangle=<triangle>`, `line-out=<line-out>`, `id=<id>`
- **GeoSolve: trilinear-polar** — `\GeoSolve{type=trilinear-polar, point=<point>, triangle=<triangle>, line-out=<line-out>, id=<id>}`
  - *Mô tả:* Dựng đường đối cực tam tuyến (trilinear polar) của điểm point đối với tam giác triangle.
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `triangle=<triangle>`, `line-out=<line-out>`, `id=<id>`
- **GeoSolve: orthic-axis** — `\GeoSolve{type=orthic-axis, triangle=<triangle>, line-out=<line-out>, id=<id>}`
  - *Mô tả:* Dựng trục trực tâm (orthic axis) của tam giác triangle.
  - *Khóa tham số:* `type=<type>`, `triangle=<triangle>`, `line-out=<line-out>`, `id=<id>`
- **GeoSolve: mixtilinear-circle** — `\GeoSolve{type=mixtilinear-circle, triangle=<triangle>, vertex=<vertex>, circle-out=<circle-out>, center-out=<center-out>, radius-out=<radius-out>, point-out=<point-out>, touch-out=<touch-out>, id=<id>}`
  - *Mô tả:* Dựng đường tròn mixtilinear ứng với đỉnh vertex=A|B|C của tam giác triangle.
  - *Khóa tham số:* `type=<type>`, `triangle=<triangle>`, `vertex=<vertex>`, `circle-out=<circle-out>`, `center-out=<center-out>`, `radius-out=<radius-out>`, `point-out=<point-out>`, `touch-out=<touch-out>`, `id=<id>`
- **GeoSolve: polar-line** — `\GeoSolve{type=polar-line, point=<point>, circle=<circle>, sphere=<sphere>, line-out=<line-out>, id=<id>}`
  - *Mô tả:* Dựng đường đối cực của điểm point đối với đường tròn circle (hoặc mặt cầu sphere).
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `circle=<circle>`, `sphere=<sphere>`, `line-out=<line-out>`, `id=<id>`
- **GeoSolve: pole-point** — `\GeoSolve{type=pole-point, line=<line>, line1=<line1>, circle=<circle>, sphere=<sphere>, point-out=<point-out>, id=<id>}`
  - *Mô tả:* Tìm điểm cực của đường thẳng line (hoặc line1) đối với đường tròn circle (hoặc mặt cầu sphere).
  - *Khóa tham số:* `type=<type>`, `line=<line>`, `line1=<line1>`, `circle=<circle>`, `sphere=<sphere>`, `point-out=<point-out>`, `id=<id>`
- **GeoSolve: polar-triangle** — `\GeoSolve{type=polar-triangle, triangle=<triangle>, of=<of>, circle=<circle>, sphere=<sphere>, triangle-out=<triangle-out>}`
  - *Mô tả:* Dựng tam giác đối cực của tam giác triangle (hoặc of) qua đường tròn circle (hoặc sphere).
  - *Khóa tham số:* `type=<type>`, `triangle=<triangle>`, `of=<of>`, `circle=<circle>`, `sphere=<sphere>`, `triangle-out=<triangle-out>`
- **GeoSolve: isodynamic1 | isodynamic2** — `\GeoSolve{type=isodynamic, triangle=<triangle>, point-out=<point-out>, id=<id>}`
  - *Mô tả:* Tìm điểm đẳng động thứ nhất (isodynamic1) hoặc thứ hai (isodynamic2) của tam giác triangle.
  - *Khóa tham số:* `type=<type>`, `triangle=<triangle>`, `point-out=<point-out>`, `id=<id>`
- **GeoSolve: radical-center** — `\GeoSolve{type=radical-center, circle1=<circle1>, circle2=<circle2>, circle3=<circle3>, circles=<circles>, points=<points>, orthogonal-circle=<orthogonal-circle>, circle-out=<circle-out>, point-out=<point-out>, out=<out>, into=<into>, id=<id>}`
  - *Mô tả:* Tìm tâm đẳng phương và đường tròn trực giao (orthogonal-circle) của ba đường tròn circle1, circle2, circle3 (hoặc circles).
  - *Khóa tham số:* `type=<type>`, `circle1=<circle1>`, `circle2=<circle2>`, `circle3=<circle3>`, `circles=<circles>`, `points=<points>`, `orthogonal-circle=<orthogonal-circle>`, `circle-out=<circle-out>`, `point-out=<point-out>`, `out=<out>`, `into=<into>`, `id=<id>`
- **GeoSolve: barycentric-coords | barycentric** — `\GeoSolve{type=barycentric-coords, point=<point>, triangle=<triangle>, of=<of>, in=<in>, coords-out=<coords-out>, out=<out>, into=<into>}`
  - *Mô tả:* Tính bộ tọa độ tỉ cự của điểm point đối với tam giác triangle (hoặc of/in).
  - *Khóa tham số:* `type=<type>`, `point=<point>`, `triangle=<triangle>`, `of=<of>`, `in=<in>`, `coords-out=<coords-out>`, `out=<out>`, `into=<into>`

---

## Phần III — Các khóa & `type=` dựng hình chuyên sâu bên trong `\GeoPoint`, `\GeoLine`, `\GeoCircle`, `\GeoPlane`

Ngoài các lệnh đặt tên riêng, 4 lệnh dựng cơ bản cho phép truyền khóa trực tiếp hoặc `type=...` để dựng nhanh hàng trăm đối tượng đặc biệt:

1. **`\GeoLine` (`fastgeo-line.code.tex`):**
   - *Khóa hình học:* `id`, `type`, `in`, `triangle`, `quad`, `wrt`, `dim`, `through`, `vertices`, `points`, `line1`, `line2`, `point`, `dir`, `normal`, `parallel-to`, `perp-to`, `intersection-of`, `slope`, `intercept`, `coeffs`, `intercepts`, `horizontal`, `vertical`, `angle`.
   - *Các `type=` chuyên sâu:* `line2d`, `line3d`, `altitude`, `median`, `symmedian`, `bisector`, `internal-bisector`, `external-bisector`, `external-bisector-axis`, `splitter`, `cleaver`, `radical-axis`, `euler` (đường thẳng Euler), `simson`, `steiner`, `orthic-axis`, `trilinear-polar`, `polar`, `lemoine-axis`, `newton`, `newton-gauss`, `droz-farny`, `desargues-axis`, `pascal`, `pappus`, `monge-line`, `secant`, `chord-of-contact`, `common-tangent`, `chord-of-length`, `butterfly-chord`, `inversion`, `spiral`.

2. **`\GeoPoint` (`fastgeo-point.code.tex`):**
   - *Các `type=` dựng điểm & tâm đặc biệt:* `midpoint`, `divide-segment`, `vector`, `centroid`, `barycenter`, `barycentric`, `trilinear`, `parallelogram`, `harmonic-conjugate`, `translation`, `rotation`, `homothety`, `homothety-center`, `inversion`, `spiral`, `spiral-center`, `glide-reflection`, `similarity-center`, `intersection`, `projection`, `reflection`, `pole`, `radical-center`, `tangent-contact`, `isogonal`, `isotomic`, `cyclocevian`, `isodynamic1`, `isodynamic2`, `fermat`, `fermat1`, `fermat2`, `feuerbach`, `gergonne`, `nagel`, `miquel`, `schiffler`, `kosnita`, `musselman`, `taylor`, `johnson`, `orthopole`, `terquem-point`, `poncelet`.
   - *Các `type=` sinh điểm ngẫu nhiên:* `random-on-segment`, `random-on-line`, `random-on-circle`, `random-in-circle`, `random-on-triangle`, `random-in-triangle`, `random-on-arc`, `random-on-conic`, `random-in-conic`, `random-in-box`, `random-on-sphere`, `random-in-sphere`.

3. **`\GeoCircle` (`fastgeo-circle.code.tex`):**
   - *Khóa hình học:* `id`, `type`, `in`, `triangle`, `vertex`, `center`, `center-pt`, `radius`, `r`, `diameter`, `through`, `pass`, `points`, `tangent-to`, `coeffs`, `center-on`, `concentric-to`, `line`, `lines`, `circle`, `circles`, `point`, `cevian-point`, `ratio`, `contact`, `solution`, `wrt`, `angle`, `power`, `lambda`.
   - *Các `type=` chuyên sâu:* `apollonius`, `ppl`, `pll`, `ppc`, `llr`, `ccc`, `mixtilinear`, `ex-mixtilinear`, `spieker`, `brocard`, `taylor`, `hagge`, `terquem-circle`, `coaxial`, `orthogonal`, `inversion`, `spiral`.

4. **`\GeoPlane` (`fastgeo-plane.code.tex`):**
   - *Khóa hình học 3D:* `id`, `through`, `point`, `normal`, `dir1`, `dir2`, `perp-bisector` (mặt phẳng trung trực), `tangent-to`, `at`, `parallel-to`, `perp-to`, `coeffs`, `intercepts`, `special` (`xy`, `yz`, `zx`), `line`, `lines`, `parallel-lines`, `bisector`, `bisector-sign`, `radical-plane`.

---

## Phần IV — Danh mục Toàn bộ 21 Nhóm Lệnh Công khai của `GeoCompute`

### 1. Cấu hình, Phiên bản & Phạm vi (10 lệnh)

- **\GeoVersion** — `\GeoVersion`: Trả về phiên bản package dưới dạng văn bản có thể khai triển.
- **\GeoVersionDate** — `\GeoVersionDate`: Trả về ngày phát hành theo dạng yyyy/mm/dd; có thể khai triển.
- **\GeoRequireVersion** — `\GeoRequireVersion{<id/arg>}`: Gói giao diện gọi lệnh này ngay sau \RequirePackage{fastgeo}: một lỗi khi bản fastgeo đang nạp cũ hơn bản yêu cầu; im lặng nếu bằng hoặc mới hơn.
- **\GeoSetup** — `\GeoSetup{<id/arg>}`: Thiết lập chính sách báo lỗi, ghi đè ID, dung sai và chế độ tương thích.
- **\GeoSetupPush** — `\GeoSetupPush`: Lưu các giá trị thiết lập hiện hành của \GeoSetup vào ngăn xếp (on-error, overwrite, legacy-zero, tol, assert-legacy, snap-zero, surd-search, triangle-objects, compat).
- **\GeoSetupPop** — `\GeoSetupPop`: Khôi phục bộ giá trị thiết lập đã lưu gần nhất bởi \GeoSetupPush.
- **\GeoSetSeed** — `\GeoSetSeed{<id/arg>}`: Đặt hạt giống số nguyên cho bộ sinh điểm ngẫu nhiên để tái lập cấu hình.
- **\GeoClearWorkspace** — `\GeoClearWorkspace`: Quên toàn bộ đối tượng đã đăng ký trong workspace.
- **\GeoScopeBegin** — `\GeoScopeBegin`: Ghi mốc đối tượng hiện tại để các đối tượng tạo sau mốc được quên khi kết thúc scope.
- **\GeoScopeEnd** — `\GeoScopeEnd`: Đóng scope trong cùng và quên các đối tượng tạo sau mốc tương ứng; không khôi phục giá trị cũ của ID bị ghi đè.

### 2. Khởi tạo Đối tượng Cơ bản (14 lệnh)

- **\GeoCircle** — `\GeoCircle{<id/arg>}`: Tạo đường tròn 2D từ tâm, bán kính, đường kính, các điểm đi qua hoặc một phép dựng đường tròn chuyên biệt.
- **\GeoSphere** — `\GeoSphere{<id/arg>}`: Tạo mặt cầu 3D; dùng chung họ khóa fastgeo/hypersphere với đường tròn.
- **\GeoConic** — `\GeoConic{<id/arg>}`: Tạo conic dạng ellipse, hyperbola hoặc parabola, từ tham số hình học, phương trình hoặc năm điểm.
- **\GeoEllipse** — `\GeoEllipse{<id/arg>}`: Gọi bộ dựng conic với type=ellipse; có thể đặt tâm và bán trục hoặc hai tiêu điểm và tổng khoảng cách.
- **\GeoHyperbola** — `\GeoHyperbola{<id/arg>}`: Gọi bộ dựng conic với type=hyperbola; có thể dùng tâm và bán trục hoặc tiêu điểm và hiệu khoảng cách.
- **\GeoParabola** — `\GeoParabola{<id/arg>}`: Gọi bộ dựng conic với type=parabola.
- **\GeoArc** — `\GeoArc{<id/arg>}`: Tạo cung tròn từ đường tròn hoặc tâm–bán kính và hai góc, hay từ các điểm/điều kiện dây cung.
- **\GeoSector** — `\GeoSector{<id/arg>}`: Tạo miền quạt tròn, viên phân hoặc vành khăn theo type=sector, segment, annulus.
- **\GeoLine** — `\GeoLine{<id/arg>}`: Tạo đường thẳng 2D/3D từ các điểm, phương trình, vector, điều kiện vuông góc/song song hoặc phép dựng chuyên biệt.
- **\GeoPlane** — `\GeoPlane{<id/arg>}`: Tạo mặt phẳng 3D theo phương trình, điểm và pháp tuyến, ba điểm hoặc quan hệ với các đối tượng khác.
- **\GeoPoint** — `\GeoPoint{<id/arg>}`: Tạo điểm 2D/3D từ tọa độ, phép dựng, phép biến hình hoặc bộ sinh ngẫu nhiên.
- **\GeoVector** — `\GeoVector{<id/arg>}`: Tạo vector bằng cách gọi bộ dựng điểm với type=vector.
- **\GeoTriangle** — `\GeoTriangle{<id/arg>}`: Tạo tam giác từ ba điểm, tính các đại lượng và tạo các đối tượng con theo mức chi tiết.
- **\GeoRealize** — `\GeoRealize{<id/arg>}`: Dựng ngay các đối tượng con chưa có của tam giác lean.

### 3. Dựng hình Cơ bản & Tam giác THPT (9 lệnh)

- **\GeoMidpoint** — `\GeoMidpoint`: Dựng trung điểm của hai điểm bằng dạng vị trí hoặc dạng key–value.
- **\GeoPointReflect** — `\GeoPointReflect`: Dạng vị trí của phép phản xạ: Q là ảnh của P qua đối tượng across, có thể là điểm, đường hoặc mặt phẳng.
- **\GeoPerpendicularLineFromPoints** — `\GeoPerpendicularLineFromPoints`: Dựng đường thẳng phẳng qua P và vuông góc với đường AB.
- **\GeoCircumcenterFromPoints** — `\GeoCircumcenterFromPoints`: Dựng tâm ngoại tiếp từ ba điểm, tùy chọn lưu bán kính vào một scalar.
- **\GeoOrthocenter** — `\GeoOrthocenter`: Dựng trực tâm của tam giác có ba đỉnh cho trước.
- **\GeoAngleBisector** — `\GeoAngleBisector`: Dựng đường phân giác trong tại điểm đầu tiên A của góc $BAC$.
- **\GeoAngleBisectorEx** — `\GeoAngleBisectorEx`: Dựng đường phân giác ngoài tại A.
- **\GeoIncenterAndContacts** — `\GeoIncenterAndContacts`: Dựng tâm nội tiếp và ba tiếp điểm trên các cạnh BC, CA, AB theo thứ tự.
- **\GeoDivideSegment** — `\GeoDivideSegment{<id/arg>}`: Dựng điểm P=(A-rB)/(1-r) theo tỉ số đại số r.

### 4. Hình học Tam giác & Olympiad (22 lệnh)

- **\GeoPointBarycentric** — `\GeoPointBarycentric{<id/arg>}`: Dựng điểm theo ba trọng số barycentric đối với ba đỉnh tam giác.
- **\GeoPointTrilinear** — `\GeoPointTrilinear{<id/arg>}`: Dựng điểm theo tọa độ tam tuyến x:y:z, tương đương trọng số barycentric ax:by:cz.
- **\GeoToBarycentric** — `\GeoToBarycentric{<id/arg>}`: Chuyển một điểm sang ba tọa độ trọng tâm chuẩn hóa có tổng bằng 1 và lưu vào ba scalar.
- **\GeoLemoineAxis** — `\GeoLemoineAxis{<id/arg>}`: Dựng trục Lemoine bằng các giao điểm của tiếp tuyến tại đỉnh với đường cạnh đối diện.
- **\GeoNewtonLine** — `\GeoNewtonLine{<id/arg>}`: Dựng đường Newton–Gauss của tứ giác toàn phần qua trung điểm các đường chéo.
- **\GeoDrozFarnyLine** — `\GeoDrozFarnyLine{<id/arg>}`: Dựng đường Droz–Farny từ hai đường vuông góc qua trực tâm. Hướng đường đầu được chọn bằng angle hoặc line.
- **\GeoOrthopole** — `\GeoOrthopole{<id/arg>}`: Dựng cực trực giao của một đường thẳng đối với tam giác bằng các hình chiếu của ba đỉnh và các đường vuông góc tương ứng.
- **\GeoMiquelPoint** — `\GeoMiquelPoint{<id/arg>}`: Dựng điểm Miquel của bốn đường thẳng ở vị trí tổng quát, là điểm chung của các đường tròn ngoại tiếp tam giác tạo bởi chúng.
- **\GeoSchifflerPoint** — `\GeoSchifflerPoint{<id/arg>}`: Dựng điểm Schiffler của tam giác, nơi đồng quy các đường Euler của ABC, IBC, ICA, IAB với I là tâm nội tiếp.
- **\GeoExMixtilinearCircle** — `\GeoExMixtilinearCircle{<id/arg>}`: Dựng đường tròn mixtilinear bàng tiếp tại đỉnh chọn của tam giác, tiếp xúc với hai đường cạnh và tiếp xúc ngoài đường tròn ngoại tiếp.
- **\GeoHaggeCircle** — `\GeoHaggeCircle{<id/arg>}`: Dựng đường tròn Hagge của điểm P đối với tam giác.
- **\GeoTerquemCircle** — `\GeoTerquemCircle{<id/arg>}`: Dựng đường tròn đi qua ba chân cevian của điểm P đối với tam giác.
- **\GeoTerquemPoint** — `\GeoTerquemPoint{<id/arg>}`: Dựng điểm Terquem từ các giao điểm thứ hai của đường tròn cevian với ba đường cạnh.
- **\GeoTerquemPoints** — `\GeoTerquemPoints{<id/arg>}`: Tên đồng nghĩa của GeoTerquemPoint; lệnh tạo một điểm, không phải một cặp điểm.
- **\GeoGergonnePoint** — `\GeoGergonnePoint{<id/arg>}`: Dựng điểm Gergonne của tam giác: giao ba đường nối đỉnh với tiếp điểm nội tiếp trên cạnh đối diện.
- **\GeoNagelPoint** — `\GeoNagelPoint{<id/arg>}`: Dựng điểm Nagel của tam giác, có tọa độ trọng tâm (s-a:s-b:s-c).
- **\GeoSimsonLine** — `\GeoSimsonLine{<id/arg>}`: Dựng đường qua các chân chiếu của P lên ba đường cạnh tam giác.
- **\GeoSteinerLine** — `\GeoSteinerLine{<id/arg>}`: Dựng đường qua các ảnh phản xạ của P trên ba đường cạnh khi P thuộc đường tròn ngoại tiếp.
- **\GeoDesarguesAxis** — `\GeoDesarguesAxis{<id/arg>}`: Dựng trục Desargues của hai tam giác phối cảnh, chứa các giao điểm của những cặp cạnh tương ứng.
- **\GeoPascalLine** — `\GeoPascalLine{<id/arg>}`: Dựng đường Pascal của sáu điểm trên conic theo thứ tự lục giác.
- **\GeoPappusLine** — `\GeoPappusLine`: Dựng đường Pappus của hai bộ ba điểm thẳng hàng.
- **\GeoMongeLine** — `\GeoMongeLine{<id/arg>}`: Dựng đường Monge qua ba tâm vị tự ngoài của ba cặp đường tròn.

### 5. Phép Biến hình & Xạ ảnh (16 lệnh)

- **\GeoHarmonicConjugate** — `\GeoHarmonicConjugate{<id/arg>}`: Dựng điểm D liên hợp điều hòa với C đối với A và B, thỏa tỉ số kép (A,B;C,D)=-1.
- **\GeoHarmonicPoint** — `\GeoHarmonicPoint{<id/arg>}`: Tên đồng nghĩa của GeoHarmonicConjugate.
- **\GeoPolarLine** — `\GeoPolarLine{<id/arg>}`: Dựng đường đối cực của điểm đối với đường tròn.
- **\GeoPolePoint** — `\GeoPolePoint{<id/arg>}`: Dựng điểm cực của đường thẳng đối với đường tròn.
- **\GeoHomothetyCenter** — `\GeoHomothetyCenter{<id/arg>}`: Dựng tâm vị tự ngoài hoặc trong của hai đường tròn theo branch=external hoặc internal.
- **\GeoHomotheticCenter** — `\GeoHomotheticCenter{<id/arg>}`: Tên đồng nghĩa của GeoHomothetyCenter.
- **\GeoSpiralCenter** — `\GeoSpiralCenter{<id/arg>}`: Dựng tâm đồng dạng thuận ánh xạ đầu mút của đoạn thứ nhất sang đầu mút tương ứng của đoạn thứ hai.
- **\GeoSimilarityCenter** — `\GeoSimilarityCenter{<id/arg>}`: Tên đồng nghĩa của GeoSpiralCenter.
- **\GeoTranslation** — `\GeoTranslation{<id/arg>}`: Tạo ảnh của điểm, đường thẳng phẳng hoặc đường tròn phẳng qua phép tịnh tiến theo vector cho trước.
- **\GeoPointReflection** — `\GeoPointReflection{<id/arg>}`: Tên đồng nghĩa 100% của \GeoPointReflection; hỗ trợ đối xứng trục/tâm/mặt phẳng (điểm) cho point, line, circle, object.
- **\GeoReflection** — `\GeoReflection{<id/arg>}`: Tên đồng nghĩa 100% của \GeoPointReflection; hỗ trợ đối xứng trục/tâm/mặt phẳng (điểm) cho point, line, circle, object.
- **\GeoHomothety** — `\GeoHomothety{<id/arg>}`: Tạo ảnh P' = O + k(P-O) của điểm, đường thẳng phẳng hoặc đường tròn phẳng qua phép vị tự tâm O, tỉ số k.
- **\GeoRotation** — `\GeoRotation{<id/arg>}`: Quay điểm (2D hoặc 3D quanh axis=), đường thẳng phẳng hoặc đường tròn phẳng một góc angle (độ, ngược chiều kim đồng hồ) quanh center.
- **\GeoGlideReflection** — `\GeoGlideReflection{<id/arg>}`: Phản xạ đối tượng (point, line, circle, object) qua đường (across=/axis=) rồi tịnh tiến theo thành phần vector song song với đường đó.
- **\GeoSpiral** — `\GeoSpiral{<id/arg>}`: Thực hiện phép vị tự quay (spiral similarity) tâm center, góc angle, tỉ số ratio cho point, line, circle, object trong mặt phẳng 2D.
- **\GeoInversion** — `\GeoInversion{<id/arg>}`: Tạo ảnh nghịch đảo của điểm, đường thẳng phẳng hoặc đường tròn phẳng (object=) qua đường tròn (circle=) hoặc mặt cầu (điểm 3D).

### 6. Đo lường, Tối ưu & Quét Tham số (7 lệnh)

- **\GeoDistanceVal** — `\GeoDistanceVal{<id/arg>}{<arg2>}`: Expandable: trả về giá trị số học khoảng cách giữa hai điểm A, B (hoặc nan nếu chưa tồn tại)
- **\GeoOptimize** — `\GeoOptimize{<id/arg>}{<arg2>}`: Lấy mẫu đại lượng target theo tham số rồi tinh chỉnh quanh mẫu tốt nhất bằng tìm kiếm tỉ lệ vàng.
- **\GeoLocusPlot** — `\GeoLocusPlot`: Chạy thân mã qua các giá trị tham số và nối các vị trí của điểm thành quỹ tích TikZ.
- **\GeoSweep** — `\GeoSweep{<id/arg>}{<arg2>}`: Lặp thân mã với các giá trị từ from đến to theo bước step. Điểm cuối được chạy khi rơi trên lưới bước quét.
- **\GeoPolygonArea** — `\GeoPolygonArea{<id/arg>}`: Tính trị tuyệt đối diện tích đa giác phẳng theo công thức dây giày.
- **\GeoPower** — `\GeoPower{<id/arg>}`: Tính phương tích của điểm P đối với đường tròn (O,r): \
- **\GeoTangentLength** — `\GeoTangentLength{<id/arg>}`: Tính độ dài tiếp tuyến từ điểm tới đường tròn. Điểm trong đường tròn cho kết quả nan theo mặc định.

### 7. GeoSolve: Giao điểm 2D & 3D (10 lệnh)

- **GeoSolve (Tổng quan)** — `\GeoSolve{type=<type>, id=<id>, out=<out>, result=<result>, point-out=<point-out>, points-out=<points-out>, line-out=<line-out>, lines-out=<lines-out>, circle-out=<circle-out>, circles-out=<circles-out>, center-out=<center-out>, radius-out=<radius-out>}`: Lệnh tổng hợp giải giao điểm, hình chiếu, đối xứng, tiếp tuyến, đo lường và bài toán tam giác theo khóa type=<tên-bộ-giải>. Xem các mục bên dưới cho từng type cụ thể.
- **GeoSolve: line-line-intersect** — `\GeoSolve{type=line-line-intersect, line1=<line1>, line2=<line2>, lines=<lines>, point-out=<point-out>, id=<id>}`: Tìm giao điểm của hai đường thẳng 2D hoặc 3D.
- **GeoSolve: line-plane-intersect** — `\GeoSolve{type=line-plane-intersect, line=<line>, plane=<plane>, point-out=<point-out>, id=<id>}`: Tìm giao điểm của đường thẳng 3D và mặt phẳng 3D.
- **GeoSolve: plane-plane-intersect** — `\GeoSolve{type=plane-plane-intersect, plane1=<plane1>, plane2=<plane2>, line-out=<line-out>, id=<id>}`: Tìm giao tuyến của hai mặt phẳng 3D.
- **GeoSolve: plane-sphere-intersect** — `\GeoSolve{type=plane-sphere-intersect, plane=<plane>, sphere=<sphere>, center-out=<center-out>, radius-out=<radius-out>}`: Tìm tâm và bán kính đường tròn giao tuyến giữa mặt phẳng và mặt cầu 3D.
- **GeoSolve: line-conic-intersect** — `\GeoSolve{type=line-conic-intersect, line=<line>, conic=<conic>, points-out=<points-out>}`: Tìm các giao điểm của đường thẳng và đường Conic (Elip/Hypebol/Parabol).
- **GeoSolve: line-circle-intersect** — `\GeoSolve{type=line-circle-intersect, line=<line>, line1=<line1>, circle=<circle>, circle1=<circle1>, which=<which>, other-than=<other-than>, filter=<filter>, point-out=<point-out>, points-out=<points-out>, id=<id>}`: Tìm giao điểm của đường thẳng và đường tròn (hoặc giao điểm thứ hai khác điểm đã biết qua other-than).
- **GeoSolve: circle-circle-intersect** — `\GeoSolve{type=circle-circle-intersect, circle=<circle>, circle1=<circle1>, circle2=<circle2>, circles=<circles>, which=<which>, other-than=<other-than>, filter=<filter>, point-out=<point-out>, points-out=<points-out>, id=<id>}`: Tìm giao điểm của hai đường tròn (hoặc giao điểm thứ hai khác điểm đã biết qua other-than).
- **GeoSolve: segment-segment-intersect** — `\GeoSolve{type=segment-segment-intersect, segment1=<segment1>, segment2=<segment2>, domain=<domain>, point-out=<point-out>, id=<id>}`: Tìm giao điểm của hai đoạn thẳng (hoặc tia/đường thẳng tùy khóa domain=segment|ray|line).
- **GeoSolve: segment-circle-intersect** — `\GeoSolve{type=segment-circle-intersect, segment1=<segment1>, circle=<circle>, domain=<domain>, which=<which>, point-out=<point-out>, points-out=<points-out>, id=<id>}`: Tìm giao điểm của đoạn thẳng (hoặc tia/đường thẳng qua domain) với đường tròn.

### 8. GeoSolve: Chiếu, Đối xứng & Biến hình (8 lệnh)

- **GeoSolve: project** — `\GeoSolve{type=project, point=<point>, onto=<onto>, point-out=<point-out>, dist-out=<dist-out>, id=<id>}`: Tìm hình chiếu vuông góc của điểm lên đường thẳng (2D/3D) hoặc mặt phẳng.
- **GeoSolve: reflect** — `\GeoSolve{type=reflect, point=<point>, line=<line>, across=<across>, point-out=<point-out>, line-out=<line-out>, id=<id>}`: Tìm ảnh đối xứng của điểm (point) hoặc đường thẳng (line) qua điểm/đường thẳng/mặt phẳng (across).
- **GeoSolve: inversion** — `\GeoSolve{type=inversion, point=<point>, line=<line>, circle=<circle>, circle1=<circle1>, circle2=<circle2>, sphere=<sphere>, of=<of>, wrt=<wrt>, center=<center>, radius=<radius>, power=<power>, point-out=<point-out>, line-out=<line-out>, circle-out=<circle-out>, center-out=<center-out>, radius-out=<radius-out>, id=<id>}`: Tìm ảnh của điểm, đường thẳng hoặc đường tròn qua phép nghịch đảo.
- **GeoSolve: spiral** — `\GeoSolve{type=spiral, point=<point>, line=<line>, circle=<circle>, of=<of>, center=<center>, ratio=<ratio>, angle=<angle>, point-out=<point-out>, line-out=<line-out>, circle-out=<circle-out>, center-out=<center-out>, radius-out=<radius-out>, id=<id>}`: Tìm ảnh của điểm, đường thẳng hoặc đường tròn qua phép vị tự quay (tâm center, tỉ số ratio, góc angle).
- **GeoSolve: spiral-center** — `\GeoSolve{type=spiral-center, segment1=<segment1>, segment2=<segment2>, point-out=<point-out>, center-out=<center-out>, ratio-out=<ratio-out>, angle-out=<angle-out>, id=<id>}`: Tìm tâm, tỉ số và góc của phép vị tự quay biến segment1 thành segment2.
- **GeoSolve: angle-copy** — `\GeoSolve{type=angle-copy, between=<between>, vertex=<vertex>, point=<point>, point-out=<point-out>, id=<id>}`: Quay điểm point quanh vertex một góc có hướng bằng góc between={X,Y,Z}.
- **GeoSolve: skew-lines | common-perpendicular** — `\GeoSolve{type=skew-lines, line1=<line1>, line2=<line2>, dist-out=<dist-out>, foot1-out=<foot1-out>, foot2-out=<foot2-out>, perp-line-out=<perp-line-out>, mid-out=<mid-out>}`: Tìm khoảng cách, hai chân đường vuông góc chung, đường vuông góc chung và trung điểm của hai đường chéo nhau 3D.
- **GeoSolve: random-points** — `\GeoSolve{type=random-points, on=<on>, in=<in>, of=<of>, circle=<circle>, sphere=<sphere>, segment1=<segment1>, segment2=<segment2>, center=<center>, radius=<radius>, ratio=<ratio>, angle=<angle>, power=<power>, wrt=<wrt>, count=<count>, prefix=<prefix>, range=<range>, angle-range=<angle-range>, range-x=<range-x>, range-y=<range-y>, range-z=<range-z>, point=<point>, point-out=<point-out>, center-out=<center-out>, ratio-out=<ratio-out>, angle-out=<angle-out>}`: Sinh count điểm ngẫu nhiên trên/trong đối tượng (on, in, circle, sphere, ...) với tiền tố prefix.

### 9. GeoSolve: Tiếp tuyến, Dây cung & Phân giác (9 lệnh)

- **GeoSolve: tangent-points** — `\GeoSolve{type=tangent-points, point=<point>, circle=<circle>, points-out=<points-out>, lines-out=<lines-out>}`: Tìm hai tiếp điểm (points-out) và hai đường tiếp tuyến (lines-out) kẻ từ điểm point tới đường tròn circle.
- **GeoSolve: parallel-tangents** — `\GeoSolve{type=parallel-tangents, line=<line>, circle=<circle>, lines-out=<lines-out>}`: Tìm hai đường tiếp tuyến với circle cùng song song với đường thẳng line.
- **GeoSolve: common-tangent** — `\GeoSolve{type=common-tangent, circle1=<circle1>, circle2=<circle2>, circles=<circles>, branch=<branch>, which=<which>, line-out=<line-out>, points-out=<points-out>}`: Tìm tiếp tuyến chung ngoài/trong (branch=external|internal, which=1|2) của hai đường tròn.
- **GeoSolve: secant** — `\GeoSolve{type=secant, point=<point>, circle=<circle>, angle=<angle>, param=<param>, chord-length=<chord-length>, point-out=<point-out>, points-out=<points-out>, line-out=<line-out>, id=<id>}`: Dựng cát tuyến đi qua point, cắt circle theo góc angle hoặc tham số param / độ dài dây cung chord-length.
- **GeoSolve: chord-of-contact** — `\GeoSolve{type=chord-of-contact, point=<point>, circle=<circle>, point-out=<point-out>, points-out=<points-out>, line-out=<line-out>}`: Tìm đường thẳng nối hai tiếp điểm kẻ từ point tới circle.
- **GeoSolve: chord-of-length** — `\GeoSolve{type=chord-of-length, point=<point>, line=<line>, circle=<circle>, angle=<angle>, chord-length=<chord-length>, point-out=<point-out>, points-out=<points-out>, line-out=<line-out>}`: Dựng dây cung của circle có độ dài chord-length đi qua point hoặc theo góc angle / đường thẳng line.
- **GeoSolve: butterfly-chord** — `\GeoSolve{type=butterfly-chord, point=<point>, circle=<circle>, lines=<lines>, mid=<mid>, which=<which>, point-out=<point-out>, points-out=<points-out>, line-out=<line-out>, id=<id>}`: Dựng dây cung/điểm đối xứng trong cấu hình định lý con bướm trên đường tròn.
- **GeoSolve: arc-midpoint** — `\GeoSolve{type=arc-midpoint, circle=<circle>, from=<from>, to=<to>, ref-point=<ref-point>, which=<which>, point-out=<point-out>, id=<id>}`: Tìm điểm chính giữa cung từ from đến to trên circle (chọn cung không chứa ref-point hoặc theo which=1|2).
- **GeoSolve: line-bisector** — `\GeoSolve{type=line-bisector, lines=<lines>, which=<which>, line-out=<line-out>, id=<id>}`: Tìm đường phân giác thứ nhất hoặc thứ hai (which=1|2) của hai đường thẳng lines={L1,L2}.

### 10. GeoSolve: Đường tròn Tiếp xúc (Apollonius) (6 lệnh)

- **GeoSolve: apollonius-circle** — `\GeoSolve{type=apollonius-circle, points=<points>, ratio=<ratio>, triangle=<triangle>, vertex=<vertex>, circle-out=<circle-out>, center-out=<center-out>, radius-out=<radius-out>, id=<id>}`: Tìm đường tròn Apollonius ứng với hai điểm points={A,B} và tỉ số ratio (hoặc tam giác + đỉnh vertex).
- **GeoSolve: circle-tangent-ppl** — `\GeoSolve{type=circle-tangent-ppl, points=<points>, line=<line>, solution=<solution>, circle-out=<circle-out>, circles-out=<circles-out>, center-out=<center-out>, radius-out=<radius-out>, touch-out=<touch-out>, id=<id>}`: Dựng đường tròn đi qua 2 điểm points={A,B} và tiếp xúc đường thẳng line (chọn nghiệm solution=1|2).
- **GeoSolve: circle-tangent-pll** — `\GeoSolve{type=circle-tangent-pll, point=<point>, line1=<line1>, line2=<line2>, lines=<lines>, solution=<solution>, circle-out=<circle-out>, center-out=<center-out>, radius-out=<radius-out>, id=<id>}`: Dựng đường tròn đi qua điểm point và tiếp xúc cả hai đường thẳng line1, line2 (hoặc lines).
- **GeoSolve: circle-tangent-ppc** — `\GeoSolve{type=circle-tangent-ppc, points=<points>, circle=<circle>, sphere=<sphere>, solution=<solution>, circle-out=<circle-out>, center-out=<center-out>, radius-out=<radius-out>, touch-out=<touch-out>, id=<id>}`: Dựng đường tròn đi qua 2 điểm points={A,B} và tiếp xúc đường tròn circle (hoặc sphere).
- **GeoSolve: circle-tangent-llr** — `\GeoSolve{type=circle-tangent-llr, line1=<line1>, line2=<line2>, lines=<lines>, radius=<radius>, solution=<solution>, circle-out=<circle-out>, center-out=<center-out>, radius-out=<radius-out>, id=<id>}`: Dựng đường tròn có bán kính radius cho trước và tiếp xúc hai đường thẳng line1, line2.
- **GeoSolve: circle-tangent-ccc** — `\GeoSolve{type=circle-tangent-ccc, circle1=<circle1>, circle2=<circle2>, circle3=<circle3>, circles=<circles>, contact=<contact>, mode=<mode>, circle-out=<circle-out>, center-out=<center-out>, radius-out=<radius-out>, id=<id>}`: Dựng đường tròn tiếp xúc với cả ba đường tròn circle1, circle2, circle3 (hoặc circles), điều khiển tiếp xúc ngoài/trong qua contact và mode.

### 11. GeoSolve: Đo lường 2D & 3D (8 lệnh)

- **GeoSolve: distance** — `\GeoSolve{type=distance, from=<from>, to=<to>, out=<out>, id=<id>}`: Tính khoảng cách giữa hai đối tượng bất kỳ (điểm–điểm, điểm–đường, điểm–mặt phẳng, hai đường song song).
- **GeoSolve: angle** — `\GeoSolve{type=angle, between=<between>, out=<out>, cos-out=<cos-out>, sin-out=<sin-out>, id=<id>}`: Tính số đo góc (độ), cos và sin qua khóa between, out, cos-out, sin-out.
- **GeoSolve: triangle-area** — `\GeoSolve{type=triangle-area, points=<points>, out=<out>, id=<id>}`: Tính diện tích tam giác từ 3 điểm points={A,B,C}.
- **GeoSolve: tetrahedron-volume** — `\GeoSolve{type=tetrahedron-volume, points=<points>, out=<out>, id=<id>}`: Tính thể tích khối tứ diện từ 4 đỉnh points={A,B,C,D}.
- **GeoSolve: area** — `\GeoSolve{type=area, of=<of>, points=<points>, vertices=<vertices>, sphere=<sphere>, signed=<signed>, out=<out>, into=<into>, point-out=<point-out>, id=<id>}`: Tính diện tích đối tượng 2D (of) hoặc đa giác (points/vertices), có tùy chọn signed=true|false.
- **GeoSolve: perimeter** — `\GeoSolve{type=perimeter, of=<of>, sphere=<sphere>, out=<out>, into=<into>, id=<id>}`: Tính chu vi của đường cong kín 2D (of).
- **GeoSolve: polygon-area** — `\GeoSolve{type=polygon-area, of=<of>, points=<points>, vertices=<vertices>, signed=<signed>, out=<out>, into=<into>, point-out=<point-out>, id=<id>}`: Tính diện tích đa giác từ danh sách đỉnh points/vertices hoặc đối tượng of.
- **GeoSolve: power | tangent-length** — `\GeoSolve{type=power, point=<point>, from=<from>, circle=<circle>, circle1=<circle1>, of=<of>, in=<in>, wrt=<wrt>, out=<out>, into=<into>, point-out=<point-out>, power-out=<power-out>, tangent-length=<tangent-length>, id=<id>}`: Tính phương tích của điểm (point/from) đối với đường tròn (circle/wrt/of) và độ dài đoạn tiếp tuyến.

### 12. GeoSolve: Tam giác Olympiad & Cực – Đối cực (16 lệnh)

- **GeoSolve: perspective-triangles** — `\GeoSolve{type=perspective-triangles, tri1=<tri1>, tri2=<tri2>, point-out=<point-out>, center-out=<center-out>, line-out=<line-out>, axis-out=<axis-out>}`: Tìm tâm thấu xạ (center-out/point-out) và trục thấu xạ (axis-out/line-out) của hai tam giác tri1, tri2.
- **GeoSolve: isogonal-conjugate** — `\GeoSolve{type=isogonal-conjugate, point=<point>, triangle=<triangle>, point-out=<point-out>, id=<id>}`: Tìm điểm liên hợp đẳng giác của point đối với tam giác triangle.
- **GeoSolve: isotomic-conjugate** — `\GeoSolve{type=isotomic-conjugate, point=<point>, triangle=<triangle>, point-out=<point-out>, id=<id>}`: Tìm điểm liên hợp đẳng cự của point đối với tam giác triangle.
- **GeoSolve: cyclocevian-conjugate** — `\GeoSolve{type=cyclocevian-conjugate, point=<point>, triangle=<triangle>, point-out=<point-out>, id=<id>}`: Tìm điểm liên hợp cyclocevian của point đối với tam giác triangle.
- **GeoSolve: isogonal-line** — `\GeoSolve{type=isogonal-line, line=<line>, points=<points>, line-out=<line-out>, id=<id>}`: Dựng đường thẳng đẳng giác của line qua đỉnh đầu tiên của bộ 3 điểm points={A,B,C}.
- **GeoSolve: simson-line** — `\GeoSolve{type=simson-line, point=<point>, triangle=<triangle>, line-out=<line-out>, id=<id>}`: Dựng đường thẳng Simson ứng với điểm point (trên đường tròn ngoại tiếp) và tam giác triangle.
- **GeoSolve: steiner-line** — `\GeoSolve{type=steiner-line, point=<point>, triangle=<triangle>, line-out=<line-out>, id=<id>}`: Dựng đường thẳng Steiner ứng với điểm point trên đường tròn ngoại tiếp tam giác triangle.
- **GeoSolve: trilinear-polar** — `\GeoSolve{type=trilinear-polar, point=<point>, triangle=<triangle>, line-out=<line-out>, id=<id>}`: Dựng đường đối cực tam tuyến (trilinear polar) của điểm point đối với tam giác triangle.
- **GeoSolve: orthic-axis** — `\GeoSolve{type=orthic-axis, triangle=<triangle>, line-out=<line-out>, id=<id>}`: Dựng trục trực tâm (orthic axis) của tam giác triangle.
- **GeoSolve: mixtilinear-circle** — `\GeoSolve{type=mixtilinear-circle, triangle=<triangle>, vertex=<vertex>, circle-out=<circle-out>, center-out=<center-out>, radius-out=<radius-out>, point-out=<point-out>, touch-out=<touch-out>, id=<id>}`: Dựng đường tròn mixtilinear ứng với đỉnh vertex=A|B|C của tam giác triangle.
- **GeoSolve: polar-line** — `\GeoSolve{type=polar-line, point=<point>, circle=<circle>, sphere=<sphere>, line-out=<line-out>, id=<id>}`: Dựng đường đối cực của điểm point đối với đường tròn circle (hoặc mặt cầu sphere).
- **GeoSolve: pole-point** — `\GeoSolve{type=pole-point, line=<line>, line1=<line1>, circle=<circle>, sphere=<sphere>, point-out=<point-out>, id=<id>}`: Tìm điểm cực của đường thẳng line (hoặc line1) đối với đường tròn circle (hoặc mặt cầu sphere).
- **GeoSolve: polar-triangle** — `\GeoSolve{type=polar-triangle, triangle=<triangle>, of=<of>, circle=<circle>, sphere=<sphere>, triangle-out=<triangle-out>}`: Dựng tam giác đối cực của tam giác triangle (hoặc of) qua đường tròn circle (hoặc sphere).
- **GeoSolve: isodynamic1 | isodynamic2** — `\GeoSolve{type=isodynamic, triangle=<triangle>, point-out=<point-out>, id=<id>}`: Tìm điểm đẳng động thứ nhất (isodynamic1) hoặc thứ hai (isodynamic2) của tam giác triangle.
- **GeoSolve: radical-center** — `\GeoSolve{type=radical-center, circle1=<circle1>, circle2=<circle2>, circle3=<circle3>, circles=<circles>, points=<points>, orthogonal-circle=<orthogonal-circle>, circle-out=<circle-out>, point-out=<point-out>, out=<out>, into=<into>, id=<id>}`: Tìm tâm đẳng phương và đường tròn trực giao (orthogonal-circle) của ba đường tròn circle1, circle2, circle3 (hoặc circles).
- **GeoSolve: barycentric-coords | barycentric** — `\GeoSolve{type=barycentric-coords, point=<point>, triangle=<triangle>, of=<of>, in=<in>, coords-out=<coords-out>, out=<out>, into=<into>}`: Tính bộ tọa độ tỉ cự của điểm point đối với tam giác triangle (hoặc of/in).

### 13. Truy xuất Giá trị & Tính toán (9 lệnh)

- **\GeoVal** — `\GeoVal{<id/arg>}`: Đọc giá trị số của id.attr hoặc scalar id dưới dạng văn bản có thể khai triển.
- **\GeoValP** — `\GeoValP{<id/arg>}`: Đọc như \GeoVal, nhưng đặt kết quả trong ngoặc tròn để dùng an toàn trong biểu thức có lũy thừa hoặc dấu âm.
- **\GeoValStrict** — `\GeoValStrict{<id/arg>}`: Kiểm tra như GeoValCheck rồi in giá trị số dạng văn bản; dữ liệu thiếu được báo và cho nan.
- **\GeoValCheck** — `\GeoValCheck{<id/arg>}`: Kiểm tra sự tồn tại của đối tượng và thuộc tính, không in kết quả.
- **\GeoTypeOf** — `\GeoTypeOf{<id/arg>}`: (Expandable) Trả về chuỗi kiểu nội bộ của đối tượng (point, line2d, circle, triangle, conic, arc, sector, ...) hoặc rỗng nếu chưa định nghĩa.
- **\GeoPrint** — `\GeoPrint`: In tọa độ, phương trình hoặc trường dữ liệu của đối tượng ở dạng toán học, với định dạng surd, frac, dec, raw.
- **\GeoGet** — `\GeoGet{<id/arg>}`: Lấy kết quả đã định dạng và gán vào macro chỉ định bởi into=\macro; lệnh không trực tiếp in kết quả.
- **\GeoCalc** — `\GeoCalc{<id/arg>}`: Đánh giá biểu thức l3fp và trả về số dạng văn bản có thể khai triển, tối đa khoảng 16 chữ số có nghĩa.
- **\GeoNum** — `\GeoNum{<id/arg>}`: Đọc tham chiếu id.attr đã tồn tại hoặc đánh giá đối số như biểu thức l3fp.

### 14. Điều kiện Logic & Kiểm chứng Định lý (25 lệnh)

- **\GeoIfDefined** — `\GeoIfDefined{<id/arg>}{<arg2>}{<arg3>}`: Chạy nhánh then khi đối tượng tồn tại và các số xác định nó đều hữu hạn (không phải nan, không vô cực); với . , khi thuộc tính đó tồn tại và hữu hạn.
- **\GeoIfType** — `\GeoIfType{<id/arg>}{<arg2>}{<arg3>}{<arg4>}`: Chạy nhánh then khi kiểu của khớp một trong các kiểu liệt kê trong (vd line2d,line3d).
- **\GeoIfClipActive** — `\GeoIfClipActive{<id/arg>}{<arg2>}`: Chạy nhánh then khi \GeoAutoClip đang hoạt động trong phạm vi hình hiện tại.
- **\GeoAssertCollinear** — `\GeoAssertCollinear`: Đo sai số thẳng hàng của ba điểm hoặc nhiều hơn (mỗi điểm sau hai điểm đầu được so với đường thẳng qua hai điểm đó; sai số báo cáo là lớn nhất) và in PASS/FAIL, hoặc lưu kết quả theo các khóa đầu ra.
- **\GeoAssertConcyclic** — `\GeoAssertConcyclic`: / bán kính trên các điểm còn lại.
- **\GeoAssertConcurrent** — `\GeoAssertConcurrent`: Đo sai số đồng quy của ba đường thẳng hoặc nhiều hơn (giao điểm của hai đường đầu, khoảng cách tới các đường còn lại).
- **\GeoAssertOrthogonal** — `\GeoAssertOrthogonal`: Đo sai số vuông góc của hai đường thẳng (hoặc hai mặt phẳng, hai vectơ).
- **\GeoAssertTangent** — `\GeoAssertTangent`: Đo sai số tiếp xúc giữa đường thẳng và đường tròn, hoặc giữa hai đường tròn, rồi in hoặc lưu PASS/FAIL.
- **\GeoAssertParallel** — `\GeoAssertParallel`: )$ với $\vec u,\vec v$ là hai vectơ chỉ phương (pháp tuyến).
- **\GeoAssertMidpoint** — `\GeoAssertMidpoint`: Kiểm tra $M$ là trung điểm của $AB$.
- **\GeoAssertEqualDistances** — `\GeoAssertEqualDistances`: /\max(d_i,d_1)$ (0 khi cả hai bằng 0).
- **\GeoAssertBisector** — `\GeoAssertBisector`: /\pi$, nên phân giác ngoài cho $1/2$.
- **\GeoAssertSupplementary** — `\GeoAssertSupplementary`: Kiểm tra $\angle ABC+\angle DEF=180^\circ$ (đỉnh là điểm thứ hai và thứ năm).
- **\GeoAssertPower** — `\GeoAssertPower`: Kiểm tra phương tích của $P$ đối với đường tròn phẳng $K$ bằng số value: sai số $\
- **\GeoAssertEqualPower** — `\GeoAssertEqualPower`: Kiểm tra phương tích của $P$ đối với $K$ bằng phương tích của $Q$ đối với $L$ (đường tròn phẳng).
- **\GeoAssertBetween** — `\GeoAssertBetween`: ^2,\,-t,\,t-1,\,0)$ với $t=\vec{AM}\cdot\vec{AB}/\
- **\GeoIfInside** — `\GeoIfInside`: Chạy nhánh then khi điểm $P$ nằm trong tam giác $ABC$: các tọa độ trọng tâm của $P$ đều $\ge -\mathrm{tol}$ (biên được tính là trong; với strict=true đòi $>\mathrm{tol}$).
- **\GeoAssertInside** — `\GeoAssertInside`: Kiểm tra $P$ nằm trong (hoặc trên biên) tam giác $ABC$: sai số là $\max(0,-\min\lambda_i)$ với $\lambda_i$ là các tọa độ trọng tâm của $P$.
- **\GeoIfThemesOn** — `\GeoIfThemesOn{<id/arg>}{<arg2>}`: (Expandable) Chạy nhánh then khi \GeoSetup{themes=true} đang bật, ngược lại chạy else.
- **\GeoIfCollinear** — `\GeoIfCollinear[<keys>]{<id/arg>}{<arg2>}{<arg3>}`: Chạy nhánh then khi ba điểm thẳng hàng trong dung sai; ngược lại chạy else.
- **\GeoIfConcyclic** — `\GeoIfConcyclic[<keys>]{<id/arg>}{<arg2>}{<arg3>}`: Chạy nhánh then khi bốn điểm cùng thuộc một đường tròn trong dung sai.
- **\GeoIfConcurrent** — `\GeoIfConcurrent[<keys>]{<id/arg>}{<arg2>}{<arg3>}`: Chạy nhánh then khi ba đường đồng quy trong dung sai; hai đường trùng và đường thứ ba cũng được tính là đồng quy.
- **\GeoIfParallel** — `\GeoIfParallel[<keys>]{<id/arg>}{<arg2>}{<arg3>}`: Chạy nhánh then khi hai đường song song hoặc trùng nhau trong dung sai.
- **\GeoIfPerpendicular** — `\GeoIfPerpendicular[<keys>]{<id/arg>}{<arg2>}{<arg3>}`: Chạy nhánh then khi hai đường vuông góc trong dung sai.
- **\GeoIfTangent** — `\GeoIfTangent[<keys>]{<id/arg>}{<arg2>}{<arg3>}`: Chạy nhánh then khi một đường thẳng tiếp xúc một đường tròn trong dung sai.

### 15. Vẽ Tổng hợp, Khung nhìn & Cắt hình (7 lệnh)

- **\GeoClipVal** — `\GeoClipVal{<id/arg>}`: (Expandable) Đọc biên hộp cắt hiện hành của \GeoAutoClip theo khóa xmin, ymin, xmax, ymax.
- **\GeoAutoClip** — `\GeoAutoClip`: (Expandable) Đọc biên hộp cắt hiện hành của \GeoAutoClip theo khóa xmin, ymin, xmax, ymax.
- **\GeoActivateLayers** — `\GeoActivateLayers`: Kích hoạt thứ tự lớp TikZ geo-fill, geo-grid, main, geo-main, geo-nodes và các style lớp tương ứng.
- **\GeoExportCoords** — `\GeoExportCoords`: Xuất tọa độ, macro và đường dẫn TikZ cho danh sách đối tượng; các điểm 3D được chiếu lên mặt phẳng theo cấu hình.
- **\GeoViewport** — `\GeoViewport`: padding, padding-x, padding-y, aspect, fit-width, fit-height, label-margin, draw, outlier-factor, outlier-arrows, outlier-style — Thiết lập khung nhìn 2D/3D tự động
- **\GeoGrid** — `\GeoGrid`: grid, subgrid, step, x-step, y-step, z-step, x-ticks, axes, axes-3d, x-label, y-label, z-label, origin-label, labels — Vẽ lưới & hệ trục Oxy/Oxyz
- **\GeoDraw** — `\GeoDraw`: Lệnh vẽ đa hình một chạm: tự nhận diện \GeoTypeOf và điều phối cho 11 kiểu (point, line2d, circle, arc, triangle, ellipse, hyperbola, parabola, sector, segment, annulus).

### 16. Vẽ Điểm, Đường thẳng & Đa giác 2D (6 lệnh)

- **\GeoDrawLine** — `\GeoDrawLine`: Vẽ đối tượng đường thẳng line2d (length= ) hoặc đoạn kéo dài qua 2 điểm (extend=/overshoot=, legacy).
- **\GeoDrawPoint** — `\GeoDrawPoint`: num>, mặc định 1.4pt, hỗ trợ role=, bỏ qua nan`).
- **\GeoDrawSegment** — `\GeoDrawSegment`: Vẽ đoạn thẳng nối đúng 2 điểm 2D/3D (extend= , overshoot= , role=, hidden).
- **\GeoDrawRay** — `\GeoDrawRay`: Vẽ tia từ gốc A qua điểm hướng B với độ dài length= (mặc định 8, hỗ trợ 2D/3D).
- **\GeoDrawVector** — `\GeoDrawVector`: Vẽ mũi tên vector (->) từ 1 vector {V} (gốc (0,0)) hoặc 2 điểm {A,B} (hỗ trợ 2D/3D).
- **\GeoDrawPolygon** — `\GeoDrawPolygon`: Vẽ đa giác khép kín từ 3 điểm 2D/3D trở lên.

### 17. Vẽ Đường tròn, Cung, Conic & Quỹ tích (5 lệnh)

- **\GeoDrawCircle** — `\GeoDrawCircle`: Vẽ một hoặc nhiều đường tròn phẳng (role=, kiểm tra kiểu bằng \GeoIfType).
- **\GeoDrawArc** — `\GeoDrawArc`: Vẽ một hoặc nhiều cung tròn phẳng (arc).
- **\GeoDrawSector** — `\GeoDrawSector`: Vẽ trực tiếp miền hình quạt (sector), viên phân (segment) hoặc vành khăn (annulus, even odd rule) kèm tô màu fill.
- **\GeoDrawConic** — `\GeoDrawConic`: Vẽ trực tiếp ellipse, hyperbola (2 nhánh, domain=-1.8:1.8) hoặc parabola (domain=-4:4, samples=80).
- **\GeoDrawLocus** — `\GeoDrawLocus`: var, from, to, steps, point, cycle, smooth, jump-threshold, show-direction — Vẽ quỹ tích điểm theo biến quét

### 18. Vẽ Hình học Không gian 3D (3 lệnh)

- **\GeoDrawPlane** — `\GeoDrawPlane`: size, center, through, label, label-corner, fill, fill-opacity — Vẽ mặt phẳng 3D kèm ký hiệu góc SGK
- **\GeoDrawSphere** — `\GeoDrawSphere`: equator, tilt, show-center, show-radius, radius-label, cut-by, shade — Vẽ mặt cầu 3D và giao tuyến mặt phẳng
- **\GeoDrawSolid** — `\GeoDrawSolid`: shape, faces, highlight-face, fill-faces, center, top, apex, radius, show-axis — Vẽ khối đa diện/tròn xoay 3D tự tách nét đứt/liền

### 19. Nhãn & Ký hiệu Hình học (8 lệnh)

- **\GeoMarkRightAngle** — `\GeoMarkRightAngle`: Vẽ dấu vuông tại điểm giữa của danh sách ba điểm (nhận trực tiếp và size= hỗ trợ đơn vị pt).
- **\GeoMarkEqualSegments** — `\GeoMarkEqualSegments`: Vẽ các vạch bằng nhau ở giữa những đoạn lấy theo từng cặp điểm liên tiếp (nhận trực tiếp).
- **\GeoMarkAngle** — `\GeoMarkAngle`: Vẽ một hoặc nhiều cung đánh dấu góc; điểm ở giữa danh sách là đỉnh (nhận trực tiếp).
- **\GeoAutoLabel** — `\GeoAutoLabel`: Tự đặt nhãn điểm bằng lực đẩy (dịch chuyển screen-space bất biến theo scale=, hỗ trợ distance-mode=, labels={...}, trực tiếp).
- **\GeoMarkEqual** — `\GeoMarkEqual`: circle, ticks, tilt, size, gap` — Đánh dấu các đoạn thẳng bằng nhau
- **\GeoMarkParallel** — `\GeoMarkParallel`: arrows, pos, size, gap — Đánh dấu mũi tên song song trên hai đường/đoạn
- **\GeoMarkLength** — `\GeoMarkLength`: label, style, offset, side, sloped — Ghi nhãn độ dài/kích thước song song đoạn thẳng
- **\GeoDrawLabel** — `\GeoDrawLabel`: Đặt nhãn điểm 2D/3D (pos= , text= , auto=true ủy quyền sang \GeoAutoLabel kèm auto-avoid=true mặc định).

### 20. Chú giải & Trình bày Mã nguồn (4 lệnh)

- **\GeoPrintLegend** — `\GeoPrintLegend`: In bảng tên, loại và dữ liệu của danh sách đối tượng; có thể tùy chỉnh định dạng số và tiêu đề cột.
- **\GeoCodeRule** — `\GeoCodeRule`: Vẽ đường kẻ ngang dày 0.6pt, mặc định màu gray!40 khi có hỗ trợ màu.
- **\GeoVerbatimSetup** — `\GeoVerbatimSetup`: Đặt cấu hình fancyvrb với số dòng bên trái, khoảng cách số dòng 6pt và commandchars=none.
- **\GeoLegendBox** — `\GeoLegendBox`: In bảng GeoPrintLegend với cấu hình cột mặc định dành phần lớn bề rộng cho dữ liệu.

### 21. Hệ thống Theme (3 lệnh)

- **\GeoThemeStyle** — `\GeoThemeStyle{<id/arg>}`: (Expandable) Trả về chuỗi tùy chọn TikZ của một phần tử trong theme hiện hành (rơi về default khi themes=false).
- **\GeoDefineTheme** — `\GeoDefineTheme{<id/arg>}`: Định nghĩa theme mới (Theme Engine 3 tầng kế thừa primary, hỗ trợ inherits= trên 20 phần tử).
- **\GeoTheme** — `\GeoTheme*{<id/arg>}`: Kích hoạt theme cho toàn tài liệu (default, exam, textbook, slide, hoặc theme tùy biến).
