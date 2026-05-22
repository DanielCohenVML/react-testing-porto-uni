import { test, expect } from '@playwright/test';

// These are E2E tests. No mocks: a real browser drives a real build of the
// app, hitting the same in-memory API that runs during `npm run dev`. We're
// testing the *system*, not the components.

test.describe('Todo app — full user journey', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for the app to fully load — the welcome todo should appear.
    await expect(page.getByRole('heading', { name: 'Testing Demo' })).toBeVisible();
    await expect(page.getByText('Welcome — try editing me')).toBeVisible();
  });

  test('page title and header are correct', async ({ page }) => {
    await expect(page).toHaveTitle('React Testing Demo');
    await expect(
      page.getByText('A small Todo app used to demonstrate unit, integration, and E2E tests.')
    ).toBeVisible();
  });

  test('the initial todo is displayed with correct structure', async ({ page }) => {
    const items = page.getByRole('listitem');
    await expect(items).toHaveCount(1);
    await expect(items.first()).toContainText('Welcome — try editing me');
    await expect(items.first()).toContainText('medium');
  });

  test('a user can add a new high-priority todo', async ({ page }) => {
    await page.getByLabel('Todo title').fill('Run E2E tests');
    await page.getByLabel('Priority').selectOption('high');
    await page.getByRole('button', { name: 'Add' }).click();

    // High-priority should sort to the top.
    const items = page.getByRole('listitem');
    await expect(items).toHaveCount(2);
    await expect(items.first()).toContainText('Run E2E tests');
    await expect(items.first()).toContainText('high');
  });

  test('the Add button is disabled when the title field is empty', async ({ page }) => {
    const addButton = page.getByRole('button', { name: 'Add' });
    await expect(addButton).toBeDisabled();

    await page.getByLabel('Todo title').fill('Something');
    await expect(addButton).toBeEnabled();
  });

  test('form resets after adding a todo', async ({ page }) => {
    await page.getByLabel('Todo title').fill('New task');
    await page.getByLabel('Priority').selectOption('low');
    await page.getByRole('button', { name: 'Add' }).click();

    // The input should be cleared and priority reset to medium.
    await expect(page.getByLabel('Todo title')).toHaveValue('');
    await expect(page.getByLabel('Priority')).toHaveValue('medium');
  });

  test('a user can mark a todo as complete and incomplete', async ({ page }) => {
    const completeCheckbox = page.getByRole('checkbox', {
      name: /mark "Welcome — try editing me" as complete/i,
    });
    await expect(completeCheckbox).not.toBeChecked();

    // Complete it.
    await completeCheckbox.check();

    // After toggling, the aria-label changes — re-query for the new label.
    const incompleteCheckbox = page.getByRole('checkbox', {
      name: /mark "Welcome — try editing me" as incomplete/i,
    });
    await expect(incompleteCheckbox).toBeChecked();

    // Toggle it back.
    await incompleteCheckbox.uncheck();
    await expect(
      page.getByRole('checkbox', { name: /mark "Welcome — try editing me" as complete/i })
    ).not.toBeChecked();
  });

  test('a user can delete a todo via the confirmation dialog', async ({ page }) => {
    // Click the delete button — a confirm dialog should appear.
    await page
      .getByRole('button', { name: /delete "Welcome — try editing me"/i })
      .click();

    // The confirmation dialog should be visible.
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Delete "Welcome — try editing me"');

    // Confirm the deletion — use exact match to avoid hitting the todo's delete button.
    await page.getByRole('button', { name: 'Delete', exact: true }).click();

    // The todo and dialog should be gone.
    await expect(page.getByText('Welcome — try editing me')).toHaveCount(0);
    await expect(dialog).not.toBeVisible();
  });

  test('a user can cancel deletion via the confirmation dialog', async ({ page }) => {
    await page
      .getByRole('button', { name: /delete "Welcome — try editing me"/i })
      .click();

    await expect(page.getByRole('dialog')).toBeVisible();

    // Cancel — the todo should remain.
    await page.getByRole('button', { name: 'Keep' }).click();

    await expect(page.getByRole('dialog')).not.toBeVisible();
    await expect(page.getByText('Welcome — try editing me')).toBeVisible();
  });

  test('filter tabs work: all / active / completed', async ({ page }) => {
    // Add a second todo and complete it.
    await page.getByLabel('Todo title').fill('Second item');
    await page.getByRole('button', { name: 'Add' }).click();
    await expect(page.getByRole('listitem')).toHaveCount(2);

    await page
      .getByRole('checkbox', { name: /mark "Second item" as complete/i })
      .check();

    // "Active" filter — only the welcome todo (uncompleted) should show.
    await page.getByRole('tab', { name: 'active' }).click();
    await expect(page.getByRole('listitem')).toHaveCount(1);
    await expect(page.getByText('Welcome — try editing me')).toBeVisible();
    await expect(page.getByText('Second item')).toHaveCount(0);

    // "Completed" filter — only the completed todo should show.
    await page.getByRole('tab', { name: 'completed' }).click();
    await expect(page.getByRole('listitem')).toHaveCount(1);
    await expect(page.getByText('Second item')).toBeVisible();
    await expect(page.getByText('Welcome — try editing me')).toHaveCount(0);

    // "All" filter — both should show.
    await page.getByRole('tab', { name: 'all' }).click();
    await expect(page.getByRole('listitem')).toHaveCount(2);
  });

  test('the empty state appears when no todos match the filter', async ({ page }) => {
    // The welcome todo is incomplete, so "completed" should be empty.
    await page.getByRole('tab', { name: 'completed' }).click();
    await expect(page.getByText(/nothing here yet/i)).toBeVisible();
  });

  test('the stats panel shows correct values', async ({ page }) => {
    // With 1 initial todo: total=1, active=1, done=0.
    const stats = page.getByLabel('Todo statistics');
    await expect(stats).toBeVisible();

    // Add a second and complete it so stats update.
    await page.getByLabel('Todo title').fill('Stats check');
    await page.getByLabel('Priority').selectOption('high');
    await page.getByRole('button', { name: 'Add' }).click();

    await page
      .getByRole('checkbox', { name: /mark "Stats check" as complete/i })
      .check();

    // Now total=2, active=1, done=1, 50.0%.
    await expect(stats).toContainText('50.0%');
  });

  test('the items-left footer updates correctly', async ({ page }) => {
    // 1 active item initially.
    await expect(page.getByText('1 item left')).toBeVisible();

    // Add another todo — now 2 items left.
    await page.getByLabel('Todo title').fill('Extra');
    await page.getByRole('button', { name: 'Add' }).click();
    await expect(page.getByText('2 items left')).toBeVisible();

    // Complete one — back to 1 item left.
    await page.getByRole('checkbox', { name: /mark "Extra" as complete/i }).check();
    await expect(page.getByText('1 item left')).toBeVisible();
  });

  test('the search bar filters todos by title', async ({ page }) => {
    // Add a couple more todos.
    await page.getByLabel('Todo title').fill('Learn Playwright');
    await page.getByRole('button', { name: 'Add' }).click();
    await page.getByLabel('Todo title').fill('Buy groceries');
    await page.getByRole('button', { name: 'Add' }).click();

    await expect(page.getByRole('listitem')).toHaveCount(3);

    // Search for "buy" — only one should match.
    await page.getByLabel('Search todos').fill('buy');

    // Wait for debounce — the list should narrow to 1.
    await expect(page.getByRole('listitem')).toHaveCount(1);
    await expect(page.getByText('Buy groceries')).toBeVisible();

    // Clear the search — all should reappear.
    await page.getByLabel('Clear search').click();
    await expect(page.getByRole('listitem')).toHaveCount(3);
  });

  test('full user journey: add, search, complete, filter, delete', async ({ page }) => {
    // 1. Add multiple todos.
    const todosToAdd = [
      { title: 'Write documentation', priority: 'low' },
      { title: 'Fix critical bug', priority: 'high' },
      { title: 'Review pull request', priority: 'medium' },
    ];

    for (const { title, priority } of todosToAdd) {
      await page.getByLabel('Todo title').fill(title);
      await page.getByLabel('Priority').selectOption(priority);
      await page.getByRole('button', { name: 'Add' }).click();
    }

    await expect(page.getByRole('listitem')).toHaveCount(4); // 3 new + 1 welcome

    // 2. Verify sorting — "Fix critical bug" (high) should be first.
    const items = page.getByRole('listitem');
    await expect(items.first()).toContainText('Fix critical bug');

    // 3. Search for "review".
    await page.getByLabel('Search todos').fill('review');
    await expect(page.getByRole('listitem')).toHaveCount(1);
    await expect(page.getByText('Review pull request')).toBeVisible();

    // 4. Clear search.
    await page.getByLabel('Clear search').click();
    await expect(page.getByRole('listitem')).toHaveCount(4);

    // 5. Complete "Fix critical bug".
    await page
      .getByRole('checkbox', { name: /mark "Fix critical bug" as complete/i })
      .check();

    // 6. Filter to active.
    await page.getByRole('tab', { name: 'active' }).click();
    await expect(page.getByText('Fix critical bug')).toHaveCount(0);
    await expect(page.getByRole('listitem')).toHaveCount(3);

    // 7. Switch to all and delete "Write documentation" via confirm dialog.
    await page.getByRole('tab', { name: 'all' }).click();
    await page
      .getByRole('button', { name: /delete "Write documentation"/i })
      .click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(page.getByText('Write documentation')).toHaveCount(0);
    await expect(page.getByRole('listitem')).toHaveCount(3);
  });
});
