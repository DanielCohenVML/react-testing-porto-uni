import type { Priority } from '../types';

const VALID_PRIORITIES: Priority[] = ['low', 'medium', 'high'];
const MAX_TITLE_LENGTH = 120;
const MIN_TITLE_LENGTH = 1;

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validate a todo title. Returns an object with `valid` and `errors`.
 */
export function validateTitle(title: string): ValidationResult {
  const errors: string[] = [];
  const trimmed = title.trim();

  if (trimmed.length < MIN_TITLE_LENGTH) {
    errors.push('Title cannot be empty');
  }
  if (trimmed.length > MAX_TITLE_LENGTH) {
    errors.push(`Title must be ${MAX_TITLE_LENGTH} characters or fewer`);
  }
  if (/[<>{}]/.test(trimmed)) {
    errors.push('Title contains invalid characters');
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Check whether a string is a valid Priority value.
 */
export function isValidPriority(value: string): value is Priority {
  return VALID_PRIORITIES.includes(value as Priority);
}

/**
 * Sanitize user input by trimming and collapsing multiple spaces.
 */
export function sanitizeInput(input: string): string {
  return input.trim().replace(/\s+/g, ' ');
}

/**
 * Validate the entire new-todo payload before sending to the API.
 */
export function validateNewTodo(title: string, priority: string): ValidationResult {
  const titleResult = validateTitle(title);
  const errors = [...titleResult.errors];

  if (!isValidPriority(priority)) {
    errors.push(`Invalid priority: "${priority}"`);
  }

  return { valid: errors.length === 0, errors };
}
