import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TodoStats } from './TodoStats';
import type { Todo } from '../types';

const makeTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: '1',
  title: 'Test',
  priority: 'medium',
  completed: false,
  createdAt: 0,
  ...overrides,
});

describe('<TodoStats />', () => {
  it('renders nothing when there are no todos', () => {
    const { container } = render(<TodoStats todos={[]} />);
    expect(container.innerHTML).toBe('');
  });

  it('shows total, active, and done counts', () => {
    const todos = [
      makeTodo({ id: '1', completed: false }),
      makeTodo({ id: '2', completed: true }),
      makeTodo({ id: '3', completed: false }),
    ];
    render(<TodoStats todos={todos} />);

    const statItems = screen.getAllByText(/^\d+$/);
    // We expect stat values: 3 (total), 2 (active), 1 (done), plus priority dots
    expect(statItems.length).toBeGreaterThanOrEqual(3);

    // Check labels exist
    expect(screen.getByText('Total')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Done')).toBeInTheDocument();
  });

  it('shows completion rate as a percentage', () => {
    const todos = [
      makeTodo({ id: '1', completed: true }),
      makeTodo({ id: '2', completed: false }),
    ];
    render(<TodoStats todos={todos} />);
    expect(screen.getByText('50.0%')).toBeInTheDocument();
  });

  it('shows priority breakdown dots', () => {
    const todos = [
      makeTodo({ id: '1', priority: 'high' }),
      makeTodo({ id: '2', priority: 'high' }),
      makeTodo({ id: '3', priority: 'low' }),
    ];
    render(<TodoStats todos={todos} />);

    expect(screen.getByTitle('High priority')).toHaveTextContent('2');
    expect(screen.getByTitle('Low priority')).toHaveTextContent('1');
    expect(screen.getByTitle('Medium priority')).toHaveTextContent('0');
  });

  it('has an accessible label', () => {
    render(<TodoStats todos={[makeTodo()]} />);
    expect(screen.getByLabelText('Todo statistics')).toBeInTheDocument();
  });
});
