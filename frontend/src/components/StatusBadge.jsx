import { STATUS_LABEL } from '../utils/bookingRules';

export default function StatusBadge({ status }) {
  return <span className={`status ${String(status).toLowerCase()}`}>{STATUS_LABEL[status] || status}</span>;
}
