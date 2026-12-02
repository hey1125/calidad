import { expect, type Locator, type Page } from '@playwright/test';
import type { RegisterForm } from '../utils/testData';
import { BasePage } from './BasePage';

/** Página de registro (/Public/Register), formulario de "Usuario Final". */
export class RegisterPage extends BasePage {
    protected readonly path = '/Public/Register';

    // ----- Localizadores -----
    readonly heading: Locator;
    readonly finalUserTab: Locator;
    readonly finalUserSection: Locator;
    readonly cedulaInput: Locator;
    readonly nombreInput: Locator;
    readonly apellido1Input: Locator;
    readonly apellido2Input: Locator;
    readonly telefonoInput: Locator;
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly fechaNacimientoInput: Locator;
    readonly map: Locator;
    readonly nextButton: Locator;

    constructor(page: Page) {
        super(page);
        this.heading = page.getByRole('heading', { name: 'Registro de Cuenta' });
        this.finalUserTab = page.getByRole('button', { name: 'Usuario Final' });
        this.finalUserSection = page.locator('#final');
        const form = page.locator('#finalUserForm');
        this.cedulaInput = form.locator('#Cedula');
        this.nombreInput = form.locator('#Nombre');
        this.apellido1Input = form.locator('#Apellido1');
        this.apellido2Input = form.locator('#Apellido2');
        this.telefonoInput = form.locator('#Telefono');
        this.emailInput = form.locator('#Email');
        this.passwordInput = form.locator('#Password');
        this.fechaNacimientoInput = form.locator('#FechaNacimiento');
        this.map = form.locator('#map');
        this.nextButton = form.locator('#btnSiguiente');
    }

    // ----- Acciones -----
    async selectFinalUser(): Promise<void> {
        await this.step('Elegir el formulario "Usuario Final"', async () => {
            await this.finalUserTab.click();
            await expect(this.finalUserSection).toBeVisible();
        });
    }

    async fillForm(data: RegisterForm): Promise<void> {
        await this.step('Completar el formulario de registro', async () => {
            await this.cedulaInput.fill(data.cedula);
            await this.nombreInput.fill(data.nombre);
            await this.apellido1Input.fill(data.apellido1);
            await this.apellido2Input.fill(data.apellido2);
            await this.telefonoInput.fill(data.telefono);
            await this.emailInput.fill(data.email);
            await this.passwordInput.fill(data.password);
            await this.fechaNacimientoInput.fill(data.fechaNacimiento);
        });
    }

    async clickNext(): Promise<void> {
        await this.step('Clic en "Siguiente"', async () => {
            await this.nextButton.click();
        });
    }

    // ----- Validaciones -----
    async expectLoaded(): Promise<void> {
        await this.expectUrl();
        await expect(this.heading).toBeVisible();
        await expect(this.finalUserTab).toBeVisible();
    }
}
