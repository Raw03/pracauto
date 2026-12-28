
import { test as base } from '@playwright/test';

import { LoginPage } from '../pages/LoginPage';
import { AdminPage } from '../pages/AdminPage';
import { RecruitmentPage } from '../pages/RecruitmentPage';
import { ClaimPage } from '../pages/ClaimPage';

type MyFixtures = {
  loginPage: LoginPage;
  adminPage: AdminPage;
  recruitmentPage: RecruitmentPage;
  claimPage: ClaimPage;
};

export const test = base.extend<MyFixtures>({

  loginPage: async ({ page }, use) => {

    await use(new LoginPage(page));

  },

  adminPage: async ({ page }, use) => {

    await use(new AdminPage(page));

  },

  recruitmentPage: async ({ page }, use) => {

    await use(new RecruitmentPage(page));

  },

  claimPage: async ({ page }, use) => {

    await use(new ClaimPage(page));

  },

});

export { expect } from '@playwright/test';
