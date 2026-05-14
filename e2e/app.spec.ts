import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => indexedDB.deleteDatabase('manage-me-db'));
  await page.goto('/');
});

test('should perform full project/story/task workflow', async ({ page }) => {
  const projectName = 'Projekt E2E';
  const projectDescription = 'Opis e2e projektu';
  const storyName = 'Historyjka E2E';
  const storyDescription = 'Opis e2e historyjki';
  const taskName = 'Zadanie E2E';
  const taskDescription = 'Opis e2e zadania';

  await expect(page.getByRole('heading', { name: 'Logowanie' })).toBeVisible();
  await page.getByPlaceholder('np. Jan').fill('Jan');
  await page.getByPlaceholder('password').fill('password');
  await page.getByRole('button', { name: 'Zaloguj się' }).click();

  await expect(page.getByRole('heading', { name: 'Projekt Web' })).toBeVisible();

  const projectSection = page.locator('section', { hasText: 'Dodaj projekt' });
  await projectSection.getByPlaceholder('Nazwa projektu').fill(projectName);
  await projectSection.getByPlaceholder('Opis').fill(projectDescription);
  await projectSection.getByRole('button', { name: 'Dodaj projekt' }).click();

  const activeProjectSelect = page.locator('select').first();
  await activeProjectSelect.selectOption({ label: projectName });

  const storySection = page.locator('section', { hasText: 'Dodaj historyjkę' });
  await storySection.getByPlaceholder('Nazwa historyjki').fill(storyName);
  await storySection.getByPlaceholder('Opis').fill(storyDescription);
  await storySection.getByRole('button', { name: 'Dodaj historyjkę' }).click();

  const storyCard = page.locator('section', { hasText: 'Historyjki' }).locator('div.border').filter({ hasText: storyName }).first();
  await expect(storyCard).toContainText(storyName);
  await expect(storyCard).toContainText('todo');

  const taskSection = page.locator('section', { hasText: 'Dodaj zadanie' });
  await taskSection.locator('select').first().selectOption({ label: storyName });
  await taskSection.getByPlaceholder('Nazwa zadania').fill(taskName);
  await taskSection.getByPlaceholder('Opis').fill(taskDescription);
  await taskSection.getByRole('button', { name: 'Dodaj zadanie' }).click();

  let taskCard = page.locator('section', { hasText: 'Zadania' }).locator('div.border').filter({ hasText: taskName }).first();
  await expect(taskCard).toContainText(taskName);
  await expect(taskCard).toContainText('todo');

  await taskCard.locator('select').first().selectOption({ label: 'Anna Nowak' });
  await expect(taskCard).toContainText('doing');

  await taskCard.getByRole('button', { name: 'Zakończ' }).click();
  await expect(taskCard).toContainText('done');

  await taskCard.getByRole('button', { name: 'Edytuj' }).click();
  const taskEditForm = page.locator('section', { hasText: 'Zadania' }).locator('form').first();
  await expect(taskEditForm).toBeVisible();
  await taskEditForm.locator('input[placeholder="Nazwa"]').fill('Zadanie E2E z edycją');
  await taskEditForm.locator('textarea[placeholder="Opis"]').fill('Nowy opis zadania');
  await taskEditForm.locator('input[type="number"]').fill('8');
  await taskEditForm.locator('button', { hasText: 'Zapisz' }).click();

  taskCard = page.locator('section', { hasText: 'Zadania' }).locator('div.border').filter({ hasText: 'Zadanie E2E z edycją' }).first();
  await expect(taskCard).toContainText('Zadanie E2E z edycją');
  await expect(taskCard).toContainText('8h');

  await storyCard.getByRole('button', { name: 'Edytuj' }).click();
  const storyEditForm = page.locator('section', { hasText: 'Historyjki' }).locator('form').first();
  await expect(storyEditForm).toBeVisible();
  await storyEditForm.locator('input[placeholder="Nazwa"]').fill('Historyjka E2E zmieniona');
  await storyEditForm.locator('textarea[placeholder="Opis"]').fill('Nowy opis historyjki');
  await storyEditForm.locator('button', { hasText: 'Zapisz' }).click();

  const updatedStoryCard = page.locator('section', { hasText: 'Historyjki' }).locator('div.border').filter({ hasText: 'Historyjka E2E zmieniona' }).first();
  await expect(updatedStoryCard).toContainText('Historyjka E2E zmieniona');

  const projectCard = page.locator('section', { hasText: 'Lista projektów' }).locator('li').filter({ hasText: projectName }).first();
  await projectCard.getByRole('button', { name: 'Edytuj' }).click();
  const projectEditForm = page.locator('section', { hasText: 'Lista projektów' }).locator('form').first();
  await expect(projectEditForm).toBeVisible();
  await projectEditForm.locator('input[placeholder="Nazwa"]').fill('Projekt E2E zmieniony');
  await projectEditForm.locator('textarea[placeholder="Opis"]').fill('Nowy opis projektu');
  await projectEditForm.locator('button', { hasText: 'Zapisz' }).click();

  const updatedProjectCard = page.locator('section', { hasText: 'Lista projektów' }).locator('li').filter({ hasText: 'Projekt E2E zmieniony' }).first();
  await expect(updatedProjectCard).toContainText('Projekt E2E zmieniony');

  await taskCard.getByRole('button', { name: 'Usuń' }).click();
  await expect(page.locator('div', { hasText: 'Zadanie E2E z edycją' })).toHaveCount(0);

  await updatedStoryCard.getByRole('button', { name: 'Usuń' }).click();
  await expect(page.locator('div', { hasText: 'Historyjka E2E zmieniona' })).toHaveCount(0);

  await updatedProjectCard.getByRole('button', { name: 'Usuń' }).click();
  await expect(page.locator('li', { hasText: 'Projekt E2E zmieniony' })).toHaveCount(0);
});
