document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');

  loginForm.addEventListener('submit', (event) => { 
    // 'submit' là một nút trong file html, sau khi bấm nút đó thì file sẽ nhận sự kiện submit
    // sau khi submit xảy ra thì sự kiện event (là code ở dưới) xảy ra

    event.preventDefault(); // ngăn tải lại trang

    // lấy dữ liệu từ 2 ô input  
    const username = document.getElementById('username').value; 
    const password = document.getElementById('password').value;

    // định nghĩa dữ liệu của 1 users data
    const userData = {
      username: username,
      password: password
    };

    // Fetch Data

    fetch('http://localhost:3000/api/users/login', { // địa chỉ gửi yêu cầu đến
      method: 'POST', // phương thức
      headers: {
        'Content-Type': 'application/json',
      }, // định dạng json
      body: JSON.stringify(userData),
    })

    // Xử lý phản hồi 
    .then(response => {
      if (!response.ok) { // nếu không ok
        return response.json().then(err => { throw err }); 
        // đọc respond xem lỗi -> ném lỗi vào phần catch phía dưới 
      }
      return response.json(); // nếu ok thì mở cái json
    })
  .then(data => { // k
  console.log('Phản hồi từ server:', data);
  alert(data.message);

  // Lưu username vào localStorage
  localStorage.setItem('loggedInUser', data.user.username);

  // Chuyển hướng đến trang chủ
  window.location.href = 'index.html';
    })
    .catch((error) => { // xử lý khi gặp lỗi
      console.error('Lỗi:', error);
      alert(error.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.');
    });
  });
});