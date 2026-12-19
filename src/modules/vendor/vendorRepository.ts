
import mongoose from "mongoose";
import VendorModel from "../../models/vendorModel.js";
import type {
    Vendor,
    VendorDocument,
} from "../../models/vendorModel.js";

export interface VendorFilters {
    search?: string;
    status?: boolean;
}

export const create = async (
    vendorData: Partial<Vendor>,
    createdBy?: string,
): Promise<VendorDocument> => {
    return VendorModel.create({
        ...vendorData,
        ...(createdBy && {
            createdBy: new mongoose.Types.ObjectId(createdBy),
        }),
    });
};

export const findById = async (
    id: string,
): Promise<VendorDocument | null> => {
    return VendorModel.findOne({
        _id: id,
        isDeleted: false,
    });
};

export const findByName = async (
    name: string,
    excludeId?: string,
): Promise<VendorDocument | null> => {
    const filter: Record<string, unknown> = {
        name,
        isDeleted: false,
    };

    if (excludeId) {
        filter._id = { $ne: excludeId };
    }

    return VendorModel.findOne(filter).collation({
        locale: "en",
        strength: 2,
    });
};

export const findBySlug = async (
    slug: string,
    excludeId?: string,
): Promise<VendorDocument | null> => {
    const filter: Record<string, unknown> = {
        slug,
        isDeleted: false,
    };

    if (excludeId) {
        filter._id = { $ne: excludeId };
    }

    return VendorModel.findOne(filter);
};

export const updateById = async (
    id: string,
    updateData: Partial<Vendor>,
    updatedBy?: string,
): Promise<VendorDocument | null> => {
    return VendorModel.findOneAndUpdate(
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

export const getAllVendors = async (
    page: number,
    limit: number,
    filters: VendorFilters,
) => {
    const query: Record<string, unknown> = {
        isDeleted: false,
    };

    if (filters.search) {
        const searchRegex = {
            $regex: filters.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
            $options: "i",
        };

        query.$or = [
            { name: searchRegex },
            { slug: searchRegex },
        ];
    }

    if (filters.status !== undefined) {
        query.status = filters.status;
    }

    const skip = (page - 1) * limit;

    const [vendors, totalRecords] = await Promise.all([
        VendorModel.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

        VendorModel.countDocuments(query),
    ]);

    const totalPages = Math.ceil(totalRecords / limit);

    return {
        vendors,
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
): Promise<VendorDocument | null> => {
    return VendorModel.findOneAndUpdate(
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
): Promise<VendorDocument | null> => {
    return VendorModel.findOneAndUpdate(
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
