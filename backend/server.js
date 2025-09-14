// 1. Import các thư viện cần thiết
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// 2. Kết nối tới Database
const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
    console.error("Lỗi: DATABASE_URL chưa được thiết lập trong file .env");
    process.exit(1);
}
mongoose.connect(dbUrl)
    .then(() => console.log('Kết nối tới MongoDB Atlas thành công!'))
    .catch(err => {
        console.error('Không thể kết nối tới MongoDB Atlas', err);
        process.exit(1);
    });

// 3. Import các bộ định tuyến (routers) từ thư mục routes
// Tên file được lấy chính xác từ ảnh bạn gửi
const userRoutes = require('./routes/users_routes.js');
const groupRoutes = require('./routes/groups_routes.js');

// 4. Khởi tạo ứng dụng Express
const app = express();

// 5. Sử dụng các middleware chung
app.use(cors());
app.use(express.json());

// 6. Định tuyến API - Giao việc cho các router tương ứng
app.use('/api/users', userRoutes);
app.use('/api/groups', groupRoutes);

// 7. Khởi động server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});