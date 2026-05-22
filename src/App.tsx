import { TodoList } from './components/TodoList';

export default function App() {
  return (
    <main className="app">
      <header className="app-header">
        <h1>Testing Demo</h1>
        <p>A small Todo app used to demonstrate unit, integration, and E2E tests.</p>
      </header>
      <TodoList />
    </main>
  );
}
