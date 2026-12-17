import {highlight} from './editor.js'

export const $ = id => document.getElementById(id)
export function el(tag, props = {}, ...kids) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...kids.filter(k => k !== null && k !== undefined && k !== false))
  return node
}
export function icon(name) {
  const i = el('i', {className: 'bi bi-' + name})
  i.setAttribute('aria-hidden', 'true')
  return i
}
export const link = (label, onclick) => el('button', {type: 'button', className: 'link', textContent: label, onclick})
const fragment = (s, code) => code ? el('code', {textContent: s}) : s
export function prose(text) {
  // Only explicit snippets, identifier-like names and SQL keywords get code styling.
  const words = /(\b(?:\w+_\w+|SELECT|DISTINCT|FROM|WHERE|LIKE|NULL|NOT IN|IN|IS NULL|JOIN|USING|ON|ORDER BY|GROUP BY|HAVING|AND|OR|BETWEEN|COUNT|AVG|MAX|MIN|SUM|EXISTS|ALL|ANY|UNION|CASE|WHEN|ELSE|WITH|AS|ASC|DESC)\b)/g
  return text.split('`').flatMap((part, i) => i % 2
    ? [fragment(part, true)] : part.split(words).map((word, j) => fragment(word, j % 2)))
}
export function sqlBlock(sql) {
  const code = el('code')
  code.innerHTML = highlight(sql)
  return el('pre', {className: 'snippet'}, code)
}

// Mark the words that change the query only while the walkthrough is visible.
const cues = [
  [/\b(?:beginning with|four-letter|ending in|containing lowercase)\b/i, 'Which characters are fixed and where can others go?'],
  [/\b(?:discount|increased by|rounded to|round to)\b/i, 'Calculate the new amount before rounding.'],
  [/\b(?:one row|single row|empty text)\b/i, 'Check how an aggregate handles missing values.'],
  [/\b(?:but no|no strictly|except explicitly)\b/i, 'Look for a match that would disqualify a row.'],
  [/\b(?:all columns|only|using the drinks table)\b/i, 'Which columns must be in the output?'],
  [/\b(?:excluding|or Japan|tea category|dairy ingredients|for latte|above|below|greater than)\b/i, 'Test one record against this condition.'],
  [/\b(?:NATURAL JOIN|EXISTS|Practise IN|containing milk)\b/i, 'Trace how a record in one table finds matches in another.'],

  [/\b(?:for )?every customer\b/i, 'LEFT JOIN keeps customers without orders.'],
  [/\bpaid orders\b/i, 'Only paid orders should count toward the result.'],
  [/\bzero if none\b/i, 'COALESCE replaces a missing total with zero.'],
  [/\bspent\b/i, 'Add the line values for each customer.'],
  [/\b(?:at least|at most|more than|less than|no higher than)\b/i, 'Check whether the boundary itself qualifies.'],
  [/\b(?:different|distinct|unique|once|no duplicates)\b/i, 'Which values should count only once?'],
  [/\b(?:per|for each|for every|each|every)\b/i, 'What does one result row represent?'],
  [/\b(?:no matching|without|never|missing|no paid)\b/i, 'Check what happens when the lookup finds no match.'],
  [/\b(?:total|average|mean|number of|count|sum|highest|lowest)\b/i, 'Which values belong in this calculation?'],
  [/\b(?:sort by|order by|ascending|descending|largest first|cheapest first)\b/i, 'Which column comes first when sorting?']
]
export function annotatedPrompt(text) {
  const pattern = new RegExp('(' + cues.map(([re]) => re.source).join('|') + ')', 'gi')
  return text.split(pattern).flatMap((part, i) => {
    if (!(i % 2)) return prose(part)
    const [, title] = cues.find(([re]) => re.test(part))
    return [el('mark', {title}, part)]
  })
}

const joinTypes = {
  on: ['INNER JOIN … ON', 'Chỉ giữ các cặp thỏa điều kiện sau ON. Hai cột dùng để ghép có thể khác tên.', 'Một dòng bên trái khớp ba dòng bên phải thì kết quả có mấy dòng?'],
  using: ['JOIN … USING', 'JOIN mặc định là INNER JOIN. USING (k) ghép hai bên khi giá trị k bằng nhau và cho một cột k chung.', 'Cột trong USING có ở cả hai bảng không?'],
  chain: ['Nối nhiều bảng', 'Bắt đầu từ một dòng. Theo mã của dòng đó sang bảng kế tiếp, rồi tìm mã để đi tiếp.', 'Sau lần nối cuối, một dòng đại diện cho đối tượng nào?'],
  self: ['SELF JOIN', 'Đặt tên ngắn khác nhau cho cùng một bảng để so sánh hai dòng. Trong SQL vẫn viết JOIN hoặc LEFT JOIN.', 'Mỗi tên ngắn đang đại diện cho ai hoặc vật gì?'],
  left: ['LEFT JOIN', 'Giữ mọi dòng bên trái. Khi không khớp, các cột lấy từ bên phải nhận NULL.', 'Nếu bên phải không có dòng phù hợp, dòng bên trái có còn sau WHERE không?'],
  right: ['RIGHT JOIN', 'Giữ mọi dòng bên phải. Đổi chỗ hai bảng và dùng LEFT JOIN cũng giữ được phía này.', 'Khi không khớp, cột nào bên trái sẽ nhận NULL?'],
  anti: ['LEFT JOIN … IS NULL', 'Ghép trước rồi tìm dòng không có đối tác. Kiểm tra một cột luôn có giá trị khi ghép thành công.', 'Bạn đang kiểm tra mã của bên được ghép hay bên cần giữ?'],
  full: ['FULL JOIN', 'Giữ mọi cặp khớp và cả các dòng không khớp ở hai bên. Bên thiếu dữ liệu nhận NULL.', 'Thử ba trường hợp có cả hai, chỉ có bên trái và chỉ có bên phải.'],
  cross: ['CROSS JOIN', 'Mỗi dòng bên trái ghép với tất cả các dòng bên phải.', 'Số dòng có bằng tích số dòng của hai danh sách sau lọc không?'],
  natural: ['NATURAL JOIN', 'SQL tự dùng tất cả cột trùng tên để so khớp. Thêm một cột cùng tên có thể làm thay đổi kết quả.', 'Nếu viết lại bằng USING, bạn cần liệt kê những cột nào?'],
  derived: ['Nối với truy vấn con', 'Chạy SELECT trong ngoặc trước. Đặt tên cho kết quả rồi dùng như một bảng.', 'Bảng trong ngoặc có đúng một dòng cho mỗi mã dùng để nối chưa?']
}

const joinNotes = {
  'ed08:1': ['on', 'Ghép Staff với Nurse qua StaID = NurID. Lấy tên từ Staff và chức vụ từ Nurse.'],
  'ed08:2': ['on', 'Nối Staff với NurseWard qua StaID = NurID rồi lọc VIC. Dùng DISTINCT vì nhiều y tá có thể cùng làm ở một khoa.'],
  'ed08:3': ['chain', 'Tìm Christopher Hanton trong Staff. Đi qua NurseWard bằng mã nhân viên rồi sang Ward bằng WardNo để lấy tên khoa.'],
  'ed08:4': ['using', 'Ghép Ward với NurseWard qua WardNo. Lọc ca Night rồi loại tên khoa trùng nhau.'],
  'ed08:5': ['self', 'Đặt tên s cho nhân viên cần xét và ref cho nhân viên S632. So sánh bang của hai người. Chính S632 cũng thỏa điều kiện.'],
  'ed08:6': ['self', 'Dùng ref để lấy lương của S632. So sánh lương từng người s với mức này bằng dấu >.'],
  'ed08:7': ['chain', 'Từ Staff lấy lương của S632. NurseWard cho biết mã khoa, còn Ward cho biết tên khoa. Loại các dòng trùng do nhiều ca.'],
  'ed08:8': ['self', 'Dùng ba tên s, a và b cho Staff. Hai người a và b cho hai mốc lương. Dùng LEAST và GREATEST để tìm cận dưới và cận trên.'],
  'ed08:9': ['left', 'Bắt đầu từ Ward rồi ghép NurseWard theo WardNo. Khoa chưa phân công ai vẫn có một dòng với NurID bằng NULL.'],
  'ed08:10': ['anti', 'Giữ mọi nhân viên bằng LEFT JOIN. Chỉ lấy dòng có NurID bên NurseWard bằng NULL để tìm người chưa được phân khoa.'],
  'ed08:11': ['left', 'Đặt Ward2014 bên trái rồi tìm khoa hiện tại theo WardNo. Lấy tên cũ và sức chứa hiện tại. Khoa đã đóng có sức chứa NULL.'],
  'ed08:12': ['anti', 'Đặt Ward2014 bên trái. Kiểm tra w.WardNo của bảng hiện tại để tìm khoa đã đóng. Mã bên bảng cũ vẫn có giá trị.'],
  'ed09:1': ['using', 'Ghép Patient với PatMChart qua PatID để tìm các lần nhập viện của Jane Adams. Một người có thể có nhiều bệnh án.'],
  'ed09:2': ['self', 'Dùng m cho Mitchell và p cho người cần tìm. Ghép theo bang rồi loại chính Mitchell bằng cách so sánh hai PatID.'],
  'ed09:3': ['self', 'Dùng hai bản của Drug để lấy giá Nurofen và Morphine. So sánh giá của từng thuốc d với hai mốc bằng BETWEEN, kể cả hai đầu.'],
  'ed09:7': ['chain', 'Từ Drug tìm hai thuốc cần xét. Qua DrugNo tìm đơn thuốc rồi qua PatCID tìm PatID. ANY chỉ cần khớp một mã bệnh nhân.'],
  'ed09:8': ['using', 'Ghép PatMChart với PrescribedDrug qua PatCID. Chọn các đơn Panadol đạt lượng lớn nhất rồi dùng PatID để tra tên bệnh nhân.'],
  'ed09:9': ['using', 'Ghép theo PatCID rồi đếm số dòng kê thuốc của từng bệnh án. So sánh với tất cả các nhóm để giữ cả những bệnh án đồng hạng.'],
  'ed09:10': ['using', 'Nối PrescribedDrug với Drug theo DrugNo để tìm các PatCID có Vitamin C. Dùng IN để lấy mỗi bệnh án một lần.'],
  'ed09:11': ['using', 'Ghép đơn thuốc với bệnh án qua PatCID để biết ngày nhập viện. Lấy DrugNo từ mọi bệnh án có ngày mới nhất.'],
  'ed10:1': ['left', 'Đặt Drug bên trái để giữ cả thuốc chưa kê. USING (DrugNo) nối các dòng cùng mã thuốc. Lọc DrugMethod từ Drug. Có thể đổi thứ tự hai bảng và dùng RIGHT JOIN.'],
  'ed10:2': ['full', 'Đọc phần trong ngoặc trước. Drug d nối trái với PrescribedDrug p theo DrugNo rồi lọc phương thức dùng thuốc. Đặt tên kết quả là x. Ghép toàn bộ x với PatMChart c theo PatCID để giữ cả hai phía. Lấy PatID từ c vì bảng kê thuốc ở đây chỉ có mã bệnh án.'],
  'edfurniture:14': ['on', 'Nối khách hàng c với đơn hàng o qua customerid. Mỗi đơn hàng tạo một dòng có tên khách.'],
  'edfurniture:15': ['on', 'Ghép theo customerid rồi lọc tên Eastern Furniture. Mã đơn và ngày đặt đều lấy từ o.'],
  'edfurniture:16': ['chain', 'Từ khách hàng đi qua đơn hàng, chi tiết đơn và sản phẩm. Lần lượt dùng customerid, orderid và productid.'],
  'edfurniture:17': ['chain', 'Ghép khách với đơn, đơn với từng dòng hàng, rồi lấy giá từ sản phẩm. Nhân giá với số lượng trên từng dòng.'],
  'edfurniture:18': ['left', 'Đặt customer_t bên trái. Khách chưa mua vẫn hiện tên và có orderid bằng NULL.'],
  'edfurniture:19': ['self', 'Dùng e cho nhân viên và m cho quản lý. Ghép e.managerid với m.employeeid bằng LEFT JOIN để giữ cả người chưa có quản lý.'],
  'edfurniture:20': ['self', 'Tìm Jim Jason ở phía e. Dùng mã quản lý của Jim để tra mã nhân viên phía m rồi lấy tên từ m.'],
  'edfurniture:21': ['on', 'Ghép khách với đơn qua customerid rồi đếm orderid. Nhóm theo cả mã và tên để tách hai khách trùng tên.'],
  'edclass:3': ['on', 'Ghép customer_t và order_t theo customer_id. Tên khách ở bảng thứ nhất, ngày đặt ở bảng thứ hai.'],
  'edclass:4': ['on', 'Ghép từng dòng hàng với sản phẩm qua product_id. Nhân giá với số lượng rồi cộng theo order_id.'],
  'edclass:5': ['left', 'Giữ mọi dòng sản phẩm bằng LEFT JOIN. Đếm p.product_id để nhóm chưa có sản phẩm trả về 0.'],
  'edclass:6': ['chain', 'Đi từ khách đến đơn, chi tiết đơn và sản phẩm. Lọc Natural Ash rồi dùng DISTINCT để mỗi tên khách chỉ xuất hiện một lần.'],
  'edclass:7': ['self', 'Ghép hai sản phẩm có cùng lớp hoàn thiện. Điều kiện a.product_id < b.product_id loại cặp tự ghép và cặp đảo thứ tự.'],
  'edclass:16': ['derived', 'Đếm đơn theo customer_id trước. Ghép bảng kết quả t với customer_t để thêm tên cho từng khách.'],
  'edclass:20': ['on', 'Trong mỗi EXISTS, ghép chi tiết đơn với sản phẩm theo product_id. Kiểm tra Cherry và White Oak riêng nhưng cùng order_id.'],
  'edclass:21': ['chain', 'Tìm dòng chứa sản phẩm 4 rồi kiểm tra sản phẩm 7 trong chính đơn đó. Hai đơn khác nhau của cùng khách không đủ điều kiện.'],
  'edclass:25': ['left', 'Giữ mọi phòng ban. Đếm e.employee_id để phòng chưa có nhân viên nhận 0.'],
  'edclass:26': ['using', 'Ghép theo product_id để lấy giá. Tính tổng từng đơn trong totals trước khi so sánh giá trị các đơn.'],
  'edclass:27': ['using', 'Với mỗi sản phẩm thuộc dòng 1, nối đơn với chi tiết đơn để tìm lần mua của khách. Hai lớp NOT EXISTS loại khách còn thiếu bất kỳ sản phẩm nào.'],
  'fluency:11': ['using', 'Dùng customer_id để tra tên khách cho từng đơn. Chỉ giữ đơn có trạng thái paid.'],
  'fluency:12': ['using', 'Ghép theo ingredient để biết loại nguyên liệu. Lọc loại plant và lượng ít nhất 10.'],
  'fluency:15': ['using', 'Ghép đơn với dòng hàng theo order_id. Lọc đơn đã trả tiền trước khi cộng và kiểm tra tổng bằng HAVING.'],
  'fluency:17': ['chain', 'Nối theo order_id rồi product_id để biết mỗi món thuộc ngành hàng nào. Đếm các ngành khác nhau trong từng đơn đã trả tiền.'],
  'fluency:21': ['left', 'Giữ mọi khách. Đặt điều kiện paid trong ON rồi nối trái tiếp với lines. Cộng số lượng nhân đơn giá và dùng COALESCE để thay tổng NULL bằng 0.'],
  'fluency:24': ['using', 'Ghép lines với orders theo order_id để biết trạng thái. Với cùng sản phẩm, kiểm tra có đơn bị hủy và không có đơn đã thanh toán.'],
  'fluency:25': ['using', 'Ghép lines với orders theo order_id rồi lọc paid. Cộng số lượng theo sản phẩm trước khi tìm mức bán cao nhất.'],
  'fluency:26': ['self', 'Ghép hai đồ uống cùng giá, khác quốc gia. Dùng dấu < giữa hai tên để mỗi cặp chỉ hiện một lần.'],
  'fluency:28': ['full', 'Ghép offers với ratings theo drink_name. Món chỉ có ưu đãi sẽ thiếu số sao, món chỉ có đánh giá sẽ thiếu mức giảm.'],
  'fluency:29': ['chain', 'Ghép đơn với chi tiết và sản phẩm để lọc ngành hàng. Đếm DISTINCT order_id vì một đơn có thể có nhiều món cùng ngành.'],
  'fluency:30': ['using', 'Kiểm tra có công thức trước. Sau đó ghép theo ingredient để xem có thành phần dairy nào hay không.'],
  'fluency:32': ['using', 'Ghép đơn đã trả tiền với từng dòng hàng. Tính tổng riêng cho mỗi đơn trước khi so sánh với mức trung bình.'],
  'fluency:33': ['using', 'Ghép theo order_id để tính tiền. Dùng NOT EXISTS để loại đơn có một đơn đã thanh toán trước đó của cùng khách.'],
  'fluency:34': ['using', 'Với từng mặt hàng Office, ghép đơn với dòng hàng để tìm bằng chứng mua. Giữ khách không còn thiếu mặt hàng nào.'],
  'fluency:35': ['chain', 'Nối sản phẩm với dòng hàng để lấy ngành, rồi với đơn để lọc paid. Cộng theo ngành trước khi tính tỷ trọng.'],
  'fluency:36': ['using', 'Nối theo drink_name để lấy nhóm đồ uống. So sánh tổng số công thức với số công thức cà phê của mỗi nguyên liệu.'],
  'fluency:37': ['chain', 'Ghép sản phẩm với dòng hàng để so giá niêm yết và giá bán. Ghép thêm đơn để chỉ tính khoản tiết kiệm đã thanh toán.'],
  'fluency:38': ['using', 'Ghép công thức với đồ uống để lọc cà phê. Mức đứng thứ hai có đúng một mức lượng khác biệt lớn hơn nó trong cùng nguyên liệu.'],
  'fluency:39': ['chain', 'Ghép khách với đơn và dòng hàng. Tính tổng theo thành phố và khách rồi tìm người chi nhiều nhất ở từng thành phố.'],
  'fluency:40': ['self', 'Ghép hai dòng cùng đơn, giữ mã sản phẩm thứ nhất nhỏ hơn mã thứ hai. Nối với orders để chỉ đếm các đơn đã thanh toán.'],
  'cinema:16': ['using', 'Ghép lịch chiếu với phim qua movie_id để lấy tên và thời lượng. Lọc phòng Gold ở lịch chiếu.'],
  'cinema:17': ['chain', 'Từ bookings dùng member_id để lấy tên và screening_id để lấy giá. Nhân giá với số ghế của lần đặt.'],
  'cinema:18': ['chain', 'Mỗi đánh giá có movie_id và member_id. Dùng hai mã này để tra tên phim và tên người đánh giá rồi chọn 5 sao.'],
  'cinema:20': ['using', 'Ghép theo movie_id. Đếm DISTINCT room để hai suất cùng phòng chỉ tính một phòng.'],
  'cinema:21': ['using', 'Ghép phim với đánh giá theo movie_id. Nhóm theo mã phim rồi kiểm tra cả số lượt và điểm trung bình bằng HAVING.'],
  'cinema:22': ['chain', 'Nối lượt đặt với suất chiếu để lấy giá, rồi với phim để lấy thể loại. Cộng ghế và doanh thu đã thanh toán theo thể loại.'],
  'cinema:23': ['chain', 'Ghép lượt đặt với suất chiếu và thành viên. Đếm mã phim khác nhau vì một người có thể xem lại phim.'],
  'cinema:24': ['anti', 'Nối trái từ movies sang screenings. Dòng có screening_id bằng NULL là phim chưa được xếp lịch.'],
  'cinema:25': ['anti', 'Đặt paid trong ON để chỉ ghép lượt đã trả tiền. Sau đó tìm booking_id bằng NULL, kể cả thành viên chỉ có lượt đang chờ.'],
  'cinema:26': ['left', 'Giữ mọi suất chiếu và chỉ ghép lượt đã thanh toán. Lấy sức chứa trừ tổng ghế đã bán. Dùng COALESCE để suất trống có số bán bằng 0.'],
  'cinema:27': ['using', 'Ghép theo screening_id để biết phòng. Tách ba trạng thái bằng CASE trong từng SUM để giữ đủ dữ liệu cho cả ba cột.'],
  'cinema:28': ['cross', 'Ghép mỗi thành viên đủ điều kiện với mọi phim đủ điều kiện. Nếu có 3 người và 2 phim thì có 6 cặp.'],
  'cinema:29': ['self', 'Ghép hai phim cùng thời lượng. Dùng a.movie_id < b.movie_id để loại cặp trùng và cặp gồm cùng một phim.'],
  'cinema:30': ['using', 'Mỗi nhánh nối thành viên với một nguồn qua member_id. UNION gộp hai danh sách và loại dòng trùng.'],
  'cinema:33': ['using', 'Ghép lượt đặt với suất chiếu để tìm phim đã xem. Kiểm tra thiếu đánh giá theo cả mã người và mã phim.'],
  'cinema:35': ['using', 'Ghép theo screening_id để biết thành viên đã mua vé ở phòng nào. Kiểm tra cả Red và Blue cho cùng một người.'],
  'cinema:38': ['using', 'Nối theo screening_id để lấy movie_id. Loại các lần đặt trùng người, phim và suất trước khi đếm lượt xem lại.'],
  'cinema:39': ['using', 'Ghép lượt đặt với lịch chiếu để lấy starts_at. So sánh thời gian chiếu của từng thành viên sau khi lọc paid.'],
  'cinema:40': ['left', 'Giữ cả thành viên chưa mua vé khi tính chi tiêu. Giá trị 0 của họ cũng tham gia vào trung bình thành phố.'],
  'cinema:42': ['left', 'Bắt đầu từ suất chiếu. Đếm các member_id khác nhau đã trả tiền để suất trống cũng tham gia vào mức trung bình.'],
  'cinema:43': ['using', 'Ghép lượt đặt với lịch chiếu để kiểm tra người đánh giá đã mua vé đúng phim. So điểm với trung bình của chính phim đó.'],
  'cinema:44': ['self', 'Lấy từng cặp người cùng suất từ danh sách đã loại trùng. Giữ mã người thứ nhất nhỏ hơn mã người thứ hai rồi đếm suất chung.'],
  'cinema:45': ['left', 'Giữ mọi suất, kể cả suất bán 0 vé. Cộng ghế theo suất trước khi so với sức chứa và xét từng phim.'],
  'cinema:49': ['using', 'Nối phim với lịch chiếu để lấy thời lượng. Tính giờ kết thúc rồi dùng LEAD tìm giờ bắt đầu suất kế tiếp cùng phòng.'],
  'cinema:50': ['using', 'Ghép theo screening_id để lấy giá và ngày chiếu. Tính doanh thu từng ngày trước khi cộng dồn.'],
  'cinema:51': ['left', 'Nối trái để suất không bán được vé vẫn chiếm một vị trí trong cửa sổ ba suất của phòng.'],
  'cinema:52': ['left', 'Giữ mọi suất rồi lọc paid trong SUM. Thay tổng NULL bằng 0 trước khi xếp hạng trong phòng.'],
  'cinema:54': ['chain', 'Ghép thành viên với lượt đặt rồi với suất chiếu. Đếm số phòng khác nhau của mỗi người sau khi lọc paid.'],
  'cinema:55': ['using', 'Ghép movies với screenings để lấy danh sách phim Drama đã có lịch. Mỗi phim chỉ cần xuất hiện một lần trong danh sách cần xem.'],
  'cinema:56': ['chain', 'Qua suất chiếu, nối lượt đặt với phim để lấy thể loại. Kiểm tra các thể loại theo từng thành viên.'],
  'cinema:58': ['left', 'Tính doanh thu và đánh giá riêng mỗi phim rồi nối trái hai bảng tổng vào movies. Ghép trực tiếp 3 vé với 2 đánh giá sẽ thành 6 dòng và làm sai tổng.'],
  'cinema:60': ['using', 'Ghép từng lượt đặt với suất chiếu để lấy sức chứa. Cộng dồn ghế theo thứ tự booking_id riêng cho từng suất.'],
  'lecture08:3': ['on', 'Ghép drinks với formula theo drink_name. Một đồ uống có ba nguyên liệu sẽ xuất hiện ba dòng, mỗi dòng mang cùng giá.'],
  'lecture08:4': ['using', 'Nối formula với ingredients theo ingredient. Lượng nằm trong công thức, loại nằm trong bảng nguyên liệu.'],
  'lecture08:5': ['on', 'Lọc mocha trong formula. Ghép theo ingredient để tra loại của từng nguyên liệu.'],
  'lecture08:6': ['chain', 'Ghép drinks với formula theo drink_name rồi với ingredients theo ingredient. Hai điều kiện lọc thuộc hai đầu của chuỗi.'],
  'lecture08:7': ['using', 'Nối theo ingredient rồi lọc dairy. Dùng DISTINCT vì một món có thể chứa cả sữa lẫn kem.'],
  'lecture08:8': ['cross', 'Ghép từng loại trà với mọi nguyên liệu từ sữa. Không cần công thức sẵn có vì đề yêu cầu mọi tổ hợp.'],
  'lecture08:9': ['left', 'Đặt drinks bên trái để giữ cả món chưa có công thức. Cột ingredient của món đó sẽ là NULL.'],
  'lecture08:10': ['left', 'Giữ mọi đồ uống rồi đếm f.ingredient. COUNT(*) sẽ tính cả dòng trống do phép nối tạo ra.'],
  'lecture08:11': ['right', 'Giữ bảng ingredients bên phải. Tìm dòng có f.drink_name bằng NULL để lấy nguyên liệu chưa được dùng.'],
  'lecture08:12': ['left', 'Đặt điều kiện milk trong ON. Món không dùng sữa vẫn xuất hiện với lượng NULL. Nếu lọc ở WHERE thì món đó biến mất.'],
  'lecture08:13': ['full', 'Ghép ưu đãi và đánh giá theo drink_name. USING cho một cột tên chung ngay cả khi món chỉ có ở một bên.'],
  'lecture08:14': ['self', 'Ghép hai đồ uống cùng quốc gia. So sánh tên bằng dấu < để chỉ lấy một chiều của mỗi cặp.'],
  'lecture08:15': ['self', 'Ghép hai đồ uống bằng giá. Dùng dấu < giữa hai tên để tránh tự ghép và tránh lặp cặp đảo.'],
  'lecture08:16': ['natural', 'So tên cột của formula và ingredients trước khi chạy. Ở đây cột chung là ingredient. Sau khi ghép, lọc loại plant.'],
  'lecture08:19': ['using', 'Nối drinks và formula theo drink_name. COUNT(*) đếm dòng công thức còn COUNT(DISTINCT d.drink_name) đếm món.'],
  'lecture08:20': ['left', 'Giữ mọi nguyên liệu qua hai lần nối trái. Đặt điều kiện cà phê trong ON của drinks và đếm d.drink_name để nhận 0 nếu không khớp.'],
  'lecture09:20': ['using', 'Trong truy vấn con, ghép theo ingredient để tìm các món dùng sữa. Dùng danh sách đó để lọc đồ uống trước khi so sánh giá.'],
  'lecture10:8': ['using', 'Trong EXISTS, nối công thức với nguyên liệu theo ingredient. Ràng buộc drink_name với món bên ngoài để chỉ kiểm tra món đang xét.'],
  'lecture10:14': ['derived', 'Tính giá trung bình mỗi nước thành bảng a. Nối lại với drinks theo country để mỗi món có thêm mức trung bình của nước mình.'],
  'lecture10:16': ['derived', 'Ghép mỗi món với giá trung bình của quốc gia tương ứng. CASE so sánh giá món với a.mean để gắn một trong ba nhãn.'],
  'lecture10:17': ['using', 'Với từng nguyên liệu bên ngoài, nối công thức và đồ uống theo drink_name rồi chỉ đếm công thức cà phê dùng nguyên liệu đó.'],
  'lecture10:19': ['using', 'Ghép theo drink_name để tạo bảng c chỉ chứa công thức cà phê. So sánh lượng trong cùng nguyên liệu trên tập đã lọc.'],
  'lecture10:20': ['using', 'Lọc công thức cà phê bằng cách nối formula với drinks trước. Khi đếm các mức lượng cao hơn, chỉ xét cùng nguyên liệu trong bảng c.'],
}

export function joinGuide(set, id) {
  const note = joinNotes[set + ':' + id]
  if (!note) return
  const [kind, explanation] = note
  const [goal, background, check] = joinTypes[kind]
  return {goal, background, explanation, check}
}


export const oralSteps = {
  1: ['Thuốc nào thỏa điều kiện?', 'Tìm Calcium (D09). Khi nối với bảng kê thuốc, dòng này có còn không?',
    "SELECT DrugNo, DrugName, DrugMethod\nFROM Drug\nWHERE DrugMethod = 'Oral use with water'\nORDER BY DrugNo;"],
  2: ['Bệnh án nào còn thiếu?', 'Chạy riêng câu 1 và tìm C03. Sau đó chạy lời giải đầy đủ và xem các cột thuốc của C03.',
    "SELECT DrugNo, DrugName, DrugMethod, PatCID\nFROM Drug LEFT JOIN PrescribedDrug USING (DrugNo)\nWHERE DrugMethod = 'Oral use with water'\nORDER BY DrugNo, PatCID;"]
}

export function coach({get, runExample, onToggle}) {
  let generation = 0, set, question, prompt
  function showInPane(target) {
    target.scrollTop = 0
  }
  function toggle(id, panel, show) {
    $(id).setAttribute('aria-expanded', String(show))
    $(id).querySelector('span').textContent = id === 'hint' ? 'Thinking process' : 'Solution'
    $(panel).hidden = !show
    if (id === 'hint') $('question').replaceChildren(...(show ? annotatedPrompt(prompt) : prose(prompt)))
  }
  let questionTopic
  function reset(enabled, setId, questionId, text, topic) {
    questionTopic = topic
    prompt = text
    set = setId
    question = questionId
    generation++
    $('coach').hidden = !enabled
    toggle('hint', 'clues', false)
    toggle('solution', 'worked', false)
    $('clues').replaceChildren()
    $('worked').replaceChildren()
  }
  function reveal(id, panel, build) {
    $(id).onclick = async () => {
      if ($('coach').hidden) return
      const target = $(panel)
      if (target.hidden) {
        if (id === 'hint') toggle('solution', 'worked', false)
        else toggle('hint', 'clues', false)
      }
      toggle(id, panel, target.hidden)
      onToggle(!target.hidden)
      if (target.hidden) return
      if (target.childNodes.length) return showInPane(target)
      const token = generation
      target.textContent = 'Loading…'
      try {
        const data = await get(id)
        if (generation !== token) return
        target.replaceChildren(...build(data).filter(Boolean))
        if (!target.hidden) showInPane(target)
      } catch (e) {
        if (generation !== token) return
        target.replaceChildren(e.message + ' ', link('Retry', () => {
          target.replaceChildren()
          target.hidden = true
          $(id).click()
        }))
      }
    }
  }
  reveal('hint', 'clues', data => walkthrough(set, question, data, questionTopic))
  function oralExercise() {
    if (set !== 'ed10' || !oralSteps[question]) return []
    const [title, task, query] = oralSteps[question]
    return [
      el('h3', {}, title), el('p', {}, task), sqlBlock(query),
      link('Chạy bước này', () => runExample(query))
    ]
  }
  reveal('solution', 'worked', ({sql, why, alternate}) => {
    const guide = joinGuide(set, question)
    if (guide) return [
      ...oralExercise(),
      el('h3', {}, 'Lời giải'), sqlBlock(sql),
      el('strong', {}, guide.goal), el('p', {}, ...prose(guide.explanation)),
      link('Chạy lời giải', () => runExample(sql)),
      el('span', {className: 'muted'}, 'Bài đang viết vẫn được giữ nguyên.'),
      ...(alternate ? [el('h3', {}, 'Cách khác'), sqlBlock(alternate), link('Chạy cách khác', () => runExample(alternate))] : []),
      el('details', {}, el('summary', {}, 'Giải thích gốc bằng tiếng Anh'), el('p', {}, ...prose(why)),
        set === 'fluency' && question === 21 && el('p', {}, ...prose('Why no CASE? The ON condition already restricts the matches to paid orders. If you join all statuses with USING instead, `SUM(CASE WHEN status = \'paid\' THEN qty * unit_price END)` lets only paid lines contribute. Wrap that sum in COALESCE for customers with no paid lines.')))
    ]
    return [
      el('h3', {}, 'Worked solution'),
      sqlBlock(sql),
      el('strong', {}, 'Why it works'),
      el('p', {}, ...prose(why)),
      link('Run solution', () => runExample(sql)), el('span', {className: 'muted'}, 'Your draft stays in the editor.'),
      ...(alternate ? [el('h3', {}, 'Alternative solution'), sqlBlock(alternate), link('Run alternative', () => runExample(alternate))] : []),
    ]
  })
  return reset
}

export const rowCount = n => n + (n === 1 ? ' row' : ' rows')
// An underscore is a natural place to wrap a long column heading in the lesson pane.
export const columnName = name => name.split(/(?<=_)/).flatMap((part, i) => i ? [el('wbr'), part] : [part])
export function rowsTable({names, rows}, flags = []) {
  if (!names.length) return el('p', {className: 'empty', textContent: 'No columns.'})
  const numeric = names.map((_, i) => rows.length > 0 && rows.every(r => r[i] === null || typeof r[i] === 'number' || /^-?\d+(\.\d+)?$/.test(r[i])))
  return el('table', {className: 'rows'},
    el('thead', {}, el('tr', {}, ...names.map(n => el('th', {}, ...columnName(n))))),
    el('tbody', {}, ...rows.slice(0, 500).map((r, i) => el('tr', {className: flags[i] ? 'diff' : ''},
      ...r.map((v, j) => el('td', {className: numeric[j] ? 'num' : ''}, v === null ? el('span', {className: 'null', textContent: 'NULL'}) : String(v)))))))
}

export function feedback(result, goNext) {
  const {passed, blank, error, results} = result
  const title = blank ? 'Unanswered' : passed ? 'Passed' : 'Try again'
  const banner = el('div', {className: 'verdict ' + (passed ? 'pass' : 'fail')},
    el('strong', {}, title), passed && goNext ? link('Next question', goNext) : null)
  const panel = $('feedback')
  panel.hidden = false
  // The output pane already shows detailed comparisons and SQL errors.
  if (!blank && !error) {
    const n = results.filter(t => t.ok).length
    banner.firstChild.textContent += ' · ' + n + '/' + results.length + ' datasets'
  }
  panel.replaceChildren(banner)
}

export function markOutput(result) {
  const parts = [el('p', {className: 'status ' + (result.passed ? 'pass' : 'fail')},
    icon(result.passed ? 'check-circle-fill' : 'exclamation-circle'), result.message)]
  const bad = result.results.find(c => !c.ok)
  if (bad) {
    const side = (name, data, flags) => el('div', {}, el('h3', {}, name + ' · ' + rowCount(data.rows.length)),
      el('div', {className: 'dt-scroll'}, rowsTable(data, flags)))
    parts.push(el('div', {className: 'compare'},
      side('Expected', bad.expected, bad.expected.missing), side('Your result', bad.actual, bad.actual.extra)))
    if (bad.expected.missing.some(Boolean) || bad.actual.extra.some(Boolean)) {
      parts.push(el('p', {className: 'muted'}, 'Highlighted rows have no match in the other result.'))
    }
  } else if (result.passed) {
    parts.push(el('p', {className: 'muted'}, result.results.map(c => 'Dataset ' + c.dataset + ' · ' + rowCount(c.rows)).join('    /    ')))
  }
  return parts
}


// Each entry follows the numbered exercises in the corresponding practice set.
const topics = {
  fluency: [
    'like range missing range logic calc unique member group count',
    'join join having all having exists having scalar union having',
    'spend local all exists stages pair local full having case',
    'rank stages exists every stages case group rank ties pair'
  ],
  cinema: [
    'pick filter filter logic member like missing unique sort range',
    'range calc count total group join chain chain count having',
    'having group having anti anti outer case cross pair union',
    'all local exists ties exists local exists stages exists stages',
    'local stages local pair stages window rank neighbor neighbor frame',
    'frame rank window every every sets window stages median frame'
  ],
  lecture07: ['pick pick filter filter filter logic member like like missing',
              'unique range calc total count group having having view having'],
  lecture08: ['key key join join join chain unique cross outer zero',
              'anti outer full pair pair natural union union count zero'],
  lecture09: ['scalar total scalar scalar ties member member exclude exclude all',
              'all scalar all having stages stages member scalar member all'],
  lecture10: ['group count local local exists local exists exists exists local',
              'ties ties exists stages case case local every ties stages']
}
const concepts = {
  pick: ["Read a table", "Each row is one record. SELECT chooses the columns you see. FROM identifies their table.", "Compare the headings in your result with the requested order."],
  filter: ["Choose rows", "WHERE tests one row at a time. A row survives only when the condition is true.", "Test a value exactly on the boundary. Should it stay?"],
  logic: ["Combine conditions", "AND requires both conditions. OR accepts either. Parentheses make the intended groups explicit.", "Try a row that satisfies only one condition."],
  like: ["Match text", "LIKE uses % for any number of characters and _ for exactly one. The position of each wildcard matters.", "Would the same letters in the middle of a word qualify?"],
  missing: ["Recognise missing values", "NULL means unknown. Equality with an unknown value cannot be true. Use IS NULL or IS NOT NULL to test it.", "An empty string is a known value. Should it be included?"],
  range: ["Check boundaries", "BETWEEN includes both ends. For timestamps, a range ending before the next day also covers times late on the last day.", "Check the first included value and the first excluded one."],
  calc: ["Compute a value", "An expression calculates a value per row. AS names the result. A 15% discount leaves 85% of the original price.", "Calculate one result by hand and check the rounding."],
  sort: ["Choose the first rows", "ORDER BY establishes the order before LIMIT takes a slice. A second sort key settles ties.", "If two values tie, which ID should come first?"],
  unique: ["Remove duplicate rows", "DISTINCT compares the entire list of selected columns. Adding a unique ID can make every row different again.", "Check two matching names with different IDs."],
  count: ["Count the right thing", "COUNT(*) counts rows. COUNT(column) skips NULL. COUNT(DISTINCT column) counts different known values.", "For values A, A and NULL the three counts are 3, 2 and 1."],
  total: ["Summarise a list", "An aggregate turns many values into one. SUM adds values, AVG gives the mean and COUNT measures how many there are.", "Would you count transactions or add quantities?"],
  group: ["Make one row per group", "GROUP BY puts rows with the same key together before an aggregate summarises each group.", "Pick one group and calculate its result by hand."],
  having: ["Filter groups", "WHERE removes individual rows before grouping. HAVING tests each group after its count or total is known.", "Which condition needs a finished total before it can be tested?"],
  key: ["Read the keys", "A primary key identifies a row. A foreign key stores the identifier of a related row in another table.", "Trace one key from one table to the other."],
  join: ["Connect matching rows", "JOIN pairs rows that satisfy a condition. USING names a shared key. One row can appear several times if it has several matches.", "Choose one key and count how many pairs it produces."],
  chain: ["Follow a chain of keys", "A linking table connects two sets of records. Follow one key at a time and check what a single resulting row represents.", "Run the first join alone. Does the next table need a different key?"],
  cross: ["Build all pairs", "CROSS JOIN pairs every row on one side with every row on the other. Two rows paired with three give six possibilities.", "Multiply the two input sizes before applying filters."],
  outer: ["Preserve unmatched rows", "LEFT JOIN keeps every left row. If no right row matches, its columns become NULL. A condition in ON controls which rows match.", "Find one unmatched row. Does it still appear?"],
  zero: ["Count missing matches", "LEFT JOIN keeps a row even when it finds no match. COUNT(*) counts that row, while COUNT of the matching key gives zero.", "Check a group that has no matching records."],
  anti: ["Find missing matches", "An outer join leaves NULL on the unmatched side. Test a key that is always filled in on real matches.", "A missing optional attribute alone cannot prove the entire row is missing."],
  full: ["Keep both lists", "FULL JOIN keeps matches and unmatched rows on either side. A missing partner leaves NULL in its columns.", "Test a left-only row, a right-only row and a match."],
  pair: ["Compare two rows", "Two aliases let the same table play two roles. For unordered pairs, requiring the first ID to be smaller prevents reversed pairs and self-pairs.", "Should both (1, 2) and (2, 1) appear?"],
  natural: ["Inspect shared names", "NATURAL JOIN compares every identically named column. USING gives you explicit control over which names must match.", "List all shared names before predicting the result."],
  union: ["Stack two lists", "UNION combines rows and removes duplicates. UNION ALL keeps repeats. Both inputs need compatible columns in the same order.", "What should happen if the same value occurs in both lists?"],
  scalar: ["Use one result as a value", "A scalar subquery supplies a single value for a comparison. Run the inner query alone first. Two rows would make a single comparison ambiguous.", "Can the inner query return two different rows?"],
  member: ["Test membership", "IN tests whether a value occurs in a list. A subquery can build that list by returning one column.", "Read the list on its own and check one candidate against it."],
  exclude: ["Exclude a list safely", "A NULL in a NOT IN list can make a non-match unknown. Remove missing values from the list or check for absence using NOT EXISTS.", "Try comparing 3 against the list (1, NULL)."],
  all: ["Compare with a whole set", "A comparison with ALL must hold for every returned value. ANY needs one successful comparison. ALL is true for an empty set, ANY is false.", "Try an empty comparison set. Should it qualify?"],
  exists: ["Test whether a match exists", "EXISTS asks whether an inner query returns at least one row. NOT EXISTS succeeds when it finds none. Extra matches do not multiply outer rows.", "Try a candidate with two matches and another with none."],
  local: ["Compare within a group", "A correlated subquery refers to the current outer row. Think of replacing its reference with one actual ID and rerunning the lookup for the next ID.", "Check the comparison uses the current group rather than the whole table."],
  stages: ["Build a result in stages", "A subquery in FROM or a named WITH query creates a temporary result for the next calculation. Decide what one row means at each stage.", "Run the first stage alone and check whether its key repeats."],
  ties: ["Preserve tied results", "A maximum is a value. Comparing each row to that value keeps every row that ties for it.", "Try a group with two equal winners."],
  every: ["Test an entire requirement list", "To prove every requirement is met, search for one missing requirement. If none is missing, the candidate qualifies.", "Would a candidate missing only the last requirement pass?"],
  case: ["Choose a value per row", "CASE checks conditions in order and returns the first matching value. Without an ELSE, an unmatched row contributes NULL.", "Predict the value for a row matching none of the conditions."],
  spend: ["Keep every customer", "In dataset A, Ava has paid and cancelled orders. Eli has only a pending order. Fay has no orders. All three need a row, but only Ava has paid.", "In A, expect six rows. Ava spent 62, while Eli and Fay each spent 0. In B, two people named Ava spent 65 and 135. Grouping by name alone would merge them."],
  window: ["Calculate across related rows", "OVER lets a calculation see related rows while keeping each row visible. PARTITION BY starts a fresh calculation for each group.", "Check where the calculation restarts."],
  rank: ["Rank and handle ties", "ROW_NUMBER numbers rows individually. DENSE_RANK gives equal values the same place, with no gap after a tie.", "Try values 9, 9 and 7. Are you ranking rows or distinct values?"],
  neighbor: ["Compare neighbouring rows", "LAG reads an earlier row. LEAD reads a later one. The order inside OVER defines which row is next.", "What happens at the first or last row of each group?"],
  frame: ["Choose a moving range", "A window frame defines the rows used for each calculation. A running total grows from the start. A rolling average drops older rows.", "List the rows in the frame for the fourth result."],
  sets: ["Compare two lists", "INTERSECT keeps shared values. EXCEPT removes values found in the second list. Parentheses control which comparison runs first.", "Trace one value present in all three sets."],
  median: ["Find the middle", "Sort the values. For an even count, the continuous median is halfway between the two middle values.", "For 2, 4, 8 and 90 the midpoint is 6."],
  view: ["Read a saved query", "A view gives a saved query a table name. Query its exposed columns in the same way you would query a table.", "Which rows did the view already filter out?"]
}

const topicFor = (set, id, topic) => topic ?? topics[set]?.join(' ').split(' ')[id - 1]
export function teachingPlan(set, id, clue, hint, questionTopic) {
  if (set === 'ed10' && id === 1) return {
    goal: 'Keep every qualifying drug',
    background: 'Drug stores the method. PrescribedDrug links a drug number to a chart number.',
    steps: [
      ['Filter', 'Start with Drug. Which rows have DrugMethod equal to “Oral use with water”?'],
      ['Match', 'Use LEFT JOIN with Drug on the left. USING (DrugNo) matches equal drug numbers and gives you one shared DrugNo column.'],
      ['Reverse', 'Swap the tables and try RIGHT JOIN. Which side holds Drug now?']
    ],
    check: 'Calcium (D09) has no prescription. Its PatCID should be NULL.'
  }
  if (set === 'ed10' && id === 2) return {
    goal: 'Keep every chart and every qualifying drug',
    background: 'Read the query inside the parentheses first. It answers Q1. The outer query adds the charts that Q1 missed.',
    steps: [
      ['Build the drug list', 'Join Drug to PrescribedDrug using DrugNo. Keep unused oral drugs with LEFT JOIN. Filter by method inside this list.'],
      ['Match by chart', 'Call the list x and PatMChart c. Match c.PatCID to x.PatCID. In this workspace, only the chart has PatID, so select c.PatID.'],
      ['Keep both sides', 'FULL JOIN keeps chart C03 with NULL drug details and drug D09 with NULL chart details. A match such as C01 and D16 has both.']
    ],
    check: 'In dataset B, C06 has two topical prescriptions. A final WHERE would reject both rows because Topical is neither oral nor NULL. Filter first so C06 appears once with empty drug columns.'
  }
  const topic = topicFor(set, id, questionTopic)
  const [goal, background, check] = concepts[topic] ?? concepts.pick
  const steps = topic === 'spend' ? [
    ['Every customer', 'Start with `customers`. An ordinary JOIN loses Fay. LEFT JOIN keeps her and fills the missing order columns with NULL. Use it again for `lines` so she survives both joins.'],
    ['Paid orders', 'Match only paid orders in ON. Eli then stays with no matching order. A WHERE filter after the join would remove both Eli and Fay.'],
    ['Spent', 'For each line, multiply `qty` by `unit_price`. Group by customer ID and name, then SUM the line values. Two people can share a name.'],
    ['Zero if none', 'SUM returns NULL when it has no numbers to add. `COALESCE(total, 0)` supplies the required zero. Sort by `customer_id`.']
  ] : [['Read the task', clue], ['Build the query', hint]]
  return {goal, background, check, steps}
}
function walkthrough(set, id, data, topic) {
  const guide = joinGuide(set, id)
  const original = englishWalkthrough(set, id, data, topic)
  if (!guide) return original
  const steps = set === 'ed10' && id === 2 ? [
    'Chạy câu 1 trước. Nối Drug với PrescribedDrug qua DrugNo bằng LEFT JOIN để giữ cả thuốc chưa kê. Lọc phương thức dùng thuốc ngay trong bước này.',
    'Đặt tên kết quả là x. Bảng PatMChart có tên ngắn là c. Nối c.PatCID với x.PatCID. Chỉ c có PatID trong bộ dữ liệu này.',
    'Dùng FULL JOIN để giữ cả bệnh án C03 chưa kê thuốc và thuốc D09 chưa có bệnh án. C01 và D16 là một cặp khớp.'
  ] : guide.explanation.split(/(?<=\.) /)
  const checks = {
    'ed10:1': 'Calcium (D09) chưa được kê. PatCID của thuốc này phải là NULL.',
    'ed10:2': 'Trong bộ B, C06 có hai lần kê thuốc bôi. Nếu lọc ở WHERE cuối cùng, cả hai dòng đều bị loại vì Topical khác giá trị cần tìm và cũng khác NULL. Lọc thuốc trước sẽ giữ C06 đúng một lần.',
    'fluency:21': 'Trong bộ A, Eli chỉ có đơn chờ xử lý, còn Fay chưa đặt hàng. Cả hai phải có tổng bằng 0.'
  }
  return [
    el('div', {className: 'guide-label'}, 'Cách nối bảng'),
    el('h3', {}, guide.goal), el('p', {}, ...prose(guide.background)),
    el('ol', {}, ...steps.map(step => el('li', {}, el('p', {}, ...prose(step))))),
    el('div', {className:'guide-check'}, el('strong', {}, 'Tự kiểm tra'),
      el('p', {}, ...prose(checks[set + ':' + id] ?? guide.check))),
    el('details', {}, el('summary', {}, 'Gợi ý gốc bằng tiếng Anh'), ...original)
  ]
}
function englishWalkthrough(set, id, data, topic) {
  const {goal, background, steps, check} = teachingPlan(set, id, data.clue, data.hint, topic)
  return [
    el('div', {className:'guide-label'}, 'What you’ll learn'),
    el('h3', {}, goal),
    el('p', {}, ...prose(background)),
    el('div', {className:'hint-source muted'}, 'Examples use dataset A unless specified.'),
    el('ol', {}, ...steps.map(([label, text]) =>
      el('li', {}, el('strong', {}, label), el('p', {}, ...prose(text))))),
    el('div', {className:'guide-check'}, el('strong', {}, 'Check your reasoning'), el('p', {}, ...prose(check)))
  ]
}


// Mixed mode hides lesson topics and method hints until the learner opens help.
// Each numbered entry is [difficulty, title, optional replacement prompt].
const catalog = {
  ed07: {
    1: ['easy', 'Drug directory'],
    2: ['easy', 'Drug price list'],
    3: ['easy', 'Administration methods'],
    4: ['easy', 'Affordable oral medicines'],
    5: ['easy', 'Alternative dosage schedules'],
    6: ['medium', 'Patients in three suburbs', 'Give all patient details for addresses in Sydney, Mortdale or Ultimo, regardless of letter case. Sort by patient ID.'],
    7: ['easy', 'Mid-priced medicines'],
    8: ['easy', 'The “ine” suffix', 'Show all columns for drugs whose names end with the letters “ine”. Sort by DrugName.'],
    9: ['easy', 'Patient phone directory'],
    10: ['easy', 'Size of the drug catalogue'],
    11: ['easy', 'Number of administration methods'],
    12: ['easy', 'Lowest oral medicine price'],
    13: ['easy', 'Panadol and Aspirin total'],
    14: ['medium', 'Typical prices by method', 'For each administration method, show DrugMethod and the average drug price as avgPrice. Sort by DrugMethod, then avgPrice.'],
    15: ['medium', 'Methods shared by several drugs', 'For methods used by more than one drug, show DrugMethod and the average drug price as avgPrice. Sort by DrugMethod, then avgPrice.']
  },
  ed08: {
    1: ['medium', 'Nursing positions', 'List the first name, last name and position of every nurse. Sort by first name, then last name.'],
    2: ['medium', 'Wards with staff from Victoria', 'List each ward number once where a staff member from Victoria (VIC) has worked. Sort by ward number ascending.'],
    3: ['medium', 'Christopher’s ward history', 'Show the number and name of each ward where Christopher Hanton has worked, once per ward. Sort by ward number, then name.'],
    4: ['medium', 'Wards with night shifts', 'List each ward name once where a nurse worked a “Night” shift. Sort alphabetically.'],
    5: ['medium', 'Colleagues in the same state', 'List the first and last names of all staff living in the same state as employee S632, including S632. Sort by first name.'],
    6: ['medium', 'Higher salaries', 'Show first name, last name and salary for staff earning more than Christopher Hanton (S632). Sort by first name, then last name.'],
    7: ['medium', 'Christopher’s pay and assignments', 'Show Christopher Hanton’s (S632) salary, ward number and ward name once for each ward he has worked in. Sort by salary, then ward number.'],
    8: ['hard', 'Two salary benchmarks', 'Show first name, last name and salary for staff earning strictly between the salaries of Mikalya Vida (S837) and Natasha Laboureyas (S673). Either employee could earn more. Sort by first name, then last name.'],
    9: ['medium', 'Complete ward roster', 'Show every ward number and the nurse ID for each assignment there. Include wards without assignments. Sort by ward number, then nurse ID. Try two different approaches.'],
    10: ['medium', 'Staff without ward assignments', 'Which staff members have never worked in a ward? Show only their staff IDs in ascending order.'],
    11: ['medium', 'Ward capacity since 2014', 'For every ward listed in Ward2014, show its 2014 name and its current capacity if it still operates. Sort by the 2014 name, then capacity.'],
    12: ['medium', 'Wards closed since 2014', 'List the names of wards that operated in 2014 but no longer operate. Sort alphabetically.']
  },
  ed09: {
    1: ['medium', 'Jane’s admissions', 'List admission dates and symptoms for Jane Adams. Sort by admission date newest first, then symptoms alphabetically. Try two different approaches.'],
    2: ['hard', 'Patients from Mitchell’s state', 'Show first and last names of other patients from the same state as Mitchell Newell. Exclude Mitchell himself. Sort by first name, then last name. Try two different approaches.'],
    3: ['hard', 'Nurofen and Morphine prices', 'List drug names and prices from the price of Nurofen to the price of Morphine, including both endpoints. Sort by price descending, then name ascending. Try two different approaches.'],
    4: ['medium', 'Priciest medicines', 'Show the name and price of every drug tied for the highest price. Sort by drug name ascending.'],
    5: ['medium', 'Below-average medicines', 'Show names and prices of drugs costing less than the average drug price. Sort by price descending, then name ascending.'],
    6: ['medium', 'Doctor-directed dosages', 'Show names and prices of drugs cheaper than every drug whose dosage is “As prescribed by doctor”. Sort by price descending, then name ascending.'],
    7: ['hard', 'Panadol or Nurofen recipients', 'List patient ID, first name and last name once per patient prescribed Panadol or Nurofen. Sort by patient ID ascending.'],
    8: ['exam', 'Largest Panadol prescription', 'Who received the largest single prescription of Panadol (D1486032)? Show the first and last names of all qualifying patients, once per patient. Sort by first name, then last name.'],
    9: ['exam', 'Charts with the most prescriptions', 'For each chart tied for the most prescriptions, show patient ID, chart ID and number of prescriptions. Sort by patient ID, then chart ID ascending.'],
    10: ['hard', 'Vitamin C prescriptions', 'For every chart with a Vitamin C prescription, show patient ID, chart ID, admission date and diagnosis. Sort by admission date descending, then patient ID, chart ID and diagnosis ascending.'],
    11: ['hard', 'Drugs at the latest admission', 'Show the name and description of each drug prescribed on charts with the latest admission date. Sort by name, then description ascending.']
  },
  ed10: {
    1: ['medium', 'Outer joins · All oral drugs', 'List every drug with method “Oral use with water” and each chart that includes it. Keep drugs with no chart. Show DrugNo, DrugName, DrugMethod and PatCID. Sort by DrugNo, then PatCID. Try writing it once with LEFT JOIN and once with RIGHT JOIN.'],
    2: ['exam', 'Full join · All charts and oral drugs', 'Match charts to the “Oral use with water” drugs prescribed on them. Keep every qualifying drug, even if unused. Show each chart with no qualifying prescription once with NULL drug details, including charts that only have other drugs. Show PatID, PatCID, DrugNo, DrugName and DrugMethod. Sort by PatID, PatCID, then DrugNo.'],
    3: ['medium', 'Drugs absent from patient charts', 'Which drugs appear on no patient chart? Show DrugNo and DrugName, sorted alphabetically by DrugName.'],
    4: ['medium', 'Medicines never prescribed', 'Find drugs that have never appeared on a patient chart. Show DrugNo and DrugName, sorted alphabetically by DrugName.'],
    5: ['hard', 'Largest prescriptions per medicine', 'For each prescribed drug, show DrugNo and PatCID for every chart with its largest single prescription amount. Keep ties and show each pair once. Sort by DrugNo, then PatCID ascending.'],
    6: ['medium', 'Medicines shared across charts', 'Show DrugNo once for every drug prescribed on more than one different chart. Sort by DrugNo ascending.']
  },
  edbonus: {
    1: ['easy', 'Complete product catalogue'],
    2: ['easy', 'Product finishes and prices'],
    3: ['easy', 'Products within budget'],
    4: ['easy', 'Budget range by price'],
    5: ['easy', 'Product line sizes', 'Show each productlineid and the number of products it contains as product_count.'],
    6: ['medium', 'Multi-product lines', 'Show productlineid and product_count for each line containing more than one product.'],
    7: ['medium', 'Multi-product lines by ID', 'Show productlineid and product_count for lines containing more than one product. Sort by productlineid ascending.'],
    8: ['medium', 'Price ranges by line', 'For each productlineid, show the lowest and highest standard prices and the difference between them. Name these columns lowest, highest and difference.'],
    9: ['hard', 'Widest price ranges', 'For each line with more than one product, show productlineid, lowest, highest and difference for its standard prices. Put the widest price range first.'],
    10: ['easy', 'Product line values', 'Show each productlineid and the total standard price of all its products as total.'],
    11: ['medium', 'Product lines worth at least $400', 'Show productlineid and the total standard price of each line’s products as total. Keep totals of at least $400, largest first.'],
    12: ['medium', 'Typical price per product line', 'For each productlineid, show the number of products as product_count and their average standard price as average_price, rounded to two decimal places.'],
    13: ['exam', 'Premium product lines', 'Keep lines whose unrounded average standard price is at least $200. Show productlineid, product_count and average_price rounded to two decimal places. Sort by the unrounded average, highest first.']
  },
  fluency: {
    1: ['easy', 'Products beginning with P'],
    2: ['easy', 'Mid-priced coffees'],
    3: ['easy', 'Missing customer cities'],
    4: ['easy', 'Paid January orders'],
    5: ['easy', 'Milk-heavy recipes'],
    6: ['easy', 'Home department sale'],
    7: ['easy', 'Coffee origins outside Italy'],
    8: ['easy', 'Unsettled orders'],
    9: ['easy', 'Department price ranges'],
    10: ['easy', 'Menu overview'],
    11: ['medium', 'Buyers on paid orders'],
    12: ['medium', 'Plant ingredients in bulk', 'Return drink_name, ingredient and amount for plant ingredients used in quantities of at least 10.'],
    13: ['medium', 'Cities with several customers'],
    14: ['medium', 'Teas above a coffee price'],
    15: ['medium', 'Large paid orders'],
    16: ['medium', 'Unrated offers'],
    17: ['medium', 'Baskets across departments'],
    18: ['medium', 'Products priced like Mug'],
    19: ['medium', 'Offers and reviews directory'],
    20: ['medium', 'Popular ingredients'],
    21: ['hard', 'Every customer’s spending'],
    22: ['hard', 'Department bargains'],
    23: ['hard', 'Premium coffees without milk'],
    24: ['hard', 'Cancelled sales'],
    25: ['hard', 'Best-selling products'],
    26: ['hard', 'International price matches'],
    27: ['hard', 'Latest paid orders'],
    28: ['hard', 'Offers and ratings overview'],
    29: ['hard', 'Repeat Office buyers'],
    30: ['hard', 'Recipe labels'],
    31: ['exam', 'Top two department prices'],
    32: ['exam', 'Above-average paid orders'],
    33: ['exam', 'First purchase per customer'],
    34: ['exam', 'Complete Office collections'],
    35: ['exam', 'Department revenue shares'],
    36: ['hard', 'Coffee-only ingredients'],
    37: ['hard', 'Discount audit'],
    38: ['exam', 'Second-largest coffee quantities'],
    39: ['exam', 'Top spenders in each city'],
    40: ['exam', 'Frequently paired products']
  },
  cinema: {
    1: ['easy', 'Movie catalogue'],
    2: ['easy', 'Science fiction night'],
    3: ['easy', 'Short films'],
    4: ['easy', 'Paid group bookings'],
    5: ['easy', 'Unsettled bookings'],
    6: ['easy', 'Titles beginning with P'],
    7: ['easy', 'Missing home cities'],
    8: ['easy', 'Cities on the mailing list'],
    9: ['easy', 'Four priciest screenings'],
    10: ['easy', 'January sign-ups'],
    11: ['easy', 'February screenings'],
    12: ['easy', 'Member ticket prices'],
    13: ['easy', 'Member locations'],
    14: ['easy', 'Paid bookings and seats'],
    15: ['medium', 'Movie ratings'],
    16: ['medium', 'Gold room schedule'],
    17: ['medium', 'Group ticket costs'],
    18: ['medium', 'Five-star reviews'],
    19: ['medium', 'Screening sales overview'],
    20: ['medium', 'Movies in multiple rooms'],
    21: ['medium', 'Audience picks'],
    22: ['medium', 'Ticket sales by genre'],
    23: ['medium', 'Fans of several films'],
    24: ['medium', 'Movies awaiting a slot'],
    25: ['medium', 'Members yet to pay'],
    26: ['hard', 'Seats still available'],
    27: ['hard', 'Room sales by status'],
    28: ['medium', 'Preview invitations'],
    29: ['medium', 'Films of equal length'],
    30: ['medium', 'Preview contact list', 'Find members with a pending booking or a five-star review they wrote. Show member_id and member_name once per member, even if both conditions apply. Sort by member_id ascending.'],
    31: ['medium', 'Longer than every comedy', 'Find non-comedy movies longer than every comedy. Return movie_id, title and minutes. Sort by minutes descending, then movie_id ascending.'],
    32: ['hard', 'Room price premiums'],
    33: ['hard', 'Missing reviews'],
    34: ['hard', 'Longest films by genre'],
    35: ['hard', 'Red and Blue regulars'],
    36: ['hard', 'Personal favourites'],
    37: ['hard', 'Bookings without sales'],
    38: ['hard', 'Return visits'],
    39: ['hard', 'Earliest paid screening'],
    40: ['exam', 'Spending above the city average'],
    41: ['exam', 'Record low ticket prices'],
    42: ['hard', 'Above-average audiences'],
    43: ['hard', 'Tough critics'],
    44: ['exam', 'Regular pairs'],
    45: ['exam', 'Mixed demand'],
    46: ['hard', 'Room running order'],
    47: ['hard', 'Feature lengths by genre'],
    48: ['hard', 'Ticket price changes'],
    49: ['exam', 'Room turnaround times'],
    50: ['exam', 'Daily box office'],
    51: ['exam', 'Three-show attendance average'],
    52: ['exam', 'Room bestsellers'],
    53: ['exam', 'Members’ shares of a show'],
    54: ['exam', 'Visitors to every room'],
    55: ['exam', 'Drama completists'],
    56: ['hard', 'Genre club invitations', 'Find members who paid for both Drama and Comedy but never Sci-Fi. Return member_id once per qualifying member, sorted ascending.'],
    57: ['exam', 'Consecutive show days'],
    58: ['exam', 'Movie sales and reviews'],
    59: ['hard', 'Room price midpoint'],
    60: ['exam', 'The booking that fills a show']
  },
  lecture07: {
    1: ['easy', 'Full drinks menu'],
    2: ['easy', 'Drink origins'],
    3: ['easy', 'Italian drinks'],
    4: ['easy', 'Drinks under six'],
    5: ['easy', 'Tea selection'],
    6: ['easy', 'Premium Italian and Australian drinks'],
    7: ['easy', 'Italian and Japanese drinks'],
    8: ['easy', 'Names containing a lowercase a'],
    9: ['easy', 'Short names ending in t'],
    10: ['easy', 'Specials without notes', 'Show drink_name for specials with a missing note.'],
    11: ['easy', 'Countries on the menu'],
    12: ['easy', 'Mid-priced drinks'],
    13: ['easy', 'Menu price increase'],
    14: ['easy', 'Menu price summary'],
    15: ['easy', 'Notes on specials'],
    16: ['easy', 'Typical price by country'],
    17: ['medium', 'Countries with several drinks'],
    18: ['medium', 'Countries with budget options'],
    19: ['easy', 'Coffees above five', 'From coffee_menu, return drink_name and price for coffees priced above 5. Show the cheapest first, then sort by name ascending.'],
    20: ['hard', 'Countries with premium coffees']
  },
  lecture08: {
    1: ['easy', 'Latte recipe'],
    2: ['easy', 'Dairy inventory'],
    3: ['medium', 'Recipe lines and prices'],
    4: ['medium', 'Ingredient details by recipe'],
    5: ['medium', 'Inside a mocha', 'Show ingredient and type for every ingredient in a mocha.'],
    6: ['medium', 'Dairy in coffee recipes'],
    7: ['medium', 'Dairy drinks by name'],
    8: ['medium', 'Tea tasting combinations'],
    9: ['medium', 'Complete recipe directory'],
    10: ['medium', 'Recipe size for every drink'],
    11: ['medium', 'Ingredients without recipes', 'Return ingredient for every ingredient missing from all recipes.'],
    12: ['medium', 'Milk in each drink'],
    13: ['hard', 'Offers and customer ratings'],
    14: ['hard', 'Drinks with a common origin'],
    15: ['hard', 'Drinks with matching prices'],
    16: ['medium', 'Plant ingredients by drink', 'Return drink_name and ingredient for every plant ingredient in each recipe.'],
    17: ['medium', 'Menu and ingredient index'],
    18: ['medium', 'Offer and rating entries', 'Return a single drink_name column with one entry for each offer and one for each rating. Keep every occurrence.'],
    19: ['hard', 'Recipe coverage by country'],
    20: ['exam', 'Ingredient use in coffee']
  },
  lecture09: {
    1: ['easy', 'Flat white’s origin'],
    2: ['easy', 'Typical menu price'],
    3: ['medium', 'Drinks above the menu average'],
    4: ['medium', 'Drinks from flat white’s country'],
    5: ['medium', 'Highest-priced drinks'],
    6: ['medium', 'Drinks made with milk', 'Return drink_name and price for drinks containing milk.'],
    7: ['medium', 'Dairy on the menu', 'Return drink_name once per drink containing at least one dairy ingredient.'],
    8: ['medium', 'Drinks awaiting recipes', 'Return drink_name for drinks with no recorded recipe.'],
    9: ['hard', 'Unblocked drinks', 'The blocklist has a missing drink name. Return drink_name for every drink except those explicitly named on the blocklist.'],
    10: ['medium', 'Above Italian prices'],
    11: ['medium', 'Drinks cheaper than a tea'],
    12: ['medium', 'Inside the tea price range'],
    13: ['hard', 'Icelandic price comparison', 'Return drink_name for drinks more expensive than every drink from Iceland. A drink qualifies if no Icelandic drink costs as much or more, even when Iceland has no drinks.'],
    14: ['hard', 'Countries above the menu average'],
    15: ['hard', 'Average recipe size'],
    16: ['hard', 'Recipes with the most ingredients'],
    17: ['medium', 'Countries with tea and coffee'],
    18: ['medium', 'Latte to mocha prices'],
    19: ['hard', 'Milk coffees above tea prices'],
    20: ['exam', 'Premium dairy drinks abroad', 'Find drinks containing dairy that cost more than every tea. Exclude the country of flat white. Return drink_name and price once per drink. Sort by price descending, then drink_name ascending.']
  },
  lecture10: {
    1: ['easy', 'Italian menu average'],
    2: ['easy', 'Mocha recipe size'],
    3: ['medium', 'Recipe lines per drink', 'Return drink_name and the number of recipe lines as line_count for every drink. Include zero for drinks without recipes.'],
    4: ['medium', 'Drinks and local prices'],
    5: ['medium', 'Drinks with recipes', 'Return drink_name once per drink with at least one recipe line.'],
    6: ['hard', 'Drinks above local prices'],
    7: ['medium', 'Unused ingredients', 'Return ingredient for each ingredient that no drink uses.'],
    8: ['medium', 'Recipes containing dairy', 'Return drink_name once for each drink whose recipe includes a dairy ingredient.'],
    9: ['hard', 'Recipes without milk'],
    10: ['medium', 'Drinks sharing a price'],
    11: ['hard', 'Country price leaders'],
    12: ['hard', 'Largest ingredient quantities'],
    13: ['hard', 'Category price leaders', 'Return category and drink_name for the most expensive drinks in each category. Include every tie.'],
    14: ['medium', 'Country prices beside each drink', 'For every drink, return drink_name, country and local_mean, the unrounded average price of all drinks from that country.'],
    15: ['medium', 'Recipe availability', 'Return drink_name and status for every drink. Set status to “listed” for drinks with a recipe and “missing” for the rest.'],
    16: ['hard', 'Local price bands'],
    17: ['hard', 'Coffee recipes per ingredient', 'For every ingredient, return ingredient and the number of coffee drinks using it as coffee_count. Include ingredients used in zero coffees.'],
    18: ['exam', 'The complete dairy range', 'Return drink_name for drinks containing every dairy ingredient in the inventory.'],
    19: ['exam', 'Largest quantities in coffee'],
    20: ['exam', 'Most generous coffee recipes']
  }
}

export function mixedInfo(setId, id) {
  const entry = catalog[setId]?.[id]
  if (!Array.isArray(entry)) return
  const [level, title, question] = entry
  return {level, title, question}
}

export const levels = {all: 'All levels', easy: 'Easy', medium: 'Medium', hard: 'Hard', exam: 'Exam'}

// Different lessons sometimes ask for the same result using different techniques.
const variants = [
  ['edclass:10', 'edclass:18'], ['edclass:11', 'edclass:19'],
  ['ed10:3', 'ed10:4'], ['lecture08:7', 'lecture09:7', 'lecture10:8'],
  ['lecture08:10', 'lecture10:3'], ['lecture08:11', 'lecture10:7'],
  ['lecture08:13', 'fluency:28'], ['edbonus:3', 'edbonus:4'], ['edbonus:6', 'edbonus:7']
]
const family = new Map(variants.flatMap((ids, i) => ids.map(id => [id, i])))

export function makeBank(sets) {
  const bank = new Map()
  for (const set of sets) for (const q of set.questions) {
    if (!q.id) continue
    const key = set.id + ':' + q.id
    const info = mixedInfo(set.id, q.id) ?? q
    const topic = concepts[topicFor(set.id, q.id, q.topic)]?.[0] ?? 'Other SQL'
    bank.set(key, {key, set, q, topic, level: info.level, title: info.title, question: info.question || q.question})
  }
  return bank
}

// Draw without replacement. Prefer a different source and keep near-duplicates apart.
export function shuffle(keys, previous = [], random = Math.random) {
  const pool = [...keys], order = [], recent = previous.slice(-8)
  while (pool.length) {
    const last = recent.at(-1)
    const available = pool.filter(k => k !== last && (!family.has(k) || !recent.some(r => family.get(r) === family.get(k))))
    const other = available.filter(k => k.split(':')[0] !== last?.split(':')[0])
    const choices = other.length ? other : available.length ? available : pool
    const key = choices[Math.floor(random() * choices.length)]
    order.push(key)
    pool.splice(pool.indexOf(key), 1)
    recent.push(key)
    if (recent.length > 8) recent.shift()
  }
  return order
}

// Every pack uses the same progression. Deal each difficulty without replacement.
export const packSize = 20
const quotas = {easy: 5, medium: 7, hard: 5, exam: 3}
const slots = Object.entries(quotas).flatMap(([level, n]) => Array(n).fill(level))

function deal(bank, previous = []) {
  const packs = bank.size / packSize
  const order = []
  for (const [level, count] of Object.entries(quotas)) {
    const keys = [...bank.values()].filter(c => c.level === level).map(c => c.key)
    if (keys.length !== packs * count) throw Error('Unexpected question count for ' + level)
    const pool = shuffle(keys, previous)
    for (let i = 0; i < packs; i++) {
      const start = i * packSize + slots.indexOf(level)
      for (let j = 0; j < count; j++) {
        const recent = order.slice(Math.max(0, start + j - 8), start + j)
        const candidate = pool.findIndex(k => !family.has(k) || !recent.some(r => family.get(r) === family.get(k)))
        order[start + j] = pool.splice(Math.max(0, candidate), 1)[0]
      }
    }
  }
  return order
}

export function deckFor(bank, saved, nextLap = false) {
  const order = saved?.order
  const included = new Set(Array.isArray(order) ? order : [])
  const valid = Array.isArray(order) && order.length === included.size && order.every(key => bank.has(key)) &&
    [...bank.keys()].every(key => included.has(key) || saved.marks?.[key] === 'pass') &&
    Number.isInteger(saved.index) && saved.index >= 0 && saved.index < order.length
  if (valid && !nextLap) return saved
  // Carry over browser drafts and marks from the former all-level deck.
  return {level: 'all', order: deal(bank, valid ? order : []), index: 0,
    lap: (saved?.lap || 1) + Number(nextLap), marks: nextLap ? {} : saved?.marks ?? {}}
}

export function reshuffle(bank, deck) {
  const marks = {...deck.marks}
  for (const {key, q} of bank.values()) if (q.passed) marks[key] = 'pass'
  const order = deal(bank, deck.order).filter(key => marks[key] !== 'pass')
  if (!order.length) return null

  // Removing passed cards can bring the start of the next pack into this one.
  const rank = key => slots.indexOf(bank.get(key).level)
  for (let i = 0; i < order.length; i += packSize) {
    const pack = order.slice(i, i + packSize).sort((a, b) => rank(a) - rank(b))
    order.splice(i, pack.length, ...pack)
  }
  if (order.length > 1 && order[0] === deck.order[0] && rank(order[0]) === rank(order[1])) {
    [order[0], order[1]] = [order[1], order[0]]
  }
  return {...deck, order, marks, index: 0}
}

// Describe observable symptoms. A row-count mismatch alone cannot identify a bad join.
export function issue(row) {
  if (row.kind === 'Draft' || (!row.error && row.pass !== false)) return ''
  if (row.legacy) return 'Earlier failure'
  const m = row.message || ''
  if (/syntax error|unterminated/i.test(m)) return 'Syntax'
  if (/ambiguous/i.test(m)) return 'Ambiguous reference'
  if (/must appear in the GROUP BY|aggregate function/i.test(m)) return 'Grouping or aggregate'
  if (/does not exist|missing FROM-clause/i.test(m)) return 'Unknown name or type'
  if (/column names/i.test(m)) return 'Column names or order'
  if (/number of rows/i.test(m)) return 'Row count'
  if (/boundaries and calculations/i.test(m)) return 'Values'
  if (/tie breakers/i.test(m)) return 'Sort order'
  return row.error ? 'Other SQL error' : 'Other mismatch'
}

export function patterns(sql) {
  const code = sql.replace(/--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:""|[^"])*"/g, ' ')
  const found = []
  const words = code.match(/\b(?:SELECT|FROM|WHERE|AND|OR|ORDER|GROUP|BY|JOIN|ON|HAVING|AS|WITH|LIMIT)\b/gi) ?? []
  if (words.length) found.push(words.every(w => w === w.toUpperCase()) ? 'Uppercase keywords'
    : words.every(w => w === w.toLowerCase()) ? 'Lowercase keywords' : 'Mixed keyword case')
  for (const [label, pattern] of [
    ['JOIN', /\bjoin\b/i], ['LEFT JOIN', /\bleft\s+(outer\s+)?join\b/i],
    ['Subquery', /\(\s*select\b/i], ['CTE', /\bwith\s+\w+\s+as\s*\(/i],
    ['GROUP BY', /\bgroup\s+by\b/i], ['HAVING', /\bhaving\b/i],
    ['DISTINCT', /\bdistinct\b/i], ['SELECT *', /\bselect\s+\*/i],
    ['BETWEEN', /\bbetween\b/i], ['EXISTS', /\bexists\b/i],
    ['Window function', /\bover\s*\(/i], ['Trailing semicolon', /;\s*$/],
  ]) if (pattern.test(code)) found.push(label)
  return found
}

export function analyse(bank, history) {
  const topics = new Map(), questions = new Map(), errors = new Map(), style = new Map()
  const add = (map, k) => map.set(k, (map.get(k) || 0) + 1)
  let executions = 0, attempts = 0, failures = 0
  for (const row of history) {
    const card = bank.get(row.key)
    if (!card || row.kind === 'Draft') continue
    if (row.sql) {
      executions++
      for (const tag of patterns(row.sql)) add(style, tag)
    }
    const problem = issue(row)
    if (problem && !row.legacy) add(errors, problem)
    if (row.kind !== 'Mark') continue
    if (!row.legacy) {
      attempts++
      if (!row.pass) failures++
    }
    for (const [map, key] of [[topics, card.topic], [questions, row.key]]) {
      const stats = map.get(key) ?? {key, failed: 0, total: 0}
      stats.total++
      if (!row.pass) stats.failed++
      stats.lastFailed = !row.pass
      map.set(key, stats)
    }
  }
  const weak = [...topics.values()].filter(t => t.failed)
    .sort((a, b) => b.failed / b.total - a.failed / a.total || b.failed - a.failed)
  const retry = [...questions.values()].filter(t => t.failed)
    .sort((a, b) => Number(b.lastFailed) - Number(a.lastFailed) || b.failed - a.failed).map(t => t.key)
  const related = weak.flatMap(t => [...bank.values()].filter(c =>
    c.topic === t.key && !questions.has(c.key) && !c.q.passed).map(c => c.key))
  const candidates = [...new Set([...retry, ...related])]
  const personal = candidates.length ? [...new Set([...candidates,
    ...[...bank.values()].filter(c => !questions.has(c.key) && !c.q.passed).map(c => c.key),
    ...bank.keys()])].slice(0, packSize) : []
  const ranked = map => [...map].sort((a, b) => b[1] - a[1])
  return {weak, retry, personal, errors: ranked(errors), style: ranked(style), attempts, failures, executions}
}

export function reviewDeck(bank, keys, level, title, saved) {
  const order = [...new Set(keys)].filter(k => bank.has(k))
  for (let i = 0; i < order.length; i += packSize) {
    const chunk = order.slice(i, i + packSize).sort((a, b) =>
      slots.indexOf(bank.get(a).level) - slots.indexOf(bank.get(b).level))
    order.splice(i, chunk.length, ...chunk)
  }
  return {level, title, order, lap: 1, index: 0, marks: saved?.marks ?? {}}
}
