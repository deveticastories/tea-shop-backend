
import type { Response } from "express";
import mongoose from "mongoose";
import logger from "../../utils/logger.js";
import * as vendorService from "./vendorService.js";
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

export const createVendor = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const vendor = await vendorService.createVendor(
            req.body,
            getUserObjectId(req),
        );

        res.status(statusCode.CREATED).json({
            success: true,
            message: message.VENDOR_CREATED,
            data: vendor,
        });
    } catch (error) {
        handleError(res, error, "Create vendor");
    }
};

export const editVendor = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const vendor = await vendorService.updateVendor(
            req.params.id as string,
            req.body,
            getUserObjectId(req),
        );

        res.status(statusCode.OK).json({
            success: true,
            message: message.VENDOR_UPDATED,
            data: vendor,
        });
    } catch (error) {
        handleError(res, error, "Update vendor");
    }
};

export const getAllVendors = async (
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

        const status =
            req.query.status === "true"
                ? true
                : req.query.status === "false"
                    ? false
                    : undefined;

        const result = await vendorService.getAllVendors(
            page,
            limit,
            {
                search,
                status,
            },
        );

        res.status(statusCode.OK).json({
            success: true,
            message: message.VENDOR_FETCHED,
            data: result.vendors,
            pagination: result.pagination,
        });
    } catch (error) {
        handleError(res, error, "Get vendors");
    }
};

export const getVendorById = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const vendor = await vendorService.getVendorById(
            req.params.id as string,
        );

        res.status(statusCode.OK).json({
            success: true,
            message: message.VENDOR_FETCHED,
            data: vendor,
        });
    } catch (error) {
        handleError(res, error, "Get vendor");
    }
};

export const deleteVendor = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        await vendorService.deleteVendor(
            req.params.id as string,
            getUserObjectId(req),
        );

        res.status(statusCode.OK).json({
            success: true,
            message: message.VENDOR_DELETED,
        });
    } catch (error) {
        handleError(res, error, "Delete vendor");
    }
};

export const updateVendorStatus = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const vendor = await vendorService.updateVendorStatus(
            req.params.id as string,
            req.body.status,
            getUserObjectId(req),
        );

        res.status(statusCode.OK).json({
            success: true,
            message: message.VENDOR_STATUS_UPDATED,
            data: vendor,
        });
    } catch (error) {
        handleError(res, error, "Update vendor status");
    }
};
