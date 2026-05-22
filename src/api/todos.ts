import type { Todo, Priority } from '../types';

const BASE_URL = '/api/todos';

export async function fetchTodos(): Promise<Todo[]> {
  const res = await fetch(BASE_URL);
  if (!res.ok) {
    throw new Error(`Failed to load todos: ${res.status}`);
  }
  return res.json();
}

export async function createTodo(input: {
  title: string;
  priority: Priority;
}): Promise<Todo> {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(`Failed to create todo: ${res.status}`);
  }
  return res.json();
}
