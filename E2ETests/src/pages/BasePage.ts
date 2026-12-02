import { expect, test, type Page, type Response } from '@playwright/test';
import { SweetAlert } from '../components/SweetAlert';
import { env } from '../config/env';
import { logger } from '../utils/logger';

/**
 * Clase base de todas las páginas.
 * Concentra lo que comparten: navegación, mensajes SweetAlert, pasos con log
 * y la espera explícita de las respuestas del API.
 */
export abstract class BasePage {
    /** Ruta relativa de la página (por ejemplo /Public/Login). */
    protected abstract readonly path: string;
    readonly swal: SweetAlert;

    constructor(readonly page: Page) {
        this.swal = new SweetAlert(page);
    }

    async goto(): Promise<void> {
        await this.step(`Abrir ${this.path}`, async () => {
            await this.page.goto(this.path, { waitUntil: 'domcontentloaded' });
        });
    }

    async expectUrl(path: string = this.path): Promise<void> {
        await expect(this.page).toHaveURL(new RegExp(`${escapeRegExp(path)}/?(\\?.*)?$`, 'i'), {
            timeout: env.timeouts.navigation,
        });
    }

    /**
     * Ejecuta una acción y espera la respuesta del API que esa acción provoca.
     * Es la espera explícita principal del framework: no se usan pausas fijas.
     */
    protected async waitForApi(urlPart: string, action: () => Promise<void>, method?: string): Promise<Response> {
        const responsePromise = this.page.waitForResponse(
            (r) =>
                r.url().toLowerCase().includes(urlPart.toLowerCase()) &&
                (method === undefined || r.request().method() === method),
            { timeout: env.timeouts.apiResponse },
        );
        await action();
        try {
            return await responsePromise;
        } catch (error) {
            throw new Error(
                `No llegó la respuesta del API "${urlPart}" en ${env.timeouts.apiResponse} ms. ` +
                    `Revisá que la WebAPI esté corriendo en ${env.apiUrl}. Detalle: ${(error as Error).message}`,
            );
        }
    }

    /** Envuelve una acción en un paso con nombre: aparece en el reporte HTML y en la consola. */
    protected async step<T>(name: string, body: () => Promise<T>): Promise<T> {
        logger.step(`${this.constructor.name}: ${name}`);
        return test.step(name, body);
    }
}

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
