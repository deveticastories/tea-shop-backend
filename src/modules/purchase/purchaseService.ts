import mongoose from "mongoose";

import logger from "../../utils/logger";

import * as purchaseRepository from "./purchaseRepository";

import VendorModel from "../../models/vendorModel";

import type {
    Purchase,
    PurchaseDocument,
} from "../../models/purchaseModel";
import { CreatePurchaseInput, UpdatePurchaseInput } from "../../validation/purhcaseValidation";




const validatePurchaseId = (id: string): void => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid purchase ID.");
    }
};


const validateVendorId = (id: string): void => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid vendor ID.");
    }
};


const validateVendorExists = async (
    vendorId: string,
): Promise<void> => {
    validateVendorId(vendorId);

    const vendor = await VendorModel.findOne({
        _id: vendorId,
        isDeleted: false,
        status: true,
    });

    if (!vendor) {
        throw new Error("Vendor not found or inactive.");
    }
};

export const createPurchase = async (
    purchaseData: CreatePurchaseInput,
    createdBy?: mongoose.Types.ObjectId,
): Promise<PurchaseDocument> => {
    try {
        logger.info("Creating a new purchase", {
            purchaseData,
        });

        await validateVendorExists(purchaseData.vendorId);

        const purchase = await purchaseRepository.create(
            {
                ...purchaseData,
                vendorId: new mongoose.Types.ObjectId(
                    purchaseData.vendorId,
                ),
            },
            createdBy?.toString(),
        );

        logger.info("Purchase created successfully", {
            purchaseId: purchase._id,
        });

        return purchase;
    } catch (error) {
        logger.error("Create purchase service failed", {
            error,
        });

        throw error;
    }
};


export const getAllPurchases = async (
    page: number,
    limit: number,
    filters: purchaseRepository.PurchaseFilters,
) => {
    try {
        logger.info("Fetching purchases", {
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

        if (filters.vendorId) {
            validateVendorId(filters.vendorId);
        }

        if (
            filters.startDate &&
            filters.endDate &&
            filters.startDate > filters.endDate
        ) {
            throw new Error(
                "Start date cannot be greater than end date.",
            );
        }

        const result = await purchaseRepository.getAllPurchases(
            page,
            limit,
            filters,
        );

     

        return result;
    } catch (error) {
        logger.error("Get purchases service failed", {
            error,
        });

        throw error;
    }
};


export const getPurchaseById = async (
    id: string,
): Promise<PurchaseDocument> => {
    try {
        logger.info("Fetching purchase by ID", {
            purchaseId: id,
        });


        validatePurchaseId(id);


        const purchase = await purchaseRepository.findById(id);


        if (!purchase) {
            throw new Error("Purchase not found.");
        }


        logger.info("Purchase fetched successfully", {
            purchaseId: id,
        });


        return purchase;
    } catch (error) {
        logger.error("Get purchase service failed", {
            error,
        });

        throw error;
    }
};

export const updatePurchase = async (
    id: string,
    updateData: UpdatePurchaseInput,
    updatedBy?: mongoose.Types.ObjectId,
): Promise<PurchaseDocument> => {
    try {
        logger.info("Updating purchase", {
            purchaseId: id,
            updateData,
        });

        validatePurchaseId(id);

        const existingPurchase =
            await purchaseRepository.findById(id);

        if (!existingPurchase) {
            throw new Error("Purchase not found.");
        }

        if (updateData.vendorId !== undefined) {
            await validateVendorExists(updateData.vendorId);
        }

        const { vendorId, ...remainingData } = updateData;

        const updatePayload: Partial<Purchase> = {
            ...remainingData,

            ...(vendorId !== undefined && {
                vendorId: new mongoose.Types.ObjectId(vendorId),
            }),
        };

        const updatedPurchase =
            await purchaseRepository.updateById(
                id,
                updatePayload,
                updatedBy?.toString(),
            );

        if (!updatedPurchase) {
            throw new Error("Purchase not found.");
        }

        logger.info("Purchase updated successfully", {
            purchaseId: id,
        });

        return updatedPurchase;
    } catch (error) {
        logger.error("Update purchase service failed", {
            error,
        });

        throw error;
    }
};

export const deletePurchase = async (
    id: string,
    updatedBy?: mongoose.Types.ObjectId,
): Promise<PurchaseDocument> => {
    try {
        logger.info("Deleting purchase", {
            purchaseId: id,
        });


        validatePurchaseId(id);


        const existingPurchase =
            await purchaseRepository.findById(id);


        if (!existingPurchase) {
            throw new Error("Purchase not found.");
        }


        const deletedPurchase =
            await purchaseRepository.softDeleteById(
                id,
                updatedBy?.toString(),
            );


        if (!deletedPurchase) {
            throw new Error("Purchase not found.");
        }


        logger.info("Purchase deleted successfully", {
            purchaseId: id,
        });


        return deletedPurchase;
    } catch (error) {
        logger.error("Delete purchase service failed", {
            error,
        });

        throw error;
    }
};


export const updatePurchaseStatus = async (
    id: string,
    status: boolean,
    updatedBy?: mongoose.Types.ObjectId,
): Promise<PurchaseDocument> => {
    try {
        logger.info("Updating purchase status", {
            purchaseId: id,
            status,
        });


        validatePurchaseId(id);


        const updatedPurchase =
            await purchaseRepository.updateStatus(
                id,
                status,
                updatedBy?.toString(),
            );


        if (!updatedPurchase) {
            throw new Error("Purchase not found.");
        }


        logger.info("Purchase status updated successfully", {
            purchaseId: id,
            status,
        });


        return updatedPurchase;
    } catch (error) {
        logger.error("Update purchase status service failed", {
            error,
        });

        throw error;
    }
};