import { type Locator, type Page } from '@playwright/test';

/**
 * Menú lateral del área de usuario (_UserLayout.cshtml).
 * Lo comparten el panel, Pagos y Cuentas Bancarias.
 */
export class UserSidebar {
    readonly root: Locator;
    readonly homeLink: Locator;
    readonly paymentsLink: Locator;
    readonly bankAccountsLink: Locator;
    readonly logoutLink: Locator;

    constructor(page: Page) {
        this.root = page.locator('#sidebarMenu');
        this.homeLink = this.root.getByRole('link', { name: 'Inicio', exact: true });
        this.paymentsLink = this.root.getByRole('link', { name: 'Pagos', exact: true });
        this.bankAccountsLink = this.root.getByRole('link', { name: 'Cuentas Bancarias', exact: true });
        this.logoutLink = page.locator('.logout-link');
    }
}
