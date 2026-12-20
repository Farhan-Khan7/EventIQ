function StatusBadge({ status, paymentStatus }) {
  let label = 'Pending';
  let badgeStyle = 'status-pending';

  if (status === 'confirmed' && paymentStatus === 'paid') {
    label = 'Confirmed & Paid';
    badgeStyle = 'status-paid';
  } else if (status === 'confirmed') {
    label = 'Confirmed & Not Paid';
    badgeStyle = 'status-unpaid';
  } else if (status === 'cancelled') {
    label = 'Cancelled';
    badgeStyle = 'status-cancelled';
  }

  return <span className={`${badgeStyle} inline-flex rounded-full px-3 py-1 text-xs font-semibold`}>{label}</span>;
}

export default StatusBadge;
