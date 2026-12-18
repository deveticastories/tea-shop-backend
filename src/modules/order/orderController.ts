
import type { Request, Response } from "express";
import * as orderService from "./orderService";

import { statusCode } from "../../constants/statusCode";
import { message } from "../../constants/responseMessage";
import logger from "../../utils/logger";
import { OrderType } from "../../models/orderModel";

const handleError = (
    res: Response,
    error: unknown,
): void => {
    const errorMessage =
        error instanceof Error
            ? error.message
            : "Something went wrong.";

    logger.error("Order controller error", { error });

    if (errorMessage.toLowerCase().includes("not found")) {
        res.status(statusCode.NOT_FOUND).json({
            success: false,
            message: errorMessage,
        });
        return;
    }

    if (errorMessage.toLowerCase().includes("already exists")) {
        res.status(409).json({
            success: false,
            message: errorMessage,
        });
        return;
    }

    res.status(statusCode.BAD_REQUEST).json({
        success: false,
        message: errorMessage,
    });
};

export const createOrder = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        const order = await orderService.createOrder(
            req.body,
        );

        res.status(statusCode.CREATED).json({
            success: true,
            message: "Order created successfully.",
            data: order,
        });
    } catch (error) {
        handleError(res, error);
    }
};

export const getAllOrders = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        const search =
            typeof req.query.search === "string"
                ? req.query.search
                : undefined;

        const orderType =
            typeof req.query.orderType === "string"
                ? (req.query.orderType as OrderType)
                : undefined;

        const startDate =
            typeof req.query.startDate === "string"
                ? req.query.startDate
                : undefined;

        const endDate =
            typeof req.query.endDate === "string"
                ? req.query.endDate
                : undefined;

        const result = await orderService.getAllOrders(
            page,
            limit,
            search,
            orderType,
            startDate,
            endDate,
        );

        res.status(statusCode.OK).json({
            success: true,
            message: message.ORDER_FETCHED,
            data: result,
        });
    } catch (error) {
        handleError(res, error);
    }
};

export const getOrderById = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        const order = await orderService.getOrderById(
            req.params.id as string,
        );

        res.status(statusCode.OK).json({
            success: true,
            message: "Order fetched successfully.",
            data: order,
        });
    } catch (error) {
        handleError(res, error);
    }
};

export const updateOrder = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        const order = await orderService.updateOrder(
            req.params.id as string,
            req.body,
        );

        res.status(statusCode.OK).json({
            success: true,
            message: "Order updated successfully.",
            data: order,
        });
    } catch (error) {
        handleError(res, error);
    }
};

export const deleteOrder = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        await orderService.deleteOrder(
            req.params.id as string,
        );

        res.status(statusCode.OK).json({
            success: true,
            message: "Order deleted successfully.",
        });
    } catch (error) {
        handleError(res, error);
    }
};
