
import { Types } from "mongoose";

import SavingModel from "../../models/savingModel";
import SavingCategoryModel from "../../models/categoryModel";

export interface SavingFilters {
    categoryId?: string;
    startDate?: Date;
    endDate?: Date;
}

export const createSaving = async (data: {
    categoryId: string;
    amount: number;
    date?: Date;
}) => {
    return SavingModel.create({
        categoryId: new Types.ObjectId(data.categoryId),
        amount: data.amount,
        date: data.date ?? new Date(),
    });
};

export const findById = async (id: string) => {
    if (!Types.ObjectId.isValid(id)) {
        return null;
    }

    return SavingModel.findOne({
        _id: new Types.ObjectId(id),
        isDeleted: false,
    }).populate("categoryId", "name targetAmount savePerDay");
};

export const getAllSavings = async (
    page: number,
    limit: number,
    filters: SavingFilters,
) => {
    const query: Record<string, any> = {
        isDeleted: false,
    };

    if (filters.categoryId) {
        query.categoryId = new Types.ObjectId(
            filters.categoryId,
        );
    }

    if (filters.startDate || filters.endDate) {
        query.date = {};

        if (filters.startDate) {
            query.date.$gte = filters.startDate;
        }

        if (filters.endDate) {
            query.date.$lte = filters.endDate;
        }
    }

    const skip = (page - 1) * limit;

    const [savings, total] = await Promise.all([
        SavingModel.find(query)
            .populate("categoryId", "name targetAmount savePerDay")
            .sort({ date: -1 })
            .skip(skip)
            .limit(limit),

        SavingModel.countDocuments(query),
    ]);

    return {
        savings,
        total,
    };
};
export const getTotalSavedByCategory = async (
    categoryId: string,
) => {
    if (!Types.ObjectId.isValid(categoryId)) {
        return 0;
    }

    const result = await SavingModel.aggregate([
        {
            $match: {
                categoryId: new Types.ObjectId(categoryId),
                isDeleted: false,
            },
        },
        {
            $group: {
                _id: "$categoryId",
                totalSaved: {
                    $sum: "$amount",
                },
            },
        },
    ]);

    return result[0]?.totalSaved ?? 0;
};

export const softDeleteSaving = async (id: string) => {
    if (!Types.ObjectId.isValid(id)) {
        return null;
    }

    return SavingModel.findOneAndUpdate(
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
export const getTodaySavings = async (
    startOfDay: Date,
    endOfDay: Date,
    categoryId?: string,
) => {
    const query: Record<string, any> = {
        isDeleted: false,
        date: {
            $gte: startOfDay,
            $lte: endOfDay,
        },
    };

    if (categoryId) {
        query.categoryId = new Types.ObjectId(categoryId);
    }

    return SavingModel.aggregate([
        {
            $match: query,
        },
        {
            $group: {
                _id: null,
                totalSaved: {
                    $sum: "$amount",
                },
            },
        },
    ]);
};export const getTargetPerDay = async (
    categoryId?: string,
) => {
    const query: Record<string, any> = {
        isDeleted: false,
    };

    if (categoryId) {
        query._id = new Types.ObjectId(categoryId);
    }

    return SavingCategoryModel.aggregate([
        {
            $match: query,
        },
        {
            $group: {
                _id: null,
                totalTargetPerDay: {
                    $sum: "$savePerDay",
                },
            },
        },
    ]);
};