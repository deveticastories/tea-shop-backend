
import mongoose, { Types } from "mongoose";

import * as orderRepository from "./orderRepository";
import SellingItemModel from "../../models/sellingItemModel";
import logger from "../../utils/logger";

import type { OrderType } from "../../models/orderModel";

interface OrderItemInput {
    sellingItemId: string;
    quantity: number;
}

export interface CreateOrderInput {
    orderType: OrderType;
    items?: OrderItemInput[];
    totalAmount?: number;
    note?: string;
}

export interface UpdateOrderInput {
    orderType?: OrderType;
    items?: OrderItemInput[];
    totalAmount?: number;
    note?: string;
}

const calculateOrderItems = async (items: OrderItemInput[]) => {
    if (!items || items.length === 0) {
        throw new Error("Please select at least one item.");
    }

    const itemIds = items.map((item) => {
        if (!Types.ObjectId.isValid(item.sellingItemId)) {
            throw new Error("Invalid selling item ID.");
        }

        if (
            !Number.isInteger(item.quantity) ||
            item.quantity < 1
        ) {
            throw new Error("Quantity must be at least 1.");
        }

        return new Types.ObjectId(item.sellingItemId);
    });

    const sellingItems = await SellingItemModel.find({
        _id: { $in: itemIds },
        isDeleted: false,
    });

    const sellingItemMap = new Map(
        sellingItems.map((item) => [
            item._id.toString(),
            item,
        ]),
    );

    const orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
        const sellingItem = sellingItemMap.get(
            item.sellingItemId,
        );

        if (!sellingItem) {
            throw new Error(
                `Selling item not found: ${item.sellingItemId}`,
            );
        }

        const price = Number(sellingItem.price);

        if (!Number.isFinite(price) || price < 0) {
            throw new Error(
                `Invalid price for selling item: ${sellingItem.name}`,
            );
        }

        const itemTotal = price * item.quantity;

        orderItems.push({
            sellingItemId: sellingItem._id,
            quantity: item.quantity,
            total: itemTotal,
        });

        totalAmount += itemTotal;
    }

    return {
        orderItems,
        totalAmount,
    };
};

// CREATE ORDER

export const createOrder = async (data: CreateOrderInput) => {
    try {
        if (data.orderType === "Pick items") {
            const { orderItems, totalAmount } =
                await calculateOrderItems(data.items ?? []);

            const order = await orderRepository.createOrder({
                orderType: "Pick items",
                items: orderItems,
                totalAmount,
                note: data.note,
            });

            logger.info("Order created successfully", {
                orderId: order._id,
            });

            return order;
        }

        if (data.orderType === "Total only") {
            if (
                data.totalAmount === undefined ||
                !Number.isFinite(data.totalAmount) ||
                data.totalAmount < 0
            ) {
                throw new Error("Valid total amount is required.");
            }

            if (data.items && data.items.length > 0) {
                throw new Error(
                    "Items are not allowed for Total only orders.",
                );
            }

            const order = await orderRepository.createOrder({
                orderType: "Total only",
                items: [],
                totalAmount: data.totalAmount,
                note: data.note,
            });

            logger.info("Order created successfully", {
                orderId: order._id,
            });

            return order;
        }

        throw new Error("Invalid order type.");
    } catch (error) {
        logger.error("Create order service failed", {
            error,
        });

        throw error;
    }
};


export const getAllOrders = async (
    page: number,
    limit: number,
    search?: string,
    orderType?: OrderType,
    startDate?: string,
    endDate?: string,
) => {
    try {
        if (!Number.isInteger(page) || page < 1) {
            throw new Error("Page must be a positive integer.");
        }

        if (
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 100
        ) {
            throw new Error("Limit must be between 1 and 100.");
        }

        const parseDate = (
            value: string,
            isEndDate: boolean,
        ): Date => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                throw new Error(
                    "Date must be in YYYY-MM-DD format.",
                );
            }

            const date = new Date(
                `${value}T${
                    isEndDate
                        ? "23:59:59.999"
                        : "00:00:00.000"
                }+05:30`,
            );

            if (
                Number.isNaN(date.getTime()) ||
                date.toLocaleDateString("en-CA", {
                    timeZone: "Asia/Kolkata",
                }) !== value
            ) {
                throw new Error("Invalid date.");
            }

            return date;
        };

        const fromDate = startDate
            ? parseDate(startDate, false)
            : undefined;

        const toDate = endDate
            ? parseDate(endDate, true)
            : undefined;

        if (fromDate && toDate && fromDate > toDate) {
            throw new Error(
                "Start date cannot be greater than end date.",
            );
        }

        logger.info("Fetching orders", {
            page,
            limit,
            search,
            orderType,
            startDate,
            endDate,
        });

        return await orderRepository.getAllOrders(
            page,
            limit,
            {
                search,
                orderType,
                startDate: fromDate,
                endDate: toDate,
            },
        );
    } catch (error) {
        logger.error("Get orders service failed", {
            error,
        });

        throw error;
    }
};


// GET ORDER BY ID

export const getOrderById = async (id: string) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error("Invalid order ID.");
        }

        const order = await orderRepository.findById(id);

        if (!order) {
            throw new Error("Order not found.");
        }

        return order;
    } catch (error) {
        logger.error("Get order service failed", {
            error,
        });

        throw error;
    }
};

// UPDATE ORDER

export const updateOrder = async (
    id: string,
    data: UpdateOrderInput,
) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error("Invalid order ID.");
        }

        const existingOrder =
            await orderRepository.findById(id);

        if (!existingOrder) {
            throw new Error("Order not found.");
        }

        const finalOrderType =
            data.orderType ?? existingOrder.orderType;

        const updateData: Record<string, unknown> = {};

        if (data.note !== undefined) {
            updateData.note = data.note;
        }

        if (finalOrderType === "Pick items") {
            if (data.totalAmount !== undefined) {
                throw new Error(
                    "Total amount is calculated automatically for Pick items orders.",
                );
            }

            if (
                data.items !== undefined ||
                existingOrder.orderType !== "Pick items"
            ) {
                const itemsToCalculate =
                    data.items ??
                    (existingOrder.orderType === "Pick items"
                        ? existingOrder.items.map((item) => ({
                              sellingItemId:
                                  item.sellingItemId.toString(),
                              quantity: item.quantity,
                          }))
                        : []);

                const { orderItems, totalAmount } =
                    await calculateOrderItems(itemsToCalculate);

                updateData.items = orderItems;
                updateData.totalAmount = totalAmount;
            }
        } else {
            if (data.items && data.items.length > 0) {
                throw new Error(
                    "Items are not allowed for Total only orders.",
                );
            }

            if (
                data.totalAmount !== undefined
            ) {
                if (
                    !Number.isFinite(data.totalAmount) ||
                    data.totalAmount < 0
                ) {
                    throw new Error(
                        "Valid total amount is required.",
                    );
                }

                updateData.totalAmount = data.totalAmount;
            } else if (
                existingOrder.orderType !== "Total only"
            ) {
                throw new Error(
                    "Total amount is required when changing to Total only.",
                );
            }

            updateData.items = [];
        }

        if (data.orderType !== undefined) {
            updateData.orderType = finalOrderType;
        }

        if (Object.keys(updateData).length === 0) {
            throw new Error(
                "At least one field is required to update the order.",
            );
        }

        const order = await orderRepository.updateOrder(
            id,
            updateData,
        );

        if (!order) {
            throw new Error("Order update failed.");
        }

        logger.info("Order updated successfully", {
            orderId: order._id,
        });

        return order;
    } catch (error) {
        logger.error("Update order service failed", {
            error,
        });

        throw error;
    }
};

// DELETE ORDER

export const deleteOrder = async (id: string) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error("Invalid order ID.");
        }

        const order =
            await orderRepository.softDeleteOrder(id);

        if (!order) {
            throw new Error("Order not found.");
        }

        logger.info("Order deleted successfully", {
            orderId: order._id,
        });

        return order;
    } catch (error) {
        logger.error("Delete order service failed", {
            error,
        });

        throw error;
    }
};
