import type { Todo } from '../types';
import { computeStats } from '../utils/stats';
import { formatPercent } from '../utils/formatters';

interface TodoStatsProps {
  todos: Todo[];
}

export function TodoStats({ todos }: TodoStatsProps) {
  const stats = computeStats(todos);

  if (stats.total === 0) return null;

  return (
    <div className="todo-stats" aria-label="Todo statistics">
      <div className="stat-item">
        <span className="stat-value">{stats.total}</span>
        <span className="stat-label">Total</span>
      </div>
      <div className="stat-item">
        <span className="stat-value">{stats.active}</span>
        <span className="stat-label">Active</span>
      </div>
      <div className="stat-item">
        <span className="stat-value">{stats.completed}</span>
        <span className="stat-label">Done</span>
      </div>
      <div className="stat-item">
        <span className="stat-value">{formatPercent(stats.completionRate, 1)}</span>
        <span className="stat-label">Complete</span>
      </div>
      <div className="stat-priorities">
        <span className="priority-dot high" title="High priority">{stats.byPriority.high}</span>
        <span className="priority-dot medium" title="Medium priority">{stats.byPriority.medium}</span>
        <span className="priority-dot low" title="Low priority">{stats.byPriority.low}</span>
      </div>
    </div>
  );
}
