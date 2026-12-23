// Mỗi dạng gồm tên, cách giải, ví dụ mẫu và các đề tự luyện.
// Lời giải và đáp án được tính từ cùng một bộ số (xem solutions.js).
function guidedTopic(guide, name, method, example, ...tasks) {
  return { guide, name, method, example, tasks };
}

const operations = {
  add: {
    name: 'Phép cộng', symbol: '+', color: '#69b7ff',
    topics: [
      guidedTopic('forward', 'Cộng trên tia số', 'line', [5,3], [2,4], [7,4], [3,6], [8,2], [6,5]),
      guidedTopic('plain', 'Cộng không nhớ', 'column', [43,25], [34,23], [76,22], [51,8], [125,43], [321,256]),
      guidedTopic('carry', 'Cộng có nhớ', 'column', [47,38], [36,59], [28,17], [65,47], [376,87], [958,76]),
      guidedTopic('many', 'Cộng nhiều số', 'column', [465,236,75], [12,25,7], [24,36,50], [125,68,9], [79,87,65], [1785,643,89,7]),
      guidedTopic('negativeStart', 'Cộng với số âm', 'line', [-3,5], [-6,4], [-7,3], [-5,5], [-4,9], [-2,7])
    ]
  },
  sub: {
    name: 'Phép trừ', symbol: '−', color: '#ff8187',
    topics: [
      guidedTopic('backward', 'Trừ trên tia số', 'line', [8,3], [6,2], [7,4], [9,6], [10,5], [12,4]),
      guidedTopic('plain', 'Trừ không mượn', 'column', [68,25], [43,12], [87,54], [96,6], [375,24], [869,327]),
      guidedTopic('borrow', 'Trừ có mượn', 'column', [52,28], [31,14], [65,29], [83,47], [142,65], [723,458]),
      guidedTopic('zeros', 'Trừ qua chữ số 0', 'column', [302,87], [101,9], [206,18], [400,46], [605,279], [1000,367]),
      guidedTopic('negativeEnd', 'Trừ ra số âm', 'line', [3,5], [2,6], [4,7], [1,8], [5,9], [0,6])
    ]
  },
  multi: {
    name: 'Phép nhân', symbol: '×', color: '#ffe44e',
    topics: [
      guidedTopic('repeat', 'Nhân bằng cộng lặp', 'repeat', [3,4], [2,3], [4,5], [6,3], [7,4], [9,6]),
      guidedTopic('multiply', 'Đặt tính nhân', 'multiply', [27,38], [23,4], [46,7], [34,12], [56,29], [346,74]),
      guidedTopic('expand', 'Tách số để nhân', 'expand', [27,38], [13,5], [24,12], [36,25], [48,31], [123,42]),
      guidedTopic('box', 'Nhân bằng bảng ô', 'box', [27,38], [21,13], [35,16], [42,34], [124,23], [346,74]),
      guidedTopic('lattice', 'Nhân bằng lưới chéo', 'lattice', [27,38], [12,14], [23,35], [48,26], [125,36], [346,74])
    ]
  },
  div: {
    name: 'Phép chia', symbol: "÷", color: '#70e6ae',
    topics: [
      guidedTopic('groups', 'Chia đều thành nhóm', 'groups', [12,4], [6,2], [8,4], [15,3], [16,4], [20,5]),
      guidedTopic('inverse', 'Chia bằng phép nhân', 'inverse', [42,6], [18,3], [28,7], [45,5], [56,8], [81,9]),
      guidedTopic('exact', 'Đặt tính chia hết', 'divide', [180,4], [69,3], [96,4], [135,5], [252,7], [816,4]),
      guidedTopic('lower', 'Luyện hạ chữ số', 'divide', [162,6], [84,4], [168,7], [216,8], [315,5], [408,4]),
      guidedTopic('terms', 'Các thành phần', 'terms', [23,5], [17,5], [29,6], [38,7], [47,8], [65,9]),
      guidedTopic('remainder', 'Tìm thương và số dư', 'divide', [23,5], [14,3], [23,4], [47,6], [125,9], [328,7]),
      guidedTopic('decimal', 'Chia tiếp sau dấu phẩy', 'decimal', [23,5], [9,2], [16,5], [21,2], [37,5], [63,10]),
      guidedTopic('hundredths', 'Hai chữ số thập phân', 'both', [27,4], [13,4], [19,4], [29,4], [43,4], [61,4]),
      guidedTopic('thousandths', 'Ba chữ số thập phân', 'both', [59,8], [13,8], [23,8], [33,8], [45,8], [71,8]),
      guidedTopic('twoDigits', 'Chia cho số có hai chữ số', 'divide', [156,12], [72,12], [144,16], [225,15], [336,21], [864,24])
    ]
  }
};
