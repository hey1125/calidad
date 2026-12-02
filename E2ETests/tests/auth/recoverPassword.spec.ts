import { expect, test } from '../../src/fixtures/fixtures';
import { loadData, type InvalidEmailCase } from '../../src/utils/testData';

const invalidEmails = loadData<InvalidEmailCase[]>('recover-invalid.json');

test.describe('Recuperar contraseña', () => {
    test('TC-E2E-06 El enlace "¿Olvidaste tu contraseña?" muestra y oculta el panel', async ({ loginPage }) => {
        await loginPage.goto();
        await expect(loginPage.recoverPanel).toBeHidden();

        await loginPage.openRecoverPanel();
        await expect(loginPage.recoverEmailInput).toBeVisible();
        await expect(loginPage.recoverButton).toBeEnabled();

        await loginPage.toggleRecoverButton.click();
        await expect(loginPage.recoverPanel).toBeHidden();
    });

    for (const data of invalidEmails) {
        test(`TC-E2E-07 ${data.id} ${data.description} no permite solicitar la recuperación`, async ({
            page,
            loginPage,
        }) => {
            // Si la validación fallara, la solicitud llegaría al API y enviaría un correo real: la vigilamos.
            let recoverRequestSent = false;
            page.on('request', (req) => {
                if (req.url().includes('FinalUser/RecoverPassword')) recoverRequestSent = true;
            });

            await loginPage.goto();
            await loginPage.openRecoverPanel();
            await loginPage.requestRecovery(data.email);

            await loginPage.swal.expectShown({ title: 'Error', text: data.expectedMessage, icon: 'error' });
            expect(recoverRequestSent, 'La validación debe impedir la llamada al API').toBe(false);
        });
    }
});
