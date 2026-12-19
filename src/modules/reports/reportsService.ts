
import * as reportsRepository from "./reportsRepository";
export const getMonthlyReport = async (
    startDateInput: string,
    endDateInput: string
) => {
    const startDate = new Date(startDateInput);
    const endDate = new Date(endDateInput);

    if (
        isNaN(startDate.getTime()) ||
        isNaN(endDate.getTime())
    ) {
        throw new Error("Invalid date");
    }

    if (startDate > endDate) {
        throw new Error("startDate must be before endDate");
    }

    // Include the complete end date
    endDate.setHours(23, 59, 59, 999);

    const { orders, purchases, savings } =
        await reportsRepository.getMonthlyReportData(startDate, endDate);

    const totalSales = orders.reduce(
        (sum, order) => sum + order.totalAmount,
        0
    );

    const totalPurchases = purchases.reduce(
        (sum, purchase) => sum + purchase.amount,
        0
    );

    const totalSavings = savings.reduce(
        (sum, saving) => sum + saving.amount,
        0
    );

    const balance =
        totalSales - totalPurchases - totalSavings;

    return {
        startDate,
        endDate,

        summary: {
            totalSales,
            totalPurchases,
            totalSavings,
            balance,
        },

        counts: {
            orders: orders.length,
            purchases: purchases.length,
            savings: savings.length,
        },

        orders,
        purchases,
        savings,
    };
};
