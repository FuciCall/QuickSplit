// Frontend module: Quản lý nhóm chi tiêu và danh sách thành viên (QuickSplit)
export function renderGroupSetup(container, onGroupCreated) {
  const members = [
    { id: 'm1', name: 'Phúc' },
    { id: 'm2', name: 'Minh' },
  ];

  container.innerHTML = `
    <section class="group-setup">
      <h2>Tạo nhóm chi tiêu mới</h2>
      <input id="group-name" type="text" placeholder="Ví dụ: Đà Lạt K18" />
      <div class="add-member-row">
        <input id="member-name" type="text" placeholder="Tên thành viên" />
        <button id="btn-add-member" type="button">Thêm thành viên</button>
      </div>
      <ul id="member-list"></ul>
      <button id="btn-create-group" type="button">Tạo nhóm chi tiêu</button>
    </section>
  `;

  const listEl = container.querySelector('#member-list');
  const syncMembers = () => {
    listEl.innerHTML = members.map((m) => `<li>${m.name}</li>`).join('');
  };
  syncMembers();

  container.querySelector('#btn-add-member').addEventListener('click', () => {
    const input = container.querySelector('#member-name');
    const name = input.value.trim();
    if (!name) return;
    members.push({ id: `m-${Date.now()}`, name });
    input.value = '';
    syncMembers();
  });

  container.querySelector('#btn-create-group').addEventListener('click', () => {
    const groupName = container.querySelector('#group-name').value.trim();
    if (!groupName || members.length < 2) return;
    onGroupCreated({ groupName, members: [...members] });
  });
}
