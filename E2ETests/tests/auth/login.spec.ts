import { expect, test } from '../../src/fixtures/fixtures';
import { loadData, type InvalidLoginCase, type UsersData } from '../../src/utils/testData';

// Datos externos: agregar un caso = agregar un objeto al JSON.
const { validLogins } = loadData<UsersData>('users.json');
const invalidLogins = loadData<InvalidLoginCase[]>('login-invalid.json');

test.describe('Inicio de sesión - escenarios positivos', () => {
    for (const user of validLogins) {
        test(`TC-E2E-04 Login válido (${user.key}): ${user.description}`, async ({ page, loginPage }) => {
            await loginPage.goto();
            await loginPage.loginAs(user.email, user.password, user.firstName, user.landingPath);

            // Navegación y contenido de la página de destino
            await expect(page.getByRole('heading', { name: user.landingHeading })).toBeVisible();

            // Persistencia: la sesión queda guardada en el navegador con los datos del usuario
            const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('user') ?? 'null'));
            expect(stored, 'El usuario debería quedar guardado en localStorage').not.toBeNull();
            expect(stored.email).toBe(user.email);
            expect(stored.nationalId).toBe(user.nationalId);
        });
    }
});

test.describe('Inicio de sesión - escenarios negativos', () => {
    for (const data of invalidLogins) {
        test(`TC-E2E-05 ${data.id} ${data.description} muestra un error`, async ({ page, loginPage }) => {
            await loginPage.goto();
            await loginPage.login(data.email, data.password);

            await loginPage.swal.expectShown({ title: 'Oops...', text: data.expectedMessage, icon: 'error' });
            await loginPage.swal.close();

            // Sigue en el login y sin sesión guardada
            await loginPage.expectUrl();
            const stored = await page.evaluate(() => localStorage.getItem('user'));
            expect(stored, 'No debería guardarse ninguna sesión').toBeNull();
        });
    }
});
