import fs from 'node:fs';
import path from 'node:path';
import { env } from '../src/config/env';
import { test } from '../src/fixtures/fixtures';
import { loadData, type UsersData } from '../src/utils/testData';

/**
 * Inicia sesión una sola vez por la interfaz, como lo haría el usuario,
 * y guarda el estado del navegador (localStorage) para las pruebas del proyecto "usuario".
 */
const { endUser } = loadData<UsersData>('users.json');

test('Iniciar sesión como usuario final y guardar la sesión', async ({ page, loginPage, dashboardPage }) => {
    await loginPage.goto();
    await loginPage.loginAs(endUser.email, endUser.password, endUser.firstName, endUser.landingPath);
    await dashboardPage.expectWelcome(endUser.fullName);

    fs.mkdirSync(path.dirname(env.authFile), { recursive: true });
    await page.context().storageState({ path: env.authFile });
});
