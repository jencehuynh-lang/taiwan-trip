// Lịch trình lấy từ Google Sheet "Taiwan Plan". Giá là ước tính tham khảo (NT$/người), toạ độ gần đúng — kéo pin trên bản đồ để chỉnh.
// Mỗi stop: name (tiếng Việt), en (tên tiếng Anh), zh (tên chữ Hán để đưa tài xế), cat, lat, lng, dur (phút ở lại), cost (NT$/người),
// hours ("HH:MM-HH:MM"), at (giờ cố định, tuỳ chọn), mode (cách đi TỚI điểm này từ điểm trước),
// legCost / legMin (ghi đè ước tính chặng), note.

window.CATS = {
  sight:     { label: 'Tham quan',      color: '#2F7FB5' },
  food:      { label: 'Ăn uống',        color: '#E0705A' },
  drink:     { label: 'Trà sữa & cafe', color: '#D6517E' },
  market:    { label: 'Chợ đêm',        color: '#9B6BD3' },
  shop:      { label: 'Mua sắm',        color: '#D98A2B' },
  hotel:     { label: 'Khách sạn',      color: '#7A7290' },
  transport: { label: 'Ga / sân bay',   color: '#5B7FD6' },
};

window.CLIMATE = {
  // [cao, thấp, số ngày mưa] theo tháng 1..12 (trung bình nhiều năm)
  'Đài Bắc':   [[19,14,14],[20,14,13],[22,16,14],[26,19,13],[29,22,13],[32,25,13],[34,26,9],[33,26,12],[31,25,11],[27,22,10],[24,19,10],[21,15,11]],
  'Đài Trung': [[22,13,4],[23,14,6],[25,16,8],[28,20,9],[31,23,10],[32,25,12],[33,25,11],[33,25,12],[32,24,6],[30,21,2],[27,18,2],[23,14,3]],
  'Cao Hùng':  [[24,16,2],[25,17,3],[27,19,3],[29,22,5],[31,24,8],[32,26,13],[33,26,13],[32,26,15],[32,25,10],[31,24,4],[28,21,3],[25,17,2]],
  'Đài Nam':   [[23,14,3],[24,15,4],[27,18,4],[30,21,5],[31,24,8],[32,26,12],[33,26,13],[32,26,15],[32,25,9],[30,23,3],[28,20,2],[24,16,2]],
  'A Lý Sơn':  [[11,2,5],[12,3,8],[14,5,10],[16,8,11],[18,10,15],[19,12,17],[20,13,17],[19,13,19],[18,12,12],[16,9,6],[14,6,4],[12,3,4]],
  'Hoa Liên':  [[21,16,12],[21,16,13],[23,18,14],[26,20,13],[28,22,13],[31,25,11],[32,25,8],[32,25,11],[30,24,13],[28,22,14],[25,20,13],[22,17,11]],
};
window.CITIES = {
  'Đài Bắc': [25.04, 121.53], 'Đài Trung': [24.15, 120.67], 'Cao Hùng': [22.63, 120.30], 'Hoa Liên': [23.98, 121.60], 'Đài Nam': [22.99, 120.20], 'A Lý Sơn': [23.51, 120.80],
};

window.SAMPLE_TRIP = {
 "version": 2,
 "dataVersion": "taiwan-plan-sheet-2026-12d",
 "name": "Đài Loan 23–28/12",
 "startDate": "2026-12-23",
 "rate": 830,
 "pax": 2,
 "target": 20000000,
 "days": [
  {
   "title": "Đến Đài Bắc · tour đêm Dã Liễu – Thập Phần – Cửu Phần",
   "start": "06:10",
   "stops": [
    {
     "name": "Hạ cánh sân bay Đào Viên (nhà ga 2)",
     "en": "Taoyuan International Airport – Terminal 2",
     "zh": "桃園國際機場 第二航廈",
     "cat": "transport",
     "lat": 25.0777,
     "lng": 121.2328,
     "cost": 0,
     "note": "Nhập cảnh. Xuống ga Airport MRT A13, mở QR Taiwan PASS trong app ở quầy thông tin để đổi thẻ Airport MRT khứ hồi (giữ thẻ cho ngày 28). Mua EasyCard, bật eSIM. Hạn Taiwan PASS 7 ngày tính từ đây (23–29/12).",
     "at": "06:10",
     "dur": 95
    },
    {
     "name": "Khách sạn Green World Trung Hoa (gửi vali)",
     "en": "Green World Hotel ZhongHua (Ximending)",
     "zh": "洛碁大飯店 中華館",
     "cat": "hotel",
     "lat": 25.0448,
     "lng": 121.5078,
     "cost": 0,
     "mode": "metro",
     "legCost": 0,
     "note": "Airport MRT Express A13 → A1 Taipei Main (thẻ Taiwan PASS), đổi MRT xanh dương 1 ga tới Ximen. Hỏi khách sạn cho gửi vali trước giờ check-in (nhận phòng từ 15:00).",
     "legMin": 75,
     "dur": 15
    },
    {
     "name": "Cơm thịt kho & bánh chén Nhất Giáp Tý",
     "en": "Yi Jia Zi – braised pork rice & wa gui (Michelin Bib)",
     "zh": "一甲子餐飲 (康定路79號)",
     "cat": "food",
     "lat": 25.0386,
     "lng": 121.5017,
     "cost": 120,
     "mode": "walk",
     "hours": "09:00-19:00",
     "note": "Irene chọn. Ăn sáng: 祖師廟焢肉飯 (cơm thịt ba chỉ kho) + 碗粿 (bánh chén Ma Đậu, thường hết trước 14:00). Michelin Bib Gourmand. Chỉ nhận tiền mặt, nghỉ Chủ nhật.",
     "legMin": 15,
     "dur": 40
    },
    {
     "name": "Chùa Long Sơn",
     "en": "Longshan Temple",
     "zh": "艋舺龍山寺",
     "cat": "sight",
     "lat": 25.0372,
     "lng": 121.4999,
     "cost": 0,
     "mode": "walk",
     "hours": "06:00-22:00",
     "note": "Miễn phí. Ghé trên đường sang phố Hoa Tây.",
     "legMin": 10,
     "dur": 30
    },
    {
     "name": "Cơm thịt kho Tiểu Vương + bánh bao kẹp Nguyên Phương",
     "en": "Hsiao Wang braised pork rice & Yuan Fang gua bao – Huaxi St",
     "zh": "小王煮瓜 (華西街17-4號) · 源芳刈包 (華西街17-2號)",
     "cat": "food",
     "lat": 25.0374,
     "lng": 121.4993,
     "cost": 150,
     "mode": "walk",
     "hours": "09:00-20:00",
     "note": "Irene chọn. Ăn vặt chia nhau cho đỡ no: 小王煮瓜 cơm thịt kho (滷肉飯) + canh dưa (Michelin Bib, nghỉ thứ Ba); 源芳刈包 ngay cạnh, bánh bao kẹp thịt ba chỉ. Xong đi MRT Longshan Temple → Taipei Main (2 ga) ra Cổng Đông 3.",
     "legMin": 5,
     "dur": 55
    },
    {
     "name": "Tập trung tour: ga Taipei Main, Cổng Đông 3",
     "en": "Tour meeting point – Taipei Main Station, East Exit 3",
     "zh": "台北車站 東3門",
     "cat": "transport",
     "lat": 25.0472,
     "lng": 121.5186,
     "cost": 0,
     "mode": "metro",
     "note": "KKday Gói A (tour đêm), khởi hành 12:30. Có mặt trước 10–15 phút, đến muộn không đổi lịch, không hoàn tiền. Gặp trưởng đoàn mặc áo ghi lê KKday hoặc cầm biển KKday, cạnh FamilyMart ở cửa East 3 (phía quầy vé THSR). Tour ghép đoàn, xe 5 chỗ / 9 chỗ / xe du lịch tuỳ số khách. MRT Ximen → Taipei Main 1 ga.",
     "at": "12:15",
     "legMin": 25,
     "dur": 15
    },
    {
     "name": "Công viên địa chất Dã Liễu",
     "en": "Yehliu Geopark",
     "zh": "野柳地質公園",
     "cat": "sight",
     "lat": 25.2061,
     "lng": 121.69,
     "cost": 0,
     "mode": "tour",
     "legCost": 0,
     "note": "Đá Nữ hoàng 女王頭. Giờ từng điểm trong tour là ước tính, theo hướng dẫn viên.",
     "legMin": 70,
     "dur": 60
    },
    {
     "name": "Phố cổ Thập Phần (thả đèn trời)",
     "en": "Shifen Old Street – sky lanterns",
     "zh": "十分老街",
     "cat": "sight",
     "lat": 25.0418,
     "lng": 121.7756,
     "cost": 0,
     "mode": "tour",
     "legCost": 0,
     "note": "Thả đèn trời có trong tên gói. Đèn 1 màu khoảng NT$200, 4 màu khoảng NT$250 nếu muốn thả thêm.",
     "legMin": 50,
     "dur": 60
    },
    {
     "name": "Phố cổ Cửu Phần",
     "en": "Jiufen Old Street",
     "zh": "九份老街",
     "cat": "sight",
     "lat": 25.1097,
     "lng": 121.8452,
     "cost": 0,
     "mode": "tour",
     "legCost": 0,
     "note": "Đèn lồng lên khoảng 17:00. Dốc Thụ Kỳ 豎崎路, chè khoai môn A Cam Di 阿柑姨芋圓. Vùng này tháng 12 mưa nhiều, mang áo mưa.",
     "legMin": 45,
     "dur": 55
    },
    {
     "name": "Trà quán A Muội (thưởng trà trong tour)",
     "en": "A-Mei Teahouse – tea experience (included)",
     "zh": "阿妹茶樓",
     "cat": "drink",
     "lat": 25.1088,
     "lng": 121.8443,
     "cost": 0,
     "mode": "walk",
     "note": "Có trong tour: mỗi khách 1 lần pha trà + đồ ăn nhẹ, khoảng 30–40 phút. Không chọn được chỗ ngồi, giờ dùng tuỳ tình hình thực tế.",
     "legMin": 5,
     "dur": 45
    },
    {
     "name": "Trả khách: ga Taipei Main (hoặc chợ đêm Nhiêu Hà)",
     "en": "Tour drop-off – Taipei Main Station or Raohe Night Market",
     "zh": "台北車站 / 饒河街觀光夜市",
     "cat": "transport",
     "lat": 25.0478,
     "lng": 121.517,
     "cost": 0,
     "mode": "tour",
     "legCost": 0,
     "note": "Gói A trả khách ở ga Taipei Main hoặc chợ đêm Raohe. Chọn Taipei Main để về Ximending gần hơn (Raohe đã có trong lịch 24/12).",
     "legMin": 60,
     "dur": 15
    },
    {
     "name": "Ăn tối mì bò Lão Sơn Đông (Tây Môn Đình)",
     "en": "Lao Shan Dong Homemade Noodles",
     "zh": "老山東牛肉家常麵店",
     "cat": "food",
     "lat": 25.0434,
     "lng": 121.5069,
     "cost": 300,
     "mode": "metro",
     "note": "Trong toà Vạn Niên 萬年大樓, tầng hầm. Sau đó dạo Tây Môn Đình, uống 2 ly trà sữa. Ximending có trang trí Giáng sinh.",
     "legMin": 15,
     "dur": 80
    },
    {
     "name": "Khách sạn Green World Trung Hoa (đêm 1)",
     "en": "Green World Hotel ZhongHua (Ximending)",
     "zh": "洛碁大飯店 中華館",
     "cat": "hotel",
     "lat": 25.0448,
     "lng": 121.5078,
     "cost": 0,
     "mode": "walk",
     "note": "Đã đặt 2 đêm 23 và 24.",
     "legMin": 10,
     "dur": 0
    }
   ]
  },
  {
   "title": "Đài Bắc · Taipei 101 · đêm Giáng sinh",
   "start": "08:00",
   "stops": [
    {
     "name": "Quầy THSR ga Taipei Main (lấy vé pass giấy)",
     "en": "THSR Taipei Station – ticket counter",
     "zh": "高鐵台北站 售票處",
     "cat": "transport",
     "lat": 25.0478,
     "lng": 121.517,
     "cost": 0,
     "note": "Mang 2 hộ chiếu bản gốc + mã đổi vé, lấy vé cho cả 4 chuyến THSR. Nhờ xếp 2 ghế cạnh nhau nếu còn chỗ.",
     "dur": 20
    },
    {
     "name": "Sữa đậu nành Phụ Hàng",
     "en": "Fuhang Soy Milk",
     "zh": "阜杭豆漿",
     "cat": "food",
     "lat": 25.0441,
     "lng": 121.5248,
     "cost": 100,
     "mode": "metro",
     "hours": "05:30-12:30",
     "note": "MRT tới Shandao Temple. Tầng 2 chợ Hoa Sơn. Thường xếp hàng 30–60 phút. Gọi 厚餅夾蛋 + 鹹豆漿.",
     "legMin": 10,
     "dur": 75
    },
    {
     "name": "Đài tưởng niệm Tưởng Giới Thạch",
     "en": "Chiang Kai-shek Memorial Hall",
     "zh": "中正紀念堂",
     "cat": "sight",
     "lat": 25.0346,
     "lng": 121.5218,
     "cost": 0,
     "mode": "metro",
     "hours": "09:00-18:00",
     "note": "Miễn phí. Đổi gác mỗi giờ đúng.",
     "legMin": 15,
     "dur": 110
    },
    {
     "name": "Tiểu long bao mướp Thịnh Viên",
     "en": "Shengyuan – loofah xiao long bao",
     "zh": "盛園絲瓜小籠湯包 (杭州南路二段25巷1號)",
     "cat": "food",
     "lat": 25.0327,
     "lng": 121.5236,
     "cost": 350,
     "mode": "walk",
     "note": "Irene chọn, thay Din Tai Fung. Gọi 絲瓜小籠湯包 (tiểu long bao mướp). Hay phải xếp hàng, tới đúng giờ hoặc gọi đặt bàn. Đi bộ 10 phút từ Đài tưởng niệm.",
     "legMin": 10,
     "dur": 60
    },
    {
     "name": "Bánh hành Thiên Tân (ăn vặt)",
     "en": "Tianjin Onion Pancake – Yongkang St",
     "zh": "天津蔥抓餅 (永康街6巷1號)",
     "cat": "food",
     "lat": 25.0334,
     "lng": 121.5296,
     "cost": 50,
     "mode": "walk",
     "note": "Irene chọn. Gọi thêm trứng (加蛋). Hay xếp hàng nhưng ra nhanh. Xong đi MRT Dongmen → Taipei 101.",
     "legMin": 10,
     "dur": 30
    },
    {
     "name": "Đài quan sát Taipei 101",
     "en": "Taipei 101 Observatory",
     "zh": "台北101觀景台",
     "cat": "sight",
     "lat": 25.034,
     "lng": 121.5645,
     "cost": 600,
     "mode": "metro",
     "hours": "10:00-21:00",
     "note": "Mua vé online trước, giá cần kiểm tra lại. Gợi ý trong tab Optimization: có thể bỏ để nghỉ trưa vì núi Voi đã thấy toàn cảnh có 101.",
     "legMin": 20,
     "dur": 130
    },
    {
     "name": "Núi Voi (ngắm hoàng hôn)",
     "en": "Elephant Mountain (Xiangshan)",
     "zh": "象山步道",
     "cat": "sight",
     "lat": 25.0273,
     "lng": 121.5707,
     "cost": 0,
     "mode": "metro",
     "note": "Đi bộ từ MRT Xiangshan, leo 20–30 phút. Hoàng hôn khoảng 17:15, rất đông, tới sớm để có chỗ đứng trên bãi đá. Đông quá thì sang núi Tứ Thú.",
     "at": "16:30",
     "legMin": 20,
     "dur": 70
    },
    {
     "name": "Mì tuyến lòng heo Lạc Nghiệp (ăn vặt)",
     "en": "Leye Rice Noodles – braised intestine",
     "zh": "樂業麵線 (樂業街136號)",
     "cat": "food",
     "lat": 25.0232,
     "lng": 121.5523,
     "cost": 75,
     "mode": "taxi",
     "hours": "09:00-19:00",
     "note": "Irene chọn. Một trong 4 quán mì tuyến nổi tiếng Đài Bắc: lòng heo kho + hàu. Bát nhỏ khoảng NT$70. Đóng cửa 19:00, nghỉ Chủ nhật. Taxi từ núi Voi khoảng 10 phút.",
     "legMin": 15,
     "dur": 35
    },
    {
     "name": "Đèn Giáng sinh khu Tín Nghĩa",
     "en": "Xinyi Christmas lights – Shin Kong Mitsukoshi A11",
     "zh": "信義區 聖誕 新光三越A11",
     "cat": "sight",
     "lat": 25.0362,
     "lng": 121.5668,
     "cost": 0,
     "mode": "taxi",
     "note": "Theo lịch 2025: đường Songzhi → Shin Kong Mitsukoshi A4 → cây thông 20m ở A11 (show ánh sáng và tuyết, đêm 24/12 tới nửa đêm) → Bellavita → quảng trường Toà Thị chính → Uni-President Hankyu. Khoảng 2–3 km, kết thúc ở MRT Taipei City Hall. Lịch 2026 chưa công bố.",
     "legMin": 15,
     "dur": 80
    },
    {
     "name": "Chợ đêm Nhiêu Hà",
     "en": "Raohe Night Market",
     "zh": "饒河街觀光夜市",
     "cat": "market",
     "lat": 25.0507,
     "lng": 121.5774,
     "cost": 350,
     "mode": "metro",
     "hours": "17:00-23:00",
     "note": "MRT Songshan. Bánh tiêu Phúc Châu 福州世祖胡椒餅 ở cổng chùa Từ Hựu. Ghé cầu Cầu Vồng 彩虹橋 cạnh chợ ngắm 101 về đêm.",
     "legMin": 25,
     "dur": 60
    },
    {
     "name": "Khách sạn Green World Trung Hoa (đêm 2)",
     "en": "Green World Hotel ZhongHua (Ximending)",
     "zh": "洛碁大飯店 中華館",
     "cat": "hotel",
     "lat": 25.0448,
     "lng": 121.5078,
     "cost": 0,
     "mode": "metro",
     "note": "Trả phòng sáng 25/12.",
     "legMin": 30,
     "dur": 0
    }
   ]
  },
  {
   "title": "Đài Nam (Tainan) · đêm Giáng sinh",
   "start": "09:30",
   "stops": [
    {
     "name": "Trả phòng Green World",
     "en": "Green World Hotel ZhongHua – check-out",
     "zh": "洛碁大飯店 中華館",
     "cat": "hotel",
     "lat": 25.0448,
     "lng": 121.5078,
     "cost": 0,
     "note": "Chỉ mang balo cho 3 ngày Tainan – Alishan.",
     "dur": 15
    },
    {
     "name": "Quầy gửi hành lý ga Taipei Main (gửi vali)",
     "en": "Taipei Station Baggage Service Center",
     "zh": "台北車站 行李寄放服務中心",
     "cat": "transport",
     "lat": 25.0468,
     "lng": 121.5196,
     "cost": 300,
     "mode": "metro",
     "hours": "08:00-20:00",
     "note": "Cách ga 1 block về phía đông. Gửi 25 → lấy chiều 27, tính 3 ngày: mỗi người vali lớn NT$70×3 + vali nhỏ NT$30×3 = NT$300. Trả ngày đầu khi gửi. Kiểm tra quầy có mở ngày 25/12. Ăn sáng quanh ga.",
     "legMin": 15,
     "dur": 61
    },
    {
     "name": "Lên THSR 821 Taipei → Tainan",
     "en": "THSR Taipei Station – train 821",
     "zh": "高鐵台北站",
     "cat": "transport",
     "lat": 25.0478,
     "lng": 121.517,
     "cost": 0,
     "mode": "walk",
     "note": "ĐÃ ĐẶT. Tàu 821, 11:11 → 13:11, toa 2 ghế 19A. Qua cổng có nhân viên, đưa hộ chiếu + vé pass giấy. Mua đồ ăn nhẹ ở ga.",
     "at": "11:11",
     "legMin": 10,
     "dur": 0
    },
    {
     "name": "Ga THSR Đài Nam",
     "en": "THSR Tainan Station",
     "zh": "高鐵台南站",
     "cat": "transport",
     "lat": 22.925,
     "lng": 120.2856,
     "cost": 0,
     "mode": "hsr",
     "legCost": 0,
     "at": "13:11",
     "legMin": 120,
     "dur": 5
    },
    {
     "name": "Mì ý A Long (ăn trưa)",
     "en": "A-Long Yi Mian",
     "zh": "阿龍意麵 (府前路一段60號)",
     "cat": "food",
     "lat": 22.9897,
     "lng": 120.2005,
     "cost": 120,
     "mode": "train",
     "legCost": 30,
     "note": "Irene chọn. Mì ý (意麵) đặc sản Tainan, có 3 loại sợi: thường, rau bina, ngưu bàng. Mở từ 10:30. Gần Khổng Miếu. Tàu Shalun ga THSR → ga Tainan khoảng 25 phút, rồi taxi 7 phút.",
     "legMin": 34,
     "dur": 45
    },
    {
     "name": "Khổng Miếu Đài Nam",
     "en": "Tainan Confucius Temple",
     "zh": "臺南孔廟",
     "cat": "sight",
     "lat": 22.9905,
     "lng": 120.204,
     "cost": 40,
     "mode": "walk",
     "hours": "08:30-17:30",
     "note": "Đóng cửa khoảng 17:00 nên đi trước An Bình.",
     "legMin": 10,
     "dur": 40
    },
    {
     "name": "An Bình: pháo đài Zeelandia, Nhà cây, phố cổ",
     "en": "Anping Old Fort, Anping Tree House & Old Street",
     "zh": "安平古堡・安平樹屋・安平老街",
     "cat": "sight",
     "lat": 23.0016,
     "lng": 120.1606,
     "cost": 140,
     "mode": "taxi",
     "hours": "08:30-17:30",
     "note": "Taxi/Uber 15–20 phút. Vé vào 2 điểm, giá cần kiểm tra lại. Vào trước 16:30. Ăn bánh tôm 蝦餅, kem.",
     "legMin": 20,
     "dur": 115
    },
    {
     "name": "Lầu Xích Khảm & phố Thần Nông",
     "en": "Chihkan Tower & Shennong Street",
     "zh": "赤崁樓・神農街",
     "cat": "sight",
     "lat": 22.9975,
     "lng": 120.2025,
     "cost": 70,
     "mode": "taxi",
     "hours": "08:30-21:30",
     "note": "Mở buổi tối, lên đèn đẹp.",
     "legMin": 20,
     "dur": 65
    },
    {
     "name": "Cây thông quảng trường River Le",
     "en": "River Le Square – Christmas tree",
     "zh": "河樂廣場",
     "cat": "sight",
     "lat": 22.994,
     "lng": 120.1955,
     "cost": 0,
     "mode": "walk",
     "note": "Năm 2025 cây thông sáng đèn 17:30–22:30. Lịch 2026 chưa công bố.",
     "legMin": 10,
     "dur": 30
    },
    {
     "name": "Cây thông 30m Tainan Place",
     "en": "Shin Kong Mitsukoshi Tainan Place – Christmas tree",
     "zh": "新光三越 台南新天地",
     "cat": "sight",
     "lat": 22.9866,
     "lng": 120.198,
     "cost": 0,
     "mode": "taxi",
     "note": "Năm 2025 có cây thông đèn 30m trên mặt tiền, show tuyết rơi mỗi giờ ngày 24–25/12.",
     "legMin": 15,
     "dur": 30
    },
    {
     "name": "Lẩu bò tươi Hồng Ngưu (ăn tối)",
     "en": "Hong Niu fresh beef hot pot",
     "zh": "鴻牛溫體牛肉鍋 (西門路一段593號)",
     "cat": "food",
     "lat": 22.9858,
     "lng": 120.1992,
     "cost": 450,
     "mode": "walk",
     "hours": "17:00-00:00",
     "note": "Irene chọn. Bò tươi trong ngày từ chợ Thiện Hóa, nước lẩu hầm xương 24 tiếng (đáy nồi khoảng NT$100, thêm nước miễn phí). Món nổi tiếng: đuôi bò. Nghỉ thứ Hai. Ngay cạnh Tainan Place.",
     "legMin": 5,
     "dur": 70
    },
    {
     "name": "Khách sạn Royal Group Motel (đêm 3)",
     "en": "Royal Group Motel – Tainan Branch",
     "zh": "御宿汽車旅館 台南館 (中華西路二段581號)",
     "cat": "hotel",
     "lat": 22.9958,
     "lng": 120.1822,
     "cost": 0,
     "mode": "taxi",
     "note": "Đã đặt. No. 581, Sec. 2, Zhonghua W. Rd., Tainan. ĐT lễ tân: +886 7224 0022. Cách ga Đài Nam khoảng 3 km, không đi bộ ra ga được.",
     "legMin": 15,
     "dur": 0
    }
   ]
  },
  {
   "title": "A Lý Sơn (Alishan)",
   "start": "07:15",
   "stops": [
    {
     "name": "Ăn sáng nhanh, trả phòng (Royal Group Motel)",
     "en": "Breakfast & check-out – Royal Group Motel",
     "zh": "御宿汽車旅館 台南館",
     "cat": "hotel",
     "lat": 22.9958,
     "lng": 120.1822,
     "cost": 100,
     "note": "Cháo cá măng 虱目魚粥 nếu kịp, không thì mua đồ ăn ở ga. Gọi Uber/taxi lúc 7:30 (hoặc nhờ lễ tân gọi từ tối hôm trước): khách sạn cách ga khoảng 3 km.",
     "dur": 20
    },
    {
     "name": "Ga tàu Đài Nam (tàu Shalun)",
     "en": "Tainan Station (TRA) – Shalun Line",
     "zh": "臺南車站 沙崙線",
     "cat": "transport",
     "lat": 22.9971,
     "lng": 120.2126,
     "cost": 0,
     "mode": "taxi",
     "note": "Taxi từ khách sạn khoảng 10–15 phút. Đưa tài xế: 臺南火車站.",
     "at": "07:50",
     "legMin": 15,
     "dur": 21
    },
    {
     "name": "Lên THSR 810 Tainan → Chiayi",
     "en": "THSR Tainan Station – train 810",
     "zh": "高鐵台南站",
     "cat": "transport",
     "lat": 22.925,
     "lng": 120.2856,
     "cost": 0,
     "mode": "train",
     "legCost": 30,
     "note": "ĐÃ ĐẶT. Tàu 810, 08:41 → 08:58, toa 2 ghế 2E. Tàu Shalun quẹt EasyCard.",
     "at": "08:41",
     "legMin": 30,
     "dur": 0
    },
    {
     "name": "Ga THSR Gia Nghĩa (Chiayi)",
     "en": "THSR Chiayi Station",
     "zh": "高鐵嘉義站",
     "cat": "transport",
     "lat": 23.4594,
     "lng": 120.3233,
     "cost": 0,
     "mode": "hsr",
     "legCost": 0,
     "at": "08:58",
     "legMin": 17,
     "dur": 27
    },
    {
     "name": "Bến xe 7329 lên A Lý Sơn",
     "en": "Bus 7329 – THSR Chiayi, exit 2 → stop 7",
     "zh": "7329 公車 高鐵嘉義站",
     "cat": "transport",
     "lat": 23.459799999999998,
     "lng": 120.3237,
     "cost": 0,
     "mode": "walk",
     "note": "ĐÃ ĐẶT qua Taiwan PASS. Có mặt trước 9:20. Mỗi người mở QR trực tiếp trong app, quét lúc lên và xuống (ảnh chụp màn hình không dùng được). Cần có mạng.",
     "at": "09:30",
     "legMin": 5,
     "dur": 0
    },
    {
     "name": "Khách sạn Ali-Shan Dengshan (gửi đồ) + ăn trưa",
     "en": "Ali-Shan Dengshan Hotel",
     "zh": "阿里山登山大飯店",
     "cat": "hotel",
     "lat": 23.5113,
     "lng": 120.804,
     "cost": 200,
     "mode": "bus",
     "legCost": 0,
     "note": "Ăn cơm hộp A Lý Sơn. Khách sạn cách ga tàu rừng 3 phút đi bộ.",
     "legMin": 150,
     "dur": 85
    },
    {
     "name": "Ga A Lý Sơn: vé khu thắng cảnh + vé tàu nhánh",
     "en": "Alishan Station – park entry & branch line tickets",
     "zh": "阿里山車站",
     "cat": "transport",
     "lat": 23.5103,
     "lng": 120.803,
     "cost": 300,
     "mode": "walk",
     "hours": "08:30-16:30",
     "note": "Vé vào khu: đưa QR xe 7329 hỏi giá ưu đãi (150 thay vì 200). Mua luôn vé tàu Zhaoping, Shenmu và Zhushan ở tầng 2 ga (8:30–16:30). Mùa đông có thể tạm ngưng 1 tuyến.",
     "legMin": 5,
     "dur": 30
    },
    {
     "name": "Ga Chiếu Bình",
     "en": "Zhaoping Station",
     "zh": "沼平車站",
     "cat": "transport",
     "lat": 23.5155,
     "lng": 120.8075,
     "cost": 0,
     "mode": "train",
     "legCost": 100,
     "note": "Tàu rừng tuyến Zhaoping. Từ đây đi bộ chủ yếu xuống dốc. Giá cần kiểm tra lại.",
     "legMin": 10,
     "dur": 15
    },
    {
     "name": "Hồ Tỷ Muội",
     "en": "Sister Ponds",
     "zh": "姊妹潭",
     "cat": "sight",
     "lat": 23.5098,
     "lng": 120.8045,
     "cost": 0,
     "mode": "walk",
     "legMin": 25,
     "dur": 30
    },
    {
     "name": "Rừng cổ thụ & ga Thần Mộc",
     "en": "Giant Tree Trail & Shenmu Station",
     "zh": "巨木群棧道・神木車站",
     "cat": "sight",
     "lat": 23.5145,
     "lng": 120.801,
     "cost": 0,
     "mode": "walk",
     "note": "Tàu nhánh ít chuyến, chuyến cuối thường giữa buổi chiều.",
     "legMin": 25,
     "dur": 15
    },
    {
     "name": "Về ga A Lý Sơn (tàu Shenmu)",
     "en": "Back to Alishan Station – Shenmu Line",
     "zh": "阿里山車站",
     "cat": "transport",
     "lat": 23.5103,
     "lng": 120.803,
     "cost": 0,
     "mode": "train",
     "legCost": 100,
     "note": "Nếu lỡ chuyến thì đi bộ về, đi bù sáng 27. Giá cần kiểm tra lại.",
     "at": "16:10",
     "legMin": 10,
     "dur": 105
    },
    {
     "name": "Ăn tối làng A Lý Sơn",
     "en": "Dinner – Alishan village",
     "zh": "阿里山 商店街",
     "cat": "food",
     "lat": 23.5108,
     "lng": 120.8048,
     "cost": 300,
     "mode": "walk",
     "note": "Tối rất lạnh, có thể gần 0°C. Thử trà ô long cao sơn 高山烏龍.",
     "legMin": 5,
     "dur": 175
    },
    {
     "name": "Khách sạn Ali-Shan Dengshan (đêm 4)",
     "en": "Ali-Shan Dengshan Hotel",
     "zh": "阿里山登山大飯店",
     "cat": "hotel",
     "lat": 23.5113,
     "lng": 120.804,
     "cost": 0,
     "mode": "walk",
     "note": "Agoda, tổng 4.201,89 TWD. Thẻ tự trừ 17/12/2026. ĐT: +886 5 267 9758. No.47 E. Alishan.",
     "legMin": 5,
     "dur": 0
    }
   ]
  },
  {
   "title": "Bình minh Chúc Sơn · về Đài Bắc (Bản Kiều)",
   "start": "04:30",
   "stops": [
    {
     "name": "Dậy (khách sạn Ali-Shan Dengshan)",
     "en": "Ali-Shan Dengshan Hotel",
     "zh": "阿里山登山大飯店",
     "cat": "hotel",
     "lat": 23.5113,
     "lng": 120.804,
     "cost": 0,
     "dur": 15
    },
    {
     "name": "Ga A Lý Sơn (tàu Chúc Sơn)",
     "en": "Alishan Station – Zhushan Line",
     "zh": "阿里山車站 祝山線",
     "cat": "transport",
     "lat": 23.5103,
     "lng": 120.803,
     "cost": 0,
     "mode": "walk",
     "note": "Giờ tàu Zhushan thay đổi theo giờ mặt trời mọc, xem bảng giờ chiều 26.",
     "legMin": 5,
     "dur": 15
    },
    {
     "name": "Đài ngắm bình minh Chúc Sơn",
     "en": "Zhushan Sunrise Viewing Platform",
     "zh": "祝山觀日平台",
     "cat": "sight",
     "lat": 23.507,
     "lng": 120.817,
     "cost": 150,
     "mode": "train",
     "legCost": 0,
     "note": "Mặt trời mọc khoảng 6:30. Rất lạnh, mặc đủ ấm. Vé đã mua chiều 26.",
     "legMin": 25,
     "dur": 120
    },
    {
     "name": "Ăn sáng, trả phòng, sáng tự do",
     "en": "Breakfast & check-out – Ali-Shan Dengshan Hotel",
     "zh": "阿里山登山大飯店",
     "cat": "hotel",
     "lat": 23.5113,
     "lng": 120.804,
     "cost": 150,
     "mode": "train",
     "legCost": 0,
     "note": "Trả phòng trước 10:00, gửi balo ở lễ tân. Đi bù tuyến Shenmu/Zhaoping nếu chiều 26 bị lỡ, hoặc dạo đường mòn.",
     "legMin": 30,
     "dur": 205
    },
    {
     "name": "Ăn trưa sớm (làng A Lý Sơn)",
     "en": "Early lunch – Alishan village",
     "zh": "阿里山 商店街",
     "cat": "food",
     "lat": 23.5108,
     "lng": 120.8048,
     "cost": 200,
     "mode": "walk",
     "legMin": 5,
     "dur": 45
    },
    {
     "name": "Xe 7329 về ga THSR Gia Nghĩa",
     "en": "Bus 7329 – Alishan bus stop",
     "zh": "阿里山 7329 公車站",
     "cat": "transport",
     "lat": 23.5105,
     "lng": 120.8035,
     "cost": 0,
     "mode": "walk",
     "note": "ĐÃ ĐẶT. Có mặt trước 12:05. Quét QR trong app lúc lên và xuống. Có ghé Fenqihu 奮起湖. Đường núi ngày lễ dễ trễ.",
     "at": "12:20",
     "legMin": 5,
     "dur": 0
    },
    {
     "name": "Ga THSR Gia Nghĩa",
     "en": "THSR Chiayi Station",
     "zh": "高鐵嘉義站",
     "cat": "transport",
     "lat": 23.4594,
     "lng": 120.3233,
     "cost": 0,
     "mode": "bus",
     "legCost": 0,
     "note": "Tàu 833 lúc 15:55, toa 5 ghế 11E. Nếu xe buýt trễ: huỷ chuyến 833 trên web trước 15:25, đi toa tự do chuyến sau và giữ chuyến 242.",
     "legMin": 180,
     "dur": 35
    },
    {
     "name": "Ga THSR Đài Nam (đổi sang tàu 242)",
     "en": "THSR Tainan Station – change to train 242",
     "zh": "高鐵台南站",
     "cat": "transport",
     "lat": 22.925,
     "lng": 120.2856,
     "cost": 0,
     "mode": "hsr",
     "legCost": 0,
     "note": "Tàu 242, 16:28 → Banqiao 17:46, toa 5 ghế 15A. Ở lại trên tàu qua Banqiao tới Taipei Main (khoảng 17:55).",
     "at": "16:11",
     "legMin": 16,
     "dur": 17
    },
    {
     "name": "Lấy vali ở quầy gửi hành lý ga Taipei Main",
     "en": "Taipei Station Baggage Service Center",
     "zh": "台北車站 行李寄放服務中心",
     "cat": "transport",
     "lat": 25.0468,
     "lng": 121.5196,
     "cost": 0,
     "mode": "hsr",
     "legCost": 0,
     "hours": "08:00-20:00",
     "note": "Quầy đóng cửa 20:00. Trả nốt phí khi lấy.",
     "legMin": 92,
     "dur": 30
    },
    {
     "name": "Khách sạn Royal Garden (check-in)",
     "en": "Royal Garden Hotel, Banqiao",
     "zh": "新板 皇家花園酒店 (板橋區文化路一段218號)",
     "cat": "hotel",
     "lat": 25.0245,
     "lng": 121.4655,
     "cost": 0,
     "mode": "metro",
     "note": "MRT tuyến xanh (Bannan) Taipei Main → Xinpu 新埔 khoảng 15 phút, đi bộ 5 phút. No. 218, Sec. 1, Wenhua Rd., Banqiao. Nhận phòng từ 17:00.",
     "legMin": 20,
     "dur": 58
    },
    {
     "name": "Sủi cảo áp chảo Bát Phương (ăn tối)",
     "en": "Bafang Dumpling – near Xinpu / Banqiao",
     "zh": "八方雲集",
     "cat": "food",
     "lat": 25.0236,
     "lng": 121.4685,
     "cost": 150,
     "mode": "walk",
     "note": "Irene chọn. Chuỗi sủi cảo áp chảo (鍋貼) và há cảo giá rẻ, sữa đậu nành ngon. Có nhiều chi nhánh quanh Xinpu và ga Bản Kiều, mở Google Maps tìm 八方雲集 gần nhất. Hợp sau một ngày đi tàu xe dài.",
     "legMin": 12,
     "dur": 108
    },
    {
     "name": "Khách sạn Royal Garden (đêm 5)",
     "en": "Royal Garden Hotel, Banqiao",
     "zh": "板橋區文化路一段218號",
     "cat": "hotel",
     "lat": 25.0245,
     "lng": 121.4655,
     "cost": 0,
     "mode": "walk",
     "note": "Trả phòng 28/12 trước 12:00.",
     "legMin": 12,
     "dur": 0
    }
   ]
  },
  {
   "title": "Phố Địch Hóa · mua quà · bay về",
   "start": "09:00",
   "stops": [
    {
     "name": "Ăn sáng, trả phòng, gửi vali (Royal Garden)",
     "en": "Royal Garden Hotel, Banqiao – check-out",
     "zh": "板橋區文化路一段218號",
     "cat": "hotel",
     "lat": 25.0245,
     "lng": 121.4655,
     "cost": 150,
     "note": "Gợi ý tab Optimization: mang vali tới ga Airport MRT A1 check-in sớm (EVA, trước giờ bay 3 tiếng) để đi chơi tay không.",
     "dur": 30
    },
    {
     "name": "Phố Địch Hóa (Đại Đạo Trình)",
     "en": "Dihua Street (Dadaocheng)",
     "zh": "迪化街",
     "cat": "shop",
     "lat": 25.0558,
     "lng": 121.51,
     "cost": 0,
     "mode": "metro",
     "hours": "09:00-19:00",
     "note": "MRT Beimen. Đồ khô, trà, quà.",
     "legMin": 30,
     "dur": 125
    },
    {
     "name": "Mì thuyền Thái Hảo Cật (ăn trưa)",
     "en": "Tai Hao Chi Thai boat noodles – Gongguan",
     "zh": "泰好吃泰國船麵 (汀州路三段104巷9號)",
     "cat": "food",
     "lat": 25.0128,
     "lng": 121.53,
     "cost": 180,
     "mode": "metro",
     "note": "Irene chọn. Mì thuyền Thái đậm vị, chua cay mặn chuẩn Thái, chủ quán người Chiang Rai. Quán nhỏ, ít chỗ. MRT xanh lá Beimen → Taipower Building (cùng tuyến), đi bộ khoảng 8 phút.",
     "legMin": 25,
     "dur": 70
    },
    {
     "name": "Mua quà: bánh dứa, trà",
     "en": "Gifts – pineapple cake & tea",
     "zh": "鳳梨酥・茶葉",
     "cat": "shop",
     "lat": 25.049,
     "lng": 121.517,
     "cost": 0,
     "mode": "metro",
     "note": "Tự điền ngân sách quà. Gợi ý: bánh dứa Chia Te 佳德, SunnyHills 微熱山丘, trà Ten Ren 天仁茗茶.",
     "legMin": 20,
     "dur": 65
    },
    {
     "name": "Về Royal Garden lấy vali",
     "en": "Royal Garden Hotel, Banqiao – collect luggage",
     "zh": "板橋區文化路一段218號",
     "cat": "hotel",
     "lat": 25.0245,
     "lng": 121.4655,
     "cost": 0,
     "mode": "metro",
     "legMin": 25,
     "dur": 5
    },
    {
     "name": "Sân bay Đào Viên (nhà ga 2), check-in",
     "en": "Taoyuan International Airport – Terminal 2",
     "zh": "桃園國際機場 第二航廈",
     "cat": "transport",
     "lat": 25.0777,
     "lng": 121.2328,
     "cost": 0,
     "mode": "metro",
     "legCost": 0,
     "note": "Xinpu → Taipei Main, vào ga Airport MRT A1, quẹt thẻ khứ hồi Taiwan PASS. Dịp cuối năm cửa xuất cảnh có thể đông.",
     "at": "16:30",
     "legMin": 55,
     "dur": 185
    },
    {
     "name": "Bay BR381 về TP.HCM",
     "en": "EVA Air BR381 to Ho Chi Minh City",
     "zh": "長榮航空 BR381",
     "cat": "transport",
     "lat": 25.0777,
     "lng": 121.2328,
     "cost": 0,
     "legCost": 0,
     "note": "Lấy giờ trên vé làm chuẩn.",
     "at": "19:35",
     "legMin": 0,
     "dur": 0
    }
   ]
  }
 ],
 "ideas": [
  {
   "name": "Núi Tứ Thú (ngắm 101)",
   "en": "Four Beasts Mountain",
   "zh": "四獸山",
   "cat": "sight",
   "city": "Taipei",
   "lat": 25.027,
   "lng": 121.5765,
   "cost": 0,
   "dur": 60,
   "note": "Góc nhìn khác núi Voi, ít người hơn. Nối tiếp đường mòn từ núi Voi. Chọn khi núi Voi quá đông."
  },
  {
   "name": "Nhà tưởng niệm Tôn Trung Sơn, hồ Thúy Hồ",
   "en": "Sun Yat-sen Memorial Hall – Cuihu Lake",
   "zh": "國父紀念館 翠湖",
   "cat": "sight",
   "city": "Taipei",
   "lat": 25.04,
   "lng": 121.56,
   "cost": 0,
   "dur": 40,
   "note": "101 phản chiếu trên mặt hồ, đẹp buổi tối khi 101 lên đèn. Không cần leo."
  },
  {
   "name": "Tứ Tứ Nam Thôn (làng cũ cạnh 101)",
   "en": "Four Four South Village",
   "zh": "四四南村",
   "cat": "sight",
   "city": "Taipei",
   "lat": 25.0312,
   "lng": 121.5618,
   "cost": 0,
   "dur": 30,
   "note": "Nhà cũ thấp tầng đặt cạnh 101. Đẹp chiều muộn và buổi tối."
  },
  {
   "name": "Cầu đi bộ khu Tín Nghĩa",
   "en": "Xinyi Skybridge",
   "zh": "信義區 空橋",
   "cat": "sight",
   "city": "Taipei",
   "lat": 25.036,
   "lng": 121.566,
   "cost": 0,
   "dur": 20,
   "note": "Ảnh đường phố, 101 nhìn từ dưới lên. Buổi tối."
  },
  {
   "name": "Cầu Cầu Vồng (cạnh chợ Nhiêu Hà)",
   "en": "Rainbow Bridge",
   "zh": "彩虹橋",
   "cat": "sight",
   "city": "Taipei",
   "lat": 25.0526,
   "lng": 121.5752,
   "cost": 0,
   "dur": 20,
   "note": "101 xa xa bên kia sông, cầu đổi màu. Ghé luôn tối 24/12."
  },
  {
   "name": "Tiểu long bao Hàng Châu",
   "en": "Hang Zhou Xiao Long Bao",
   "zh": "杭州小籠湯包",
   "cat": "food",
   "city": "Taipei",
   "lat": 25.033,
   "lng": 121.5236,
   "cost": 300,
   "dur": 60,
   "note": "No. 19, Sec. 2, Hangzhou S. Rd., Da'an. Lựa chọn ăn tối 24/12, rẻ hơn Din Tai Fung."
  },
  {
   "name": "Mì bò Vĩnh Khang",
   "en": "Yongkang Beef Noodles",
   "zh": "永康牛肉麵 (金山南路二段31巷17號)",
   "cat": "food",
   "city": "Taipei",
   "lat": 25.0322,
   "lng": 121.5252,
   "cost": 300,
   "dur": 45,
   "note": "Irene chọn. Gần MRT Dongmen. Chưa xếp vào lịch vì trưa 24/12 đã ăn Thịnh Viên, còn bụng thì ghé.",
   "hours": "11:00-21:00"
  },
  {
   "name": "Din Tai Fung (gốc Tín Nghĩa)",
   "en": "Din Tai Fung – Xinyi",
   "zh": "鼎泰豐 信義店",
   "cat": "food",
   "city": "Taipei",
   "lat": 25.0336,
   "lng": 121.5302,
   "cost": 400,
   "dur": 75,
   "note": "Đã bỏ khỏi trưa 24/12 (thay bằng Thịnh Viên). Muốn ăn thì lấy số sớm.",
   "hours": "10:00-21:00"
  },
  {
   "name": "Lẩu cay một người (hẻm 6 phố Vĩnh Khang)",
   "en": "Single-serving spicy hot pot – Yongkang St",
   "zh": "個人麻辣鍋 (永康街6巷13號)",
   "cat": "food",
   "city": "Taipei",
   "lat": 25.0336,
   "lng": 121.5293,
   "cost": 300,
   "dur": 60,
   "note": "Irene chọn. Chưa tra ra tên quán, chỉ có địa chỉ. Ngay cạnh bánh hành Thiên Tân. Hợp làm bữa tối hôm trời lạnh."
  },
  {
   "name": "Bánh trứng kiểu miền Nam Lan Tỉnh",
   "en": "Lan Jing Breakfast – southern dan bing",
   "zh": "蘭井早餐 (高雄 嫩江街111號)",
   "cat": "food",
   "city": "Kaohsiung",
   "lat": 22.646,
   "lng": 120.319,
   "cost": 80,
   "dur": 30,
   "note": "Irene chọn. Quán ở Cao Hùng, không nằm trên lộ trình. Sáng 26/12 ở Tainan có thể tìm bánh trứng (蛋餅) kiểu miền Nam thay thế.",
   "hours": "06:00-12:00"
  },
  {
   "name": "Trà sữa đường đen Hạnh Phúc Đường",
   "en": "Xing Fu Tang",
   "zh": "幸福堂",
   "cat": "drink",
   "city": "Taipei",
   "lat": 25.0436,
   "lng": 121.507,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Sữa tươi trân châu đường đen · Có chi nhánh ở Ximending, làm trân châu tại chỗ"
  },
  {
   "name": "Trà sữa Xuân Thủy Đường (cha đẻ trà sữa trân châu)",
   "en": "Chun Shui Tang",
   "zh": "春水堂",
   "cat": "drink",
   "city": "Taipei",
   "lat": 25.0525,
   "lng": 121.5205,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà sữa trân châu · Thương hiệu nhận là nơi ra đời trà sữa trân châu, có chỗ ngồi và đồ ăn"
  },
  {
   "name": "Sữa tươi đường đen Lão Hổ Đường",
   "en": "Tiger Sugar",
   "zh": "老虎堂",
   "cat": "drink",
   "city": "Taipei",
   "lat": 25.0446,
   "lng": 121.5064,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Sữa tươi đường đen vân hổ"
  },
  {
   "name": "Sữa tươi trân châu Trần Tam Đỉnh",
   "en": "Chen San Ding",
   "zh": "陳三鼎",
   "cat": "drink",
   "city": "Taipei",
   "lat": 25.0147,
   "lng": 121.534,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Sữa tươi trân châu đường đen · Gần chợ đêm Công Quán, thường xếp hàng"
  },
  {
   "name": "Trà sữa Trân Chử Đan",
   "en": "Jenjudan",
   "zh": "珍煮丹",
   "cat": "drink",
   "city": "Taipei",
   "lat": 25.0249,
   "lng": 121.529,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Sữa tươi trân châu đường đen"
  },
  {
   "name": "Trà sữa Trà Thang Hội",
   "en": "TP TEA",
   "zh": "茶湯會",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà sữa trân châu, món theo mùa · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà sữa Ngũ Thập Lam",
   "en": "50 Lan",
   "zh": "五十嵐",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà sữa trân châu, trà trái cây · Giá rẻ, có ở khắp nơi · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà sữa tươi Mê Khách Hạ",
   "en": "Milksha",
   "zh": "迷客夏",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà sữa sữa tươi, sữa tươi khoai môn · Dùng sữa tươi, không dùng bột kem · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Hồng trà ủ Khả Bất Khả",
   "en": "KEBUKE",
   "zh": "可不可熟成紅茶",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Hồng trà ủ, trân châu trắng · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Hồng trà Vạn Ba Đảo Tự",
   "en": "Wanpo Tea Shop",
   "zh": "萬波島嶼紅茶",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Đồ uống khoai môn · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà trái cây Nhất Phương",
   "en": "Yi Fang",
   "zh": "一芳",
   "cat": "drink",
   "city": "Taipei",
   "lat": 25.044,
   "lng": 121.5072,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà trái cây"
  },
  {
   "name": "Trà trái cây tươi Đại Uyển Tử",
   "en": "Dayung's",
   "zh": "大苑子",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà trái cây tươi · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà sữa COMEBUY",
   "en": "COMEBUY",
   "zh": "COMEBUY",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Được nhiều người bình chọn trong khảo sát 2026 của Taiwanderers · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà sữa CoCo (Đô Khả)",
   "en": "CoCo",
   "zh": "都可",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà sữa ba anh em · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Tiệm trà Thiên Nhân Minh Trà",
   "en": "Ten Ren's Tea",
   "zh": "天仁茗茶",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà sữa trân châu truyền thống · Tiệm trà lâu đời, mua trà lá làm quà được · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà sữa Tiên Trà Đạo",
   "en": "Presotea",
   "zh": "鮮茶道",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà sữa Mạch Cát",
   "en": "Machi Machi",
   "zh": "麥吉",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà Ngũ Đồng Hiệu",
   "en": "WOOTEA",
   "zh": "五桐號",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Đồ uống nho Kyoho theo mùa · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà Hạc Trà Lâu",
   "en": "Hechaloe",
   "zh": "鶴茶樓",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà ô long Đắc Chính",
   "en": "Oolong Tea Project",
   "zh": "得正",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà ô long, ô long sữa · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà Ma Cổ Trà Phường",
   "en": "Macu",
   "zh": "麻古茶坊",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Đồ uống nho Kyoho, trà kem phô mai · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà sữa Thanh Tâm Phúc Toàn",
   "en": "Ching Shin Fu Chuan",
   "zh": "清心福全",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Chuỗi bình dân, có ở khắp nơi · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà \"Ngủ thêm 5 phút\"",
   "en": "Nap Tea",
   "zh": "再睡5分鐘",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà Quy Ký",
   "en": "Guiji",
   "zh": "龜記",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà sữa KOI Thé",
   "en": "KOI Thé",
   "zh": "KOI Thé",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà trái cây Mr. Wish",
   "en": "Mr. Wish",
   "zh": "鮮果茶玩家",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà trái cây · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà Nhật Bát Diệu Hòa Trà",
   "en": "8yotea",
   "zh": "八曜和茶",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Phong cách Nhật, đang được nhắc nhiều · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà sữa SOMA",
   "en": "SOMA",
   "zh": "SOMA",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà sữa signature pha từ 3 loại hồng trà · Có lựa chọn sữa tách béo, sữa hạnh nhân · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà sữa BLIKE (phố Diên Cát)",
   "en": "BLIKE",
   "zh": "BLIKE",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà sữa · Quán trà sữa từ Đài Trung, chi nhánh Đài Bắc ở phố Diên Cát 延吉街 · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà Xuân Dương Trà Sự",
   "en": "Chun Yang Tea",
   "zh": "春陽茶事",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Hồng trà đá Vạn Kim (Tam Trùng)",
   "en": "Wanjin Black Tea Ice",
   "zh": "萬金紅茶冰",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Hồng trà đá · Quán nhỏ ở Sanchong (New Taipei), không hương liệu. Mở 11:00–14:00 và 17:00–19:00, nghỉ thứ Ba, chỉ nhận tiền mặt · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Hồng trà kem phô mai Mân Trà",
   "en": "Min Cha",
   "zh": "抿茶",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Hồng trà kem phô mai · Kem từ kem tươi Pháp và phô mai, quán màu hồng dễ chụp ảnh. Khu Songshan, kiểm tra còn mở · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà sữa Hoa Đạt",
   "en": "Hwada Milk Tea",
   "zh": "樺達奶茶",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà sữa · Tiệm trà sữa lâu năm, kiểm tra giờ mở cửa · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Hồng trà Lão Lại",
   "en": "Lao Lai Black Tea",
   "zh": "老賴紅茶",
   "cat": "drink",
   "city": "Taipei",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Hồng trà, trà sữa · Tiệm hồng trà bình dân, kiểm tra giờ mở cửa · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà sữa THIS WAY (đường Vĩnh Phúc)",
   "en": "THIS WAY",
   "zh": "立斯衛手搖茶坊",
   "cat": "drink",
   "city": "Tainan",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà sữa Uva, Earl Grey, trà sữa Thái · Đường Vĩnh Phúc gần hẻm Ốc Sên, nghỉ Chủ nhật · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà sữa đường đen Đông Châu",
   "en": "Dongzhou Brown Sugar & Milk Shop",
   "zh": "東洲黑糖奶舖",
   "cat": "drink",
   "city": "Tainan",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà sữa đường đen · Nhiều khách đánh giá là ngon nhất Tainan, khá ngọt · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà TUGU",
   "en": "TUGU",
   "zh": "茶谷花香飲品專賣所",
   "cat": "drink",
   "city": "Tainan",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Được chọn cả mùi hương của đường · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà 60 Tea Shop",
   "en": "60 Tea Shop",
   "zh": "60 Tea Shop",
   "cat": "drink",
   "city": "Tainan",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Trà từng đoạt giải, điểm cao nhất trong bài đánh giá · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà Chua Cha",
   "en": "Chua Cha",
   "zh": "Chua Cha",
   "cat": "drink",
   "city": "Tainan",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Đá viên làm từ trà nên uống lâu không nhạt · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà kem sữa Tipure",
   "en": "Tipure",
   "zh": "Tipure",
   "cat": "drink",
   "city": "Tainan",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà kem sữa · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà quán Hàn Lâm",
   "en": "Hanlin Teahouse",
   "zh": "翰林茶館",
   "cat": "drink",
   "city": "Tainan",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà sữa trân châu · Thương hiệu gốc Tainan, có bán cả đồ ăn · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà Nhật Vạn Trà Xuyên",
   "en": "BĀN TÊ",
   "zh": "万茶川",
   "cat": "drink",
   "city": "Tainan",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà Nhật · Nhà cũ kiểu Nhật, nghỉ thứ Ba · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Hồng trà \"tiệm thuốc\" Pharmacists",
   "en": "Pharmacists Tea House",
   "zh": "Pharmacists Tea House",
   "cat": "drink",
   "city": "Tainan",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Hồng trà · Quán do dược sĩ mở, gọi món giống lấy thuốc · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Hồng trà Song Toàn",
   "en": "Shuang Quan Black Tea",
   "zh": "雙全紅茶",
   "cat": "drink",
   "city": "Tainan",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Hồng trà · Tiệm hồng trà lâu đời, kiểm tra giờ mở cửa · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Sữa trân châu đường đen \"Ếch Trứng Đen\"",
   "en": "Frog Black Egg Milk",
   "zh": "青蛙黑蛋奶",
   "cat": "drink",
   "city": "Tainan",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Sữa tươi trân châu đường đen (黑蛋奶), bản thêm pudding · Cạnh Shin Kong Mitsukoshi đường Trung Sơn, gần ga Tainan, mở hơn chục năm · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà sữa trân châu Hoàng Thị",
   "en": "Huang's Boba Milk Tea",
   "zh": "黃氏波霸奶茶",
   "cat": "drink",
   "city": "Tainan",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà sữa trân châu lớn · Người địa phương rất chuộng, dùng trà cao sơn. Ở quận Bắc, hơi xa trung tâm · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà Tiểu Ba (hơn 30 năm)",
   "en": "Xiao Bo Tea",
   "zh": "小波茶飲",
   "cat": "drink",
   "city": "Tainan",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Món tổng hợp 綜合新味 với trân châu đen trắng và thạch · Quán hơn 30 năm · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Sinh tố đậu xanh sữa Song Sinh",
   "en": "Shuangsheng Mung Bean Milk",
   "zh": "双生綠豆沙牛奶",
   "cat": "drink",
   "city": "Tainan",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Sinh tố đậu xanh sữa · Không phải trà sữa nhưng là món đặc trưng Tainan, thường xếp hàng · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà \"Bàn tay ma thuật\"",
   "en": "Tea's Magic Hand",
   "zh": "茶の魔手",
   "cat": "drink",
   "city": "Tainan",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Chuỗi trà nổi tiếng miền Nam, gốc Tainan. Chất lượng tùy chi nhánh · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà sữa tươi nấu nồi Vinh Hưng",
   "en": "Rongxing Tea",
   "zh": "榮興茶行",
   "cat": "drink",
   "city": "Chiayi",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà sữa tươi nấu nồi 鍋煮鮮奶茶 · Đường Dân Tộc 601. 10:00–22:00, nghỉ thứ Ba · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà xanh bưởi Nguyên Hưng Ngự Hương Ốc",
   "en": "Yuanxing Yuxiangwu",
   "zh": "源興御香屋",
   "cat": "drink",
   "city": "Chiayi",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà xanh bưởi · Quán trà nổi tiếng nhất của Chiayi · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà trái cây \"Tổ chim Robin\"",
   "en": "Robin's Nest Fruit Tea",
   "zh": "知更鳥巢鮮果茶飲",
   "cat": "drink",
   "city": "Chiayi",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà xanh bưởi · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà 19.5 tea",
   "en": "19.5 tea",
   "zh": "19.5 tea",
   "cat": "drink",
   "city": "Chiayi",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Thương hiệu gốc Chiayi · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Sinh tố đậu xanh Cốc Nhất",
   "en": "Gu Yi",
   "zh": "穀壹",
   "cat": "drink",
   "city": "Chiayi",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Sinh tố đậu xanh kiểu Hàn · Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà Nhất Trà Công Phòng",
   "en": "Yi Cha Gong Fang",
   "zh": "一茶工房",
   "cat": "drink",
   "city": "Chiayi",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà Phức Tân",
   "en": "Fujin Tea",
   "zh": "馥津製茶",
   "cat": "drink",
   "city": "Chiayi",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà Tiểu Đấu Lạp",
   "en": "Xiao Dou Li",
   "zh": "小斗笠",
   "cat": "drink",
   "city": "Chiayi",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà Lạc Tại Ẩm Sự Sở",
   "en": "Le Zai Yin Shi Suo",
   "zh": "樂在飲事所",
   "cat": "drink",
   "city": "Chiayi",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà Vận Thế Hảo",
   "en": "Yun Qi Hao",
   "zh": "韻沏好",
   "cat": "drink",
   "city": "Chiayi",
   "lat": null,
   "lng": null,
   "cost": 70,
   "dur": 15,
   "note": "Chưa ghim vị trí: bấm Map để tìm chi nhánh gần nhất."
  },
  {
   "name": "Trà ô long cao sơn A Lý Sơn",
   "en": "Alishan high-mountain oolong",
   "zh": "阿里山高山烏龍茶",
   "cat": "drink",
   "city": "Alishan",
   "lat": 23.5108,
   "lng": 120.8048,
   "cost": 70,
   "dur": 15,
   "note": "Nên thử: Trà nóng tại các tiệm trà trong làng · Trên núi không có quán trà sữa đáng kể. Thử trà nóng và mua làm quà. Muốn trà sữa thì mua ở Chiayi trước khi lên núi"
  }
 ],
 "budget": [
  {
   "label": "Vé máy bay khứ hồi (về BR381)",
   "amount": 7206000,
   "cur": "VND"
  },
  {
   "label": "Taiwan PASS bản THSR (THSR 3 ngày, Airport MRT khứ hồi, xe 7329)",
   "amount": 1914765,
   "cur": "VND"
  },
  {
   "label": "Tour KKday Gói A tour đêm (819.000 ₫ cho 2 người)",
   "amount": 409500,
   "cur": "VND"
  },
  {
   "label": "Đêm 23 · Green World ZhongHua (1.134.468 ₫/phòng)",
   "amount": 567234,
   "cur": "VND"
  },
  {
   "label": "Đêm 24 · Green World ZhongHua (1.609.362 ₫/phòng)",
   "amount": 804681,
   "cur": "VND"
  },
  {
   "label": "Đêm 25 · Royal Group Motel Tainan (1.474.343 ₫/phòng)",
   "amount": 737172,
   "cur": "VND"
  },
  {
   "label": "Đêm 26 · Ali-Shan Dengshan (3.260.626 ₫/phòng)",
   "amount": 1630313,
   "cur": "VND"
  },
  {
   "label": "Đêm 27 · Royal Garden Banqiao (1.226.033 ₫/phòng)",
   "amount": 613017,
   "cur": "VND"
  }
 ],
 "checklist": [
  {
   "group": "Đặt trước & giấy tờ",
   "text": "Visa / e-visa Đài Loan cho cả 2 người",
   "done": true
  },
  {
   "group": "Đặt trước & giấy tờ",
   "text": "Khai Arrival Card online (TWAC) ngày 20–22/12, một người khai được cho cả 2",
   "done": false
  },
  {
   "group": "Đặt trước & giấy tờ",
   "text": "Tour KKday Gói A (tour đêm) 23/12: tập trung 12:15 ở Cổng Đông 3 ga Taipei Main, khởi hành 12:30",
   "done": true
  },
  {
   "group": "Đặt trước & giấy tờ",
   "text": "Tour 23/12 là thứ Tư: ngày thường cần tối thiểu 10 khách mới khởi hành. Kiểm tra voucher/email KKday xem đã xác nhận chạy chưa",
   "done": false
  },
  {
   "group": "Đặt trước & giấy tờ",
   "text": "Khách sạn Green World ZhongHua đêm 23, 24",
   "done": true
  },
  {
   "group": "Đặt trước & giấy tờ",
   "text": "Khách sạn Royal Group Motel Tainan đêm 25 (cách ga 3 km, sáng 26 đi taxi ra ga)",
   "done": true
  },
  {
   "group": "Đặt trước & giấy tờ",
   "text": "Khách sạn Ali-Shan Dengshan đêm 26: thẻ tự trừ 17/12, xem chính sách huỷ trước ngày đó",
   "done": true
  },
  {
   "group": "Đặt trước & giấy tờ",
   "text": "Khách sạn Royal Garden Banqiao đêm 27",
   "done": true
  },
  {
   "group": "Đặt trước & giấy tờ",
   "text": "Taiwan PASS bản THSR cho 2 người (mua 28/11)",
   "done": true
  },
  {
   "group": "Đặt trước & giấy tờ",
   "text": "Vé THSR 25/12 (821), 26/12 (810), 27/12 (833 + 242) cho cả 2 pass",
   "done": true
  },
  {
   "group": "Đặt trước & giấy tờ",
   "text": "Xe 7329 lên 26/12 và về 27/12",
   "done": true
  },
  {
   "group": "Đặt trước & giấy tờ",
   "text": "Đổi thẻ Airport MRT khứ hồi ở quầy ga A13 khi hạ cánh 23/12",
   "done": false
  },
  {
   "group": "Đặt trước & giấy tờ",
   "text": "Lấy vé THSR pass giấy cho 2 người ở quầy Taipei Main sáng 24/12",
   "done": false
  },
  {
   "group": "Đặt trước & giấy tờ",
   "text": "Mua vé tàu rừng Zhaoping, Shenmu, Zhushan ở ga Alishan chiều 26/12",
   "done": false
  },
  {
   "group": "Đặt trước & giấy tờ",
   "text": "Đổi tiền Đài tệ (ít ở sân bay, phần còn lại trong thành phố)",
   "done": false
  },
  {
   "group": "Đặt trước & giấy tờ",
   "text": "eSIM Đài Loan (Klook tặng 1GB/người kèm Taiwan PASS; cần mạng để mở QR xe 7329)",
   "done": false
  },
  {
   "group": "Cân nhắc tối ưu",
   "text": "28/12: check-in vali sớm ở ga Airport MRT A1 (hỏi EVA trước), tiết kiệm khoảng 1 tiếng",
   "done": false
  },
  {
   "group": "Cân nhắc tối ưu",
   "text": "28/12: nếu đã check-in sớm thì ra sân bay 17:15–17:30, thêm 1 tiếng ở Dihua",
   "done": false
  },
  {
   "group": "Cân nhắc tối ưu",
   "text": "26/12: đi Alishan sớm hơn 1 chuyến (xe 7322 khoảng 8:40), thêm 1,5–2 tiếng trên núi",
   "done": false
  },
  {
   "group": "Cân nhắc tối ưu",
   "text": "Đêm 27: ở lại Ximending thay vì Banqiao, đỡ 40–60 phút + phí gửi vali",
   "done": false
  },
  {
   "group": "Cân nhắc tối ưu",
   "text": "25/12: ở Tainan đi taxi/Uber theo cụm (An Bình trước, trung tâm sau)",
   "done": false
  },
  {
   "group": "Cân nhắc tối ưu",
   "text": "24/12: bỏ đài quan sát Taipei 101 để nghỉ trưa, tiết kiệm khoảng 1 triệu cho 2 người",
   "done": false
  },
  {
   "group": "Cân nhắc tối ưu",
   "text": "Luôn đặt ghế có số trên THSR qua app T Express",
   "done": false
  },
  {
   "group": "Cân nhắc tối ưu",
   "text": "Nạp sẵn tiền vào EasyCard",
   "done": false
  },
  {
   "group": "Cân nhắc tối ưu",
   "text": "Tải Google Maps offline khu Đài Bắc, Tainan, Alishan",
   "done": false
  },
  {
   "group": "Cân nhắc tối ưu",
   "text": "Hỏi khách sạn Ximending cho gửi vali sáng 23",
   "done": false
  },
  {
   "group": "Đồ mang theo",
   "text": "Hộ chiếu (còn hạn ≥ 6 tháng) + bản chụp",
   "done": false
  },
  {
   "group": "Đồ mang theo",
   "text": "Áo phao/áo khoác dày, găng tay, mũ len cho Alishan (đêm gần 0°C)",
   "done": false
  },
  {
   "group": "Đồ mang theo",
   "text": "Áo khoác nhẹ, mặc nhiều lớp cho Đài Bắc (14–20°C, ẩm)",
   "done": false
  },
  {
   "group": "Đồ mang theo",
   "text": "Ô gấp / áo mưa mỏng (Cửu Phần, Dã Liễu hay mưa)",
   "done": false
  },
  {
   "group": "Đồ mang theo",
   "text": "Balo cho 3 ngày Tainan – Alishan (vali gửi ở Taipei Main)",
   "done": false
  },
  {
   "group": "Đồ mang theo",
   "text": "Giày đi bộ êm, có độ bám (đường mòn Alishan)",
   "done": false
  },
  {
   "group": "Đồ mang theo",
   "text": "Ổ chuyển chân dẹt (Type A/B, 110V), pin dự phòng",
   "done": false
  },
  {
   "group": "Đồ mang theo",
   "text": "Thuốc cảm, say xe (đường núi 7329 khoảng 2,5 tiếng)",
   "done": false
  },
  {
   "group": "App",
   "text": "Klook (QR Taiwan PASS, xe 7329)",
   "done": false
  },
  {
   "group": "App",
   "text": "T Express (vé THSR), Go! Taipei Metro, Bus+",
   "done": false
  },
  {
   "group": "App",
   "text": "Uber / 55688 Taiwan Taxi, Google Dịch (gói tiếng Trung offline)",
   "done": false
  }
 ]
};
