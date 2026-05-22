import { http, HttpResponse } from 'msw';
import type { Todo } from '../types';

// MSW intercepts real fetch() calls during tests. We get to write a fake
// server in JS instead of monkey-patching fetch. The same handlers can also
// power the dev environment if we want — see https://mswjs.io.

export const seedTodos: Todo[] = [
  {
    id: 'seed-1',
    title: 'Write the slides',
    priority: 'high',
    completed: false,
    createdAt: 1000,
  },
  {
    id: 'seed-2',
    title: 'Pick a venue',
    priority: 'medium',
    completed: true,
    createdAt: 500,
  },
];

export const handlers = [
  http.get('/api/todos', () => HttpResponse.json(seedTodos)),

  http.post('/api/todos', async ({ request }) => {
    const body = (await request.json()) as { title: string; priority: Todo['priority'] };
    const newTodo: Todo = {
      id: `srv-${Date.now()}`,
      title: body.title,
      priority: body.priority,
      completed: false,
      createdAt: Date.now(),
    };
    return HttpResponse.json(newTodo, { status: 201 });
  }),
];

// A handler we can swap in to simulate an error response.
export const errorHandlers = [
  http.get('/api/todos', () => new HttpResponse(null, { status: 500 })),
];
