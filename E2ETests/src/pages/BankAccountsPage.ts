import { expect, type Locator, type Page } from '@playwright/test';
import { UserSidebar } from '../components/UserSidebar';
import { BasePage } from './BasePage';

const ACCOUNTS_API = 'BankAccount/GetAccountsByUser';

/** "Cuentas Bancarias" (/User/BankAccounts): registrar y listar cuentas IBAN del usuario. */
export class BankAccountsPage extends BasePage {
    protected readonly path = '/User/BankAccounts';
    readonly sidebar: UserSidebar;

    // ----- Localizadores -----
    readonly heading: Locator;
    readonly holderInput: Locator;
    readonly ibanInput: Locator;
    readonly addButton: Locator;
    readonly accountsTable: Locator;
    readonly accountRows: Locator;
    readonly noAccountsMessage: Locator;

    constructor(page: Page) {
        super(page);
        this.sidebar = new UserSidebar(page);
        this.heading = page.locator('#welcome-title');
        this.holderInput = page.locator('#titular');
        this.ibanInput = page.locator('#iban');
        this.addButton = page.locator('#btn-agregar');
        this.accountsTable = page.locator('#cuentas-table');
        this.accountRows = page.locator('#cuentas-body tr');
        this.noAccountsMessage = page.locator('#noBankAccountsMessage');
    }

    // ----- Acciones -----
    async open(): Promise<void> {
        await this.step('Abrir "Cuentas Bancarias" y esperar las cuentas', async () => {
            await this.waitForApi(ACCOUNTS_API, () => this.goto(), 'GET');
        });
    }

    async openFromSidebar(): Promise<void> {
        await this.step('Ir a "Cuentas Bancarias" desde el menú lateral', async () => {
            await this.waitForApi(ACCOUNTS_API, () => this.sidebar.bankAccountsLink.click(), 'GET');
        });
    }

    async addAccount(iban: string): Promise<void> {
        await this.step(`Agregar la cuenta ${iban}`, async () => {
            await this.ibanInput.fill(iban);
            await this.addButton.click();
        });
    }

    // ----- Validaciones -----
    async expectOwner(fullName: string): Promise<void> {
        await expect(this.heading).toHaveText(`Cuentas bancarias de ${fullName}`);
        await expect(this.holderInput).toHaveValue(fullName);
        await expect(this.holderInput).toBeDisabled();
    }

    /** Se ve la tabla con cuentas o el mensaje de que no hay ninguna. */
    async expectAccountsListed(): Promise<void> {
        await expect(this.accountRows.or(this.noAccountsMessage).filter({ visible: true }).first()).toBeVisible();
    }
}
