import { STATUS_LABELS } from '../format.js';

const STATUS_COLORS = {
  backlog: 'bg-gray-100 text-gray-700',
  in_progress: 'bg-blue-100 text-blue-800',
  in_review: 'bg-purple-100 text-purple-800',
  blocked: 'bg-red-100 text-red-800',
  done: 'bg-green-100 text-green-800',
};

const PRIORITY_COLORS = {
  low: 'text-gray-500',
  medium: 'text-gray-800',
  high: 'text-orange-700 font-medium',
  urgent: 'text-red-700 font-semibold',
};

export function StatusBadge({ status }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}

export function PriorityLabel({ priority }) {
  return <span className={`text-sm capitalize ${PRIORITY_COLORS[priority]}`}>{priority}</span>;
}
