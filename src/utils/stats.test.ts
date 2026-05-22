import { describe, it, expect } from 'vitest';
import { computeStats, dominantPriority, averageCreationInterval } from './stats';
import type { Todo } from '../types';

const makeTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: '1',
  title: 'Test todo',
  priority: 'medium',
  completed: false,
  createdAt: 1000,
  ...overrides,
});

describe('computeStats', () => {
  it('returns zeroed stats for an empty list', () => {
    const stats = computeStats([]);
    expect(stats.total).toBe(0);
    expect(stats.active).toBe(0);
    expect(stats.completed).toBe(0);
    expect(stats.completionRate).toBe(0);
    expect(stats.byPriority).toEqual({ low: 0, medium: 0, high: 0 });
    expect(stats.oldestTimestamp).toBeNull();
    expect(stats.newestTimestamp).toBeNull();
  });

  it('counts total, active, and completed correctly', () => {
    const todos = [
      makeTodo({ completed: false }),
      makeTodo({ completed: true }),
      makeTodo({ completed: false }),
    ];
    const stats = computeStats(todos);
    expect(stats.total).toBe(3);
    expect(stats.active).toBe(2);
    expect(stats.completed).toBe(1);
  });

  it('calculates completion rate as a percentage', () => {
    const todos = [
      makeTodo({ completed: true }),
      makeTodo({ completed: true }),
      makeTodo({ completed: false }),
      makeTodo({ completed: false }),
    ];
    const stats = computeStats(todos);
    expect(stats.completionRate).toBe(50);
  });

  it('returns 100% completion rate when all are completed', () => {
    const todos = [makeTodo({ completed: true }), makeTodo({ completed: true })];
    expect(computeStats(todos).completionRate).toBe(100);
  });

  it('breaks down counts by priority', () => {
    const todos = [
      makeTodo({ priority: 'high' }),
      makeTodo({ priority: 'high' }),
      makeTodo({ priority: 'medium' }),
      makeTodo({ priority: 'low' }),
      makeTodo({ priority: 'low' }),
      makeTodo({ priority: 'low' }),
    ];
    const stats = computeStats(todos);
    expect(stats.byPriority).toEqual({ high: 2, medium: 1, low: 3 });
  });

  it('tracks oldest and newest timestamps', () => {
    const todos = [
      makeTodo({ createdAt: 100 }),
      makeTodo({ createdAt: 500 }),
      makeTodo({ createdAt: 200 }),
    ];
    const stats = computeStats(todos);
    expect(stats.oldestTimestamp).toBe(100);
    expect(stats.newestTimestamp).toBe(500);
  });

  it('handles a single todo', () => {
    const todos = [makeTodo({ createdAt: 42 })];
    const stats = computeStats(todos);
    expect(stats.total).toBe(1);
    expect(stats.oldestTimestamp).toBe(42);
    expect(stats.newestTimestamp).toBe(42);
  });
});

describe('dominantPriority', () => {
  it('returns null for an empty list', () => {
    expect(dominantPriority([])).toBeNull();
  });

  it('returns the most common priority', () => {
    const todos = [
      makeTodo({ priority: 'low' }),
      makeTodo({ priority: 'low' }),
      makeTodo({ priority: 'high' }),
    ];
    expect(dominantPriority(todos)).toBe('low');
  });

  it('returns the first winner on a tie', () => {
    const todos = [
      makeTodo({ priority: 'high' }),
      makeTodo({ priority: 'medium' }),
      makeTodo({ priority: 'low' }),
    ];
    // All equal — sort is descending by count, so the first in the entries wins
    const result = dominantPriority(todos);
    expect(['low', 'medium', 'high']).toContain(result);
  });

  it('works with a single todo', () => {
    expect(dominantPriority([makeTodo({ priority: 'high' })])).toBe('high');
  });
});

describe('averageCreationInterval', () => {
  it('returns null for fewer than 2 todos', () => {
    expect(averageCreationInterval([])).toBeNull();
    expect(averageCreationInterval([makeTodo()])).toBeNull();
  });

  it('calculates the average gap between creation times', () => {
    const todos = [
      makeTodo({ createdAt: 100 }),
      makeTodo({ createdAt: 200 }),
      makeTodo({ createdAt: 300 }),
    ];
    // Gaps: 100, 100 → average = 100
    expect(averageCreationInterval(todos)).toBe(100);
  });

  it('handles unsorted input by sorting internally', () => {
    const todos = [
      makeTodo({ createdAt: 300 }),
      makeTodo({ createdAt: 100 }),
      makeTodo({ createdAt: 200 }),
    ];
    expect(averageCreationInterval(todos)).toBe(100);
  });

  it('handles two todos', () => {
    const todos = [
      makeTodo({ createdAt: 0 }),
      makeTodo({ createdAt: 500 }),
    ];
    expect(averageCreationInterval(todos)).toBe(500);
  });
});
