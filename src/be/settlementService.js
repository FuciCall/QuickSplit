// Backend service: Tối giản công nợ và sinh URL mã VietQR tĩnh (không gọi API ngân hàng realtime)
export function calculateMinimalSettlements(groupName, members, expenses) {
  const netBalance = new Map(members.map((m) => [m.id, 0]));

  for (const exp of expenses) {
    if (!exp.participantIds || exp.participantIds.length === 0) continue;
    const share = exp.amount / exp.participantIds.length;
    netBalance.set(exp.payerId, (netBalance.get(exp.payerId) || 0) + exp.amount);
    for (const pid of exp.participantIds) {
      netBalance.set(pid, (netBalance.get(pid) || 0) - share);
    }
  }

  const debtors = [];
  const creditors = [];
  for (const member of members) {
    const balance = Math.round(netBalance.get(member.id) || 0);
    if (balance < 0) debtors.push({ member, amount: -balance });
    else if (balance > 0) creditors.push({ member, amount: balance });
  }

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const settlements = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const transferAmount = Math.min(debtors[i].amount, creditors[j].amount);
    if (transferAmount > 0) {
      settlements.push({
        fromMemberId: debtors[i].member.id,
        fromMemberName: debtors[i].member.name,
        toMemberId: creditors[j].member.id,
        toMemberName: creditors[j].member.name,
        amount: transferAmount,
        vietQrUrl: generateStaticVietQrUrl(creditors[j].member, transferAmount, groupName),
      });
    }
    debtors[i].amount -= transferAmount;
    creditors[j].amount -= transferAmount;
    if (debtors[i].amount === 0) i++;
    if (creditors[j].amount === 0) j++;
  }

  return settlements;
}

export function generateStaticVietQrUrl(receiver, amount, groupName) {
  if (!receiver?.bankCode || !receiver?.accountNumber) return null;
  const note = encodeURIComponent(`QuickSplit ${groupName}`.slice(0, 50));
  const accountName = encodeURIComponent(receiver.name || '');
  return `https://img.vietqr.io/image/${receiver.bankCode}-${receiver.accountNumber}-compact2.png?amount=${amount}&addInfo=${note}&accountName=${accountName}`;
}
