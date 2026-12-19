
import { Types } from "mongoose";
import OrderModel from "../../models/orderModel";
import type {
    Order,
    OrderType,
} from "../../models/orderModel";

export interface OrderFilters {
    search?: string;
    orderType?: OrderType;
    startDate?: Date;
    endDate?: Date;
}

const escapeRegex = (value: string): string =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const createOrder = async (data: Partial<Order>) => {
    return OrderModel.create(data);
};

export const findById = async (id: string) => {
    return OrderModel.findOne({
        _id: new Types.ObjectId(id),
        isDeleted: false,
    });
};


export const getAllOrders = async (
    page: number,
    limit: number,
    filters: OrderFilters,
) => {
    const query: Record<string, unknown> = {
        isDeleted: false,
    };

    if (filters.search) {
        query.note = {
            $regex: escapeRegex(filters.search),
            $options: "i",
        };
    }

    if (filters.orderType) {
        query.orderType = filters.orderType;
    }

    if (filters.startDate || filters.endDate) {
        query.orderDate = {
            ...(filters.startDate && {
                $gte: filters.startDate,
            }),
            ...(filters.endDate && {
                $lte: filters.endDate,
            }),
        };
    }

    const skip = (page - 1) * limit;

    const [orders, totalRecords, summary] = await Promise.all([
        OrderModel.find(query)
            .sort({ orderDate: -1 })
            .skip(skip)
            .limit(limit)
            .populate("items.sellingItemId", "name price"),

        OrderModel.countDocuments(query),

        OrderModel.aggregate([
            { $match: query },
            {
                $group: {
                    _id: null,
                    totalSales: { $sum: 1 },
                    totalAmount: { $sum: "$totalAmount" },
                },
            },
        ]),
    ]);

    return {
        orders,
        summary: {
            totalSales: summary[0]?.totalSales ?? 0,
            totalAmount: summary[0]?.totalAmount ?? 0,
        },
        pagination: {
            totalRecords,
            page,
            limit,
            totalPages: Math.ceil(totalRecords / limit),
        },
    };
};


export const updateOrder = async (
    id: string,
    data: Partial<Order>,
) => {
    return OrderModel.findOneAndUpdate(
        {
            _id: new Types.ObjectId(id),
            isDeleted: false,
        },
        {
            $set: data,
        },
        {
            new: true,
            runValidators: true,
        },
    );
};

export const softDeleteOrder = async (id: string) => {
    return OrderModel.findOneAndUpdate(
        {
            _id: new Types.ObjectId(id),
            isDeleted: false,
        },
        {
            $set: {
                isDeleted: true,
            },
        },
        {
            new: true,
        },
    );
};
