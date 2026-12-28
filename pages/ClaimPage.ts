import { Page, Locator, expect } from '@playwright/test';

import {
  selectAutocomplete,
  selectDropdown,
} from '../utils/orangehrm.helpers';

type ClaimData = {
  employeeName: string;
  event: string;
  currency: string;
  remarks: string;
};

export class ClaimPage {

  readonly page: Page;
  readonly claimMenu: Locator;
  readonly employeeClaimsHeading: Locator;
  readonly assignClaimButton: Locator;
  readonly createClaimHeading: Locator;
  readonly remarksInput: Locator;
  readonly createButton: Locator;
  readonly searchButton: Locator;

  constructor(page: Page) {

    this.page = page;

    this.claimMenu = page.getByRole('link', {
      name: 'Claim',
      exact: true,
    });

    this.employeeClaimsHeading = page.getByRole('heading', {
      name: 'Employee Claims',
      exact: true,
    });

    this.assignClaimButton = page.getByRole('button', {
      name: /Assign Claim$/,
    });

    this.createClaimHeading = page.getByRole('heading', {
      name: 'Create Claim Request',
      exact: true,
    });

    this.remarksInput = page.locator('.oxd-input-group')
      .filter({
        has: page.getByText('Remarks', {
          exact: true,
        }),
      })
      .locator('textarea');

    this.createButton = page.getByRole('button', {
      name: 'Create',
      exact: true,
    });

    this.searchButton = page.getByRole('button', {
      name: 'Search',
      exact: true,
    });

  }

  async navigateToClaim(): Promise<void> {

    await this.claimMenu.click();

    await expect(this.employeeClaimsHeading).toBeVisible();

  }

  async openAssignClaimForm(): Promise<void> {

    await this.assignClaimButton.click();

    await expect(this.createClaimHeading).toBeVisible();

  }

  async createClaim(data: ClaimData): Promise<void> {

    await selectAutocomplete(
      this.page,
      'Employee Name',
      data.employeeName,
      data.employeeName
    );

    await selectDropdown(
      this.page,
      'Event',
      data.event
    );

    await selectDropdown(
      this.page,
      'Currency',
      data.currency
    );

    await this.remarksInput.fill(data.remarks);

    await this.createButton.click();

  }

  async searchClaim(employeeName: string): Promise<void> {

    await selectAutocomplete(
      this.page,
      'Employee Name',
      employeeName,
      employeeName
    );

    await this.searchButton.click();

  }

  async verifyClaim(data: ClaimData): Promise<void> {

    const claimRow = this.page
      .locator('.oxd-table-card')
      .filter({
        hasText: data.remarks.slice(0, 24),
      });

    await expect(claimRow).toHaveCount(1);

    await claimRow.getByText('Show More', {
      exact: true,
    }).click();

    await expect(
      claimRow.getByText(data.remarks, {
        exact: true,
      })
    ).toBeVisible();

    await expect(claimRow).toBeVisible();

    await expect(
      claimRow.getByText(data.event, {
        exact: true,
      })
    ).toBeVisible();

    await expect(
      claimRow.getByText(data.currency, {
        exact: true,
      })
    ).toBeVisible();

    await expect(
      claimRow.getByText('Initiated', {
        exact: true,
      })
    ).toBeVisible();

  }

}
