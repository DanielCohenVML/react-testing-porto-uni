import '@testing-library/jest-dom/vitest';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

// One MSW server, shared across every test in the suite.
export const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers()); // undo any per-test overrides
afterAll(() => server.close());

// jsdom doesn't ship crypto.randomUUID — give it a deterministic stub.
if (typeof crypto === 'undefined' || !crypto.randomUUID) {
  let counter = 0;
  // @ts-expect-error — patching the global for tests
  globalThis.crypto = { randomUUID: () => `test-uuid-${++counter}` };
}
