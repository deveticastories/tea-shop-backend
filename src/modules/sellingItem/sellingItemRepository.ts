
import mongoose from "mongoose";
import type {
    SellingItem,
    SellingItemDocument,
    SellingItemAvailabilityStatus,
} from "../../models/sellingItemModel";
import SellingItemModel from "../../models/sellingItemModel";

export const create = async (
    sellingItemData: Partial<SellingItem>,
    createdBy?: string,
): Promise<SellingItemDocument> => {
    return SellingItemModel.create({
        ...sellingItemData,
        ...(createdBy && {
            createdBy: new mongoose.Types.ObjectId(createdBy),
        }),
    });
};

export const findById = async (
    id: string,
): Promise<SellingItemDocument | null> => {
    return SellingItemModel.findOne({
        _id: id,
        isDeleted: false,
    });
};

export const findByName = async (
    name: string,
    excludeId?: string,
): Promise<SellingItemDocument | null> => {
    const filter: Record<string, unknown> = {
        name,
        isDeleted: false,
    };

    if (excludeId) {
        filter._id = { $ne: excludeId };
    }

    return SellingItemModel.findOne(filter).collation({
        locale: "en",
        strength: 2,
    });
};

export const updateById = async (
    id: string,
    updateData: Partial<SellingItem>,
    updatedBy?: string,
): Promise<SellingItemDocument | null> => {
    return SellingItemModel.findOneAndUpdate(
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
    );
};

interface SellingItemFilters {
    search?: string;
    availabilityStatus?: SellingItemAvailabilityStatus;
    status?: boolean;
}

const escapeRegex = (value: string): string => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

export const getAllSellingItems = async (
    page: number,
    limit: number,
    filters: SellingItemFilters,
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

   

    if (filters.availabilityStatus) {
        query.availabilityStatus = filters.availabilityStatus;
    }

    if (filters.status !== undefined) {
        query.status = filters.status;
    }

    const skip = (page - 1) * limit;

    const [
        sellingItems,
        total,
        availableCount,
        soldOutCount,
    ] = await Promise.all([
        SellingItemModel.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

        SellingItemModel.countDocuments(query),

        SellingItemModel.countDocuments({
            isDeleted: false,
            availabilityStatus: "Available",
        }),

        SellingItemModel.countDocuments({
            isDeleted: false,
            availabilityStatus: "Sold out",
        }),
    ]);

    return {
        sellingItems,
        counts: {
            available: availableCount,
            soldOut: soldOutCount,
        },
        pagination: {
            totalRecords: total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const softDeleteById = async (
    id: string,
    updatedBy?: string,
): Promise<SellingItemDocument | null> => {
    return SellingItemModel.findOneAndUpdate(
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

export const updateAvailabilityStatus = async (
    id: string,
    availabilityStatus: SellingItemAvailabilityStatus,
    updatedBy?: string,
): Promise<SellingItemDocument | null> => {
    return SellingItemModel.findOneAndUpdate(
        {
            _id: id,
            isDeleted: false,
        },
        {
            $set: {
                availabilityStatus,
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

export const updateStatus = async (
    id: string,
    status: boolean,
    updatedBy?: string,
): Promise<SellingItemDocument | null> => {
    return SellingItemModel.findOneAndUpdate(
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
