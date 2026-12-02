import { expect, type Locator, type Page } from '@playwright/test';
import { env } from '../config/env';

export type SwalIcon = 'success' | 'error' | 'warning' | 'info' | 'question';

export interface SwalExpectation {
    title?: string | RegExp;
    text?: string | RegExp;
    icon?: SwalIcon;
}

/**
 * Componente reutilizable para los mensajes de SweetAlert2,
 * que la WebApp usa para todos sus mensajes de éxito y de error.
 * Es un elemento dinámico: aparece y desaparece, así que todo se basa en esperas explícitas.
 */
export class SweetAlert {
    readonly popup: Locator;
    readonly title: Locator;
    readonly text: Locator;
    readonly confirmButton: Locator;
    readonly cancelButton: Locator;
    readonly validationMessage: Locator;

    constructor(private readonly page: Page) {
        this.popup = page.locator('.swal2-popup');
        this.title = page.locator('#swal2-title');
        this.text = page.locator('#swal2-html-container');
        this.confirmButton = page.locator('.swal2-confirm');
        this.cancelButton = page.locator('.swal2-cancel');
        this.validationMessage = page.locator('#swal2-validation-message');
    }

    icon(type: SwalIcon): Locator {
        return this.page.locator(`.swal2-icon.swal2-${type}.swal2-icon-show`);
    }

    /** Espera a que el mensaje esté visible y valida título, texto e ícono. */
    async expectShown(expected: SwalExpectation): Promise<void> {
        await expect(this.popup, 'El mensaje de SweetAlert debería aparecer').toBeVisible({
            timeout: env.timeouts.apiResponse,
        });
        if (expected.title !== undefined) await expect(this.title).toHaveText(expected.title);
        if (expected.text !== undefined) await expect(this.text).toContainText(expected.text);
        if (expected.icon !== undefined) await expect(this.icon(expected.icon)).toBeVisible();
    }

    async expectValidationMessage(message: string | RegExp): Promise<void> {
        await expect(this.validationMessage).toBeVisible();
        await expect(this.validationMessage).toHaveText(message);
    }

    async confirm(): Promise<void> {
        await this.confirmButton.click();
    }

    async cancel(): Promise<void> {
        await this.cancelButton.click();
    }

    /** Cierra el mensaje con el botón de confirmar y espera a que desaparezca. */
    async close(): Promise<void> {
        await this.confirm();
        await this.expectHidden();
    }

    async expectHidden(): Promise<void> {
        await expect(this.popup).toBeHidden({ timeout: env.timeouts.action });
    }
}
