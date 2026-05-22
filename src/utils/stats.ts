import type { Todo, Priority } from '../types';

export interface TodoStats {
  total: number;
  active: number;
  completed: number;
  completionRate: number;
  byPriority: Record<Priority, number>;
  oldestTimestamp: number | null;
  newestTimestamp: number | null;
}

/**
 * Compute aggregate statistics about a list of todos.
 */
export function computeStats(todos: Todo[]): TodoStats {
  const total = todos.length;
  const completed = todos.filter((t) => t.completed).length;
  const active = total - completed;
  const completionRate = total === 0 ? 0 : (completed / total) * 100;

  const byPriority: Record<Priority, number> = { low: 0, medium: 0, high: 0 };
  let oldest: number | null = null;
  let newest: number | null = null;

  for (const todo of todos) {
    byPriority[todo.priority]++;
    if (oldest === null || todo.createdAt < oldest) oldest = todo.createdAt;
    if (newest === null || todo.createdAt > newest) newest = todo.createdAt;
  }

  return {
    total,
    active,
    completed,
    completionRate,
    byPriority,
    oldestTimestamp: oldest,
    newestTimestamp: newest,
  };
}

/**
 * Return the most common priority in the list, or null if empty.
 */
export function dominantPriority(todos: Todo[]): Priority | null {
  if (todos.length === 0) return null;

  const counts: Record<Priority, number> = { low: 0, medium: 0, high: 0 };
  for (const t of todos) counts[t.priority]++;

  const entries = Object.entries(counts) as [Priority, number][];
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][1] > 0 ? entries[0][0] : null;
}

/**
 * Calculate the average time between todo creation events (in ms).
 * Returns null if fewer than 2 todos.
 */
export function averageCreationInterval(todos: Todo[]): number | null {
  if (todos.length < 2) return null;

  const sorted = [...todos].sort((a, b) => a.createdAt - b.createdAt);
  let totalGap = 0;
  for (let i = 1; i < sorted.length; i++) {
    totalGap += sorted[i].createdAt - sorted[i - 1].createdAt;
  }
  return totalGap / (sorted.length - 1);
}
