document.addEventListener('DOMContentLoaded', () => {
  const createGroupForm = document.getElementById('createGroupForm');

  createGroupForm.addEventListener('submit', (event) => {
    event.preventDefault();

const groupName = document.getElementById('groupName').value;
const creatorName = document.getElementById('creatorName').value;
const creatorAccountNumber = document.getElementById('creatorAccountNumber').value;
const creatorNote = document.getElementById('creatorNote').value; // 

const groupData = {
  name: groupName,
  creatorName: creatorName,
  creatorAccountNumber: creatorAccountNumber,
  creatorNote: creatorNote 
};

    fetch('http://localhost:3000/api/groups', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(groupData),
    })
    .then(response => {
      if (!response.ok) {
        return response.json().then(err => { throw err });
      }
      return response.json();
    })
.then(data => {
    // Lấy ID của nhóm vừa tạo và "chìa khóa chủ nhà"
    const groupId = data.group._id;
    const ownerToken = data.ownerToken;

    // Lưu "chìa khóa chủ nhà" vào localStorage
    localStorage.setItem(`group_owner_${groupId}`, ownerToken);

    // Tạo link đầy đủ để chia sẻ
    const shareableLink = `${window.location.origin}/group.html?id=${groupId}`;
    
    // Hiển thị một hộp thoại prompt, cho phép người dùng copy link dễ dàng
    prompt(
      'Tạo nhóm thành công! Hãy sao chép và gửi link này cho bạn bè:', 
      shareableLink
    );

    // Chuyển hướng người dùng đến trang chi tiết của nhóm
    window.location.href = shareableLink;
})
    .catch(error => {
      console.error('Lỗi khi tạo nhóm:', error);
      alert(error.message || 'Đã có lỗi xảy ra.');
    });
  });
});