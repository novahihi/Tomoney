document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('registerForm');

    registerForm.addEventListener('submit', (event) => {
        event.preventDefault(); // Ngăn form tự tải lại trang

        // Lấy dữ liệu từ các ô input
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

    if (password !== confirmPassword) {
        alert('Mật khẩu xác nhận không khớp. Vui lòng nhập lại!');
        return; // Dừng lại, không gửi form đi
    }

        // Đóng gói dữ liệu thành một đối tượng
        const userData = { username, email, password, confirmPassword };

        // Gửi dữ liệu đến server bằng fetch
        fetch('http://localhost:3000/api/users/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData),
        })
        .then(response => response.json())
        .then(data => {
            console.log('Phản hồi từ server:', data);
            alert(data.message); // Hiển thị thông báo thành công
            window.location.href = 'login.html'; // chuyển trang
        })
        .catch((error) => {
            console.error('Lỗi:', error);
            alert('Đã có lỗi xảy ra. Vui lòng thử lại.'); // Báo lỗi nếu có sự cố
        });
    });
});