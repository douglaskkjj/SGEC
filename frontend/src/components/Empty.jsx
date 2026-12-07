import { CalendarDays } from 'lucide-react';

export default function Empty({ text }) {
  return (
    <div className="empty">
      <CalendarDays size={25} />
      <span>{text}</span>
    </div>
  );
}
