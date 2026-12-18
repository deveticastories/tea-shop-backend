
import mongoose from "mongoose";
import logger from "../../utils/logger";
import * as sellingItemRepository from "./sellingItemRepository";
import type {
    SellingItem,
    SellingItemDocument,
    SellingItemAvailabilityStatus,
} from "../../models/sellingItemModel";

interface SellingItemFilters {
    search?: string;
    availabilityStatus?: SellingItemAvailabilityStatus;
    status?: boolean;
}

const validateSellingItemId = (id: string): void => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid selling item ID.");
    }
};

const validateDuplicateSellingItem = async (
    name: string,
    excludeId?: string,
): Promise<void> => {
    const existingSellingItem =
        await sellingItemRepository.findByName(
            name,
            excludeId,
        );

    if (existingSellingItem) {
        throw new Error(
            "A selling item with this name already exists.",
        );
    }
};

export const createSellingItem = async (
    sellingItemData: Partial<SellingItem>,
    createdBy?: mongoose.Types.ObjectId,
): Promise<SellingItemDocument> => {
    try {
        logger.info("Creating a new selling item", {
            sellingItemData,
        });

        if (sellingItemData.name) {
            await validateDuplicateSellingItem(
                sellingItemData.name,
            );
        }

        const sellingItem = await sellingItemRepository.create(
            sellingItemData,
            createdBy?.toString(),
        );

        logger.info("Selling item created successfully", {
            sellingItemId: sellingItem._id,
        });

        return sellingItem;
    } catch (error) {
        logger.error("Create selling item service failed", {
            error,
        });
        throw error;
    }
};

export const getAllSellingItems = async (
    page: number,
    limit: number,
    filters: SellingItemFilters,
) => {
    try {
        logger.info("Fetching selling items", {
            page,
            limit,
            filters,
        });

        if (!Number.isInteger(page) || page < 1) {
            throw new Error("Page must be a positive integer.");
        }

        if (
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 100
        ) {
            throw new Error("Limit must be between 1 and 100.");
        }

        const result =
            await sellingItemRepository.getAllSellingItems(
                page,
                limit,
                filters,
            );

        logger.info("Selling items fetched successfully", {
            totalRecords: result.pagination.totalRecords,
            availableCount: result.counts.available,
            soldOutCount: result.counts.soldOut,
        });

        return result;
    } catch (error) {
        logger.error("Get selling items service failed", {
            error,
        });
        throw error;
    }
};
export const getSellingItemById = async (
    id: string,
): Promise<SellingItemDocument> => {
    try {
        logger.info("Fetching selling item by ID", {
            sellingItemId: id,
        });

        validateSellingItemId(id);

        const sellingItem =
            await sellingItemRepository.findById(id);

        if (!sellingItem) {
            logger.warn("Selling item not found", {
                sellingItemId: id,
            });
            throw new Error("Selling item not found.");
        }

        logger.info("Selling item fetched successfully", {
            sellingItemId: id,
        });

        return sellingItem;
    } catch (error) {
        logger.error("Get selling item service failed", {
            error,
        });
        throw error;
    }
};

export const updateSellingItem = async (
    id: string,
    updateData: Partial<SellingItem>,
    updatedBy?: mongoose.Types.ObjectId,
): Promise<SellingItemDocument> => {
    try {
        logger.info("Updating selling item", {
            sellingItemId: id,
            updateData,
        });

        validateSellingItemId(id);

        const existingSellingItem =
            await sellingItemRepository.findById(id);

        if (!existingSellingItem) {
            logger.warn("Selling item not found for update", {
                sellingItemId: id,
            });
            throw new Error("Selling item not found.");
        }

        if (updateData.name !== undefined) {
            await validateDuplicateSellingItem(
                updateData.name,
                id,
            );
        }

        const updatedSellingItem =
            await sellingItemRepository.updateById(
                id,
                updateData,
                updatedBy?.toString(),
            );

        if (!updatedSellingItem) {
            throw new Error("Selling item not found.");
        }

        logger.info("Selling item updated successfully", {
            sellingItemId: id,
        });

        return updatedSellingItem;
    } catch (error) {
        logger.error("Update selling item service failed", {
            error,
        });
        throw error;
    }
};

export const deleteSellingItem = async (
    id: string,
    updatedBy?: mongoose.Types.ObjectId,
): Promise<SellingItemDocument> => {
    try {
        logger.info("Deleting selling item", {
            sellingItemId: id,
        });

        validateSellingItemId(id);

        const existingSellingItem =
            await sellingItemRepository.findById(id);

        if (!existingSellingItem) {
            logger.warn("Selling item not found for deletion", {
                sellingItemId: id,
            });
            throw new Error("Selling item not found.");
        }

        const deletedSellingItem =
            await sellingItemRepository.softDeleteById(
                id,
                updatedBy?.toString(),
            );

        if (!deletedSellingItem) {
            throw new Error("Selling item not found.");
        }

        logger.info("Selling item deleted successfully", {
            sellingItemId: id,
        });

        return deletedSellingItem;
    } catch (error) {
        logger.error("Delete selling item service failed", {
            error,
        });
        throw error;
    }
};

export const updateSellingItemAvailabilityStatus = async (
    id: string,
    availabilityStatus: SellingItemAvailabilityStatus,
    updatedBy?: mongoose.Types.ObjectId,
): Promise<SellingItemDocument> => {
    try {
        logger.info("Updating selling item availability status", {
            sellingItemId: id,
            availabilityStatus,
        });

        validateSellingItemId(id);

        const updatedSellingItem =
            await sellingItemRepository.updateAvailabilityStatus(
                id,
                availabilityStatus,
                updatedBy?.toString(),
            );

        if (!updatedSellingItem) {
            logger.warn(
                "Selling item not found for availability status update",
                { sellingItemId: id },
            );
            throw new Error("Selling item not found.");
        }

        logger.info(
            "Selling item availability status updated successfully",
            {
                sellingItemId: id,
                availabilityStatus,
            },
        );

        return updatedSellingItem;
    } catch (error) {
        logger.error(
            "Update selling item availability status service failed",
            { error },
        );
        throw error;
    }
};

export const updateSellingItemStatus = async (
    id: string,
    status: boolean,
    updatedBy?: mongoose.Types.ObjectId,
): Promise<SellingItemDocument> => {
    try {
        logger.info("Updating selling item status", {
            sellingItemId: id,
            status,
        });

        validateSellingItemId(id);

        const updatedSellingItem =
            await sellingItemRepository.updateStatus(
                id,
                status,
                updatedBy?.toString(),
            );

        if (!updatedSellingItem) {
            logger.warn("Selling item not found for status update", {
                sellingItemId: id,
            });
            throw new Error("Selling item not found.");
        }

        logger.info("Selling item status updated successfully", {
            sellingItemId: id,
            status,
        });

        return updatedSellingItem;
    } catch (error) {
        logger.error("Update selling item status service failed", {
            error,
        });
        throw error;
    }
};
