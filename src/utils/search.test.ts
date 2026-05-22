import { describe, it, expect } from 'vitest';
import { searchTodos, highlightMatch } from './search';
import type { Todo } from '../types';

const makeTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: '1',
  title: 'Test todo',
  priority: 'medium',
  completed: false,
  createdAt: 0,
  ...overrides,
});

describe('searchTodos', () => {
  const todos: Todo[] = [
    makeTodo({ id: '1', title: 'Buy groceries' }),
    makeTodo({ id: '2', title: 'Write unit tests' }),
    makeTodo({ id: '3', title: 'Read a book about testing' }),
    makeTodo({ id: '4', title: 'Go for a run' }),
  ];

  it('returns all todos for an empty query', () => {
    expect(searchTodos(todos, '')).toHaveLength(4);
  });

  it('returns all todos for whitespace-only query', () => {
    expect(searchTodos(todos, '   ')).toHaveLength(4);
  });

  it('filters by substring match', () => {
    const result = searchTodos(todos, 'test');
    expect(result).toHaveLength(2);
    expect(result.map((t) => t.id)).toEqual(['2', '3']);
  });

  it('is case-insensitive', () => {
    const result = searchTodos(todos, 'BUY');
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Buy groceries');
  });

  it('returns empty array when nothing matches', () => {
    expect(searchTodos(todos, 'xyz')).toHaveLength(0);
  });

  it('does not mutate the input array', () => {
    const copy = [...todos];
    searchTodos(todos, 'Buy');
    expect(todos).toEqual(copy);
  });

  it('handles empty todo list', () => {
    expect(searchTodos([], 'test')).toEqual([]);
  });
});

describe('highlightMatch', () => {
  it('returns the whole text as non-highlighted when query is empty', () => {
    const segments = highlightMatch('Hello world', '');
    expect(segments).toEqual([{ text: 'Hello world', highlighted: false }]);
  });

  it('highlights a matching substring', () => {
    const segments = highlightMatch('Buy groceries', 'gro');
    expect(segments).toEqual([
      { text: 'Buy ', highlighted: false },
      { text: 'gro', highlighted: true },
      { text: 'ceries', highlighted: false },
    ]);
  });

  it('highlights case-insensitively while preserving original case', () => {
    const segments = highlightMatch('Hello World', 'hello');
    expect(segments).toEqual([
      { text: 'Hello', highlighted: true },
      { text: ' World', highlighted: false },
    ]);
  });

  it('highlights multiple occurrences', () => {
    const segments = highlightMatch('test the test', 'test');
    expect(segments).toEqual([
      { text: 'test', highlighted: true },
      { text: ' the ', highlighted: false },
      { text: 'test', highlighted: true },
    ]);
  });

  it('highlights the entire string if it matches exactly', () => {
    const segments = highlightMatch('abc', 'abc');
    expect(segments).toEqual([{ text: 'abc', highlighted: true }]);
  });

  it('returns non-highlighted text when there is no match', () => {
    const segments = highlightMatch('Hello', 'xyz');
    expect(segments).toEqual([{ text: 'Hello', highlighted: false }]);
  });
});
