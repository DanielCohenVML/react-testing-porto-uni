import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TodoItem } from './TodoItem';
import type { Todo } from '../types';

// A small component rendered in isolation. The "unit" here is the component:
// we mock the callbacks and only assert that the component renders correctly
// and wires up its event handlers. Nothing else from the app is involved.

const baseTodo: Todo = {
  id: '1',
  title: 'Write the presentation',
  priority: 'high',
  completed: false,
  createdAt: 0,
};

describe('<TodoItem />', () => {
  it('shows the todo title and priority', () => {
    render(<TodoItem todo={baseTodo} onToggle={vi.fn()} onRemove={vi.fn()} />);

    expect(screen.getByText('Write the presentation')).toBeInTheDocument();
    expect(screen.getByText('high')).toBeInTheDocument();
  });

  it('renders the checkbox unchecked when the todo is active', () => {
    render(<TodoItem todo={baseTodo} onToggle={vi.fn()} onRemove={vi.fn()} />);

    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).not.toBeChecked();
  });

  it('renders the checkbox checked when the todo is completed', () => {
    render(
      <TodoItem
        todo={{ ...baseTodo, completed: true }}
        onToggle={vi.fn()}
        onRemove={vi.fn()}
      />
    );

    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('calls onToggle with the todo id when the checkbox is clicked', async () => {
    const onToggle = vi.fn();
    render(<TodoItem todo={baseTodo} onToggle={onToggle} onRemove={vi.fn()} />);

    await userEvent.click(screen.getByRole('checkbox'));

    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(onToggle).toHaveBeenCalledWith('1');
  });

  it('calls onRemove with the todo id when the delete button is clicked', async () => {
    const onRemove = vi.fn();
    render(<TodoItem todo={baseTodo} onToggle={vi.fn()} onRemove={onRemove} />);

    await userEvent.click(
      screen.getByRole('button', { name: /delete "Write the presentation"/i })
    );

    expect(onRemove).toHaveBeenCalledWith('1');
  });
});
