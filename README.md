# React Testing Demo

A small Todo app used to demonstrate the **three levels of the testing pyramid**:

| Level | Tool | Where to look |
|-------|------|---------------|
| **Unit** | Vitest | `src/utils/*.test.ts`, `src/components/TodoItem.test.tsx`, `src/components/ConfirmDialog.test.tsx`, `src/components/TodoStats.test.tsx` |
| **Integration** | Vitest + React Testing Library + MSW | `src/components/TodoList.test.tsx`, `src/components/AddTodoForm.test.tsx`, `src/components/SearchBar.test.tsx` |
| **End-to-end** | Playwright | `e2e/todos.spec.ts` |

The app itself is intentionally tiny — the interesting bits are the tests.

---

## Getting started

You'll need **Node.js 18+** (Node 20 LTS recommended).

```bash
# 1. Install dependencies
npm install

# 2. Install the Playwright browsers (one-off, ~150 MB)
npx playwright install chromium

# 3. Start the dev server — opens at http://localhost:5173
npm run dev
```

---

## Running the tests

### Unit + integration (Vitest)

```bash
# Watch mode — re-runs as you edit
npm test

# Single run, with summary
npm run test:run

# With coverage
npm run test:coverage
```

### End-to-end (Playwright)

```bash
# Headless, in your terminal
npm run test:e2e

# Interactive UI mode — recommended while you're exploring
npm run test:e2e:ui
```

Playwright will start the Vite dev server automatically. The first run downloads the Chromium binary if you haven't done `npx playwright install` yet.

---

## What each layer is testing

### 🧪 Unit tests — `src/utils/*.test.ts`

Pure functions with no React, no DOM, no network. They prove the *logic* is correct: filtering, sorting, counting, formatting, validation, search, and statistics. These run in milliseconds and are the cheapest tests to write and maintain. The bottom and widest layer of the pyramid.

- `filters.test.ts` — filterTodos, sortByPriority, countActive
- `formatters.test.ts` — relative time formatting, truncation, capitalize, pluralize, percentage formatting
- `validators.test.ts` — title validation, priority validation, input sanitization
- `search.test.ts` — case-insensitive search, text highlight segmentation
- `stats.test.ts` — completion rate, priority breakdown, creation intervals

### 🧪 Unit-style component tests

Single components rendered with mocked callbacks. We're not testing the parent or the network — just that each component renders correctly and wires up its events.

- `TodoItem.test.tsx` — renders title/priority, checkbox toggle, delete button
- `ConfirmDialog.test.tsx` — renders message, confirm/cancel buttons, custom labels
- `TodoStats.test.tsx` — displays counts, completion percentage, priority breakdown

### 🧩 Integration tests — `src/components/TodoList.test.tsx`

The big one. `TodoList` is rendered with its real child components (`AddTodoForm`, `TodoItem`, `SearchBar`, `TodoStats`, `ConfirmDialog`), the real `useTodos` hook, and the real `fetch` call — except `fetch` is intercepted by **[MSW](https://mswjs.io)**, which gives us a fake-but-realistic server defined in `src/test/handlers.ts`. We don't mock our own modules; we mock the boundary. That's what gives integration tests their confidence: they exercise the wiring.

Also includes `AddTodoForm.test.tsx` (form submission + reset) and `SearchBar.test.tsx` (debounce behaviour + clear).

### 🌐 End-to-end tests — `e2e/todos.spec.ts`

Playwright drives a real browser against a real build of the app, hitting the same in-memory API that the dev server uses. No mocks anywhere. Tests cover: adding todos, toggling completion, confirmation dialogs, filter tabs, search with debounce, stats panel updates, and a full multi-step user journey. Slow, brittle if overused, but invaluable for the critical user journeys you can't afford to break.

---

## Project layout

```
react-testing-demo/
├── e2e/
│   └── todos.spec.ts              # 🌐 Playwright E2E (14 tests)
├── src/
│   ├── api/todos.ts               # fetch wrappers
│   ├── components/
│   │   ├── AddTodoForm.tsx        + .test.tsx   # 🧩 integration
│   │   ├── ConfirmDialog.tsx      + .test.tsx   # 🧪 unit (component)
│   │   ├── SearchBar.tsx          + .test.tsx   # 🧩 integration
│   │   ├── TodoItem.tsx           + .test.tsx   # 🧪 unit (component)
│   │   ├── TodoList.tsx           + .test.tsx   # 🧩 integration (the big one)
│   │   └── TodoStats.tsx          + .test.tsx   # 🧪 unit (component)
│   ├── hooks/useTodos.ts
│   ├── test/
│   │   ├── handlers.ts            # MSW fake server
│   │   └── setup.ts               # Vitest setup
│   ├── utils/
│   │   ├── filters.ts             + .test.ts    # 🧪 pure unit tests
│   │   ├── formatters.ts          + .test.ts    # 🧪 pure unit tests
│   │   ├── search.ts              + .test.ts    # 🧪 pure unit tests
│   │   ├── stats.ts               + .test.ts    # 🧪 pure unit tests
│   │   └── validators.ts          + .test.ts    # 🧪 pure unit tests
│   ├── App.tsx, App.css, main.tsx, types.ts
├── playwright.config.ts
├── vite.config.ts                 # also Vitest config + in-memory dev API
└── package.json
```

---

## Suggested exercises

If you're learning, try these in order — each one teaches something specific.

1. **Break a unit test on purpose.** In `src/utils/filters.ts`, change `sortByPriority` to sort by ascending priority instead. Watch which tests fail and which don't. Notice that the integration test for `<TodoList />` also fails — because integration tests exercise the unit too.
2. **Add a new unit test.** Write a test for a new utility `togglePriority(p: Priority): Priority` that cycles `low → medium → high → low`.
3. **Add a new integration scenario.** Add a test that verifies the "N items left" counter updates as todos are completed.
4. **Make an E2E test fail.** Change the "Add" button label to "Create" — only the E2E test will catch it. Why? Because it tests the rendered UI through a real browser, exactly as the user sees it.
5. **Extend the API.** Add `PATCH /api/todos/:id` to mark todos as complete on the server, wire it through `useTodos`, and update the MSW handlers. Run the test suite — which tests had to change, and which kept passing?

---

## License

MIT. Free to use for teaching, learning, or anything else.
