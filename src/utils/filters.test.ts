import { describe, it, expect } from 'vitest';
import { filterTodos, sortByPriority, countActive } from './filters';
import type { Todo } from '../types';

// A small, hand-built fixture. For unit tests, hand-built data beats fake-data
// libraries — you can see at a glance what's being tested.
const makeTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: '1',
  title: 'Test todo',
  priority: 'medium',
  completed: false,
  createdAt: 0,
  ...overrides,
});

describe('filterTodos', () => {
  const todos: Todo[] = [
    makeTodo({ id: '1', completed: false }),
    makeTodo({ id: '2', completed: true }),
    makeTodo({ id: '3', completed: false }),
  ];

  it('returns only active todos when mode is "active"', () => {
    const result = filterTodos(todos, 'active');
    expect(result).toHaveLength(2);
    expect(result.every((t) => !t.completed)).toBe(true);
  });

  it('returns only completed todos when mode is "completed"', () => {
    const result = filterTodos(todos, 'completed');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('2');
  });

  it('returns all todos when mode is "all"', () => {
    expect(filterTodos(todos, 'all')).toHaveLength(3);
  });

  it('does not mutate the input array', () => {
    const original = [...todos];
    filterTodos(todos, 'active');
    expect(todos).toEqual(original);
  });

  it('handles an empty list', () => {
    expect(filterTodos([], 'all')).toEqual([]);
    expect(filterTodos([], 'active')).toEqual([]);
    expect(filterTodos([], 'completed')).toEqual([]);
  });
});

describe('sortByPriority', () => {
  it('orders high → medium → low', () => {
    const todos = [
      makeTodo({ id: 'a', priority: 'low' }),
      makeTodo({ id: 'b', priority: 'high' }),
      makeTodo({ id: 'c', priority: 'medium' }),
    ];
    const result = sortByPriority(todos);
    expect(result.map((t) => t.id)).toEqual(['b', 'c', 'a']);
  });

  it('breaks ties by newest first within the same priority', () => {
    const todos = [
      makeTodo({ id: 'old', priority: 'high', createdAt: 100 }),
      makeTodo({ id: 'new', priority: 'high', createdAt: 200 }),
    ];
    const result = sortByPriority(todos);
    expect(result.map((t) => t.id)).toEqual(['new', 'old']);
  });

  it('does not mutate the input array', () => {
    const todos = [
      makeTodo({ id: 'a', priority: 'low' }),
      makeTodo({ id: 'b', priority: 'high' }),
    ];
    const snapshot = [...todos];
    sortByPriority(todos);
    expect(todos).toEqual(snapshot);
  });
});

describe('countActive', () => {
  it('counts only non-completed todos', () => {
    const todos = [
      makeTodo({ completed: false }),
      makeTodo({ completed: true }),
      makeTodo({ completed: false }),
    ];
    expect(countActive(todos)).toBe(2);
  });

  it('returns 0 for an empty list', () => {
    expect(countActive([])).toBe(0);
  });
});
