// Keep the choice of a calculation strategy separate from the requested answer format.
const divisionTips = {
  groups: 'Khi mới học chia đều, hãy vẽ mỗi bạn một nhóm rồi chia lần lượt, mỗi lượt một món cho mỗi bạn.',
  inverse: 'Nếu nhớ bảng nhân, em có thể nhẩm nhanh. Hãy hỏi: số chia nhân với mấy thì bằng số bị chia?',
  exact: 'Khi khó nhẩm cả phép chia, hãy đặt tính từ trái sang phải. Hạ hết chữ số và còn dư 0 thì phép chia hết.',
  lower: 'Khi vẫn còn chữ số chưa dùng, hãy hạ chữ số tiếp theo, kể cả khi số dư là 0. Chưa cần thêm dấu phẩy.',
  terms: 'Khi đề hỏi tên từng số hoặc em chưa biết đặt số nào ở đâu, hãy xác định số bị chia và số chia trước.',
  remainder: 'Khi chia đồ vật phải giữ nguyên hoặc đề hỏi “còn dư bao nhiêu”, hãy ghi thương nguyên và số dư.',
  decimal: 'Khi cần chia hết một lượng có thể chia nhỏ như nước hoặc dây, nếu còn dư, hãy chia tiếp sau dấu phẩy.',
  hundredths: 'Nếu đã chia đến hàng phần mười mà vẫn còn dư và cần kết quả chính xác hơn, hãy hạ thêm 0 để chia đến hàng phần trăm.',
  thousandths: 'Nếu đến hàng phần trăm vẫn còn dư và cần chia tiếp, hãy hạ thêm 0 để tìm chữ số hàng phần nghìn.',
  twoDigits: 'Khi số chia có hai chữ số, hãy ước lượng rồi nhân thử. Chọn tích lớn nhất không vượt quá số đang xét.'
};

const divisionCases = [
  {
    question:'Có 12 quả cam chia đều cho 4 bạn. Em muốn vẽ để thấy mỗi bạn nhận phần bằng nhau. Em làm thế nào?',
    choices:['Vẽ 4 nhóm rồi chia lần lượt', 'Vẽ 12 nhóm, mỗi nhóm 4 quả', 'Viết thêm dấu phẩy'],
    best:0, topic:'groups',
    why:'Mỗi nhóm là một bạn. Chia 3 lượt thì mỗi bạn có 3 quả. Em cũng có thể kiểm tra bằng 4 × 3 = 12.'
  },
  {
    question:'Em nhớ 6 × 7 = 42. Cách nào giúp em tính nhẩm 42 ÷ 6 nhanh nhất?',
    choices:['Đặt tính chia', 'Dùng phép nhân đã biết', 'Vẽ 42 chấm rồi chia nhóm'],
    best:1, topic:'inverse',
    why:'Cả ba cách đều tính được. Vì đã nhớ 6 × 7 = 42, em biết ngay 42 ÷ 6 = 7, không cần viết thêm.'
  },
  {
    question:'Em chưa thuộc 180 ÷ 4. Muốn tính chắc chắn mà không cần vẽ từng nhóm, em nên làm gì?',
    choices:['Bỏ số 0 rồi chỉ tính 18 ÷ 4', 'Đặt tính, chia từ trái sang phải', 'Dừng ngay khi thấy 1 nhỏ hơn 4'],
    best:1, topic:'exact',
    why:'Lấy 18 chia 4 được 4, dư 2. Hạ 0 thành 20, chia 4 được 5. Không còn dư nên 180 ÷ 4 = 45.'
  },
  {
    question:'Em chưa nhẩm được 162 ÷ 6. Cách nào giúp em tính lần lượt từng hàng mà không phải vẽ 162 chấm?',
    choices:['Chỉ tính 16 ÷ 6 rồi dừng', 'Chia riêng từng chữ số 1, 6 và 2', 'Đặt tính rồi hạ từng chữ số'],
    best:2, topic:'lower',
    why:'1 nhỏ hơn 6 nên lấy 16 chia 6 được 2, dư 4. Hạ 2 bên phải 4 thành 42. Chia 42 cho 6 được 7, vậy thương là 27.'
  },
  {
    question:'Bài cho 23 ÷ 5 = 4 dư 3 và chỉ hỏi số chia. Em có cần đặt tính lại không?',
    choices:['Có, phải tính lại thương', 'Không, lấy số đầu tiên là 23', 'Không, đọc số sau dấu ÷ là 5'],
    best:2, topic:'terms',
    why:'Đề chỉ yêu cầu nhận biết tên gọi. Trong phép chia này, 23 là số bị chia, 5 là số chia, 4 là thương và 3 là số dư.'
  },
  {
    question:'Chia đều 23 chiếc bút cho 5 bạn. Mỗi bạn nhận nhiều nhất bao nhiêu chiếc bút nguyên và còn thừa mấy chiếc?',
    choices:['Tìm thương nguyên và số dư', 'Chia tiếp để mỗi bạn nhận 4,6 chiếc', 'Làm tròn lên 5 chiếc mỗi bạn'],
    best:0, topic:'remainder',
    why:'Không bẻ bút thành nhiều phần. Mỗi bạn nhận 4 chiếc, còn dư 3 chiếc vì 5 × 4 + 3 = 23.'
  },
  {
    question:'Cũng là 23 ÷ 5, nhưng lần này cần rót hết 23 lít nước vào 5 bình bằng nhau. Khi còn dư 3 lít, em làm gì?',
    choices:['Dừng ở 4 lít mỗi bình', 'Chia tiếp sau dấu phẩy', 'Cho cả 3 lít vào bình cuối'],
    best:1, topic:'decimal',
    why:'Nước có thể chia nhỏ. Chia tiếp 3 lít cho 5 bình, mỗi bình thêm 0,6 lít. Vậy mỗi bình có 4,6 lít, không còn thừa.'
  },
  {
    question:'Cắt hết 27 m dây thành 4 đoạn bằng nhau. Nếu mỗi đoạn mới có 6,7 m thì còn 0,2 m. Em nên làm gì?',
    choices:['Chia tiếp đến hàng phần trăm', 'Dừng vì đã có dấu phẩy', 'Cho đoạn cuối dài hơn'],
    best:0, topic:'hundredths',
    why:'Còn 0,2 m tức là 20 cm. Chia đều cho 4 đoạn, mỗi đoạn thêm 5 cm, nên độ dài mỗi đoạn là 6,75 m.'
  },
  {
    question:'Chia hết 59 lít nước vào 8 bình bằng nhau. Mỗi bình đã có 7,37 lít, còn 0,04 lít. Có nên dừng ở hai chữ số thập phân không?',
    choices:['Dừng vì đã đủ hai chữ số', 'Chia tiếp đến hàng phần nghìn', 'Làm tròn lên 7,38 lít mỗi bình'],
    best:1, topic:'thousandths',
    why:'Còn 0,04 lít tức là 40 ml. Chia cho 8 bình, mỗi bình thêm 5 ml. Mỗi bình có đúng 7,375 lít.'
  },
  {
    question:'Khi đặt tính 156 ÷ 12, em đang xét 15. Làm thế nào để chọn chữ số đầu tiên của thương?',
    choices:['Chọn tích gần 15 dù vượt quá 15', 'Chỉ chia cho chữ số 2', 'So sánh các bội của 12 với 15'],
    best:2, topic:'twoDigits',
    why:'12 × 1 = 12 không vượt quá 15, còn 12 × 2 = 24 thì quá lớn. Viết 1 vào thương, trừ đi 12 rồi hạ 6.'
  }
];

