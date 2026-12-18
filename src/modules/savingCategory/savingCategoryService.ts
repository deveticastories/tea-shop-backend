import mongoose from "mongoose";

import * as savingCategoryRepository from "./savingCategoryRepository";
import logger from "../../utils/logger";
import { CreateSavingCategoryInput } from "../../validation/savingCategoryValidation";


const getTodayIST = (): Date => {
    const now = new Date();

    const indiaTime = new Date(
        now.getTime() + 5.5 * 60 * 60 * 1000,
    );

    return new Date(
        Date.UTC(
            indiaTime.getUTCFullYear(),
            indiaTime.getUTCMonth(),
            indiaTime.getUTCDate(),
        ),
    );
};

const parseDueDate = (date: string): Date => {
    return new Date(`${date}T00:00:00+05:30`);
};

const calculateSavePerDay = (
    targetAmount: number,
    dueDate: Date,
): number => {
    const today = getTodayIST();

    const dueDateIST = new Date(
        dueDate.getTime() + 5.5 * 60 * 60 * 1000,
    );

    const dueDay = Date.UTC(
        dueDateIST.getUTCFullYear(),
        dueDateIST.getUTCMonth(),
        dueDateIST.getUTCDate(),
    );

    const daysRemaining = Math.max(
        1,
        Math.ceil(
            (dueDay - today.getTime()) /
                (24 * 60 * 60 * 1000),
        ),
    );

    return Number(
        (targetAmount / daysRemaining).toFixed(2),
    );
};

export const createSavingCategory = async (
    data: CreateSavingCategoryInput,
) => {
    try {
        logger.info("Creating saving category", {
            name: data.name,
        });

        const existingCategory =
            await savingCategoryRepository.findByName(
                data.name,
            );

        if (existingCategory) {
            throw new Error(
                "Saving category already exists.",
            );
        }

        const dueDate = parseDueDate(data.dueDate);
        const today = getTodayIST();

        if (dueDate < today) {
            throw new Error(
                "Due date cannot be in the past.",
            );
        }

        const savePerDay = calculateSavePerDay(
            data.targetAmount,
            dueDate,
        );

        const category =
            await savingCategoryRepository.createSavingCategory({
                name: data.name,
                targetAmount: data.targetAmount,
                dueDate,
                repeats: data.repeats,
                savePerDay,
            });

        logger.info("Saving category created successfully", {
            categoryId: category._id,
        });

        return category;
    } catch (error) {
        logger.error("Create saving category service failed", {
            error,
        });

        throw error;
    }
};

export const getAllSavingCategories = async (
    page: number,
    limit: number,
    search?: string,
) => {
    try {
        logger.info("Fetching saving categories", {
            page,
            limit,
            search,
        });

        if (!Number.isInteger(page) || page < 1) {
            throw new Error(
                "Page must be a positive integer.",
            );
        }

        if (
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 100
        ) {
            throw new Error(
                "Limit must be between 1 and 100.",
            );
        }

        return await savingCategoryRepository.getAllSavingCategories(
            page,
            limit,
            { search },
        );
    } catch (error) {
        logger.error("Get saving categories service failed", {
            error,
        });

        throw error;
    }
};

export const getSavingCategoryById = async (id: string) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error(
                "Invalid saving category ID.",
            );
        }

        const category =
            await savingCategoryRepository.findById(id);

        if (!category) {
            throw new Error(
                "Saving category not found.",
            );
        }

        return category;
    } catch (error) {
        logger.error("Get saving category service failed", {
            error,
        });

        throw error;
    }
};

export const deleteSavingCategory = async (id: string) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error(
                "Invalid saving category ID.",
            );
        }

        const category =
            await savingCategoryRepository.softDeleteSavingCategory(
                id,
            );

        if (!category) {
            throw new Error(
                "Saving category not found.",
            );
        }

        return category;
    } catch (error) {
        logger.error("Delete saving category service failed", {
            error,
        });

        throw error;
    }
};