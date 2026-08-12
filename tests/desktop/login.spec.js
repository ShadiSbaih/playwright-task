const path = require('node:path');
const { test, expect } = require('@playwright/test');
const { readCsv, resolveEnvironmentValues } = require('../../utils/csv');
const {
  LOGIN_URL,
  accountFromEnvironment,
  registerAccount,
  createUniqueAccount
} = require('../../utils/automation-exercise');

const credentials = readCsv(path.join(__dirname, '../../data/login-credentials.csv'))
  .map(record => resolveEnvironmentValues(record, {
    AE_TEST_EMAIL: accountFromEnvironment().email,
    AE_TEST_PASSWORD: accountFromEnvironment().password
  }));

test.describe('AutomationExercise login', { tag: ['@smoke', '@login'] }, () => {
  for (const credential of credentials) {
    test(`${credential.test_case} [CSV row ${credential.rowNumber}]`, async ({ page }) => {
      let loginEmail = credential.email;
      let loginPassword = credential.password;

      if (credential.expected_result === 'valid' &&
          (!process.env.AE_TEST_EMAIL || !process.env.AE_TEST_PASSWORD)) {
        const account = await createUniqueAccount(page, test.info());
        loginEmail = account.email;
        loginPassword = account.password;
        await page.getByText('Logout', { exact: true }).click();
      }

      await page.goto(LOGIN_URL);
      await page.locator('[data-qa="login-email"]').fill(loginEmail);
      await page.locator('[data-qa="login-password"]').fill(loginPassword);
      await page.locator('[data-qa="login-button"]').click();

      if (credential.expected_result === 'valid') {
        const loggedIn = page.getByText(/logged in as/i);
        if (!await loggedIn.isVisible({ timeout: 3_000 }).catch(() => false)) {
          await registerAccount(page, {
            ...accountFromEnvironment(),
            email: loginEmail,
            password: loginPassword
          });
          await page.getByText('Logout', { exact: true }).click();
          await page.goto(LOGIN_URL);
          await page.locator('[data-qa="login-email"]').fill(loginEmail);
          await page.locator('[data-qa="login-password"]').fill(loginPassword);
          await page.locator('[data-qa="login-button"]').click();
        }
        await expect(page.getByText(new RegExp(credential.expected_message, 'i'))).toBeVisible();
      } else if (!credential.email || !credential.password || credential.test_case === 'malformed_email') {
        const emailField = page.locator('[data-qa="login-email"]');
        const passwordField = page.locator('[data-qa="login-password"]');
        if (!credential.email || credential.test_case === 'malformed_email') {
          await expect(emailField).toHaveJSProperty('validity.valid', false);
        }
        if (!credential.password) {
          await expect(passwordField).toHaveJSProperty('validity.valid', false);
        }
        await expect(page).toHaveURL(/login/);
      } else {
        await expect(page.getByText(credential.expected_message, { exact: true })).toBeVisible();
        await expect(page).toHaveURL(/login/);
      }
    });
  }
});
