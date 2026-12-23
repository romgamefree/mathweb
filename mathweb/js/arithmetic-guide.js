// Each scenario targets the decision behind the method, not just the answer.
const arithmeticCases = {
  add: [
    {
      topic:'forward',
      tip:'Khi chỉ cộng thêm vài đơn vị, hãy bắt đầu ở số đã có và đếm sang phải. Nếu phải nhảy nhiều bước, đặt tính sẽ gọn hơn.',
      question:'Em đang ở ô số 5 trên bàn cờ và được đi thêm 3 ô. Cách nào giúp em nhìn thấy từng bước?',
      choices:['Lùi 3 ô từ số 5','Đi sang phải 3 ô từ số 5','Bắt đầu ở 0 rồi đi 3 ô'], best:1,
      why:'Số 5 là điểm bắt đầu, không phải bước thứ nhất. Em đi qua 6, 7 rồi đến 8.'
    },
    {
      topic:'plain',
      tip:'Nếu tổng ở mỗi cột đều nhỏ hơn 10, hãy cộng thẳng cột từ phải sang trái. Không cần ghi nhớ.',
      question:'Em cần cộng 43 + 25 mà không muốn đếm thêm 25 bước. Cách nào gọn nhất?',
      choices:['Cộng đơn vị với đơn vị, chục với chục','Nhớ 1 ở mọi cột','Cộng chéo 4 với 5 và 3 với 2'], best:0,
      why:'3 + 5 = 8 và 4 + 2 = 6. Cả hai tổng đều nhỏ hơn 10 nên chỉ cần viết 68.'
    },
    {
      topic:'carry',
      tip:'Nếu một cột cộng được từ 10 trở lên, viết chữ số đơn vị của tổng và nhớ số chục sang cột bên trái.',
      question:'Khi tính 47 + 38, em thấy 7 + 8 = 15. Làm gì với 15 đơn vị?',
      choices:['Viết cả 15 vào cột đơn vị','Viết 5 và bỏ 1','Viết 5, nhớ 1 chục'], best:2,
      why:'15 đơn vị gồm 1 chục và 5 đơn vị. Cột chục phải tính 4 + 3 + 1 = 8. Tổng là 85.'
    },
    {
      topic:'many',
      tip:'Khi gộp từ ba số trở lên, xếp thẳng hàng đơn vị. Cộng hết một cột rồi mới chuyển cột. Số nhớ có thể lớn hơn 1.',
      question:'Ba hộp có 18, 27 và 9 viên bi. Khi đặt tính để tìm tổng, em viết số 9 ở đâu?',
      choices:['Dưới chữ số 1','Dưới 8 và 7','Bên trái cả hai số'], best:1,
      why:'9 là 9 đơn vị. Cộng 8 + 7 + 9 = 24, viết 4 và nhớ 2 chục. Tổng là 54.'
    },
    {
      topic:'negativeStart',
      tip:'Khi bắt đầu từ số âm và cộng thêm số dương, dùng trục số để xem đã đi tới hay vượt qua 0 chưa.',
      question:'Nhiệt độ đang là −3 °C rồi tăng 5 °C. Em biểu diễn sự thay đổi bằng cách nào?',
      choices:['Từ −3 đi sang phải 5 bước','Từ −3 đi sang trái 5 bước','Từ 3 đi sang phải 5 bước'], best:0,
      why:'Tăng nghĩa là đi sang phải. Đi 3 bước đến 0, rồi 2 bước nữa đến 2 °C.'
    }
  ],
  sub: [
    {
      topic:'backward',
      tip:'Khi bớt đi một số nhỏ, em có thể đếm lùi trên tia số. Mỗi bước sang trái làm số giảm 1.',
      question:'Có 8 quả táo, em cho bạn 3 quả. Muốn nhìn rõ từng lần bớt, em làm thế nào?',
      choices:['Từ 8 đi thêm 3 bước sang phải','Từ 3 đi 8 bước sang trái','Từ 8 lùi 3 bước'], best:2,
      why:'Ban đầu có 8 quả. Đếm lùi 7, 6, 5 thì còn 5 quả.'
    },
    {
      topic:'plain',
      tip:'Nếu mỗi chữ số ở trên đều lớn hơn hoặc bằng chữ số ngay dưới, em có thể trừ từng cột mà không cần mượn.',
      question:'Vì sao có thể tính 68 − 25 mà không mượn?',
      choices:['Vì cả hai số có hai chữ số','Vì 8 ≥ 5 và 6 ≥ 2','Vì 68 lớn hơn 25'], best:1,
      why:'Cần xét từng cột, không chỉ so sánh hai số. 8 − 5 = 3 và 6 − 2 = 4 nên hiệu là 43.'
    },
    {
      topic:'borrow',
      tip:'Nếu chữ số trên không đủ trừ, hãy mượn 1 ở hàng bên trái để thêm 10 vào hàng đang tính. Nhớ tính cả lần mượn ở cột kế tiếp.',
      question:'Tính 52 − 28, ở hàng đơn vị có 2 nhỏ hơn 8. Em nên làm gì?',
      choices:['Mượn 1 chục để có 12 đơn vị','Đổi thành 8 − 2','Viết luôn 0'], best:0,
      why:'12 − 8 = 4. Theo cách tính đã học, cộng 1 đã mượn vào 2 chục của số trừ, rồi tính 5 − 3 = 2. Hiệu là 24.'
    },
    {
      topic:'zeros',
      tip:'Nếu phải mượn mà bên trái là 0, hãy tiếp tục mượn qua các cột 0 tới hàng có thể cho mượn. Đừng bỏ qua cột nào.',
      question:'Khi tính 302 − 87, hàng chục là 0. Em lấy đâu ra 1 chục để đổi thành 10 đơn vị?',
      choices:['Bỏ qua hàng chục','Đổi 7 − 2','Đổi 1 trăm thành 10 chục rồi lấy 1 chục'], best:2,
      why:'1 trăm đổi được 10 chục. Dùng 1 chục cho hàng đơn vị thì còn 9 chục. Tính 12 − 7 = 5, 9 − 8 = 1, còn 2 trăm. Hiệu là 215.'
    },
    {
      topic:'negativeEnd',
      tip:'Khi trừ một số lớn hơn số đang có, dùng trục số có cả phần bên trái số 0. Kết quả sẽ là số âm.',
      question:'Nhiệt độ từ 3 °C giảm 5 °C. Khi lùi tới 0 vẫn còn 2 bước, em làm gì?',
      choices:['Dừng ở 0','Đi tiếp 2 bước sang trái','Đổi chiều và đi sang phải'], best:1,
      why:'Từ 0 lùi một bước là −1, lùi thêm một bước là −2. Nhiệt độ mới là −2 °C.'
    }
  ],
  multi: [
    {
      topic:'repeat',
      tip:'Khi có ít nhóm bằng nhau, hãy cộng lặp để hiểu phép nhân. Nếu có nhiều nhóm, dùng bảng nhân hoặc đặt tính sẽ nhanh hơn.',
      question:'Có 4 túi, mỗi túi 3 quả cam. Tổng nào thể hiện đúng từng túi?',
      choices:['3 + 4','4 + 4 + 4 + 4','3 + 3 + 3 + 3'], best:2,
      why:'Mỗi túi góp 3 quả. Có 4 túi nên lấy 3 bốn lần, được 12 quả.'
    },
    {
      topic:'multiply',
      tip:'Khi nhân số nhiều chữ số và muốn viết gọn, hãy đặt tính. Nhân từ phải sang trái và dịch mỗi tích riêng theo đúng hàng.',
      question:'Nhân 346 × 74 trên giấy, em muốn viết gọn mà vẫn thấy hai tích riêng. Chọn cách nào?',
      choices:['Đặt tính, nhân với 4 rồi với 70','Cộng 346 tất cả 74 lần','Chỉ tính 346 × 7 và 346 × 4 rồi cộng'], best:0,
      why:'Cộng lặp vẫn đúng nhưng dài. Chữ số 7 là 7 chục nên tích riêng thứ hai là 346 × 70, không phải 346 × 7.'
    },
    {
      topic:'expand',
      tip:'Khi có thể tách số thành chục tròn và đơn vị dễ nhân, hãy tách để tính nhẩm rồi cộng các tích.',
      question:'Em muốn nhẩm 23 × 4 nhờ biết 2 × 4 và 3 × 4. Nên tách thế nào?',
      choices:['20 × 4 + 3','20 × 4 + 3 × 4','2 × 4 + 3 × 4'], best:1,
      why:'23 = 20 + 3. Nhân cả hai phần với 4 được 80 + 12 = 92.'
    },
    {
      topic:'box',
      tip:'Nếu cả hai số đều cần tách và em hay bỏ sót tích, hãy dùng bảng ô. Mỗi cặp phần chỉ gặp nhau ở một ô.',
      question:'Em tách 27 thành 20 và 7, tách 38 thành 30 và 8. Cách nào giúp nhìn rõ đủ bốn tích?',
      choices:['Kẻ bảng 2 hàng, 2 cột','Chỉ tính 20 × 30 và 7 × 8','Cộng tất cả các phần rồi nhân đôi'], best:0,
      why:'Bảng ô nhắc em tính cả 20 × 8 và 7 × 30. Sau đó cộng đủ bốn ô để được 1 026.'
    },
    {
      topic:'lattice',
      tip:'Nếu dễ nhầm số nhớ khi vừa nhân vừa cộng, thử lưới chéo. Điền các tích từng chữ số trước, rồi cộng theo đường chéo.',
      question:'Em muốn tách riêng việc nhân từng chữ số và việc cộng có nhớ. Cách nào dùng đường chéo để gom các chữ số cùng hàng?',
      choices:['Cộng lặp','Tách một số để nhẩm','Nhân bằng lưới chéo'], best:2,
      why:'Lưới chéo ghi chục và đơn vị của từng tích ở hai góc. Chỉ sau khi điền đủ ô em mới cộng các đường chéo từ dưới phải.'
    }
  ]
};

const arithmeticAdvice = {
  add:['Cộng ít đơn vị thì đếm tiến. Nếu bắt đầu từ số âm, đánh dấu số 0 trên trục số.',
    'Cộng nhiều số hoặc nhiều chữ số thì đặt thẳng cột. Tổng mỗi cột từ 10 trở lên mới cần nhớ.'],
  sub:['Bớt ít đơn vị thì đếm lùi. Nếu đi qua 0, tiếp tục sang phần âm của trục số.',
    'Trừ nhiều chữ số thì đặt thẳng cột. Nếu không đủ trừ, mượn ở hàng bên trái, kể cả khi phải đi qua số 0.'],
  multi:['Ít nhóm bằng nhau thì cộng lặp. Dễ nhẩm thì tách số. Muốn viết gọn trên giấy thì đặt tính.',
    'Dùng bảng ô để không sót tích, hoặc lưới chéo để tách việc nhân và việc cộng. Các cách đúng đều cho cùng một kết quả.']
};
