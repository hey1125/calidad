import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Panel del administrador (/Admin/Dashboard). */
export class AdminDashboardPage extends BasePage {
    protected readonly path = '/Admin/Dashboard';
    readonly heading: Locator;

    constructor(page: Page) {
        super(page);
        this.heading = page.getByRole('heading', { name: '¡Bienvenido Admin!' });
    }

    async expectLoaded(): Promise<void> {
        await this.expectUrl();
        await expect(this.heading).toBeVisible();
    }
}
