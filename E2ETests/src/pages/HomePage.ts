import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Página pública de inicio (/Public/Index). */
export class HomePage extends BasePage {
    protected readonly path = '/Public/Index';

    // ----- Localizadores -----
    readonly logo: Locator;
    readonly heroHeading: Locator;
    readonly heroRegisterButton: Locator;
    readonly heroLoginButton: Locator;
    readonly navLoginLink: Locator;
    readonly navRegisterLink: Locator;
    readonly benefitsHeading: Locator;
    readonly benefitIcons: Locator;

    constructor(page: Page) {
        super(page);
        this.logo = page.locator('nav').getByAltText('Logo BilleTico').first();
        const hero = page.locator('section#inicio');
        this.heroHeading = hero.getByRole('heading', { level: 1 });
        this.heroRegisterButton = hero.getByRole('link', { name: 'Registrate' });
        this.heroLoginButton = hero.getByRole('link', { name: 'Inicia Sesión' });
        this.navLoginLink = page.locator('nav').getByRole('link', { name: 'Iniciar Sesión' }).first();
        this.navRegisterLink = page.locator('nav').getByRole('link', { name: 'Registrarse' }).first();
        this.benefitsHeading = page.locator('section#beneficios').getByRole('heading', { level: 2 });
        this.benefitIcons = page.locator('section#beneficios img.benefit-icon');
    }

    // ----- Acciones -----
    async openLoginFromHero(): Promise<void> {
        await this.step('Clic en "Inicia Sesión" del encabezado principal', async () => {
            await this.heroLoginButton.click();
        });
    }

    async openRegisterFromNavbar(): Promise<void> {
        await this.step('Clic en "Registrarse" del menú', async () => {
            await this.navRegisterLink.click();
        });
    }

    // ----- Validaciones de la página -----
    async expectMainElementsVisible(): Promise<void> {
        await this.step('Validar elementos principales de la página de inicio', async () => {
            await expect(this.logo).toBeVisible();
            await expect(this.heroHeading).toContainText('Tu billetera digital');
            await expect(this.heroRegisterButton).toBeVisible();
            await expect(this.heroLoginButton).toBeVisible();
            await expect(this.navLoginLink).toBeVisible();
            await expect(this.navRegisterLink).toBeVisible();
            await expect(this.benefitsHeading).toHaveText('¿Por qué usar BilleTico?');
            await expect(this.benefitIcons).toHaveCount(4);
        });
    }
}
