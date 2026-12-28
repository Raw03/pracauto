
import { Page, Locator, expect } from '@playwright/test';

import {
  selectDropdown,
  selectAutocomplete,
} from '../utils/orangehrm.helpers';

type CandidateData = {
  firstName: string;
  middleName: string;
  lastName: string;
  vacancy: string;
  email: string;
  contactNumber: string;
};

export class RecruitmentPage {

  readonly page: Page;
  readonly recruitmentMenu: Locator;
  readonly addButton: Locator;
  readonly addCandidateHeading: Locator;
  readonly firstNameInput: Locator;
  readonly middleNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly saveButton: Locator;
  readonly searchButton: Locator;
  readonly candidatesHeading: Locator;

  constructor(page: Page) {

    this.page = page;

    this.recruitmentMenu = page.getByRole('link', {
      name: 'Recruitment',
      exact: true,
    });

    this.addButton = page.getByRole('button', {
      name: /Add$/,
    });

    this.addCandidateHeading = page.getByRole('heading', {
      name: 'Add Candidate',
      exact: true,
    });

    this.firstNameInput = page.getByRole('textbox', {
      name: 'First Name',
    });

    this.middleNameInput = page.getByRole('textbox', {
      name: 'Middle Name',
    });

    this.lastNameInput = page.getByRole('textbox', {
      name: 'Last Name',
    });

    this.saveButton = page.getByRole('button', {
      name: 'Save',
      exact: true,
    });

    this.searchButton = page.getByRole('button', {
      name: 'Search',
      exact: true,
    });

    this.candidatesHeading = page.getByRole('heading', {
      name: 'Candidates',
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

  async navigateToRecruitment(): Promise<void> {

    await this.recruitmentMenu.click();

    await expect(this.candidatesHeading).toBeVisible();

  }

  async openAddCandidateForm(): Promise<void> {

    await this.addButton.click();

    await expect(this.addCandidateHeading).toBeVisible();

  }

  async createCandidate(data: CandidateData): Promise<void> {

    await this.firstNameInput.fill(data.firstName);

    await this.middleNameInput.fill(data.middleName);

    await this.lastNameInput.fill(data.lastName);

    await selectDropdown(
      this.page,
      'Vacancy',
      data.vacancy
    );

    await this.inputByLabel('Email').fill(data.email);

    await this.inputByLabel('Contact Number')
      .fill(data.contactNumber);

    await this.saveButton.click();

    await expect(this.page).toHaveURL(
      /\/recruitment\/addCandidate\/\d+/,
      { timeout: 30000 }
    );

  }

  async searchCandidate(
    searchText: string,
    fullName: string
  ): Promise<void> {

    await selectAutocomplete(
      this.page,
      'Candidate Name',
      searchText,
      fullName
    );

    await this.searchButton.click();

  }

  async verifyCandidate(
    fullName: string,
    vacancy: string
  ): Promise<void> {

    const candidateRow = this.page
      .locator('.oxd-table-card')
      .filter({
        has: this.page.getByText(fullName, {
          exact: true,
        }),
      });

    await expect(candidateRow).toHaveCount(1);

    await expect(candidateRow).toBeVisible();

    await expect(
      candidateRow.getByText(vacancy, {
        exact: true,
      })
    ).toBeVisible();

  }

}
