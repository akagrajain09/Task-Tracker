

export const STATUS_LABELS = {
  backlog: 'Backlog',
  in_progress: 'In Progress',
  in_review: 'In Review',
  blocked: 'Blocked',
  done: 'Done',
};
export const STATUSES = Object.keys(STATUS_LABELS);
export const PRIORITIES = ['low', 'medium', 'high', 'urgent'];



export function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatDateTime(value) {
  return new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}


export const toDateInput = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');


export function isOverdue(task) {
  if (!task.dueDate || task.status === 'done') return false;
  return task.dueDate.slice(0, 10) < new Date().toISOString().slice(0, 10);
}
