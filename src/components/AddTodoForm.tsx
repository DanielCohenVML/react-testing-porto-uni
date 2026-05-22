import { useState } from 'react';
import type { Priority } from '../types';

interface AddTodoFormProps {
  onAdd: (title: string, priority: Priority) => void;
}

export function AddTodoForm({ onAdd }: AddTodoFormProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(title, priority);
    setTitle('');
    setPriority('medium');
  };

  return (
    <form className="add-todo-form" onSubmit={handleSubmit} aria-label="Add a new todo">
      <input
        type="text"
        placeholder="What needs doing?"
        aria-label="Todo title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <select
        aria-label="Priority"
        value={priority}
        onChange={(e) => setPriority(e.target.value as Priority)}
      >
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
      <button type="submit" disabled={!title.trim()}>
        Add
      </button>
    </form>
  );
}
