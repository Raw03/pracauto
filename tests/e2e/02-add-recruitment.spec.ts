
import { test } from '../../fixtures/test.fixture';
import { randomUUID } from 'node:crypto';

test('Create Recruitment candidate and verify search result',
  async ({ loginPage, recruitmentPage }) => {

    const adminUsername = process.env.HRM_USER;
    const adminPassword = process.env.HRM_PASS;

    if (!adminUsername || !adminPassword) {
      throw new Error('Missing OrangeHRM credentials');
    }

    const uniqueId =
      `${Date.now()}${randomUUID().slice(0, 6)}`;

    const candidate = {
      firstName: 'QA',
      middleName: 'Automation',
      lastName: `Candidate${uniqueId}`,
      vacancy: 'Payroll Administrator',
      email: `qa.${uniqueId}@example.com`,
      contactNumber: '22334455',
    };

    const fullName =
      `${candidate.firstName} ${candidate.middleName} ${candidate.lastName}`;

    await test.step('Login as Admin', async () => {

      await loginPage.goto();

      await loginPage.login(
        adminUsername,
        adminPassword
      );

    });

    await test.step('Navigate to Add Candidate form', async () => {

      await recruitmentPage.navigateToRecruitment();

      await recruitmentPage.openAddCandidateForm();

    });

    await test.step('Create new candidate', async () => {

      await recruitmentPage.createCandidate(candidate);

      console.log(`Created candidate: ${fullName}`);
      console.log(`Candidate email: ${candidate.email}`);

    });

    await test.step('Search for newly created candidate', async () => {

      await recruitmentPage.navigateToRecruitment();

      await recruitmentPage.searchCandidate(
        candidate.lastName,
        fullName
      );

    });

    await test.step('Verify newly created candidate', async () => {

      await recruitmentPage.verifyCandidate(
        fullName,
        candidate.vacancy
      );

    });

});
