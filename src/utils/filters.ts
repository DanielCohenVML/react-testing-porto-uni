import type { Todo, FilterMode, Priority } from '../types';

/**
 * Filter todos by status. Returns a NEW array — never mutates the input.
 * This is a textbook pure function: same input → same output, no side effects.
 */
export function filterTodos(todos: Todo[], mode: FilterMode): Todo[] {
  switch (mode) {
    case 'active':
      return todos.filter((t) => !t.completed);
    case 'completed':
      return todos.filter((t) => t.completed);
    case 'all':
    default:
      return [...todos];
  }
}

const PRIORITY_WEIGHT: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

/**
 * Sort todos by priority (high → low), then by creation time (newest first).
 * Returns a NEW array — never mutates the input.
 */
export function sortByPriority(todos: Todo[]): Todo[] {
  return [...todos].sort((a, b) => {
    const priorityDiff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return b.createdAt - a.createdAt;
  });
}

/**
 * Count how many todos remain active. Useful for the "N items left" footer.
 */
export function countActive(todos: Todo[]): number {
  return todos.filter((t) => !t.completed).length;
}
