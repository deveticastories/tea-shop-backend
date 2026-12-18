import { Types } from "mongoose";
import SavingCategoryModel from "../../models/savingCategoryModel.js";
import type {
    SavingCategory,
    SavingRepeatType,
} from "../../models/savingCategoryModel.js";

export interface SavingCategoryFilters {
    search?: string;
}

const escapeRegex = (value: string): string =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const createSavingCategory = async (data: {
    name: string;
    targetAmount: number;
    dueDate: Date;
    repeats: SavingRepeatType;
    savePerDay: number;
}) => {
    return SavingCategoryModel.create(data);
};

export const findById = async (id: string) => {
    return SavingCategoryModel.findOne({
        _id: new Types.ObjectId(id),
        isDeleted: false,
    });
};

export const findByName = async (name: string) => {
    return SavingCategoryModel.findOne({
        name: {
            $regex: `^${escapeRegex(name.trim())}$`,
            $options: "i",
        },
        isDeleted: false,
    });
};

export const getAllSavingCategories = async (
    page: number,
    limit: number,
    filters: SavingCategoryFilters,
) => {
    const query: Record<string, unknown> = {
        isDeleted: false,
    };

    if (filters.search) {
        query.name = {
            $regex: escapeRegex(filters.search),
            $options: "i",
        };
    }

    const skip = (page - 1) * limit;

    const [categories, total] = await Promise.all([
        SavingCategoryModel.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

        SavingCategoryModel.countDocuments(query),
    ]);

    return {
        categories,
        pagination: {
            totalRecords: total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const softDeleteSavingCategory = async (id: string) => {
    return SavingCategoryModel.findOneAndUpdate(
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