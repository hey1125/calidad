import { expect, test } from '../../src/fixtures/fixtures';
import { loadData, type UsersData } from '../../src/utils/testData';

const { endUser } = loadData<UsersData>('users.json');

test.describe('Sesión del usuario: persistencia y cierre', () => {
    test('TC-E2E-14 Los datos de la sesión se mantienen al recargar y al navegar entre páginas', async ({
        page,
        dashboardPage,
        userPaymentsPage,
        bankAccountsPage,
    }) => {
        await dashboardPage.open();
        await dashboardPage.expectWelcome(endUser.fullName);

        await test.step('Recargar la página', async () => {
            await page.reload();
            await dashboardPage.expectHistoryLoaded();
            await dashboardPage.expectWelcome(endUser.fullName);
        });

        await test.step('Navegar a "Pagos": muestra el nombre y la cédula de la sesión', async () => {
            await userPaymentsPage.openFromSidebar();
            await userPaymentsPage.expectUrl();
            await userPaymentsPage.expectUserInfo(endUser.fullName, endUser.nationalId);
        });

        await test.step('Navegar a "Cuentas Bancarias": el titular es el usuario de la sesión', async () => {
            await bankAccountsPage.openFromSidebar();
            await bankAccountsPage.expectUrl();
            await bankAccountsPage.expectOwner(endUser.fullName);
        });

        await test.step('Volver a "Inicio" desde el menú', async () => {
            await dashboardPage.sidebar.homeLink.click();
            await dashboardPage.expectUrl();
            await dashboardPage.expectWelcome(endUser.fullName);
        });
    });

    test('TC-E2E-15 Cerrar sesión limpia los datos y vuelve a la página de inicio', async ({
        page,
        dashboardPage,
        homePage,
    }) => {
        await dashboardPage.open();
        await dashboardPage.sidebar.logoutLink.click();

        await dashboardPage.swal.expectShown({
            title: 'Sesión cerrada',
            text: 'Has cerrado sesión correctamente.',
            icon: 'success',
        });
        await dashboardPage.swal.confirm();

        await homePage.expectUrl();
        await expect(homePage.heroHeading).toBeVisible();
        const stored = await page.evaluate(() => localStorage.getItem('user'));
        expect(stored, 'La sesión debería borrarse del navegador').toBeNull();
    });
});
