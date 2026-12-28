import { randomUUID } from 'node:crypto';

import { test } from '../../fixtures/test.fixture';

test('Create Claim and verify it in Employee Claims', async ({
  loginPage,
  claimPage,
}) => {
  const adminUsername = process.env.HRM_USER;
  const adminPassword = process.env.HRM_PASS;

  if (!adminUsername || !adminPassword) {
    throw new Error('Missing OrangeHRM credentials');
  }

  const claim = {
    employeeName: 'FName Mname LName',
    event: 'Medical Reimbursement',
    currency: 'Indian Rupee',
    remarks: `Playwright claim ${randomUUID()}`,
  };

  await test.step('Login as Admin', async () => {
    await loginPage.goto();
    await loginPage.login(adminUsername, adminPassword);
  });

  await test.step('Open the Assign Claim form', async () => {
    await claimPage.navigateToClaim();
    await claimPage.openAssignClaimForm();
  });

  await test.step('Create a uniquely identifiable claim', async () => {
    await claimPage.createClaim(claim);
  });

  await test.step('Search for and verify the created claim', async () => {
    await claimPage.navigateToClaim();
    await claimPage.searchClaim(claim.employeeName);
    await claimPage.verifyClaim(claim);
  });
});
