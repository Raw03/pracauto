
import { test } from '../../fixtures/test.fixture';
import { randomUUID } from 'node:crypto';

test('Create Admin user and verify search result',
  async ({ loginPage, adminPage }) => {

    const adminUsername = process.env.HRM_USER;
    const adminPassword = process.env.HRM_PASS;

    if (!adminUsername || !adminPassword) {
      throw new Error('Missing OrangeHRM credentials');
    }

    const username =
      `qa_admin_${Date.now()}_${randomUUID().slice(0, 6)}`;

    const password = `QaTest@${randomUUID().slice(0, 8)}`;

    await test.step('Login as Admin', async () => {

      await loginPage.goto();

      await loginPage.login(
        adminUsername,
        adminPassword
      );

    });

    await test.step('Navigate to Add User form', async () => {

      await adminPage.navigateToAdmin();

      await adminPage.openAddUserForm();

    });

    await test.step('Create new Admin user', async () => {

      const employeeName =
        await adminPage.createAdminUser(username, password);

      console.log(`Selected employee: ${employeeName}`);
      console.log(`Created username: ${username}`);

    });

    await test.step('Search for newly created user', async () => {

      await adminPage.searchUser(username);

    });

    await test.step('Verify newly created user', async () => {

      await adminPage.verifyUser(username);

    });

});
