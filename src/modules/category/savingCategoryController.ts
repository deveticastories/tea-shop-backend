import type { Request, Response } from "express";
import * as savingCategoryService from "./savingCategoryService";

import { statusCode } from "../../constants/statusCode";
import { message } from "../../constants/responseMessage";
import logger from "../../utils/logger";

const handleError = (
    res: Response,
    error: unknown,
): void => {
    const errorMessage =
        error instanceof Error
            ? error.message
            : "Something went wrong.";

    logger.error("Saving category controller error", { error });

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

export const createSavingCategory = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        const category =
            await savingCategoryService.createSavingCategory(
                req.body,
            );

        res.status(statusCode.CREATED).json({
            success: true,
            message: message.SAVING_CATEGORY_CREATED,
            data: category,
        });
    } catch (error) {
        handleError(res, error);
    }
};

export const getAllSavingCategories = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        const page = Number(req.query.page ?? 1);
        const limit = Number(req.query.limit ?? 10);

        const search =
            typeof req.query.search === "string"
                ? req.query.search
                : undefined;

        const result =
            await savingCategoryService.getAllSavingCategories(
                page,
                limit,
                search,
            );

        res.status(statusCode.OK).json({
            success: true,
            message: message.SAVING_CATEGORY_FETCHED,
            data: result.categories,
            pagination: result.pagination,
        });
    } catch (error) {
        handleError(res, error);
    }
};

export const getSavingCategoryById = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        const category =
            await savingCategoryService.getSavingCategoryById(
                req.params.id as string,
            );

        res.status(statusCode.OK).json({
            success: true,
            message: message.SAVING_CATEGORY_FETCHED,
            data: category,
        });
    } catch (error) {
        handleError(res, error);
    }
};

export const deleteSavingCategory = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        await savingCategoryService.deleteSavingCategory(
            req.params.id as string,
        );

        res.status(statusCode.OK).json({
            success: true,
            message: message.SAVING_CATEGORY_DELETED,
        });
    } catch (error) {
        handleError(res, error);
    }
};