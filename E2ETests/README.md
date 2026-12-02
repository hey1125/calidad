# BilleTico – Pruebas E2E de la interfaz (Proyecto 2, BISOFT-17)

Framework de automatización End-to-End de la **WebApp de BilleTico** con **Playwright Test + TypeScript**,
**Page Object Model (POM)** y datos externos en **JSON** (data-driven).

## Requisitos

- Node.js 20.12 o superior.
- .NET 8 SDK (para levantar WebAPI y WebApp).
- Base `BilleTico` cargada con `BilleTico_datos_prueba.sql` (la misma de las pruebas API).
- La WebAPI debe poder conectarse a la base (variable `BILLETICO_DB` o la cadena de `SqlDao.cs`).

## Instalación (una sola vez)

```bat
cd E2ETests
npm install
npx playwright install chromium
```

## Ejecución

```bat
npm test                 :: todas las pruebas (headless)
npm run test:headed      :: viendo el navegador
npm run test:demo        :: navegador visible y en cámara lenta (para presentar)
npm run test:ui          :: modo interactivo de Playwright
npm run test:evidencia   :: capturas y video de todas las pruebas
npm run report           :: abre el reporte HTML
```

Si la WebAPI (`https://localhost:7163`) y la WebApp (`https://localhost:7198`) no están corriendo,
Playwright las levanta solo con `dotnet run` (perfil `https`). Si ya están abiertas en Visual Studio, las reutiliza.

La prueba que **confirma un pago real** está desactivada por defecto, porque cambia la base y envía correos
por SendGrid. Para correrla: `npm run test:pago`. Después hay que volver a cargar `BilleTico_datos_prueba.sql`.

## Estructura

```
E2ETests/
├── playwright.config.ts     Configuración: proyectos, reportes, servidores, tiempos
├── src/
│   ├── config/env.ts        Variables de configuración (URLs, banderas, tiempos de espera)
│   ├── components/          Partes reutilizables de la UI (SweetAlert, menú lateral)
│   ├── pages/               Page Objects: una clase por página
│   ├── fixtures/            Fixtures de Playwright (pages, errores del navegador, evidencias)
│   ├── data/                Datos de prueba en JSON (data-driven)
│   └── utils/               Logger, cargador de datos, verificación previa de servidores
└── tests/
    ├── auth.setup.ts        Inicia sesión una vez y guarda la sesión
    ├── public/              Inicio y navegación pública
    ├── auth/                Login, recuperar contraseña, registro
    └── user/                Panel, sesión, pagos, cuentas bancarias
```

## Reportes

- HTML: `reports/html/index.html` (pasos, capturas, videos y trazas de las pruebas fallidas).
- JUnit: `reports/junit.xml`.
- JSON: `reports/results.json`.
