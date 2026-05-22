/// <reference types="vitest" />
import { defineConfig, type Connect } from 'vite';
import react from '@vitejs/plugin-react';

// Tiny in-memory API so the app works end-to-end without a separate backend.
// Used by `npm run dev` and by Playwright. Tests use MSW instead — see src/test/.
interface DemoTodo {
  id: string;
  title: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  createdAt: number;
}

function inMemoryApi() {
  const todos: DemoTodo[] = [
    { id: 'demo-1', title: 'Welcome — try editing me', priority: 'medium', completed: false, createdAt: Date.now() },
  ];

  const middleware: Connect.NextHandleFunction = (req, res, next) => {
    if (!req.url?.startsWith('/api/todos')) return next();

    if (req.method === 'GET') {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(todos));
      return;
    }
    if (req.method === 'POST') {
      let body = '';
      req.on('data', (chunk) => (body += chunk));
      req.on('end', () => {
        const parsed = JSON.parse(body || '{}');
        const newTodo: DemoTodo = {
          id: `srv-${Date.now()}`,
          title: parsed.title,
          priority: parsed.priority,
          completed: false,
          createdAt: Date.now(),
        };
        todos.push(newTodo);
        res.statusCode = 201;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(newTodo));
      });
      return;
    }
    next();
  };

  return {
    name: 'demo-api',
    configureServer(server: { middlewares: Connect.Server }) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server: { middlewares: Connect.Server }) {
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig({
  plugins: [react(), inMemoryApi()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    // Exclude Playwright tests from Vitest runs
    exclude: ['**/node_modules/**', '**/e2e/**', '**/dist/**'],
    css: false,
  },
});
