import fs from 'node:fs';
import path from 'node:path';

/**
 * Configuración central del framework.
 * Todos los valores se pueden cambiar con variables de entorno o con un archivo .env,
 * sin tocar el código de las pruebas.
 */

// Carga .env si existe (Node 20.12+ trae loadEnvFile; no hace falta la librería dotenv).
const envFile = path.resolve(__dirname, '../../.env');
if (fs.existsSync(envFile) && typeof process.loadEnvFile === 'function') {
    process.loadEnvFile(envFile);
}

function flag(name: string, defaultValue: boolean): boolean {
    const raw = process.env[name];
    if (raw === undefined || raw === '') return defaultValue;
    return ['true', '1', 'on', 'yes'].includes(raw.toLowerCase());
}

export const env = {
    /** URL de la WebApp (Razor Pages). */
    baseUrl: process.env.E2E_BASE_URL ?? 'https://localhost:7198',
    /** URL de la WebAPI. La WebApp la tiene fija en ControlActions.js. */
    apiUrl: process.env.E2E_API_URL ?? 'https://localhost:7163',
    /** Playwright levanta WebAPI y WebApp con dotnet run si no están corriendo. */
    startServers: flag('E2E_START_SERVERS', true),
    /** Captura de pantalla al final de cada prueba (evidencias). */
    screenshotsAlways: flag('E2E_SCREENSHOTS', false),
    /** Pausa en ms entre cada acción del navegador (0 = normal). Útil para ver la prueba en vivo. */
    slowMo: Number(process.env.E2E_SLOWMO ?? 0),
    /** Graba video de todas las pruebas (no solo de las fallidas). */
    videoAlways: flag('E2E_VIDEO', false),
    /** Habilita la prueba que confirma un pago real (modifica datos y envía correos). */
    allowPayment: flag('E2E_ALLOW_PAYMENT', false),
    /** Carpeta de datos de prueba. */
    dataDir: path.resolve(__dirname, '../..', process.env.E2E_DATA_DIR ?? 'src/data'),
    /** Archivo donde se guarda la sesión del usuario final (storageState). */
    authFile: path.resolve(__dirname, '../../.auth/usuario-final.json'),
    /** Tiempos de espera explícitos (ms). */
    timeouts: {
        action: 10_000,
        navigation: 20_000,
        apiResponse: 15_000,
    },
} as const;
