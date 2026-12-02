import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Página de inicio de sesión (/Public/Login), incluye el panel de recuperar contraseña. */
export class LoginPage extends BasePage {
    protected readonly path = '/Public/Login';

    // ----- Localizadores -----
    readonly heading: Locator;
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;
    readonly registerLink: Locator;
    readonly toggleRecoverButton: Locator;
    readonly recoverPanel: Locator;
    readonly recoverEmailInput: Locator;
    readonly recoverButton: Locator;

    constructor(page: Page) {
        super(page);
        this.heading = page.getByRole('heading', { name: 'Iniciar Sesión', level: 2 });
        this.emailInput = page.locator('#Email');
        this.passwordInput = page.locator('#Password');
        this.loginButton = page.locator('#btnLogin');
        this.registerLink = page.getByRole('link', { name: '¿No tienes cuenta? Regístrate' });
        this.toggleRecoverButton = page.locator('#btnToggleRecover');
        this.recoverPanel = page.locator('#recoverContainer');
        this.recoverEmailInput = page.locator('#RecoverEmail');
        this.recoverButton = page.locator('#btnRecoverPassword');
    }

    // ----- Acciones -----
    async fillCredentials(email: string, password: string): Promise<void> {
        await this.step(`Escribir credenciales (${email || 'vacío'})`, async () => {
            await this.emailInput.fill(email);
            await this.passwordInput.fill(password);
        });
    }

    /** Envía el formulario y espera la respuesta del endpoint FinalUser/Login. */
    async submit(): Promise<void> {
        await this.step('Clic en "Iniciar sesión"', async () => {
            await this.waitForApi('FinalUser/Login', () => this.loginButton.click(), 'POST');
        });
    }

    async login(email: string, password: string): Promise<void> {
        await this.fillCredentials(email, password);
        await this.submit();
    }

    /**
     * Login completo de un usuario válido: espera el mensaje de bienvenida
     * y la redirección a su panel.
     */
    async loginAs(email: string, password: string, firstName: string, landingPath: string): Promise<void> {
        await this.login(email, password);
        await this.swal.expectShown({ title: `¡Hola ${firstName}!`, text: 'Inicio de sesión exitoso', icon: 'success' });
        await this.expectUrl(landingPath);
    }

    async openRegister(): Promise<void> {
        await this.step('Clic en "¿No tienes cuenta? Regístrate"', async () => {
            await this.registerLink.click();
        });
    }

    async openRecoverPanel(): Promise<void> {
        await this.step('Abrir el panel "¿Olvidaste tu contraseña?"', async () => {
            await this.toggleRecoverButton.click();
            await expect(this.recoverPanel).toBeVisible();
        });
    }

    async requestRecovery(email: string): Promise<void> {
        await this.step(`Solicitar recuperación para "${email || 'vacío'}"`, async () => {
            await this.recoverEmailInput.fill(email);
            await this.recoverButton.click();
        });
    }

    // ----- Validaciones -----
    async expectLoaded(): Promise<void> {
        await this.expectUrl();
        await expect(this.heading).toBeVisible();
        await expect(this.emailInput).toBeVisible();
        await expect(this.passwordInput).toBeVisible();
        await expect(this.loginButton).toBeEnabled();
    }
}
