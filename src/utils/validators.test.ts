import { describe, it, expect } from 'vitest';
import {
  validateTitle,
  isValidPriority,
  sanitizeInput,
  validateNewTodo,
} from './validators';

describe('validateTitle', () => {
  it('accepts a normal title', () => {
    const result = validateTitle('Buy groceries');
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('rejects empty string', () => {
    const result = validateTitle('');
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Title cannot be empty');
  });

  it('rejects whitespace-only string', () => {
    const result = validateTitle('   ');
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Title cannot be empty');
  });

  it('rejects title exceeding 120 characters', () => {
    const longTitle = 'a'.repeat(121);
    const result = validateTitle(longTitle);
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toMatch(/120 characters/);
  });

  it('accepts title exactly at the 120-character limit', () => {
    const title = 'a'.repeat(120);
    expect(validateTitle(title).valid).toBe(true);
  });

  it('rejects title containing angle brackets', () => {
    const result = validateTitle('Buy <script> tags');
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Title contains invalid characters');
  });

  it('rejects title containing curly braces', () => {
    expect(validateTitle('Do {something}').valid).toBe(false);
  });

  it('can return multiple errors at once', () => {
    const result = validateTitle('<' + 'x'.repeat(200) + '>');
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(2);
  });
});

describe('isValidPriority', () => {
  it('returns true for "low"', () => {
    expect(isValidPriority('low')).toBe(true);
  });

  it('returns true for "medium"', () => {
    expect(isValidPriority('medium')).toBe(true);
  });

  it('returns true for "high"', () => {
    expect(isValidPriority('high')).toBe(true);
  });

  it('returns false for unknown values', () => {
    expect(isValidPriority('urgent')).toBe(false);
  });

  it('returns false for empty string', () => {
    expect(isValidPriority('')).toBe(false);
  });

  it('is case-sensitive', () => {
    expect(isValidPriority('High')).toBe(false);
    expect(isValidPriority('LOW')).toBe(false);
  });
});

describe('sanitizeInput', () => {
  it('trims leading and trailing whitespace', () => {
    expect(sanitizeInput('  hello  ')).toBe('hello');
  });

  it('collapses multiple spaces into one', () => {
    expect(sanitizeInput('hello    world')).toBe('hello world');
  });

  it('handles tabs and newlines', () => {
    expect(sanitizeInput('hello\t\n  world')).toBe('hello world');
  });

  it('returns empty string for whitespace-only input', () => {
    expect(sanitizeInput('   ')).toBe('');
  });

  it('leaves clean input unchanged', () => {
    expect(sanitizeInput('hello world')).toBe('hello world');
  });
});

describe('validateNewTodo', () => {
  it('passes for valid title and priority', () => {
    const result = validateNewTodo('Learn testing', 'high');
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('fails for empty title', () => {
    const result = validateNewTodo('', 'medium');
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Title cannot be empty');
  });

  it('fails for invalid priority', () => {
    const result = validateNewTodo('Valid title', 'urgent');
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toMatch(/Invalid priority/);
  });

  it('accumulates errors from both title and priority', () => {
    const result = validateNewTodo('', 'nope');
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(2);
  });
});
