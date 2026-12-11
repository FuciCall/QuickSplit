// Backend service: Ghi nhận và xóa khoản chi tiêu chia đều trong nhóm (QuickSplit)
export class ExpenseService {
  constructor() {
    this.expensesByGroup = new Map();
  }

  addExpense(groupId, members, { title, amount, payerId, participantIds }) {
    const cleanTitle = String(title || '').trim();
    const numericAmount = Number(amount);

    if (!cleanTitle) {
      throw new Error('Tên khoản chi không được để trống.');
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      throw new Error('Số tiền khoản chi phải lớn hơn 0.');
    }

    const validMemberIds = new Set(members.map((m) => m.id));
    if (!validMemberIds.has(payerId)) {
      throw new Error('Người trả trước phải thuộc danh sách thành viên nhóm.');
    }

    const participants = [...new Set((participantIds || []).filter((id) => validMemberIds.has(id)))];
    if (participants.length === 0) {
      throw new Error('Phải có ít nhất 1 thành viên tham gia chia sẻ khoản chi.');
    }

    const record = {
      id: `exp-${Date.now()}`,
      groupId,
      title: cleanTitle,
      amount: Math.round(numericAmount),
      payerId,
      participantIds: participants,
      createdAt: new Date().toISOString(),
    };

    const list = this.expensesByGroup.get(groupId) || [];
    list.push(record);
    this.expensesByGroup.set(groupId, list);
    return record;
  }

  deleteExpense(groupId, expenseId) {
    const list = this.expensesByGroup.get(groupId) || [];
    const next = list.filter((e) => e.id !== expenseId);
    this.expensesByGroup.set(groupId, next);
    return next.length !== list.length;
  }

  listExpenses(groupId) {
    return this.expensesByGroup.get(groupId) || [];
  }
}
