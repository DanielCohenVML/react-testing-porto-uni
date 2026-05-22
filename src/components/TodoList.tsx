import { useCallback, useMemo, useState } from 'react';
import { AddTodoForm } from './AddTodoForm';
import { TodoItem } from './TodoItem';
import { SearchBar } from './SearchBar';
import { TodoStats } from './TodoStats';
import { ConfirmDialog } from './ConfirmDialog';
import { useTodos } from '../hooks/useTodos';
import { countActive, filterTodos, sortByPriority } from '../utils/filters';
import { searchTodos } from '../utils/search';
import { validateTitle } from '../utils/validators';
import type { FilterMode, Priority } from '../types';

const FILTERS: FilterMode[] = ['all', 'active', 'completed'];

export function TodoList() {
  const { todos, loading, error, addTodo, toggleTodo, removeTodo } = useTodos();
  const [filter, setFilter] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const visibleTodos = useMemo(
    () => sortByPriority(searchTodos(filterTodos(todos, filter), searchQuery)),
    [todos, filter, searchQuery]
  );

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleAdd = useCallback(
    (title: string, priority: Priority) => {
      const result = validateTitle(title);
      if (!result.valid) {
        setValidationError(result.errors[0]);
        return;
      }
      setValidationError(null);
      addTodo(title, priority);
    },
    [addTodo]
  );

  const handleRequestDelete = useCallback((id: string) => {
    setPendingDeleteId(id);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (pendingDeleteId) {
      removeTodo(pendingDeleteId);
      setPendingDeleteId(null);
    }
  }, [pendingDeleteId, removeTodo]);

  const handleCancelDelete = useCallback(() => {
    setPendingDeleteId(null);
  }, []);

  const pendingTodo = pendingDeleteId
    ? todos.find((t) => t.id === pendingDeleteId)
    : null;

  if (loading) return <p role="status">Loading todos…</p>;
  if (error) return <p role="alert">Something went wrong: {error}</p>;

  return (
    <section className="todo-list">
      <AddTodoForm onAdd={handleAdd} />

      {validationError && (
        <p className="validation-error" role="alert">
          {validationError}
        </p>
      )}

      <SearchBar onSearch={handleSearch} />

      <TodoStats todos={todos} />

      <div className="todo-filters" role="tablist" aria-label="Filter todos">
        {FILTERS.map((mode) => (
          <button
            key={mode}
            type="button"
            role="tab"
            aria-selected={filter === mode}
            className={filter === mode ? 'active' : ''}
            onClick={() => setFilter(mode)}
          >
            {mode}
          </button>
        ))}
      </div>

      {visibleTodos.length === 0 ? (
        <p className="empty">Nothing here yet — add your first todo above.</p>
      ) : (
        <ul aria-label="Todos">
          {visibleTodos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={toggleTodo}
              onRemove={handleRequestDelete}
            />
          ))}
        </ul>
      )}

      <p className="footer">
        {countActive(todos)} item{countActive(todos) === 1 ? '' : 's'} left
      </p>

      {pendingTodo && (
        <ConfirmDialog
          message={`Delete "${pendingTodo.title}"?`}
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
          confirmLabel="Delete"
          cancelLabel="Keep"
        />
      )}
    </section>
  );
}
