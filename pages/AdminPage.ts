
import { Page, Locator, expect } from '@playwright/test';

import {
  selectDropdown,
  selectAutocomplete,
} from '../utils/orangehrm.helpers';

export class AdminPage {

  readonly page: Page;
  readonly adminMenu: Locator;
  readonly addButton: Locator;
  readonly addUserHeading: Locator;
  readonly saveButton: Locator;
  readonly searchButton: Locator;
  readonly systemUsersHeading: Locator;

  constructor(page: Page) {

    this.page = page;

    this.adminMenu = page.getByRole('link', {
      name: 'Admin',
      exact: true,
    });

    this.addButton = page.getByRole('button', {
      name: /Add$/,
    });

    this.addUserHeading = page.getByRole('heading', {
      name: 'Add User',
      exact: true,
    });

    this.saveButton = page.getByRole('button', {
      name: 'Save',
      exact: true,
    });

    this.searchButton = page.getByRole('button', {
      name: 'Search',
      exact: true,
    });

    this.systemUsersHeading = page.getByRole('heading', {
      name: 'System Users',
      exact: true,
    });

  }

  private inputByLabel(label: string): Locator {

    return this.page.locator('.oxd-input-group')
      .filter({
        has: this.page.getByText(label, {
          exact: true,
        }),
      })
      .locator('input');

  }

  async navigateToAdmin(): Promise<void> {

    await this.adminMenu.click();

    await expect(this.systemUsersHeading).toBeVisible();

  }

  async openAddUserForm(): Promise<void> {

    await this.addButton.click();

    await expect(this.addUserHeading).toBeVisible();

  }

  async createAdminUser(
    username: string,
    password: string
  ): Promise<string> {

    await selectDropdown(
      this.page,
      'User Role',
      'Admin'
    );

    const employeeName = await selectAutocomplete(
      this.page,
      'Employee Name',
      'a'
    );

    await selectDropdown(
      this.page,
      'Status',
      'Enabled'
    );

    await this.inputByLabel('Username').fill(username);

    await this.inputByLabel('Password').fill(password);

    await this.inputByLabel('Confirm Password').fill(password);

    await this.saveButton.click();

    await expect(this.systemUsersHeading).toBeVisible({
      timeout: 30000,
    });

    return employeeName;

  }

  async searchUser(username: string): Promise<void> {

    await this.inputByLabel('Username').fill(username);

    await this.searchButton.click();

  }

  async verifyUser(username: string): Promise<void> {

    const userRow = this.page
      .locator('.oxd-table-card')
      .filter({
        has: this.page.getByText(username, {
          exact: true,
        }),
      });

    await expect(userRow).toHaveCount(1);

    await expect(userRow).toBeVisible();

    await expect(
      userRow.getByText('Admin', { exact: true })
    ).toBeVisible();

    await expect(
      userRow.getByText('Enabled', { exact: true })
    ).toBeVisible();

  }

}
