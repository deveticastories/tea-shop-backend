
import type { Response } from "express";
import mongoose from "mongoose";

import logger from "../../utils/logger.js";
import * as savingService from "./savingService.js";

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
        res.status(statusCode.CONFLICT).json({
            success: false,
            message: errorMessage,
        });
        return;
    }

    if (errorMessage.includes("not found")) {
        res.status(statusCode.NOT_FOUND).json({
            success: false,
            message: errorMessage,
        });
        return;
    }

    if (
        errorMessage.includes("Invalid saving ID") ||
        errorMessage.includes("Invalid category ID") ||
        errorMessage.includes("Invalid user ID") ||
        errorMessage.includes("Invalid pagination") ||
        errorMessage.includes("Invalid date") ||
        errorMessage.includes("Start date") ||
        errorMessage.includes("Saving amount")
    ) {
        res.status(statusCode.BAD_REQUEST).json({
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

const getUserObjectId = (req: RequestWithAuthData) => {
    if (
        !req.userId ||
        !mongoose.Types.ObjectId.isValid(req.userId)
    ) {
        throw new Error("Invalid user ID.");
    }

    return new mongoose.Types.ObjectId(req.userId);
};

// CREATE SAVING
export const createSaving = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const saving = await savingService.createSaving(
            req.body,
        );

        res.status(statusCode.CREATED).json({
            success: true,
            message: "Saving created successfully.",
            data: saving,
        });
    } catch (error) {
        handleError(res, error, "Create saving");
    }
};

// GET ALL SAVINGS
export const getAllSavings = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const page = Math.max(
            Number(req.query.page) || 1,
            1,
        );

        const limit = Math.min(
            Math.max(Number(req.query.limit) || 10, 1),
            100,
        );

        const categoryId = req.query.categoryId?.toString();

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

        const result = await savingService.getAllSavings(
            page,
            limit,
            {
                categoryId,
                startDate,
                endDate,
            },
        );

        res.status(statusCode.OK).json({
            success: true,
            message: "Savings fetched successfully.",
            data: result.savings,
            summary: {
                todaySaved: result.summary.todaySaved,
                targetPerDay: result.summary.targetPerDay,
            },
            pagination: result.pagination,
        });
    } catch (error) {
        handleError(res, error, "Get savings");
    }
};

// GET SAVING BY ID
export const getSavingById = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const saving = await savingService.findSavingById(
            req.params.id as string,
        );

        res.status(statusCode.OK).json({
            success: true,
            message: "Saving fetched successfully.",
            data: saving,
        });
    } catch (error) {
        handleError(res, error, "Get saving");
    }
};

// GET TOTAL SAVED BY CATEGORY
export const getTotalSavedByCategory = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        const totalSaved =
            await savingService.getTotalSavedByCategory(
                req.params.categoryId as string,
            );

        res.status(statusCode.OK).json({
            success: true,
            message: "Total savings fetched successfully.",
            data: {
                totalSaved,
            },
        });
    } catch (error) {
        handleError(
            res,
            error,
            "Get total saved by category",
        );
    }
};

// DELETE SAVING
export const deleteSaving = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        await savingService.deleteSaving(
            req.params.id as string,
        );

        res.status(statusCode.OK).json({
            success: true,
            message: "Saving deleted successfully.",
        });
    } catch (error) {
        handleError(res, error, "Delete saving");
    }
};
