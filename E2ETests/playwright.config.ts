import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

/**
 * Configuración de Playwright para las pruebas E2E de la WebApp de BilleTico.
 * Proyectos:
 *  - setup:    inicia sesión por la interfaz una vez y guarda la sesión (storageState).
 *  - publico:  páginas públicas (inicio, login, recuperar contraseña, registro). Sin sesión.
 *  - usuario:  área del usuario final. Reutiliza la sesión guardada por "setup".
 */
export default defineConfig({
    testDir: './tests',
    fullyParallel: false,
    workers: 1, // la WebApp y la base son compartidas: un solo navegador a la vez da resultados repetibles
    retries: 0,
    timeout: 60_000,
    expect: { timeout: env.timeouts.action },
    globalSetup: './src/utils/globalSetup.ts',
    outputDir: './reports/test-results',

    reporter: [
        ['list'],
        ['html', { outputFolder: 'reports/html', open: 'never' }],
        ['junit', { outputFile: 'reports/junit.xml' }],
        ['json', { outputFile: 'reports/results.json' }],
    ],

    use: {
        baseURL: env.baseUrl,
        ignoreHTTPSErrors: true, // certificados de desarrollo de ASP.NET (localhost)
        locale: 'es-CR',
        timezoneId: 'America/Costa_Rica',
        actionTimeout: env.timeouts.action,
        navigationTimeout: env.timeouts.navigation,
        trace: 'retain-on-failure',
        video: env.videoAlways ? 'on' : 'retain-on-failure',
        screenshot: env.screenshotsAlways ? 'on' : 'only-on-failure',
        launchOptions: { slowMo: env.slowMo },
    },

    projects: [
        {
            name: 'setup',
            testMatch: /auth\.setup\.ts/,
            use: { ...devices['Desktop Chrome'] },
        },
        {
            name: 'publico',
            testMatch: /(public|auth)[\\/].*\.spec\.ts/,
            use: { ...devices['Desktop Chrome'] },
        },
        {
            name: 'usuario',
            testMatch: /user[\\/].*\.spec\.ts/,
            dependencies: ['setup'],
            use: { ...devices['Desktop Chrome'], storageState: env.authFile },
        },
    ],

    // Levanta la WebAPI y la WebApp si no están corriendo (si ya corren, las reutiliza).
    webServer: env.startServers
        ? [
              {
                  name: 'WebAPI',
                  command: 'dotnet run --project ../WebAPI --launch-profile https',
                  url: `${env.apiUrl}/swagger/index.html`,
                  ignoreHTTPSErrors: true,
                  reuseExistingServer: true,
                  timeout: 180_000,
              },
              {
                  name: 'WebApp',
                  command: 'dotnet run --project ../WebApp --launch-profile https',
                  url: `${env.baseUrl}/Public/Index`,
                  ignoreHTTPSErrors: true,
                  reuseExistingServer: true,
                  timeout: 180_000,
              },
          ]
        : undefined,
});
