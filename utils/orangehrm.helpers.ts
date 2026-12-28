
import { Page, expect } from '@playwright/test';

export async function selectDropdown(
  page: Page,
  label: string,
  option: string
): Promise<void> {

  const field = page.locator('.oxd-input-group').filter({
    has: page.getByText(label, { exact: true }),
  });

  await field.locator('.oxd-select-text').click();

  const dropdownOption = field
    .locator('.oxd-select-dropdown')
    .getByText(option, { exact: true });

  await expect(dropdownOption).toBeVisible();

  await dropdownOption.click();

  await expect(
    field.locator('.oxd-select-text-input')
  ).toHaveText(option);

}


export async function selectAutocomplete(
  page: Page,
  label: string,
  searchText: string,
  option?: string
): Promise<string> {

  const field = page.locator('.oxd-input-group').filter({
    has: page.getByText(label, { exact: true }),
  });

  const input = field.getByRole('textbox');

  await input.fill(searchText);

  const suggestions = field
    .locator('.oxd-autocomplete-option')
    .filter({ hasNotText: /Searching|No Records Found/i });

  const suggestion = option
    ? suggestions.filter({
        has: page.getByText(option, { exact: true }),
      })
    : suggestions.first();

  await expect(suggestion).toBeVisible({
    timeout: 15000,
  });

  const selectedName = (await suggestion.innerText()).trim();

  await suggestion.click();

  await expect(input).toHaveValue(selectedName);

  return selectedName;

}
