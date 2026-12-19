import type { Response } from "express";
import mongoose from "mongoose";
import logger from "../../utils/logger.js";
import * as purchaseService from "./purchaseService.js";
import { statusCode } from "../../constants/statusCode.js";
import { message } from "../../constants/responseMessage.js";
import type { RequestWithAuthData } from "../../@types/express.js";


const handleError = (
    res: Response,
    error: unknown,
    operation: string,
) => {
    const errorMessage =
        error instanceof Error
            ? error.message
            : "Something went wrong.";


    logger.error(`${operation} failed`, { error });


    if (errorMessage.includes("already exists")) {
        return res.status(statusCode.CONFLICT).json({
            success: false,
            message: errorMessage,
        });
    }


    if (errorMessage.includes("not found")) {
        return res.status(statusCode.NOT_FOUND).json({
            success: false,
            message: errorMessage,
        });
    }


    if (
        errorMessage.includes("Invalid purchase ID") ||
        errorMessage.includes("Invalid vendor ID") ||
        errorMessage.includes("Invalid user ID")
    ) {
        return res.status(statusCode.BAD_REQUEST).json({
            success: false,
            message: errorMessage,
        });
    }


    return res.status(statusCode.BAD_REQUEST).json({
        success: false,
        message: errorMessage,
    });
};


const getUserObjectId = (req: RequestWithAuthData) => {
    if (!req.userId || !mongoose.Types.ObjectId.isValid(req.userId)) {
        throw new Error("Invalid user ID.");
    }


    return new mongoose.Types.ObjectId(req.userId);
};


export const createPurchase = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const purchase = await purchaseService.createPurchase(
            req.body,
            getUserObjectId(req),
        );


        res.status(statusCode.CREATED).json({
            success: true,
            message: message.PURCHASE_CREATED,
            data: purchase,
        });
    } catch (error) {
        handleError(res, error, "Create purchase");
    }
};


export const editPurchase = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const purchase = await purchaseService.updatePurchase(
            req.params.id as string,
            req.body,
            getUserObjectId(req),
        );


        res.status(statusCode.OK).json({
            success: true,
            message: message.PURCHASE_UPDATED,
            data: purchase,
        });
    } catch (error) {
        handleError(res, error, "Update purchase");
    }
};



export const getAllPurchases = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const page = Math.max(Number(req.query.page) || 1, 1);
        const limit = Math.min(
            Math.max(Number(req.query.limit) || 10, 1),
            100,
        );

        const search = req.query.search?.toString();
        const category = req.query.category?.toString();
        const vendorId = req.query.vendorId?.toString();

        const status =
            req.query.status === "true"
                ? true
                : req.query.status === "false"
                    ? false
                    : undefined;

        const startDate = req.query.startDate
            ? new Date(req.query.startDate.toString())
            : undefined;

        const endDate = req.query.endDate
            ? new Date(req.query.endDate.toString())
            : undefined;

        if (
            (startDate && Number.isNaN(startDate.getTime())) ||
            (endDate && Number.isNaN(endDate.getTime()))
        ) {
            res.status(statusCode.BAD_REQUEST).json({
                success: false,
                message: "Invalid date format.",
            });
            return;
        }

        const result = await purchaseService.getAllPurchases(
            page,
            limit,
            {
                search,
                category,
                vendorId,
                status,
                startDate,
                endDate,
            },
        );

        res.status(statusCode.OK).json({
            success: true,
            message: message.PURCHASE_FETCHED,
            data: result.purchases,
            summary: {
                totalSpent: result.summary.totalSpent,
                totalEntries: result.summary.totalEntries,
            },
            pagination: result.pagination,
        });
    } catch (error) {
        handleError(res, error, "Get purchases");
    }
};


export const getPurchaseById = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const purchase = await purchaseService.getPurchaseById(
            req.params.id as string,
        );


        res.status(statusCode.OK).json({
            success: true,
            message: message.PURCHASE_FETCHED,
            data: purchase,
        });
    } catch (error) {
        handleError(res, error, "Get purchase");
    }
};


export const deletePurchase = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        await purchaseService.deletePurchase(
            req.params.id as string,
            getUserObjectId(req),
        );


        res.status(statusCode.OK).json({
            success: true,
            message: message.PURCHASE_DELETED,
        });
    } catch (error) {
        handleError(res, error, "Delete purchase");
    }
};


export const updatePurchaseStatus = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const purchase = await purchaseService.updatePurchaseStatus(
            req.params.id as string,
            req.body.status,
            getUserObjectId(req),
        );


        res.status(statusCode.OK).json({
            success: true,
            message: message.PURCHASE_STATUS_UPDATED,
            data: purchase,
        });
    } catch (error) {
        handleError(res, error, "Update purchase status");
    }
};