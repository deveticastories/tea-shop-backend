
import mongoose from "mongoose";
import logger from "../../utils/logger";
import * as vendorRepository from "./vendorRepository";
import type {
    Vendor,
    VendorDocument,
} from "../../models/vendorModel";
import { CreateVendorInput, UpdateVendorInput } from "../../validation/vendorValidation";


const generateSlug = (value: string): string => {
    return value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
};

const generateUniqueSlug = async (
    name: string,
    excludeId?: string,
): Promise<string> => {
    const baseSlug = generateSlug(name);

    if (!baseSlug) {
        throw new Error("Invalid vendor name.");
    }

    let slug = baseSlug;
    let counter = 1;

    while (await vendorRepository.findBySlug(slug, excludeId)) {
        slug = `${baseSlug}-${counter}`;
        counter++;
    }

    return slug;
};

const validateVendorId = (id: string): void => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid vendor ID.");
    }
};

const validateDuplicateName = async (
    name: string,
    excludeId?: string,
): Promise<void> => {
    const existingVendor =
        await vendorRepository.findByName(name, excludeId);

    if (existingVendor) {
        throw new Error("A vendor with this name already exists.");
    }
};

export const createVendor = async (
    vendorData: CreateVendorInput,
    createdBy?: mongoose.Types.ObjectId,
): Promise<VendorDocument> => {
    try {
        logger.info("Creating a new vendor", { vendorData });

        await validateDuplicateName(vendorData.name);

        const slug = await generateUniqueSlug(vendorData.name);

        const vendor = await vendorRepository.create(
            {
                ...vendorData,
                slug,
            },
            createdBy?.toString(),
        );

        logger.info("Vendor created successfully", {
            vendorId: vendor._id,
        });

        return vendor;
    } catch (error) {
        logger.error("Create vendor service failed", { error });
        throw error;
    }
};

export const getAllVendors = async (
    page: number,
    limit: number,
    filters: vendorRepository.VendorFilters,
) => {
    try {
        logger.info("Fetching vendors", {
            page,
            limit,
            filters,
        });

        if (!Number.isInteger(page) || page < 1) {
            throw new Error("Page must be a positive integer.");
        }

        if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
            throw new Error("Limit must be between 1 and 100.");
        }

        const result = await vendorRepository.getAllVendors(
            page,
            limit,
            filters,
        );

        logger.info("Vendors fetched successfully", {
            totalRecords: result.pagination.totalRecords,
        });

        return result;
    } catch (error) {
        logger.error("Get vendors service failed", { error });
        throw error;
    }
};

export const getVendorById = async (
    id: string,
): Promise<VendorDocument> => {
    try {
        logger.info("Fetching vendor by ID", {
            vendorId: id,
        });

        validateVendorId(id);

        const vendor = await vendorRepository.findById(id);

        if (!vendor) {
            throw new Error("Vendor not found.");
        }

        logger.info("Vendor fetched successfully", {
            vendorId: id,
        });

        return vendor;
    } catch (error) {
        logger.error("Get vendor service failed", { error });
        throw error;
    }
};

export const updateVendor = async (
    id: string,
    updateData: UpdateVendorInput,
    updatedBy?: mongoose.Types.ObjectId,
): Promise<VendorDocument> => {
    try {
        logger.info("Updating vendor", {
            vendorId: id,
            updateData,
        });

        validateVendorId(id);

        const existingVendor = await vendorRepository.findById(id);

        if (!existingVendor) {
            throw new Error("Vendor not found.");
        }

        if (updateData.name !== undefined) {
            await validateDuplicateName(updateData.name, id);
        }

        const updatePayload: Partial<Vendor> = {
            ...updateData,
        };

        if (updateData.name !== undefined) {
            updatePayload.slug = await generateUniqueSlug(
                updateData.name,
                id,
            );
        }

        const updatedVendor = await vendorRepository.updateById(
            id,
            updatePayload,
            updatedBy?.toString(),
        );

        if (!updatedVendor) {
            throw new Error("Vendor not found.");
        }

        logger.info("Vendor updated successfully", {
            vendorId: id,
        });

        return updatedVendor;
    } catch (error) {
        logger.error("Update vendor service failed", { error });
        throw error;
    }
};

export const deleteVendor = async (
    id: string,
    updatedBy?: mongoose.Types.ObjectId,
): Promise<VendorDocument> => {
    try {
        logger.info("Deleting vendor", { vendorId: id });

        validateVendorId(id);

        const existingVendor = await vendorRepository.findById(id);

        if (!existingVendor) {
            throw new Error("Vendor not found.");
        }

        const deletedVendor = await vendorRepository.softDeleteById(
            id,
            updatedBy?.toString(),
        );

        if (!deletedVendor) {
            throw new Error("Vendor not found.");
        }

        logger.info("Vendor deleted successfully", {
            vendorId: id,
        });

        return deletedVendor;
    } catch (error) {
        logger.error("Delete vendor service failed", { error });
        throw error;
    }
};

export const updateVendorStatus = async (
    id: string,
    status: boolean,
    updatedBy?: mongoose.Types.ObjectId,
): Promise<VendorDocument> => {
    try {
        logger.info("Updating vendor status", {
            vendorId: id,
            status,
        });

        validateVendorId(id);

        const updatedVendor = await vendorRepository.updateStatus(
            id,
            status,
            updatedBy?.toString(),
        );

        if (!updatedVendor) {
            throw new Error("Vendor not found.");
        }

        logger.info("Vendor status updated successfully", {
            vendorId: id,
            status,
        });

        return updatedVendor;
    } catch (error) {
        logger.error("Update vendor status service failed", {
            error,
        });
        throw error;
    }
};
