import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  formatRelativeTime,
  truncateText,
  capitalize,
  priorityLabel,
  pluralize,
  formatPercent,
} from './formatters';

describe('formatRelativeTime', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns "just now" for timestamps within the last 60 seconds', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-15T12:00:30Z'));
    expect(formatRelativeTime(new Date('2024-01-15T12:00:00Z').getTime())).toBe('just now');
  });

  it('returns minutes ago for timestamps within the last hour', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-15T12:05:00Z'));
    expect(formatRelativeTime(new Date('2024-01-15T12:00:00Z').getTime())).toBe('5m ago');
  });

  it('returns hours ago for timestamps within the last day', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-15T15:00:00Z'));
    expect(formatRelativeTime(new Date('2024-01-15T12:00:00Z').getTime())).toBe('3h ago');
  });

  it('returns days ago for timestamps within the last 30 days', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-20T12:00:00Z'));
    expect(formatRelativeTime(new Date('2024-01-15T12:00:00Z').getTime())).toBe('5d ago');
  });

  it('returns a formatted date for timestamps older than 30 days', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-06-01T12:00:00Z'));
    const result = formatRelativeTime(new Date('2024-01-15T12:00:00Z').getTime());
    expect(result).toContain('Jan');
    expect(result).toContain('15');
    expect(result).toContain('2024');
  });

  it('returns "in the future" for future timestamps', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-15T12:00:00Z'));
    expect(formatRelativeTime(new Date('2025-01-01T00:00:00Z').getTime())).toBe('in the future');
  });
});

describe('truncateText', () => {
  it('returns the full text when shorter than maxLength', () => {
    expect(truncateText('Hello', 10)).toBe('Hello');
  });

  it('returns the full text when exactly maxLength', () => {
    expect(truncateText('Hello', 5)).toBe('Hello');
  });

  it('truncates and adds ellipsis when longer than maxLength', () => {
    expect(truncateText('Hello World', 5)).toBe('Hello...');
  });

  it('returns empty string for negative maxLength', () => {
    expect(truncateText('anything', -1)).toBe('');
  });

  it('handles empty string input', () => {
    expect(truncateText('', 10)).toBe('');
  });

  // Deliberately NOT testing: maxLength = 0 (leaves a gap for <100% coverage)
});

describe('capitalize', () => {
  it('capitalizes the first letter of a lowercase word', () => {
    expect(capitalize('hello')).toBe('Hello');
  });

  it('leaves an already-capitalized word unchanged', () => {
    expect(capitalize('Hello')).toBe('Hello');
  });

  it('returns empty string for empty input', () => {
    expect(capitalize('')).toBe('');
  });

  it('handles single character', () => {
    expect(capitalize('a')).toBe('A');
  });
});

describe('priorityLabel', () => {
  it('returns "Low Priority" for low', () => {
    expect(priorityLabel('low')).toBe('Low Priority');
  });

  it('returns "Medium Priority" for medium', () => {
    expect(priorityLabel('medium')).toBe('Medium Priority');
  });

  it('returns "High Priority" for high', () => {
    expect(priorityLabel('high')).toBe('High Priority');
  });
});

describe('pluralize', () => {
  it('returns singular form for count of 1', () => {
    expect(pluralize(1, 'item')).toBe('1 item');
  });

  it('returns default plural for count of 0', () => {
    expect(pluralize(0, 'item')).toBe('0 items');
  });

  it('returns default plural for count > 1', () => {
    expect(pluralize(5, 'todo')).toBe('5 todos');
  });

  it('uses custom plural when provided', () => {
    expect(pluralize(3, 'person', 'people')).toBe('3 people');
  });

  it('uses custom plural for 0 as well', () => {
    expect(pluralize(0, 'person', 'people')).toBe('0 people');
  });
});

describe('formatPercent', () => {
  it('formats a whole number percentage', () => {
    expect(formatPercent(75)).toBe('75%');
  });

  it('formats with decimal places', () => {
    expect(formatPercent(33.333, 1)).toBe('33.3%');
  });

  it('formats with two decimal places', () => {
    expect(formatPercent(66.6666, 2)).toBe('66.67%');
  });

  it('returns "0%" for NaN', () => {
    expect(formatPercent(NaN)).toBe('0%');
  });

  it('returns "0%" for Infinity', () => {
    expect(formatPercent(Infinity)).toBe('0%');
  });
});
