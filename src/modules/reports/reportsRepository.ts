import OrderModel from "../../models/orderModel";
import PurchaseModel from "../../models/purchaseModel";
import SavingModel from "../../models/savingModel";


export const getMonthlyReportData = async (
    startDate: Date,
    endDate: Date
) => {
    const [orders, purchases, savings] = await Promise.all([
        OrderModel.find({
            orderDate: {
                $gte: startDate,
                $lte: endDate,
            },
        }).lean(),

        PurchaseModel.find({
            purchasedAt: {
                $gte: startDate,
                $lte: endDate,
            },
        }).lean(),

        SavingModel.find({
            date: {
                $gte: startDate,
                $lte: endDate,
            },
        }).lean(),
    ]);

    return {
        orders,
        purchases,
        savings,
    };
};
