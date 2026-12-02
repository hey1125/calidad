import { expect, test } from '../../src/fixtures/fixtures';
import { loadData, type RegisterData } from '../../src/utils/testData';

const { validBase, invalidCases } = loadData<RegisterData>('register.json');

test.describe('Registro de usuario final - validaciones', () => {
    test('TC-E2E-08 El formulario de "Usuario Final" muestra todos sus campos', async ({ registerPage }) => {
        await registerPage.goto();
        await registerPage.expectLoaded();
        await registerPage.selectFinalUser();

        for (const field of [
            registerPage.cedulaInput,
            registerPage.nombreInput,
            registerPage.apellido1Input,
            registerPage.apellido2Input,
            registerPage.telefonoInput,
            registerPage.emailInput,
            registerPage.passwordInput,
            registerPage.fechaNacimientoInput,
        ]) {
            await expect(field).toBeVisible();
            await expect(field).toBeEditable();
        }
        await expect(registerPage.map).toBeVisible();
        await expect(registerPage.nextButton).toBeEnabled();
    });

    // Cada caso parte de datos válidos y cambia un solo campo (definido en register.json).
    for (const data of invalidCases) {
        test(`TC-E2E-09 ${data.id} ${data.description}`, async ({ page, registerPage }) => {
            let createRequestSent = false;
            page.on('request', (req) => {
                if (req.url().includes('FinalUser/Create')) createRequestSent = true;
            });

            await registerPage.goto();
            await registerPage.selectFinalUser();
            await registerPage.fillForm({ ...validBase, ...data.overrides });
            await registerPage.clickNext();

            await registerPage.swal.expectShown({ title: 'Error', text: data.expectedMessage, icon: 'error' });
            expect(createRequestSent, 'Con datos inválidos no se debe crear el usuario').toBe(false);
            await registerPage.expectUrl();
        });
    }
});
