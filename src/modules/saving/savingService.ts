
import { Types } from "mongoose";

import SavingCategoryModel from "../../models/categoryModel";

import * as SavingRepository from "./savingRepository";

import type {
    SavingFilters,
} from "./savingRepository";

// CREATE SAVING
export const createSaving = async (data: {
    categoryId: string;
    amount: number;
    date?: Date;
}) => {
    // Validate category ID
    if (!Types.ObjectId.isValid(data.categoryId)) {
        throw new Error("Invalid category ID");
    }

    // Validate amount
    if (!Number.isFinite(data.amount) || data.amount <= 0) {
        throw new Error("Saving amount must be greater than zero");
    }

    // Find category
    const category = await SavingCategoryModel.findOne({
        _id: new Types.ObjectId(data.categoryId),
        isDeleted: false,
    });

    if (!category) {
        throw new Error("Saving category not found");
    }

    // Get previous savings
    const previousSaved =
        await SavingRepository.getTotalSavedByCategory(
            data.categoryId,
        );

    // Calculate total saved
    const totalSaved = previousSaved + data.amount;

    // Calculate remaining amount
    const remainingAmount = Math.max(
        0,
        category.targetAmount - totalSaved,
    );

    // Calculate progress percentage
    const progressPercentage =
        category.targetAmount > 0
            ? Math.min(
                  100,
                  (totalSaved / category.targetAmount) * 100,
              )
            : 100;

    // Create saving transaction
    const saving = await SavingRepository.createSaving(data);

    return {
        saving,
        summary: {
            targetAmount: category.targetAmount,
            previousSaved,
            currentSaving: data.amount,
            totalSaved,
            remainingAmount,
            progressPercentage: Number(
                progressPercentage.toFixed(2),
            ),
            isTargetCompleted:
                totalSaved >= category.targetAmount,
        },
    };
};

// GET SAVING BY ID
export const findSavingById = async (id: string) => {
    if (!Types.ObjectId.isValid(id)) {
        throw new Error("Invalid saving ID");
    }

    const saving = await SavingRepository.findById(id);

    if (!saving) {
        throw new Error("Saving not found");
    }

    return saving;
};

// GET ALL SAVINGS WITH FILTERS AND SUMMARY
export const getAllSavings = async (
    page: number,
    limit: number,
    filters: SavingFilters,
) => {
    if (
        !Number.isInteger(page) ||
        !Number.isInteger(limit) ||
        page < 1 ||
        limit < 1
    ) {
        throw new Error("Invalid pagination values");
    }

    if (
        filters.categoryId &&
        !Types.ObjectId.isValid(filters.categoryId)
    ) {
        throw new Error("Invalid category ID");
    }

    if (
        filters.startDate &&
        Number.isNaN(filters.startDate.getTime())
    ) {
        throw new Error("Invalid start date");
    }

    if (
        filters.endDate &&
        Number.isNaN(filters.endDate.getTime())
    ) {
        throw new Error("Invalid end date");
    }

    if (
        filters.startDate &&
        filters.endDate &&
        filters.startDate > filters.endDate
    ) {
        throw new Error("Start date cannot be after end date");
    }

    // Calculate today's date range
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // Fetch list and summary data
    const [
        result,
        todaySavedResult,
        targetPerDayResult,
    ] = await Promise.all([
        SavingRepository.getAllSavings(
            page,
            limit,
            filters,
        ),

        SavingRepository.getTodaySavings(
            startOfDay,
            endOfDay,
            filters.categoryId,
        ),

        SavingRepository.getTargetPerDay(
            filters.categoryId,
        ),
    ]);

    const todaySaved =
        todaySavedResult[0]?.totalSaved ?? 0;

    const targetPerDay =
        targetPerDayResult[0]?.totalTargetPerDay ?? 0;

    return {
        savings: result.savings,

        summary: {
            todaySaved,
            targetPerDay,
        },

        pagination: {
            totalRecords: result.total,
            page,
            limit,
            totalPages: Math.ceil(result.total / limit),
        },
    };
};

// GET TOTAL SAVED BY CATEGORY
export const getTotalSavedByCategory = async (
    categoryId: string,
) => {
    if (!Types.ObjectId.isValid(categoryId)) {
        throw new Error("Invalid category ID");
    }

    return SavingRepository.getTotalSavedByCategory(
        categoryId,
    );
};

// SOFT DELETE SAVING
export const deleteSaving = async (id: string) => {
    if (!Types.ObjectId.isValid(id)) {
        throw new Error("Invalid saving ID");
    }

    const saving = await SavingRepository.softDeleteSaving(id);

    if (!saving) {
        throw new Error("Saving not found");
    }

    return saving;
};
