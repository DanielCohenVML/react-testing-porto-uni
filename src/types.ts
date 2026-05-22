export type Priority = 'low' | 'medium' | 'high';

export type FilterMode = 'all' | 'active' | 'completed';

export interface Todo {
  id: string;
  title: string;
  priority: Priority;
  completed: boolean;
  createdAt: number;
}
