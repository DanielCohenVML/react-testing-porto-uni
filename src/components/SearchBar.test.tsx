import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchBar } from './SearchBar';

// SearchBar uses a debounced useEffect. We test the debounce logic with
// fireEvent + fake timers (which avoids userEvent's internal timer conflicts)
// and the user interactions with real timers + a short debounce.

describe('<SearchBar />', () => {
  it('renders the search input', () => {
    render(<SearchBar onSearch={vi.fn()} />);
    expect(screen.getByLabelText('Search todos')).toBeInTheDocument();
  });

  it('calls onSearch after the debounce period (fake timers)', () => {
    vi.useFakeTimers();
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} debounceMs={200} />);

    const input = screen.getByLabelText('Search todos');
    fireEvent.change(input, { target: { value: 'buy' } });

    // Before debounce fires, onSearch should only have the initial '' call.
    expect(onSearch).not.toHaveBeenCalledWith('buy');

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(onSearch).toHaveBeenCalledWith('buy');

    vi.useRealTimers();
  });

  it('shows the clear button only when there is text', async () => {
    const user = userEvent.setup();
    render(<SearchBar onSearch={vi.fn()} debounceMs={0} />);

    expect(screen.queryByLabelText('Clear search')).not.toBeInTheDocument();

    await user.type(screen.getByLabelText('Search todos'), 'a');
    expect(screen.getByLabelText('Clear search')).toBeInTheDocument();
  });

  it('clears the input and calls onSearch with empty string on clear click', async () => {
    const onSearch = vi.fn();
    const user = userEvent.setup();
    render(<SearchBar onSearch={onSearch} debounceMs={0} />);

    await user.type(screen.getByLabelText('Search todos'), 'test');

    await waitFor(() => {
      expect(onSearch).toHaveBeenCalledWith('test');
    });

    await user.click(screen.getByLabelText('Clear search'));

    expect(screen.getByLabelText('Search todos')).toHaveValue('');
    expect(onSearch).toHaveBeenCalledWith('');
  });
});
