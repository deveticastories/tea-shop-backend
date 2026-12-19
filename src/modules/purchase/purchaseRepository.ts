import mongoose from "mongoose";

import PurchaseModel from "../../models/purchaseModel.js";

import type {
    Purchase,
    PurchaseDocument,
} from "../../models/purchaseModel.js";


export interface PurchaseFilters {
    search?: string;
    status?: boolean;
    category?: string;
    vendorId?: string;
    startDate?: Date;
    endDate?: Date;
}


export const create = async (
    purchaseData: Partial<Purchase>,
    createdBy?: string,
): Promise<PurchaseDocument> => {
    return PurchaseModel.create({
        ...purchaseData,
        ...(createdBy && {
            createdBy: new mongoose.Types.ObjectId(createdBy),
        }),
    });
};


export const findById = async (
    id: string,
): Promise<PurchaseDocument | null> => {
    return PurchaseModel.findOne({
        _id: id,
        isDeleted: false,
    }).populate("vendorId", "name slug");
};


export const findByVendorId = async (
    vendorId: string,
): Promise<PurchaseDocument[]> => {
    return PurchaseModel.find({
        vendorId,
        isDeleted: false,
    })
        .populate("vendorId", "name slug")
        .sort({ purchasedAt: -1 });
};


export const findByCategory = async (
    category: string,
): Promise<PurchaseDocument[]> => {
    return PurchaseModel.find({
        category,
        isDeleted: false,
    })
        .populate("vendorId", "name slug")
        .sort({ purchasedAt: -1 });
};


export const updateById = async (
    id: string,
    updateData: Partial<Purchase>,
    updatedBy?: string,
): Promise<PurchaseDocument | null> => {
    return PurchaseModel.findOneAndUpdate(
        {
            _id: id,
            isDeleted: false,
        },
        {
            $set: {
                ...updateData,
                ...(updatedBy && {
                    updatedBy: new mongoose.Types.ObjectId(updatedBy),
                }),
            },
        },
        {
            new: true,
            runValidators: true,
        },
    ).populate("vendorId", "name slug");
};



export const getAllPurchases = async (
    page: number,
    limit: number,
    filters: PurchaseFilters,
) => {
    const query: Record<string, unknown> = {
        isDeleted: false,
    };

    if (filters.search) {
        const searchRegex = {
            $regex: filters.search.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&",
            ),
            $options: "i",
        };

        query.name = searchRegex;
    }

    if (filters.status !== undefined) {
        query.status = filters.status;
    }

    if (filters.category) {
        query.category = filters.category;
    }

    if (filters.vendorId) {
        query.vendorId = filters.vendorId;
    }

    if (filters.startDate || filters.endDate) {
        const dateFilter: Record<string, Date> = {};

        if (filters.startDate) {
            dateFilter.$gte = filters.startDate;
        }

        if (filters.endDate) {
            dateFilter.$lte = filters.endDate;
        }

        query.purchasedAt = dateFilter;
    }

    const skip = (page - 1) * limit;

    const [purchases, totalRecords, summary] = await Promise.all([
        PurchaseModel.find(query)
            .populate("vendorId", "name slug")
            .sort({ purchasedAt: -1 })
            .skip(skip)
            .limit(limit),

        PurchaseModel.countDocuments(query),

        PurchaseModel.aggregate([
            {
                $match: query,
            },
            {
                $group: {
                    _id: null,
                    totalSpent: {
                        $sum: "$totalAmount",
                    },
                    totalEntries: {
                        $sum: 1,
                    },
                },
            },
        ]),
    ]);

    const totalPages = Math.ceil(totalRecords / limit);

    return {
        purchases,

        summary: {
            totalSpent: summary[0]?.totalSpent ?? 0,
            totalEntries: summary[0]?.totalEntries ?? 0,
        },

        pagination: {
            currentPage: page,
            limit,
            totalRecords,
            totalPages,
            hasPreviousPage: page > 1,
            hasNextPage: page < totalPages,
        },
    };
};

export const softDeleteById = async (
    id: string,
    updatedBy?: string,
): Promise<PurchaseDocument | null> => {
    return PurchaseModel.findOneAndUpdate(
        {
            _id: id,
            isDeleted: false,
        },
        {
            $set: {
                isDeleted: true,
                ...(updatedBy && {
                    updatedBy: new mongoose.Types.ObjectId(updatedBy),
                }),
            },
        },
        {
            new: true,
        },
    );
};


export const updateStatus = async (
    id: string,
    status: boolean,
    updatedBy?: string,
): Promise<PurchaseDocument | null> => {
    return PurchaseModel.findOneAndUpdate(
        {
            _id: id,
            isDeleted: false,
        },
        {
            $set: {
                status,
                ...(updatedBy && {
                    updatedBy: new mongoose.Types.ObjectId(updatedBy),
                }),
            },
        },
        {
            new: true,
            runValidators: true,
        },
    );
};