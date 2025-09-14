const express = require('express');
const router = express.Router(); // Tạo một "trưởng phòng" mới
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user_model.js'); 

// --- ROUTE ĐĂNG KÝ ---
// Tương ứng với đường dẫn: POST /api/users/register
router.post('/register', async (req, res) => {
    try {
        const { username, email, password, confirmPassword } = req.body;
        // THÊM ĐOẠN KIỂM TRA NÀY VÀO
        if (password !== confirmPassword) {
            return res.status(400).json({ message: 'Mật khẩu xác nhận không khớp.' });
        }
        // Kiểm tra xem user đã tồn tại chưa
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: 'Email đã tồn tại.' });
        }
        user = await User.findOne({ username });
        if (user) {
            return res.status(400).json({ message: 'Tên đăng nhập đã tồn tại.' });
        }

        // Tạo user mới và băm mật khẩu
        user = new User({ username, email, password });
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
        await user.save();

        res.status(201).json({ message: 'Tạo tài khoản thành công!' });

    } catch (error) {
        console.error('Lỗi khi đăng ký:', error);
        res.status(500).json({ message: 'Lỗi server.' });
    }
});

// --- ROUTE ĐĂNG NHẬP ---
// Tương ứng với đường dẫn: POST /api/users/login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        const user = await User.findOne({ username });
        if (!user) {
            return res.status(400).json({ message: 'Tên đăng nhập hoặc mật khẩu không đúng.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Tên đăng nhập hoặc mật khẩu không đúng.' });
        }

        const payload = {
            user: {
                id: user.id,
                username: user.username
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '7d' },
            (err, token) => {
                if (err) throw err;
                res.status(200).json({
                    message: 'Đăng nhập thành công!',
                    token: token,
                    user: payload.user
                });
            }
        );

    } catch (error) {
        console.error('Lỗi khi đăng nhập:', error);
        res.status(500).json({ message: 'Lỗi server.' });
    }
});

module.exports = router; // "Xuất khẩu" trưởng phòng này ra ngoài