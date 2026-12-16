(function () {
  // Danh sách chuẩn 63 Tỉnh / Thành phố thật của Việt Nam + dữ liệu dự phòng khi offline
  const FALLBACK_PROVINCES = [
    { code: 1, name: 'Thành phố Hà Nội', districts: [
      { name: 'Quận Ba Đình', wards: ['Phường Phúc Xá', 'Phường Trúc Bạch', 'Phường Vĩnh Phúc', 'Phường Cống Vị', 'Phường Liễu Giai', 'Phường Ngọc Hà', 'Phường Điện Biên', 'Phường Kim Mã'] },
      { name: 'Quận Hoàn Kiếm', wards: ['Phường Phúc Tân', 'Phường Đồng Xuân', 'Phường Hàng Mã', 'Phường Hàng Buồm', 'Phường Hàng Đào', 'Phường Hàng Bồ', 'Phường Cửa Đông', 'Phường Tràng Tiền'] },
      { name: 'Quận Đống Đa', wards: ['Phường Cát Linh', 'Phường Văn Miếu', 'Phường Quốc Tử Giám', 'Phường Láng Thượng', 'Phường Ô Chợ Dừa', 'Phường Trung Liệt', 'Phường Láng Hạ', 'Phường Khâm Thiên'] },
      { name: 'Quận Hai Bà Trưng', wards: ['Phường Nguyễn Du', 'Phường Bạch Đằng', 'Phường Phạm Đình Hổ', 'Phường Lê Đại Hành', 'Phường Bách Khoa', 'Phường Minh Khai', 'Phường Vĩnh Tuy'] },
      { name: 'Quận Cầu Giấy', wards: ['Phường Nghĩa Đô', 'Phường Nghĩa Tân', 'Phường Mai Dịch', 'Phường Dịch Vọng', 'Phường Dịch Vọng Hậu', 'Phường Quan Hoa', 'Phường Yên Hòa', 'Phường Trung Hòa'] },
      { name: 'Quận Thanh Xuân', wards: ['Phường Nhân Chính', 'Phường Thượng Đình', 'Phường Khương Trung', 'Phường Khương Mai', 'Phường Thanh Xuân Trung', 'Phường Phương Liệt', 'Phường Hạ Đình'] },
      { name: 'Quận Tây Hồ', wards: ['Phường Phú Thượng', 'Phường Nhật Tân', 'Phường Tứ Liên', 'Phường Quảng An', 'Phường Xuân La', 'Phường Yên Phụ', 'Phường Bưởi', 'Phường Thụy Khuê'] },
      { name: 'Quận Hoàng Mai', wards: ['Phường Thanh Trì', 'Phường Vĩnh Hưng', 'Phường Định Công', 'Phường Mai Động', 'Phường Tương Mai', 'Phường Đại Kim', 'Phường Tân Mai', 'Phường Hoàng Văn Thụ'] },
      { name: 'Quận Long Biên', wards: ['Phường Thượng Thanh', 'Phường Ngọc Thụy', 'Phường Giang Biên', 'Phường Đức Giang', 'Phường Việt Hưng', 'Phường Gia Thụy', 'Phường Bồ Đề', 'Phường Sài Đồng'] },
      { name: 'Quận Nam Từ Liêm', wards: ['Phường Cầu Diễn', 'Phường Xuân Phương', 'Phường Phương Canh', 'Phường Mỹ Đình 1', 'Phường Mỹ Đình 2', 'Phường Tây Mỗ', 'Phường Mễ Trì', 'Phường Phú Đô'] },
      { name: 'Quận Bắc Từ Liêm', wards: ['Phường Thượng Cát', 'Phường Liên Mạc', 'Phường Đông Ngạc', 'Phường Đức Thắng', 'Phường Thụy Phương', 'Phường Tây Tựu', 'Phường Xuân Đỉnh', 'Phường Cổ Nhuế 1'] },
      { name: 'Quận Hà Đông', wards: ['Phường Nguyễn Trãi', 'Phường Mộ Lao', 'Phường Văn Quán', 'Phường Vạn Phúc', 'Phường Yết Kiêu', 'Phường Quang Trung', 'Phường La Khê', 'Phường Dương Nội'] }
    ]},
    { code: 79, name: 'Thành phố Hồ Chí Minh', districts: [
      { name: 'Quận 1', wards: ['Phường Tân Định', 'Phường Đa Kao', 'Phường Bến Nghé', 'Phường Bến Thành', 'Phường Nguyễn Thái Bình', 'Phường Phạm Ngũ Lão', 'Phường Cầu Ông Lãnh', 'Phường Nguyễn Cư Trinh'] },
      { name: 'Quận 3', wards: ['Phường 1', 'Phường 2', 'Phường 3', 'Phường 4', 'Phường 5', 'Phường Võ Thị Sáu', 'Phường 9', 'Phường 11', 'Phường 14'] },
      { name: 'Quận 4', wards: ['Phường 1', 'Phường 2', 'Phường 3', 'Phường 4', 'Phường 6', 'Phường 8', 'Phường 9', 'Phường 13', 'Phường 18'] },
      { name: 'Quận 5', wards: ['Phường 1', 'Phường 2', 'Phường 3', 'Phường 4', 'Phường 5', 'Phường 7', 'Phường 8', 'Phường 11', 'Phường 14'] },
      { name: 'Quận 7', wards: ['Phường Tân Thuận Đông', 'Phường Tân Thuận Tây', 'Phường Tân Kiểng', 'Phường Tân Hưng', 'Phường Bình Thuận', 'Phường Tân Quy', 'Phường Phú Thuận', 'Phường Tân Phú', 'Phường Tân Phong', 'Phường Phú Mỹ'] },
      { name: 'Quận 10', wards: ['Phường 1', 'Phường 2', 'Phường 4', 'Phường 5', 'Phường 6', 'Phường 7', 'Phường 8', 'Phường 10', 'Phường 12', 'Phường 14', 'Phường 15'] },
      { name: 'Quận Bình Thạnh', wards: ['Phường 1', 'Phường 2', 'Phường 3', 'Phường 5', 'Phường 7', 'Phường 11', 'Phường 13', 'Phường 17', 'Phường 19', 'Phường 21', 'Phường 22', 'Phường 25'] },
      { name: 'Quận Phú Nhuận', wards: ['Phường 1', 'Phường 2', 'Phường 3', 'Phường 4', 'Phường 5', 'Phường 7', 'Phường 8', 'Phường 9', 'Phường 10', 'Phường 11', 'Phường 15', 'Phường 17'] },
      { name: 'Quận Tân Bình', wards: ['Phường 1', 'Phường 2', 'Phường 3', 'Phường 4', 'Phường 5', 'Phường 6', 'Phường 7', 'Phường 10', 'Phường 12', 'Phường 13', 'Phường 14', 'Phường 15'] },
      { name: 'Quận Gò Vấp', wards: ['Phường 1', 'Phường 3', 'Phường 4', 'Phường 5', 'Phường 6', 'Phường 7', 'Phường 10', 'Phường 11', 'Phường 14', 'Phường 16', 'Phường 17'] },
      { name: 'Thành phố Thủ Đức', wards: ['Phường Thảo Điền', 'Phường An Phú', 'Phường Bình An', 'Phường Linh Trung', 'Phường Linh Chiểu', 'Phường Hiệp Bình Chánh', 'Phường Phước Long B', 'Phường Tăng Nhơn Phú A'] }
    ]},
    { code: 48, name: 'Thành phố Đà Nẵng', districts: [
      { name: 'Quận Hải Châu', wards: ['Phường Thuận Phước', 'Phường Thanh Bình', 'Phường Thạch Thang', 'Phường Hải Châu I', 'Phường Hải Châu II', 'Phường Phước Ninh', 'Phường Hòa Thuận Tây', 'Phường Hòa Thuận Đông', 'Phường Nam Dương', 'Phường Bình Hiên', 'Phường Bình Thuận', 'Phường Hòa Cường Bắc', 'Phường Hòa Cường Nam'] },
      { name: 'Quận Thanh Khê', wards: ['Phường Tam Thuận', 'Phường Thanh Khê Tây', 'Phường Thanh Khê Đông', 'Phường Xuân Hà', 'Phường Tân Chính', 'Phường Chính Gián', 'Phường Vĩnh Trung', 'Phường Thạc Gián', 'Phường An Khê', 'Phường Hòa Khê'] },
      { name: 'Quận Sơn Trà', wards: ['Phường Thọ Quang', 'Phường Nại Hiên Đông', 'Phường Mân Thái', 'Phường An Hải Bắc', 'Phường Phước Mỹ', 'Phường An Hải Tây', 'Phường An Hải Đông'] },
      { name: 'Quận Ngũ Hành Sơn', wards: ['Phường Mỹ An', 'Phường Khuê Mỹ', 'Phường Hoà Quý', 'Phường Hoà Hải'] },
      { name: 'Quận Liên Chiểu', wards: ['Phường Hòa Hiệp Bắc', 'Phường Hòa Hiệp Nam', 'Phường Hòa Khánh Bắc', 'Phường Hòa Khánh Nam', 'Phường Hòa Minh'] },
      { name: 'Quận Cẩm Lệ', wards: ['Phường Khuê Trung', 'Phường Hòa Phát', 'Phường Hòa An', 'Phường Hòa Thọ Tây', 'Phường Hòa Thọ Đông', 'Phường Hòa Xuân'] },
      { name: 'Huyện Hòa Vang', wards: ['Xã Hòa Bắc', 'Xã Hòa Liên', 'Xã Hòa Ninh', 'Xã Hòa Sơn', 'Xã Hòa Nhơn', 'Xã Hòa Phú', 'Xã Hòa Phong', 'Xã Hòa Châu', 'Xã Hòa Tiến', 'Xã Hòa Phước', 'Xã Hòa Khương'] }
    ]},
    { code: 31, name: 'Thành phố Hải Phòng', districts: [
      { name: 'Quận Hồng Bàng', wards: ['Phường Hoàng Văn Thụ', 'Phường Minh Khai', 'Phường Phan Bội Châu', 'Phường Thượng Lý', 'Phường Sở Dầu'] },
      { name: 'Quận Ngô Quyền', wards: ['Phường Máy Chai', 'Phường Máy Tơ', 'Phường Lạc Viên', 'Phường Gia Viên', 'Phường Lạch Tray', 'Phường Đằng Giang'] },
      { name: 'Quận Lê Chân', wards: ['Phường Cát Dài', 'Phường An Biên', 'Phường Lam Sơn', 'Phường Trần Nguyên Hãn', 'Phường Kênh Dương'] },
      { name: 'Quận Hải An', wards: ['Phường Đông Hải 1', 'Phường Đằng Lâm', 'Phường Thành Tô', 'Phường Đằng Hải', 'Phường Cát Bi'] }
    ]},
    { code: 92, name: 'Thành phố Cần Thơ', districts: [
      { name: 'Quận Ninh Kiều', wards: ['Phường Cái Khế', 'Phường An Hòa', 'Phường Thới Bình', 'Phường An Nghiệp', 'Phường An Cư', 'Phường Tân An', 'Phường Xuân Khánh', 'Phường Hưng Lợi'] },
      { name: 'Quận Bình Thủy', wards: ['Phường Bình Thủy', 'Phường Trà An', 'Phường Trà Nóc', 'Phường An Thới', 'Phường Long Hòa'] },
      { name: 'Quận Cái Răng', wards: ['Phường Lê Bình', 'Phường Hưng Phú', 'Phường Hưng Thạnh', 'Phường Ba Láng', 'Phường Thường Thạnh'] }
    ]},
    { code: 46, name: 'Tỉnh Thừa Thiên Huế', districts: [
      { name: 'Thành phố Huế', wards: ['Phường Phú Hội', 'Phường Phú Nhuận', 'Phường Vĩnh Ninh', 'Phường Phường Đúc', 'Phường Vỹ Dạ', 'Phường Thuận Hòa', 'Phường Kim Long', 'Phường Trường An', 'Phường An Cựu', 'Phường Thủy Xuân'] },
      { name: 'Thị xã Hương Thủy', wards: ['Phường Phú Bài', 'Phường Thủy Châu', 'Phường Thủy Dương', 'Phường Thủy Lương'] },
      { name: 'Thị xã Hương Trà', wards: ['Phường Tứ Hạ', 'Phường Hương Văn', 'Phường Hương Xuân', 'Phường Hương Chữ'] }
    ]},
    { code: 49, name: 'Tỉnh Quảng Nam', districts: [
      { name: 'Thành phố Tam Kỳ', wards: ['Phường Tân Thạnh', 'Phường Phước Hòa', 'Phường An Mỹ', 'Phường Hòa Hương', 'Phường An Xuân', 'Phường An Sơn'] },
      { name: 'Thành phố Hội An', wards: ['Phường Minh An', 'Phường Tân An', 'Phường Cẩm Phô', 'Phường Sơn Phong', 'Phường Cẩm Châu', 'Phường Cửa Đại', 'Phường Cẩm An'] },
      { name: 'Thị xã Điện Bàn', wards: ['Phường Vĩnh Điện', 'Phường Điện An', 'Phường Điện Ngọc', 'Phường Điện Dương', 'Phường Điện Nam Bắc'] }
    ]},
    { code: 56, name: 'Tỉnh Khánh Hòa', districts: [
      { name: 'Thành phố Nha Trang', wards: ['Phường Vĩnh Hòa', 'Phường Vĩnh Hải', 'Phường Xương Huân', 'Phường Vạn Thắng', 'Phường Lộc Thọ', 'Phường Phước Hải', 'Phường Tân Lập', 'Phường Vĩnh Nguyên'] },
      { name: 'Thành phố Cam Ranh', wards: ['Phường Cam Nghĩa', 'Phường Cam Phúc Bắc', 'Phường Cam Lộc', 'Phường Ba Ngòi'] }
    ]},
    { code: 68, name: 'Tỉnh Lâm Đồng', districts: [
      { name: 'Thành phố Đà Lạt', wards: ['Phường 1', 'Phường 2', 'Phường 3', 'Phường 4', 'Phường 5', 'Phường 6', 'Phường 7', 'Phường 8', 'Phường 9', 'Phường 10', 'Phường 11', 'Phường 12'] },
      { name: 'Thành phố Bảo Lộc', wards: ['Phường Lộc Phát', 'Phường Lộc Tiến', 'Phường 1', 'Phường 2', 'Phường B\'Lao'] }
    ]},
    { code: 74, name: 'Tỉnh Bình Dương', districts: [
      { name: 'Thành phố Thủ Dầu Một', wards: ['Phường Hiệp Thành', 'Phường Phú Lợi', 'Phường Phú Cường', 'Phường Phú Hòa', 'Phường Phú Thọ', 'Phường Chánh Nghĩa', 'Phường Hòa Phú'] },
      { name: 'Thành phố Dĩ An', wards: ['Phường Dĩ An', 'Phường Tân Bình', 'Phường Tân Đông Hiệp', 'Phường Bình An', 'Phường Đông Hòa'] },
      { name: 'Thành phố Thuận An', wards: ['Phường An Thạnh', 'Phường Lái Thiêu', 'Phường Bình Chuẩn', 'Phường Thuận Giao', 'Phường An Phú'] }
    ]},
    { code: 75, name: 'Tỉnh Đồng Nai', districts: [
      { name: 'Thành phố Biên Hòa', wards: ['Phường Trảng Dài', 'Phường Tân Phong', 'Phường Tân Biên', 'Phường Hố Nai', 'Phường Quang Vinh', 'Phường Trung Dũng', 'Phường Thống Nhất', 'Phường Tam Hiệp'] },
      { name: 'Thành phố Long Khánh', wards: ['Phường Xuân Trung', 'Phường Xuân Thanh', 'Phường Xuân Bình', 'Phường Xuân An'] }
    ]},
    { code: 89, name: 'Tỉnh An Giang', districts: [{ name: 'Thành phố Long Xuyên', wards: ['Phường Mỹ Bình', 'Phường Mỹ Long', 'Phường Mỹ Xuyên'] }, { name: 'Thành phố Châu Đốc', wards: ['Phường Châu Phú A', 'Phường Châu Phú B'] }] },
    { code: 77, name: 'Tỉnh Bà Rịa - Vũng Tàu', districts: [{ name: 'Thành phố Vũng Tàu', wards: ['Phường 1', 'Phường 2', 'Phường 3', 'Phường Thắng Tam', 'Phường Nguyễn An Ninh'] }, { name: 'Thành phố Bà Rịa', wards: ['Phường Phước Hưng', 'Phường Phước Trung'] }] },
    { code: 24, name: 'Tỉnh Bắc Giang', districts: [{ name: 'Thành phố Bắc Giang', wards: ['Phường Hoàng Văn Thụ', 'Phường Trần Phú', 'Phường Ngô Quyền'] }] },
    { code: 6, name: 'Tỉnh Bắc Kạn', districts: [{ name: 'Thành phố Bắc Kạn', wards: ['Phường Nguyễn Thị Minh Khai', 'Phường Sông Cầu', 'Phường Đức Xuân'] }] },
    { code: 95, name: 'Tỉnh Bạc Liêu', districts: [{ name: 'Thành phố Bạc Liêu', wards: ['Phường 1', 'Phường 2', 'Phường 3', 'Phường 7'] }] },
    { code: 27, name: 'Tỉnh Bắc Ninh', districts: [{ name: 'Thành phố Bắc Ninh', wards: ['Phường Vũ Ninh', 'Phường Đáp Cầu', 'Phường Suối Hoa', 'Phường Ninh Xá'] }, { name: 'Thành phố Từ Sơn', wards: ['Phường Đông Ngàn', 'Phường Đồng Kỵ'] }] },
    { code: 83, name: 'Tỉnh Bến Tre', districts: [{ name: 'Thành phố Bến Tre', wards: ['Phường Phú Khương', 'Phường Phú Tân', 'Phường 4', 'Phường 6'] }] },
    { code: 52, name: 'Tỉnh Bình Định', districts: [{ name: 'Thành phố Quy Nhơn', wards: ['Phường Lý Thường Kiệt', 'Phường Lê Lợi', 'Phường Nguyễn Văn Cừ', 'Phường Ghềnh Ráng'] }] },
    { code: 70, name: 'Tỉnh Bình Phước', districts: [{ name: 'Thành phố Đồng Xoài', wards: ['Phường Tân Phú', 'Phường Tân Đồng', 'Phường Tân Bình'] }] },
    { code: 60, name: 'Tỉnh Bình Thuận', districts: [{ name: 'Thành phố Phan Thiết', wards: ['Phường Phú Thủy', 'Phường Phú Tài', 'Phường Mũi Né', 'Phường Hàm Tiến'] }] },
    { code: 96, name: 'Tỉnh Cà Mau', districts: [{ name: 'Thành phố Cà Mau', wards: ['Phường 1', 'Phường 2', 'Phường 5', 'Phường 9'] }] },
    { code: 4, name: 'Tỉnh Cao Bằng', districts: [{ name: 'Thành phố Cao Bằng', wards: ['Phường Sông Hiến', 'Phường Sông Bằng', 'Phường Hợp Giang'] }] },
    { code: 66, name: 'Tỉnh Đắk Lắk', districts: [{ name: 'Thành phố Buôn Ma Thuột', wards: ['Phường Tân Lập', 'Phường Tân Hòa', 'Phường Tân An', 'Phường Thắng Lợi'] }] },
    { code: 67, name: 'Tỉnh Đắk Nông', districts: [{ name: 'Thành phố Gia Nghĩa', wards: ['Phường Nghĩa Đức', 'Phường Nghĩa Thành', 'Phường Nghĩa Trung'] }] },
    { code: 11, name: 'Tỉnh Điện Biên', districts: [{ name: 'Thành phố Điện Biên Phủ', wards: ['Phường Noong Bua', 'Phường Him Lam', 'Phường Mường Thanh'] }] },
    { code: 87, name: 'Tỉnh Đồng Tháp', districts: [{ name: 'Thành phố Cao Lãnh', wards: ['Phường 1', 'Phường 2', 'Phường Mỹ Phú'] }, { name: 'Thành phố Sa Đéc', wards: ['Phường 1', 'Phường 2', 'Phường Tân Quy Đông'] }] },
    { code: 64, name: 'Tỉnh Gia Lai', districts: [{ name: 'Thành phố Pleiku', wards: ['Phường Tây Sơn', 'Phường Hội Thương', 'Phường Hoa Lư', 'Phường Diên Hồng'] }] },
    { code: 2, name: 'Tỉnh Hà Giang', districts: [{ name: 'Thành phố Hà Giang', wards: ['Phường Quang Trung', 'Phường Trần Phú', 'Phường Minh Khai'] }] },
    { code: 35, name: 'Tỉnh Hà Nam', districts: [{ name: 'Thành phố Phủ Lý', wards: ['Phường Lương Khánh Thiện', 'Phường Minh Khai', 'Phường Hai Bà Trưng'] }] },
    { code: 42, name: 'Tỉnh Hà Tĩnh', districts: [{ name: 'Thành phố Hà Tĩnh', wards: ['Phường Trần Phú', 'Phường Nam Hà', 'Phường Bắc Hà'] }] },
    { code: 30, name: 'Tỉnh Hải Dương', districts: [{ name: 'Thành phố Hải Dương', wards: ['Phường Cẩm Thượng', 'Phường Bình Hàn', 'Phường Quang Trung', 'Phường Trần Phú'] }] },
    { code: 93, name: 'Tỉnh Hậu Giang', districts: [{ name: 'Thành phố Vị Thanh', wards: ['Phường 1', 'Phường 3', 'Phường 5'] }] },
    { code: 17, name: 'Tỉnh Hòa Bình', districts: [{ name: 'Thành phố Hòa Bình', wards: ['Phường Phương Lâm', 'Phường Đồng Tiến', 'Phường Tân Thịnh'] }] },
    { code: 33, name: 'Tỉnh Hưng Yên', districts: [{ name: 'Thành phố Hưng Yên', wards: ['Phường Lam Sơn', 'Phường Hiến Nam', 'Phường Lê Lợi'] }] },
    { code: 91, name: 'Tỉnh Kiên Giang', districts: [{ name: 'Thành phố Rạch Giá', wards: ['Phường Vĩnh Thanh Vân', 'Phường Vĩnh Lạc', 'Phường An Hòa'] }, { name: 'Thành phố Phú Quốc', wards: ['Phường Dương Đông', 'Phường An Thới'] }] },
    { code: 62, name: 'Tỉnh Kon Tum', districts: [{ name: 'Thành phố Kon Tum', wards: ['Phường Quang Trung', 'Phường Quyết Thắng', 'Phường Thắng Lợi'] }] },
    { code: 12, name: 'Tỉnh Lai Châu', districts: [{ name: 'Thành phố Lai Châu', wards: ['Phường Quyết Thắng', 'Phường Tân Phong', 'Phường Đoàn Kết'] }] },
    { code: 20, name: 'Tỉnh Lạng Sơn', districts: [{ name: 'Thành phố Lạng Sơn', wards: ['Phường Hoàng Văn Thụ', 'Phường Tam Thanh', 'Phường Vĩnh Trại'] }] },
    { code: 10, name: 'Tỉnh Lào Cai', districts: [{ name: 'Thành phố Lào Cai', wards: ['Phường Duyên Hải', 'Phường Lào Cai', 'Phường Kim Tân', 'Phường Bắc Cường'] }, { name: 'Thị xã Sa Pa', wards: ['Phường Sa Pa', 'Phường Phan Si Păng'] }] },
    { code: 80, name: 'Tỉnh Long An', districts: [{ name: 'Thành phố Tân An', wards: ['Phường 1', 'Phường 2', 'Phường 3', 'Phường 4'] }] },
    { code: 36, name: 'Tỉnh Nam Định', districts: [{ name: 'Thành phố Nam Định', wards: ['Phường Hạ Long', 'Phường Trần Tế Xương', 'Phường Vị Hoàng', 'Phường Phan Đình Phùng'] }] },
    { code: 40, name: 'Tỉnh Nghệ An', districts: [{ name: 'Thành phố Vinh', wards: ['Phường Lê Lợi', 'Phường Quán Bàu', 'Phường Hưng Bình', 'Phường Trường Thi', 'Phường Bến Thủy'] }] },
    { code: 37, name: 'Tỉnh Ninh Bình', districts: [{ name: 'Thành phố Ninh Bình', wards: ['Phường Đông Thành', 'Phường Tân Thành', 'Phường Vân Giang'] }, { name: 'Thành phố Tam Điệp', wards: ['Phường Bắc Sơn', 'Phường Trung Sơn'] }] },
    { code: 58, name: 'Tỉnh Ninh Thuận', districts: [{ name: 'Thành phố Phan Rang - Tháp Chàm', wards: ['Phường Đô Vinh', 'Phường Phước Mỹ', 'Phường Mỹ Bình'] }] },
    { code: 25, name: 'Tỉnh Phú Thọ', districts: [{ name: 'Thành phố Việt Trì', wards: ['Phường Dữu Lâu', 'Phường Vân Cơ', 'Phường Nông Trang', 'Phường Tân Dân'] }] },
    { code: 54, name: 'Tỉnh Phú Yên', districts: [{ name: 'Thành phố Tuy Hòa', wards: ['Phường 1', 'Phường 2', 'Phường 5', 'Phường 7'] }] },
    { code: 44, name: 'Tỉnh Quảng Bình', districts: [{ name: 'Thành phố Đồng Hới', wards: ['Phường Hải Thành', 'Phường Đồng Phú', 'Phường Nam Lý', 'Phường Bắc Lý'] }] },
    { code: 51, name: 'Tỉnh Quảng Ngãi', districts: [{ name: 'Thành phố Quảng Ngãi', wards: ['Phường Lê Hồng Phong', 'Phường Nguyễn Nghiêm', 'Phường Trần Hưng Đạo', 'Phường Nghĩa Chánh'] }] },
    { code: 22, name: 'Tỉnh Quảng Ninh', districts: [{ name: 'Thành phố Hạ Long', wards: ['Phường Hà Khánh', 'Phường Bạch Đằng', 'Phường Hồng Hải', 'Phường Bãi Cháy'] }, { name: 'Thành phố Cẩm Phả', wards: ['Phường Cẩm Trung', 'Phường Cẩm Thành'] }] },
    { code: 45, name: 'Tỉnh Quảng Trị', districts: [{ name: 'Thành phố Đông Hà', wards: ['Phường 1', 'Phường 2', 'Phường 5', 'Phường Đông Lễ'] }] },
    { code: 94, name: 'Tỉnh Sóc Trăng', districts: [{ name: 'Thành phố Sóc Trăng', wards: ['Phường 1', 'Phường 2', 'Phường 3', 'Phường 6'] }] },
    { code: 14, name: 'Tỉnh Sơn La', districts: [{ name: 'Thành phố Sơn La', wards: ['Phường Chiềng Lề', 'Phường Tô Hiệu', 'Phường Quyết Thắng'] }] },
    { code: 72, name: 'Tỉnh Tây Ninh', districts: [{ name: 'Thành phố Tây Ninh', wards: ['Phường 1', 'Phường 2', 'Phường 3', 'Phường Hiệp Ninh'] }] },
    { code: 34, name: 'Tỉnh Thái Bình', districts: [{ name: 'Thành phố Thái Bình', wards: ['Phường Lê Hồng Phong', 'Phường Bồ Xuyên', 'Phường Đề Thám', 'Phường Kỳ Bá'] }] },
    { code: 19, name: 'Tỉnh Thái Nguyên', districts: [{ name: 'Thành phố Thái Nguyên', wards: ['Phường Quán Triều', 'Phường Quang Trung', 'Phường Hoàng Văn Thụ', 'Phường Phan Đình Phùng'] }] },
    { code: 38, name: 'Tỉnh Thanh Hóa', districts: [{ name: 'Thành phố Thanh Hóa', wards: ['Phường Hàm Rồng', 'Phường Đông Thọ', 'Phường Điện Biên', 'Phường Lam Sơn', 'Phường Ba Đình'] }] },
    { code: 82, name: 'Tỉnh Tiền Giang', districts: [{ name: 'Thành phố Mỹ Tho', wards: ['Phường 1', 'Phường 4', 'Phường 5', 'Phường 6', 'Phường 10'] }] },
    { code: 84, name: 'Tỉnh Trà Vinh', districts: [{ name: 'Thành phố Trà Vinh', wards: ['Phường 1', 'Phường 2', 'Phường 5', 'Phường 7'] }] },
    { code: 8, name: 'Tỉnh Tuyên Quang', districts: [{ name: 'Thành phố Tuyên Quang', wards: ['Phường Phan Thiết', 'Phường Minh Xuân', 'Phường Tân Quang'] }] },
    { code: 86, name: 'Tỉnh Vĩnh Long', districts: [{ name: 'Thành phố Vĩnh Long', wards: ['Phường 1', 'Phường 2', 'Phường 4', 'Phường 8'] }] },
    { code: 26, name: 'Tỉnh Vĩnh Phúc', districts: [{ name: 'Thành phố Vĩnh Yên', wards: ['Phường Tích Sơn', 'Phường Liên Bảo', 'Phường Khai Quang'] }] },
    { code: 15, name: 'Tỉnh Yên Bái', districts: [{ name: 'Thành phố Yên Bái', wards: ['Phường Nguyễn Thái Học', 'Phường Yên Thịnh', 'Phường Minh Tân'] }] }
  ];

  let liveProvinces = null;
  const districtCache = new Map();
  const wardCache = new Map();

  function normalizeText(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  }

  function createSearchableDropdown(selectEl, defaultPlaceholder) {
    if (!selectEl || selectEl._shinSearchUi) return selectEl ? selectEl._shinSearchUi : null;

    const wrapper = document.createElement('div');
    wrapper.className = 'relative w-full min-w-0';
    selectEl.parentNode.insertBefore(wrapper, selectEl);
    wrapper.appendChild(selectEl);

    selectEl.tabIndex = -1;
    selectEl.setAttribute('aria-hidden', 'true');
    selectEl.className = 'pointer-events-none opacity-0 absolute bottom-0 left-1/2 w-px h-px';

    const triggerBtn = document.createElement('button');
    triggerBtn.type = 'button';
    triggerBtn.className = 'w-full px-gutter-md py-2.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface flex items-center justify-between gap-2 text-left hover:border-light-primary focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary disabled:opacity-50 disabled:cursor-not-allowed';

    const labelSpan = document.createElement('span');
    labelSpan.className = 'truncate flex-1 min-w-0';
    const iconSpan = document.createElement('span');
    iconSpan.className = 'material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0';
    iconSpan.setAttribute('aria-hidden', 'true');
    iconSpan.textContent = 'expand_more';

    triggerBtn.appendChild(labelSpan);
    triggerBtn.appendChild(iconSpan);
    wrapper.appendChild(triggerBtn);

    const panel = document.createElement('div');
    panel.hidden = true;
    panel.className = 'absolute left-0 top-full mt-1.5 w-full min-w-[240px] rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-xl z-40 p-2 flex flex-col gap-1.5';

    const searchWrap = document.createElement('div');
    searchWrap.className = 'relative flex items-center';
    const searchIcon = document.createElement('span');
    searchIcon.className = 'material-symbols-outlined text-body-md text-light-on-surface-variant absolute left-2.5 pointer-events-none';
    searchIcon.setAttribute('aria-hidden', 'true');
    searchIcon.textContent = 'search';

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.placeholder = 'Tìm nhanh...';
    searchInput.autocomplete = 'off';
    searchInput.className = 'w-full pl-8 pr-2.5 py-1.5 rounded-md bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary';

    searchWrap.appendChild(searchIcon);
    searchWrap.appendChild(searchInput);
    panel.appendChild(searchWrap);

    const listEl = document.createElement('div');
    listEl.className = 'max-h-56 overflow-y-auto flex flex-col gap-0.5';
    panel.appendChild(listEl);
    wrapper.appendChild(panel);

    function renderList(filterText) {
      const q = normalizeText(filterText);
      const opts = Array.from(selectEl.options).filter((o) => o.value !== '');
      const filtered = q ? opts.filter((o) => normalizeText(o.textContent).includes(q)) : opts;

      listEl.innerHTML = '';
      if (filtered.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'px-2.5 py-2 font-body text-body-md text-light-on-surface-variant text-center';
        empty.textContent = 'Không tìm thấy kết quả';
        listEl.appendChild(empty);
        return;
      }

      filtered.forEach((opt) => {
        const itemBtn = document.createElement('button');
        itemBtn.type = 'button';
        const active = opt.value === selectEl.value;
        itemBtn.className = active
          ? 'w-full text-left px-2.5 py-1.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm transition-colors'
          : 'w-full text-left px-2.5 py-1.5 rounded-sm text-light-on-surface hover:bg-light-primary-container/60 font-body text-body-md transition-colors';
        itemBtn.textContent = opt.textContent;
        itemBtn.addEventListener('click', () => {
          selectEl.value = opt.value;
          panel.hidden = true;
          syncUi();
          selectEl.dispatchEvent(new Event('change', { bubbles: true }));
        });
        listEl.appendChild(itemBtn);
      });
    }

    function syncUi() {
      triggerBtn.disabled = Boolean(selectEl.disabled);
      const selOpt = selectEl.selectedOptions && selectEl.selectedOptions[0];
      const hasVal = Boolean(selectEl.value && selOpt);
      labelSpan.textContent = hasVal ? selOpt.textContent : defaultPlaceholder;
      labelSpan.className = hasVal
        ? 'truncate flex-1 min-w-0 text-light-on-surface'
        : 'truncate flex-1 min-w-0 text-light-on-surface-variant';
    }

    triggerBtn.addEventListener('click', () => {
      if (triggerBtn.disabled) return;
      const willOpen = panel.hidden;
      document.querySelectorAll('[data-shin-loc-panel]').forEach((p) => {
        if (p !== panel) p.hidden = true;
      });
      panel.hidden = !willOpen;
      if (willOpen) {
        searchInput.value = '';
        renderList('');
        setTimeout(() => searchInput.focus(), 10);
      }
    });

    panel.setAttribute('data-shin-loc-panel', '1');

    searchInput.addEventListener('input', () => {
      renderList(searchInput.value);
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        panel.hidden = true;
        triggerBtn.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (!wrapper.contains(e.target)) {
        panel.hidden = true;
      }
    });

    const ui = { syncUi };
    selectEl._shinSearchUi = ui;
    syncUi();
    return ui;
  }

  function setOptions(selectEl, placeholder, items, selectedValue) {
    if (!selectEl) return;
    selectEl.innerHTML = '';
    const defaultOpt = document.createElement('option');
    defaultOpt.value = '';
    defaultOpt.textContent = placeholder;
    selectEl.appendChild(defaultOpt);

    items.forEach((item) => {
      const opt = document.createElement('option');
      opt.value = item.name;
      opt.textContent = item.name;
      if (item.code != null) opt.dataset.code = String(item.code);
      selectEl.appendChild(opt);
    });

    if (selectedValue) {
      const matched = Array.from(selectEl.options).find(
        (o) => o.value === selectedValue || o.value.replace(/^(Tỉnh|Thành phố)\s+/i, '') === selectedValue.replace(/^(Tỉnh|Thành phố)\s+/i, '')
      );
      if (matched) selectEl.value = matched.value;
    }

    if (selectEl._shinSearchUi) {
      selectEl._shinSearchUi.syncUi();
    }
  }

  async function loadProvincesList() {
    if (liveProvinces) return liveProvinces;
    try {
      const res = await fetch('https://provinces.open-api.vn/api/p/');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (Array.isArray(data) && data.length >= 60) {
        liveProvinces = data;
        return liveProvinces;
      }
    } catch {
      // Fallback sang danh sách tích hợp sẵn nếu ngoại tuyến
    }
    return FALLBACK_PROVINCES;
  }

  async function loadDistricts(provinceName, provinceCode) {
    const cacheKey = String(provinceCode || provinceName);
    if (districtCache.has(cacheKey)) return districtCache.get(cacheKey);

    if (provinceCode) {
      try {
        const res = await fetch(`https://provinces.open-api.vn/api/p/${provinceCode}?depth=2`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.districts) && data.districts.length > 0) {
            districtCache.set(cacheKey, data.districts);
            return data.districts;
          }
        }
      } catch {
        // Fallback bên dưới
      }
    }

    const fb = FALLBACK_PROVINCES.find(
      (p) => p.code === Number(provinceCode) || p.name === provinceName
    );
    return fb ? fb.districts : [];
  }

  async function loadWards(provinceName, districtName, districtCode) {
    const cacheKey = String(districtCode || `${provinceName}|${districtName}`);
    if (wardCache.has(cacheKey)) return wardCache.get(cacheKey);

    if (districtCode) {
      try {
        const res = await fetch(`https://provinces.open-api.vn/api/d/${districtCode}?depth=2`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.wards) && data.wards.length > 0) {
            wardCache.set(cacheKey, data.wards);
            return data.wards;
          }
        }
      } catch {
        // Fallback bên dưới
      }
    }

    const prov = FALLBACK_PROVINCES.find((p) => p.name === provinceName);
    const dist = prov && prov.districts.find((d) => d.name === districtName);
    return dist ? dist.wards.map((w) => ({ name: w })) : [];
  }

  function initCascade({ cityEl, districtEl, wardEl }) {
    if (!cityEl || !districtEl || !wardEl) return null;

    createSearchableDropdown(cityEl, '-- Chọn Tỉnh / Thành phố --');
    createSearchableDropdown(districtEl, '-- Chọn Quận / Huyện --');
    createSearchableDropdown(wardEl, '-- Chọn Phường / Xã --');

    setOptions(cityEl, '-- Chọn Tỉnh / Thành phố --', FALLBACK_PROVINCES);
    setOptions(districtEl, '-- Chọn Quận / Huyện --', []);
    setOptions(wardEl, '-- Chọn Phường / Xã --', []);
    districtEl.disabled = true;
    wardEl.disabled = true;
    if (districtEl._shinSearchUi) districtEl._shinSearchUi.syncUi();
    if (wardEl._shinSearchUi) wardEl._shinSearchUi.syncUi();

    loadProvincesList().then((provs) => {
      const prevCity = cityEl.value;
      setOptions(cityEl, '-- Chọn Tỉnh / Thành phố --', provs, prevCity);
    });

    async function handleCityChange(targetDistrict, targetWard) {
      const cityOpt = cityEl.selectedOptions[0];
      const provinceName = cityEl.value;
      const provinceCode = cityOpt ? cityOpt.dataset.code : '';

      setOptions(districtEl, '-- Chọn Quận / Huyện --', []);
      setOptions(wardEl, '-- Chọn Phường / Xã --', []);
      wardEl.disabled = true;
      if (wardEl._shinSearchUi) wardEl._shinSearchUi.syncUi();

      if (!provinceName) {
        districtEl.disabled = true;
        if (districtEl._shinSearchUi) districtEl._shinSearchUi.syncUi();
        return;
      }

      districtEl.disabled = false;
      if (districtEl._shinSearchUi) districtEl._shinSearchUi.syncUi();
      const districts = await loadDistricts(provinceName, provinceCode);
      setOptions(districtEl, '-- Chọn Quận / Huyện --', districts, targetDistrict || '');

      if (districtEl.value) {
        await handleDistrictChange(targetWard);
      }
    }

    async function handleDistrictChange(targetWard) {
      const distOpt = districtEl.selectedOptions[0];
      const districtName = districtEl.value;
      const districtCode = distOpt ? distOpt.dataset.code : '';

      setOptions(wardEl, '-- Chọn Phường / Xã --', []);
      if (!districtName) {
        wardEl.disabled = true;
        if (wardEl._shinSearchUi) wardEl._shinSearchUi.syncUi();
        return;
      }

      wardEl.disabled = false;
      if (wardEl._shinSearchUi) wardEl._shinSearchUi.syncUi();
      const wards = await loadWards(cityEl.value, districtName, districtCode);
      setOptions(wardEl, '-- Chọn Phường / Xã --', wards, targetWard || '');
    }

    cityEl.addEventListener('change', () => {
      handleCityChange('', '');
    });

    districtEl.addEventListener('change', () => {
      handleDistrictChange('');
    });

    return {
      async setValues({ city, district, ward }) {
        const provs = await loadProvincesList();
        setOptions(cityEl, '-- Chọn Tỉnh / Thành phố --', provs, city || '');
        if (cityEl.value) {
          await handleCityChange(district || '', ward || '');
        } else {
          setOptions(districtEl, '-- Chọn Quận / Huyện --', []);
          setOptions(wardEl, '-- Chọn Phường / Xã --', []);
          districtEl.disabled = true;
          wardEl.disabled = true;
          if (districtEl._shinSearchUi) districtEl._shinSearchUi.syncUi();
          if (wardEl._shinSearchUi) wardEl._shinSearchUi.syncUi();
        }
      }
    };
  }

  window.ShinLocations = { initCascade };
})();
