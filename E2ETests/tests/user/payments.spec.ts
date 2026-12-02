import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures/fixtures';
import { loadData, type PaymentsData, type UsersData } from '../../src/utils/testData';

const { endUser } = loadData<UsersData>('users.json');
const payments = loadData<PaymentsData>('payments.json');

test.describe('Pagos pendientes del usuario', () => {
    test.beforeEach(async ({ userPaymentsPage }) => {
        await userPaymentsPage.open();
    });

    test('TC-E2E-16 La lista muestra solo pagos pendientes con su botón "Pagar"', async ({ userPaymentsPage }) => {
        await expect(userPaymentsPage.heading).toBeVisible();
        await userPaymentsPage.expectUserInfo(endUser.fullName, endUser.nationalId);

        const pending = await userPaymentsPage.pendingCount();
        expect(pending).toBeGreaterThan(0);
        await userPaymentsPage.expectAllRowsPending();
    });

    for (const data of payments.invalidIbans) {
        test(`TC-E2E-17 ${data.id} Pagar con ${data.description} no deja continuar`, async ({
            page,
            userPaymentsPage,
        }) => {
            let confirmSent = false;
            page.on('request', (req) => {
                if (req.url().includes('Payment/Confirm')) confirmSent = true;
            });

            await userPaymentsPage.pendingCount();
            await userPaymentsPage.openPayDialogForFirstPending();
            await expect(userPaymentsPage.swal.text).toContainText('Neto a pagar');

            await userPaymentsPage.typeIban(data.iban);
            await userPaymentsPage.continuePayment();
            await userPaymentsPage.swal.expectValidationMessage(data.expectedMessage);

            await userPaymentsPage.swal.cancel();
            await userPaymentsPage.swal.expectHidden();
            expect(confirmSent, 'Con un IBAN inválido no se debe confirmar el pago').toBe(false);
        });
    }

    test('TC-E2E-18 Pagar un pendiente con IBAN válido lo confirma y lo saca de la lista', async ({
        userPaymentsPage,
    }) => {
        test.skip(
            !env.allowPayment,
            'Desactivada por defecto: modifica la base y envía correos reales. Activar con E2E_ALLOW_PAYMENT=true.',
        );

        const before = await userPaymentsPage.pendingCount();
        await userPaymentsPage.openPayDialogForFirstPending();
        await userPaymentsPage.typeIban(payments.validPayment.iban);
        await userPaymentsPage.choosePromotion(payments.validPayment.promoLabel);
        await userPaymentsPage.confirmPaymentAndWait();

        await userPaymentsPage.swal.expectShown({ title: 'Pago confirmado', icon: 'success' });
        await expect(userPaymentsPage.swal.text).toContainText(payments.validPayment.iban);
        await userPaymentsPage.swal.close();

        // Persistencia: el pago ya no aparece como pendiente
        await expect(userPaymentsPage.payButtons).toHaveCount(before - 1);
    });
});
