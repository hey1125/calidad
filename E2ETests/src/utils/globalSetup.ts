import { request, type FullConfig } from '@playwright/test';
import { env } from '../config/env';
import { logger } from './logger';

/**
 * Se ejecuta una vez antes de todas las pruebas.
 * Verifica que la WebApp y la WebAPI respondan y, si no, corta con un mensaje claro
 * en lugar de dejar que 30 pruebas fallen por timeout.
 */
export default async function globalSetup(_config: FullConfig): Promise<void> {
    const api = await request.newContext({ ignoreHTTPSErrors: true });
    const targets = [
        { name: 'WebApp', url: `${env.baseUrl}/Public/Index` },
        { name: 'WebAPI', url: `${env.apiUrl}/swagger/v1/swagger.json` },
    ];

    try {
        for (const target of targets) {
            try {
                const response = await api.get(target.url, { timeout: 15_000 });
                if (!response.ok()) throw new Error(`HTTP ${response.status()}`);
                logger.info(`${target.name} disponible en ${target.url}`);
            } catch (error) {
                throw new Error(
                    `${target.name} no responde en ${target.url} (${(error as Error).message}). ` +
                        'Levantá la WebAPI y la WebApp (perfil https) o usá E2E_START_SERVERS=true.',
                );
            }
        }
    } finally {
        await api.dispose();
    }
}
