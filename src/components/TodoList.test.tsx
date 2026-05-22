import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../test/setup';
import { errorHandlers } from '../test/handlers';
import { TodoList } from './TodoList';

// This is an INTEGRATION test. We render TodoList — which internally renders
// AddTodoForm, TodoItem, SearchBar, TodoStats, ConfirmDialog, and uses the real
// useTodos hook with a real (mocked) network. We don't mock our own modules: we
// mock the boundary (HTTP) and let everything below it run for real.

describe('<TodoList /> (integration)', () => {
  it('loads seeded todos from the API and shows them sorted by priority', async () => {
    render(<TodoList />);

    // Loading state first — assert it appears so we know the spinner works.
    expect(screen.getByRole('status')).toHaveTextContent(/loading/i);

    // Then the seeded data resolves and renders. findBy* waits for it.
    const list = await screen.findByRole('list', { name: /todos/i });
    const items = within(list).getAllByRole('listitem');

    expect(items).toHaveLength(2);
    // High-priority "Write the slides" should be first thanks to sortByPriority.
    expect(items[0]).toHaveTextContent('Write the slides');
    expect(items[1]).toHaveTextContent('Pick a venue');
  });

  it('adds a new todo when the user fills the form and submits', async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    await screen.findByRole('list', { name: /todos/i });

    await user.type(screen.getByLabelText('Todo title'), 'Rehearse the demo');
    await user.selectOptions(screen.getByLabelText('Priority'), 'high');
    await user.click(screen.getByRole('button', { name: /add/i }));

    expect(await screen.findByText('Rehearse the demo')).toBeInTheDocument();
  });

  it('filters down to active todos when the Active tab is selected', async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    await screen.findByRole('list', { name: /todos/i });

    await user.click(screen.getByRole('tab', { name: /active/i }));

    expect(screen.getByText('Write the slides')).toBeInTheDocument();
    expect(screen.queryByText('Pick a venue')).not.toBeInTheDocument();
  });

  it('toggles a todo when its checkbox is clicked', async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    await screen.findByRole('list', { name: /todos/i });

    const checkbox = screen.getByRole('checkbox', {
      name: /mark "Write the slides" as complete/i,
    });
    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);

    expect(
      screen.getByRole('checkbox', { name: /mark "Write the slides" as incomplete/i })
    ).toBeChecked();
  });

  it('shows a confirmation dialog when delete is clicked and removes on confirm', async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    await screen.findByRole('list', { name: /todos/i });

    // Click the delete button — a confirm dialog should appear.
    await user.click(
      screen.getByRole('button', { name: /delete "Pick a venue"/i })
    );

    // The confirm dialog should be visible.
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveTextContent(/delete "Pick a venue"/i);

    // Confirm deletion.
    await user.click(screen.getByText('Delete'));

    expect(screen.queryByText('Pick a venue')).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('cancels deletion when the Keep button is clicked in the confirm dialog', async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    await screen.findByRole('list', { name: /todos/i });

    await user.click(
      screen.getByRole('button', { name: /delete "Pick a venue"/i })
    );

    // Click "Keep" to cancel.
    await user.click(screen.getByText('Keep'));

    // The todo should still be present.
    expect(screen.getByText('Pick a venue')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the stats panel with correct counts', async () => {
    render(<TodoList />);

    await screen.findByRole('list', { name: /todos/i });

    const statsPanel = screen.getByLabelText('Todo statistics');
    expect(statsPanel).toBeInTheDocument();
    // 2 total todos in the seed data
    expect(within(statsPanel).getByText('2')).toBeInTheDocument();
  });

  it('shows an error message when the API fails', async () => {
    // Per-test override: replace the default GET handler with a 500.
    server.use(...errorHandlers);

    render(<TodoList />);

    expect(await screen.findByRole('alert')).toHaveTextContent(/something went wrong/i);
  });

  it('shows the empty state once all todos are removed', async () => {
    // Per-test override: start with no seeded data.
    server.use(http.get('/api/todos', () => HttpResponse.json([])));

    render(<TodoList />);

    expect(await screen.findByText(/nothing here yet/i)).toBeInTheDocument();
  });

  it('shows the search bar', async () => {
    render(<TodoList />);

    await screen.findByRole('list', { name: /todos/i });
    expect(screen.getByLabelText('Search todos')).toBeInTheDocument();
  });

  it('displays the items-left footer', async () => {
    render(<TodoList />);

    await screen.findByRole('list', { name: /todos/i });
    // seed-1 is active, seed-2 is completed → 1 item left
    expect(screen.getByText('1 item left')).toBeInTheDocument();
  });
});
