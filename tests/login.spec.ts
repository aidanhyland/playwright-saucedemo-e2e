import { test, expect } from '../src/fixtures/test';
import { USERS } from '../src/data/users';

// Login tests must start logged out, so drop the shared session.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in @smoke', async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login(USERS.standard);
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('locked out user sees an error', async ({ loginPage }) => {
    await loginPage.login(USERS.lockedOut);
    await expect(loginPage.error).toHaveText('Epic sadface: Sorry, this user has been locked out.');
  });

  const invalid = [
    { case: 'empty username', user: '', pass: 'secret_sauce', msg: 'Epic sadface: Username is required' },
    { case: 'empty password', user: USERS.standard, pass: '', msg: 'Epic sadface: Password is required' },
    {
      case: 'wrong password',
      user: USERS.standard,
      pass: 'not-the-password',
      msg: 'Epic sadface: Username and password do not match any user in this service',
    },
  ];

  for (const { case: name, user, pass, msg } of invalid) {
    test(`validation: ${name}`, async ({ loginPage }) => {
      await loginPage.username.fill(user);
      await loginPage.password.fill(pass);
      await loginPage.loginButton.click();
      await expect(loginPage.error).toHaveText(msg);
    });
  }

  test('protected pages redirect to login when not authenticated', async ({ page, loginPage }) => {
    await page.goto('/inventory.html');
    await expect(loginPage.error).toContainText("You can only access '/inventory.html' when you are logged in");
  });

  test('user can log out', async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login(USERS.standard);
    await inventoryPage.logout();
    await expect(page).toHaveURL(/\/$/);
    await expect(loginPage.loginButton).toBeVisible();
  });
});
