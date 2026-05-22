import type { Todo } from '../types';

/**
 * Case-insensitive search over todo titles. Returns todos whose titles
 * contain the query as a substring.
 */
export function searchTodos(todos: Todo[], query: string): Todo[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [...todos];
  return todos.filter((t) => t.title.toLowerCase().includes(trimmed));
}

/**
 * Highlight matching text by wrapping it with markers.
 * Returns segments: { text, highlighted } pairs for rendering.
 */
export interface TextSegment {
  text: string;
  highlighted: boolean;
}

export function highlightMatch(text: string, query: string): TextSegment[] {
  const trimmed = query.trim();
  if (!trimmed) return [{ text, highlighted: false }];

  const lowerText = text.toLowerCase();
  const lowerQuery = trimmed.toLowerCase();
  const segments: TextSegment[] = [];
  let lastIndex = 0;

  let index = lowerText.indexOf(lowerQuery, lastIndex);
  while (index !== -1) {
    if (index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, index), highlighted: false });
    }
    segments.push({ text: text.slice(index, index + trimmed.length), highlighted: true });
    lastIndex = index + trimmed.length;
    index = lowerText.indexOf(lowerQuery, lastIndex);
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), highlighted: false });
  }

  return segments;
}
