import * as fs from 'fs';
import * as path from 'path';

/**
 * Utility to load environment variables from .env file if available,
 * falling back to process.env or default values.
 */
function loadEnvFile(): void {
  const envPath = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    for (const line of envContent.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const equalsIdx = trimmed.indexOf('=');
      if (equalsIdx > 0) {
        const key = trimmed.substring(0, equalsIdx).trim();
        const value = trimmed.substring(equalsIdx + 1).trim();
        if (!process.env[key]) {
          process.env[key] = value;
        }
      }
    }
  }
}

// Auto-load on import
loadEnvFile();

export const ENV = {
  BASE_URL: process.env.BASE_URL || 'https://automationexercise.com',
  API_BASE_URL: process.env.API_BASE_URL || 'https://automationexercise.com/api',
  TEST_USER_EMAIL: process.env.TEST_USER_EMAIL || 'pw_advanced_user@example.com',
  TEST_USER_PASSWORD: process.env.TEST_USER_PASSWORD || 'Password123!',
  TEST_USER_NAME: process.env.TEST_USER_NAME || 'Playwright TestUser',
};
