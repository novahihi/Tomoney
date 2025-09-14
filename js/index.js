// logic của trang chủ

document.addEventListener('DOMContentLoaded', () => {
  // document là đối tượng (tức là chọn cả cái trang html)
  // DOMContentLoaded là đợi load hết cả cái trang html rồi mới làm cái khác

  const authLinks = document.getElementById('auth-links');
  // lưu phần tử có id 'auth-links' để tiếp tục thao tác

  const loggedInUser = localStorage.getItem('loggedInUser'); 
  // truy cập localstorage của trình duyệt và tìm mục có nhãn loggedinuser để lưu vào biến

  if (loggedInUser) {
    // Nếu người dùng đã đăng nhập (có thông tin trong localStorage)
    authLinks.innerHTML = `
      <span>Xin chào, <strong>${loggedInUser}</strong></span> | 
      <a href="#" id="logout-link">Đăng xuất</a>
    `;
// innerHTML là những gì đang được viết trong authlinks, ta thay thế toàn bộ authlinks thành cục trên

    const logoutLink = document.getElementById('logout-link');
    logoutLink.addEventListener('click', (event) => {
      event.preventDefault(); // Ngăn link tự chuyển trang
      
      // Xóa thông tin người dùng khỏi localStorage
      localStorage.removeItem('loggedInUser');
      
      // Tải lại trang để cập nhật giao diện
      window.location.reload();
    });
  }
});