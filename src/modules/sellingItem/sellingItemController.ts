
import type { Response } from "express";
import mongoose from "mongoose";
import logger from "../../utils/logger";
import * as sellingItemService from "./sellingItemService";
import { statusCode } from "../../constants/statusCode";
import { message } from "../../constants/responseMessage";
import type { RequestWithAuthData } from "../../@types/express";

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
        errorMessage.includes("Invalid selling item ID") ||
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

export const createSellingItem = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const sellingItem =
            await sellingItemService.createSellingItem(
                req.body,
                getUserObjectId(req),
            );

        res.status(statusCode.CREATED).json({
            success: true,
            message: message.SELLING_ITEM_CREATED,
            data: sellingItem,
        });
    } catch (error) {
        handleError(res, error, "Create selling item");
    }
};

export const editSellingItem = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const sellingItem =
            await sellingItemService.updateSellingItem(
                req.params.id as string,
                req.body,
                getUserObjectId(req),
            );

        res.status(statusCode.OK).json({
            success: true,
            message: message.SELLING_ITEM_UPDATED,
            data: sellingItem,
        });
    } catch (error) {
        handleError(res, error, "Update selling item");
    }
};

export const getAllSellingItems = async (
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
        const unit = req.query.unit?.toString();
        const availabilityStatus =
            req.query.availabilityStatus?.toString();

        const status =
            req.query.status === "true"
                ? true
                : req.query.status === "false"
                    ? false
                    : undefined;

        const result =
            await sellingItemService.getAllSellingItems(
                page,
                limit,
                {
                    search,
                    unit: unit as
                        | "pcs"
                        | "cup"
                        | "glass"
                        | "plate",
                    availabilityStatus: availabilityStatus as
                        | "Available"
                        | "Sold out",
                    status,
                },
            );

        res.status(statusCode.OK).json({
            success: true,
            message: message.SELLING_ITEM_FETCHED,
            data: result.sellingItems,
            pagination: result.pagination,
        });
    } catch (error) {
        handleError(res, error, "Get selling items");
    }
};

export const getSellingItemById = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const sellingItem =
            await sellingItemService.getSellingItemById(
                req.params.id as string,
            );

        res.status(statusCode.OK).json({
            success: true,
            message: message.SELLING_ITEM_FETCHED,
            data: sellingItem,
        });
    } catch (error) {
        handleError(res, error, "Get selling item");
    }
};

export const deleteSellingItem = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        await sellingItemService.deleteSellingItem(
            req.params.id as string,
            getUserObjectId(req),
        );

        res.status(statusCode.OK).json({
            success: true,
            message: message.SELLING_ITEM_DELETED,
        });
    } catch (error) {
        handleError(res, error, "Delete selling item");
    }
};

export const updateSellingItemAvailabilityStatus = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const sellingItem =
            await sellingItemService.updateSellingItemAvailabilityStatus(
                req.params.id as string,
                req.body.availabilityStatus,
                getUserObjectId(req),
            );

        res.status(statusCode.OK).json({
            success: true,
            message: message.SELLING_ITEM_AVAILABILITY_STATUS_UPDATED,
            data: sellingItem,
        });
    } catch (error) {
        handleError(
            res,
            error,
            "Update selling item availability status",
        );
    }
};

export const updateSellingItemStatus = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const sellingItem =
            await sellingItemService.updateSellingItemStatus(
                req.params.id as string,
                req.body.status,
                getUserObjectId(req),
            );

        res.status(statusCode.OK).json({
            success: true,
            message: message.SELLING_ITEM_STATUS_UPDATED,
            data: sellingItem,
        });
    } catch (error) {
        handleError(res, error, "Update selling item status");
    }
};
