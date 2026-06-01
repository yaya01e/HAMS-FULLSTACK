import { STATUS_CHIP, PRIO_CHIP } from '../data/store';

export function StatusChip({ status }) {
  const cls = STATUS_CHIP[status] || 'chip-pending';
  return <span className={`chip ${cls}`}><span className="dot" />{status}</span>;
}

export function PrioChip({ priority }) {
  const cls = PRIO_CHIP[priority] || 'chip-pending';
  return <span className={`chip ${cls}`}>{priority}</span>;
}
