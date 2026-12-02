import { expect, test } from '../../src/fixtures/fixtures';
import { loadData, type DashboardData, type UsersData } from '../../src/utils/testData';

const { endUser } = loadData<UsersData>('users.json');
const dashboard = loadData<DashboardData>('dashboard.json');

test.describe('Panel del usuario final - historial de pagos', () => {
    test.beforeEach(async ({ dashboardPage }) => {
        await dashboardPage.open();
    });

    test('TC-E2E-10 El panel muestra el saludo, las estadísticas y todos los pagos del usuario', async ({
        dashboardPage,
    }) => {
        await dashboardPage.expectWelcome(endUser.fullName);
        await dashboardPage.expectStatsCardsVisible();
        await dashboardPage.expectPaymentCount(dashboard.expectedTotalPayments);
        await expect(dashboardPage.summaryTotal).toHaveText(/^₡/);
    });

    for (const filter of dashboard.filters) {
        test(`TC-E2E-11 ${filter.id} Filtrar por fechas: ${filter.description}`, async ({ dashboardPage }) => {
            await dashboardPage.filterByDates(filter.startDate, filter.endDate);
            await dashboardPage.expectPaymentCount(filter.expectedCount);
        });
    }

    test('TC-E2E-12 Un rango de fechas invertido muestra una advertencia', async ({ dashboardPage }) => {
        const range = dashboard.invalidRange;
        await dashboardPage.typeDateRange(range.startDate, range.endDate);

        await dashboardPage.swal.expectShown({
            title: range.expectedTitle,
            text: range.expectedMessage,
            icon: 'warning',
        });
        await dashboardPage.swal.close();
        // La página limpia la fecha inicial y mantiene el historial completo
        await expect(dashboardPage.startDateInput).toHaveValue('');
        await dashboardPage.expectPaymentCount(dashboard.expectedTotalPayments);
    });

    test('TC-E2E-13 "Limpiar" quita el filtro y vuelve a mostrar todos los pagos', async ({ dashboardPage }) => {
        const filter = dashboard.filters[0];
        await dashboardPage.filterByDates(filter.startDate, filter.endDate);
        await dashboardPage.expectPaymentCount(filter.expectedCount);

        await dashboardPage.clearFilters();
        await expect(dashboardPage.startDateInput).toHaveValue('');
        await expect(dashboardPage.endDateInput).toHaveValue('');
        await dashboardPage.expectPaymentCount(dashboard.expectedTotalPayments);
    });
});
