







export const STATUS_LABELS = {
  backlog: 'Backlog',
  in_progress: 'In Progress',
  in_review: 'In Review',
  blocked: 'Blocked',
  done: 'Done',
};

const NEXT = {
  backlog: ['in_progress'],
  in_progress: ['in_review', 'blocked'],
  in_review: ['done', 'blocked'],
  blocked: [], 
  done: ['in_progress'], 
};

const label = (status) => STATUS_LABELS[status] || status;


export function nextStatuses(task) {
  return task.status === 'blocked' ? [task.blockedFrom] : NEXT[task.status];
}


export function legalMoves(task, unfinishedBlockers) {
  return nextStatuses(task).filter((to) => !(to === 'done' && unfinishedBlockers.length > 0));
}


export function transitionError(task, to, unfinishedBlockers) {
  if (!STATUS_LABELS[to]) return `Unknown status "${to}"`;
  if (to === task.status) return `Task is already ${label(to)}`;

  if (!nextStatuses(task).includes(to)) {
    if (task.status === 'blocked') {
      return `A blocked task can only be unblocked back to ${label(task.blockedFrom)}`;
    }
    if (to === 'blocked') return 'Only In Progress or In Review tasks can be marked Blocked';
    const allowed = nextStatuses(task).map(label).join(' or ');
    return `Cannot move from ${label(task.status)} to ${label(to)}. From ${label(task.status)} you can go to ${allowed}`;
  }

  if (to === 'done' && unfinishedBlockers.length > 0) {
    const titles = unfinishedBlockers.map((t) => `"${t.title}"`).join(', ');
    return `Cannot mark Done while blocked by unfinished task(s): ${titles}`;
  }
  return null;
}
