import { expect, type Locator, type Page } from '@playwright/test';
import { UserSidebar } from '../components/UserSidebar';
import { BasePage } from './BasePage';

const HISTORY_API = 'Payment/GetUserHistory';

/** Panel del usuario final (/User/Dashboard): estadísticas, filtros e historial de pagos. */
export class DashboardPage extends BasePage {
    protected readonly path = '/User/Dashboard';
    readonly sidebar: UserSidebar;

    // ----- Localizadores -----
    readonly welcomeTitle: Locator;
    readonly totalPaid: Locator;
    readonly totalPayments: Locator;
    readonly totalDiscounts: Locator;
    readonly startDateInput: Locator;
    readonly endDateInput: Locator;
    readonly filterButton: Locator;
    readonly clearButton: Locator;
    readonly loadingIndicator: Locator;
    readonly paymentsTable: Locator;
    readonly paymentRows: Locator;
    readonly recordCount: Locator;
    readonly summaryTotal: Locator;
    readonly noPaymentsMessage: Locator;

    constructor(page: Page) {
        super(page);
        this.sidebar = new UserSidebar(page);
        this.welcomeTitle = page.locator('#welcomeTitle');
        this.totalPaid = page.locator('#totalPaid');
        this.totalPayments = page.locator('#totalPayments');
        this.totalDiscounts = page.locator('#totalDiscounts');
        this.startDateInput = page.locator('#startDate');
        this.endDateInput = page.locator('#endDate');
        this.filterButton = page.locator('#btnFilter');
        this.clearButton = page.locator('#btnClear');
        this.loadingIndicator = page.locator('#loadingIndicator');
        this.paymentsTable = page.locator('#paymentsTable');
        this.paymentRows = page.locator('#paymentsTableBody tr');
        this.recordCount = page.locator('#recordCount');
        this.summaryTotal = page.locator('#summaryTotal');
        this.noPaymentsMessage = page.locator('#noPaymentsMessage');
    }

    // ----- Acciones -----

    /** Abre el panel y espera a que el historial se cargue desde el API. */
    async open(): Promise<void> {
        await this.step('Abrir el panel y esperar el historial de pagos', async () => {
            await this.waitForApi(HISTORY_API, () => this.goto(), 'GET');
            await this.expectHistoryLoaded();
        });
    }

    async filterByDates(startDate: string, endDate: string): Promise<void> {
        await this.step(`Filtrar pagos del ${startDate} al ${endDate}`, async () => {
            await this.startDateInput.fill(startDate);
            await this.endDateInput.fill(endDate);
            await this.waitForApi(HISTORY_API, () => this.filterButton.click(), 'GET');
            await this.expectHistoryLoaded();
        });
    }

    /** Escribe un rango sin aplicar el filtro (la página lo valida al cambiar las fechas). */
    async typeDateRange(startDate: string, endDate: string): Promise<void> {
        await this.step(`Escribir el rango ${startDate} a ${endDate}`, async () => {
            await this.startDateInput.fill(startDate);
            await this.endDateInput.fill(endDate);
        });
    }

    async clearFilters(): Promise<void> {
        await this.step('Clic en "Limpiar"', async () => {
            await this.waitForApi(HISTORY_API, () => this.clearButton.click(), 'GET');
            await this.expectHistoryLoaded();
        });
    }

    // ----- Validaciones -----

    /** El indicador de carga desaparece y queda visible la tabla o el mensaje de "sin pagos". */
    async expectHistoryLoaded(): Promise<void> {
        await expect(this.loadingIndicator).toBeHidden();
        await expect(this.paymentsTable.or(this.noPaymentsMessage).filter({ visible: true }).first()).toBeVisible();
    }

    async expectWelcome(fullName: string): Promise<void> {
        await expect(this.welcomeTitle).toHaveText(`¡Hola ${fullName}!`);
    }

    async expectPaymentCount(expected: number): Promise<void> {
        await this.step(`Validar que se muestren ${expected} pagos`, async () => {
            await expect(this.recordCount).toHaveText(String(expected));
            await expect(this.totalPayments).toHaveText(String(expected));
            if (expected === 0) {
                await expect(this.noPaymentsMessage).toBeVisible();
                await expect(this.noPaymentsMessage).toContainText('Aún no has realizado ningún pago');
            } else {
                await expect(this.paymentRows).toHaveCount(expected);
            }
        });
    }

    async expectStatsCardsVisible(): Promise<void> {
        await expect(this.totalPaid).toBeVisible();
        await expect(this.totalPaid).toHaveText(/^₡/);
        await expect(this.totalPayments).toBeVisible();
        await expect(this.totalDiscounts).toBeVisible();
    }
}
