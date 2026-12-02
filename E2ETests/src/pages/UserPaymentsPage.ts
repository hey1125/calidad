import { expect, type Locator, type Page } from '@playwright/test';
import { UserSidebar } from '../components/UserSidebar';
import { BasePage } from './BasePage';

const PENDING_API = 'Payment/GetUserHistoryPayment';

/** "Mis pagos pendientes" (/User/UserPayments): lista de pendientes y ventana para pagar. */
export class UserPaymentsPage extends BasePage {
    protected readonly path = '/User/UserPayments';
    readonly sidebar: UserSidebar;

    // ----- Localizadores -----
    readonly heading: Locator;
    readonly userInfo: Locator;
    readonly refreshButton: Locator;
    readonly table: Locator;
    readonly rows: Locator;
    readonly payButtons: Locator;
    // Ventana "Procesar pago" (SweetAlert con formulario)
    readonly ibanInput: Locator;
    readonly promoList: Locator;
    readonly noPromoOption: Locator;

    constructor(page: Page) {
        super(page);
        this.sidebar = new UserSidebar(page);
        this.heading = page.getByRole('heading', { name: 'Mis pagos pendientes' });
        this.userInfo = page.locator('#userInfo');
        this.refreshButton = page.locator('#btnRefrescar');
        this.table = page.locator('#tblPayments');
        this.rows = this.table.locator('tbody tr');
        this.payButtons = this.table.locator('tbody').getByRole('button', { name: 'Pagar' });
        this.ibanInput = page.locator('#swalIBAN');
        this.promoList = page.locator('#promoList');
        this.noPromoOption = this.promoOption('Sin promoción');
    }

    /** Opción de promoción de la ventana de pago, buscada por el texto de su etiqueta. */
    promoOption(label: string): Locator {
        return this.promoList.locator('.form-check', { hasText: label }).locator('input[name="promoChoice"]');
    }

    // ----- Acciones -----

    /** Abre la página y espera la lista de pagos del API. */
    async open(): Promise<void> {
        await this.step('Abrir "Mis pagos pendientes" y esperar la lista', async () => {
            await this.waitForApi(PENDING_API, () => this.goto(), 'GET');
            await this.expectTableReady();
        });
    }

    async openFromSidebar(): Promise<void> {
        await this.step('Ir a "Pagos" desde el menú lateral', async () => {
            await this.waitForApi(PENDING_API, () => this.sidebar.paymentsLink.click(), 'GET');
            await this.expectTableReady();
        });
    }

    /**
     * Cantidad de pagos pendientes. Espera a que DataTables dibuje al menos un botón "Pagar";
     * si no hay ninguno, la base ya no tiene pendientes para este usuario.
     */
    async pendingCount(): Promise<number> {
        await expect(
            this.payButtons.first(),
            'No hay pagos pendientes. Volvé a cargar los datos con BilleTico_datos_prueba.sql',
        ).toBeVisible();
        return this.payButtons.count();
    }

    async openPayDialogForFirstPending(): Promise<void> {
        await this.step('Clic en "Pagar" del primer pago pendiente', async () => {
            await this.payButtons.first().click();
            await this.swal.expectShown({ title: 'Procesar pago' });
        });
    }

    async typeIban(iban: string): Promise<void> {
        await this.step(`Escribir el IBAN "${iban || 'vacío'}"`, async () => {
            await this.ibanInput.fill(iban);
        });
    }

    /** Elige una promoción por su etiqueta (o "Sin promoción" si es null) cuando terminan de cargar. */
    async choosePromotion(label: string | null): Promise<void> {
        await this.step(`Elegir promoción: ${label ?? 'Sin promoción'}`, async () => {
            await expect(this.noPromoOption, 'Las promociones deberían terminar de cargar').toBeVisible();
            await this.promoOption(label ?? 'Sin promoción').check();
        });
    }

    async continuePayment(): Promise<void> {
        await this.step('Clic en "Continuar"', async () => {
            await this.swal.confirm();
        });
    }

    async confirmPaymentAndWait(): Promise<void> {
        await this.step('Confirmar el pago y esperar la respuesta del API', async () => {
            await this.waitForApi('Payment/Confirm', () => this.swal.confirm(), 'PUT');
        });
    }

    // ----- Validaciones -----

    /** DataTables terminó de dibujar: hay filas de datos o la fila de "sin datos". */
    async expectTableReady(): Promise<void> {
        await expect(this.table).toBeVisible();
        await expect(this.rows.first()).toBeVisible();
    }

    async expectUserInfo(fullName: string, nationalId: string): Promise<void> {
        await expect(this.userInfo).toBeVisible();
        await expect(this.userInfo).toContainText(fullName);
        await expect(this.userInfo).toContainText(nationalId);
    }

    async expectAllRowsPending(): Promise<void> {
        const statusCells = this.rows.locator('td:nth-child(4)');
        const count = await statusCells.count();
        for (let i = 0; i < count; i++) {
            await expect(statusCells.nth(i)).toHaveText(/pendiente/i);
        }
    }
}
