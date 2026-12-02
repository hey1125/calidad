import { test } from '../../src/fixtures/fixtures';

test.describe('Páginas públicas y navegación', () => {
    test('TC-E2E-01 La página de inicio muestra sus elementos principales', async ({ homePage }) => {
        await homePage.goto();
        await homePage.expectMainElementsVisible();
    });

    test('TC-E2E-02 Desde el inicio se navega al login con "Inicia Sesión"', async ({ homePage, loginPage }) => {
        await homePage.goto();
        await homePage.openLoginFromHero();
        await loginPage.expectLoaded();
    });

    test('TC-E2E-03 Desde el login se navega al registro y desde el menú vuelve al login', async ({
        page,
        loginPage,
        registerPage,
    }) => {
        await loginPage.goto();
        await loginPage.openRegister();
        await registerPage.expectLoaded();

        // La página de registro tiene su propio encabezado fijo encima del menú del layout:
        // se usa el enlace del encabezado de la página, que es el que el usuario ve y puede clicar.
        await page.locator('nav').getByRole('link', { name: 'Iniciar Sesión' }).last().click();
        await loginPage.expectLoaded();
    });
});
