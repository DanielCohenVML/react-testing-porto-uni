import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AddTodoForm } from './AddTodoForm';

// This test crosses several pieces — controlled input, controlled select,
// form submission, state reset. It mirrors how a real user fills in the form,
// so it sits one rung up the pyramid from a pure unit test.

describe('<AddTodoForm /> (integration)', () => {
  it('lets the user type a title, pick a priority, submit, and reset', async () => {
    const onAdd = vi.fn();
    const user = userEvent.setup();
    render(<AddTodoForm onAdd={onAdd} />);

    const input = screen.getByLabelText('Todo title');
    const select = screen.getByLabelText('Priority');
    const submit = screen.getByRole('button', { name: /add/i });

    await user.type(input, 'Buy bread');
    await user.selectOptions(select, 'high');
    await user.click(submit);

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith('Buy bread', 'high');

    // After submission the form should be cleared and back to default priority.
    expect(input).toHaveValue('');
    expect(select).toHaveValue('medium');
  });

  it('disables the submit button when the title is empty', () => {
    render(<AddTodoForm onAdd={vi.fn()} />);
    expect(screen.getByRole('button', { name: /add/i })).toBeDisabled();
  });

  it('does not submit when only whitespace is entered', async () => {
    const onAdd = vi.fn();
    const user = userEvent.setup();
    render(<AddTodoForm onAdd={onAdd} />);

    await user.type(screen.getByLabelText('Todo title'), '   ');
    // Button stays disabled because we trim — try submitting via Enter anyway.
    await user.keyboard('{Enter}');

    expect(onAdd).not.toHaveBeenCalled();
  });
});
