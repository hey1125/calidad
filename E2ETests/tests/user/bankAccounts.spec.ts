import { expect, test } from '../../src/fixtures/fixtures';
import { loadData, type BankAccountsData, type UsersData } from '../../src/utils/testData';

const { endUser } = loadData<UsersData>('users.json');
const bankAccounts = loadData<BankAccountsData>('bank-accounts.json');

test.describe('Cuentas bancarias del usuario', () => {
    test.beforeEach(async ({ bankAccountsPage }) => {
        await bankAccountsPage.open();
    });

    test('TC-E2E-19 La página muestra el titular y el formulario para agregar una cuenta', async ({
        bankAccountsPage,
    }) => {
        await bankAccountsPage.expectOwner(endUser.fullName);
        await expect(bankAccountsPage.ibanInput).toBeEditable();
        await expect(bankAccountsPage.addButton).toBeEnabled();
        await bankAccountsPage.expectAccountsListed();
    });

    for (const data of bankAccounts.invalidIbans) {
        test(`TC-E2E-20 ${data.id} ${data.description} muestra "${data.expectedTitle}"`, async ({
            page,
            bankAccountsPage,
        }) => {
            let createSent = false;
            page.on('request', (req) => {
                if (req.url().includes('BankAccount/Create')) createSent = true;
            });
            const rowsBefore = await bankAccountsPage.accountRows.count();

            await bankAccountsPage.addAccount(data.iban);

            await bankAccountsPage.swal.expectShown({
                title: data.expectedTitle,
                text: data.expectedMessage,
                icon: 'error',
            });
            await bankAccountsPage.swal.close();
            expect(createSent, 'No se debe registrar una cuenta inválida').toBe(false);
            await expect(bankAccountsPage.accountRows).toHaveCount(rowsBefore);
        });
    }
});
