import { test as base, expect } from '@playwright/test';
import { env } from '../config/env';
import { AdminDashboardPage } from '../pages/AdminDashboardPage';
import { BankAccountsPage } from '../pages/BankAccountsPage';
import { DashboardPage } from '../pages/DashboardPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { UserPaymentsPage } from '../pages/UserPaymentsPage';
import { logger } from '../utils/logger';

/**
 * Fixtures del framework:
 *  - una instancia de cada Page Object, lista para usar en las pruebas;
 *  - registro automático de los errores del navegador (consola y JavaScript),
 *    que se adjuntan al reporte de cada prueba;
 *  - captura de pantalla final como evidencia cuando E2E_SCREENSHOTS=on.
 */
interface Pages {
    homePage: HomePage;
    loginPage: LoginPage;
    registerPage: RegisterPage;
    dashboardPage: DashboardPage;
    adminDashboardPage: AdminDashboardPage;
    userPaymentsPage: UserPaymentsPage;
    bankAccountsPage: BankAccountsPage;
}

interface AutoFixtures {
    browserErrors: void;
    evidence: void;
}

export const test = base.extend<Pages & AutoFixtures>({
    homePage: async ({ page }, use) => use(new HomePage(page)),
    loginPage: async ({ page }, use) => use(new LoginPage(page)),
    registerPage: async ({ page }, use) => use(new RegisterPage(page)),
    dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
    adminDashboardPage: async ({ page }, use) => use(new AdminDashboardPage(page)),
    userPaymentsPage: async ({ page }, use) => use(new UserPaymentsPage(page)),
    bankAccountsPage: async ({ page }, use) => use(new BankAccountsPage(page)),

    browserErrors: [
        async ({ page }, use, testInfo) => {
            const errors: string[] = [];
            page.on('pageerror', (error) => errors.push(`[pageerror] ${error.message}`));
            page.on('console', (message) => {
                if (message.type() === 'error') errors.push(`[console] ${message.text()}`);
            });
            page.on('requestfailed', (request) =>
                errors.push(`[requestfailed] ${request.method()} ${request.url()} - ${request.failure()?.errorText}`),
            );

            logger.info(`Inicio: ${testInfo.title}`);
            await use();
            logger.info(`Fin: ${testInfo.title} -> ${testInfo.status}`);

            if (errors.length > 0) {
                await testInfo.attach('errores-del-navegador.txt', {
                    body: errors.join('\n'),
                    contentType: 'text/plain',
                });
            }
        },
        { auto: true },
    ],

    evidence: [
        async ({ page }, use, testInfo) => {
            await use();
            if (env.screenshotsAlways && !page.isClosed()) {
                await testInfo.attach('evidencia-final.png', {
                    body: await page.screenshot({ fullPage: true }),
                    contentType: 'image/png',
                });
            }
        },
        { auto: true },
    ],
});

export { expect };
