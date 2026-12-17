
import { z } from "zod";

const SELLING_ITEM_UNITS = [
    "pcs",
    "cup",
    "glass",
    "plate",
] as const;

const SELLING_ITEM_AVAILABILITY_STATUSES = [
    "Available",
    "Sold out",
] as const;

// =====================================
// CREATE SELLING ITEM
// =====================================

export const createSellingItemValidation = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Selling item name is required."),

    price: z
        .number()
        .min(0, "Price cannot be negative."),

    unit: z.enum(SELLING_ITEM_UNITS),

    availabilityStatus: z
        .enum(SELLING_ITEM_AVAILABILITY_STATUSES)
        .optional(),
});

// =====================================
// UPDATE SELLING ITEM
// =====================================

export const updateSellingItemValidation = z
    .object({
        name: z
            .string()
            .trim()
            .min(1, "Selling item name cannot be empty.")
            .optional(),

        price: z
            .number()
            .min(0, "Price cannot be negative.")
            .optional(),

        unit: z
            .enum(SELLING_ITEM_UNITS)
            .optional(),

        availabilityStatus: z
            .enum(SELLING_ITEM_AVAILABILITY_STATUSES)
            .optional(),
    })
    .refine(
        (data) => Object.keys(data).length > 0,
        {
            message: "At least one field is required to update.",
        },
    );

// =====================================
// UPDATE AVAILABILITY STATUS
// =====================================

export const updateSellingItemAvailabilityStatusValidation =
    z.object({
        availabilityStatus: z.enum(
            SELLING_ITEM_AVAILABILITY_STATUSES,
        ),
    });

// =====================================
// UPDATE ACTIVE / INACTIVE STATUS
// =====================================

export const updateSellingItemStatusValidation = z.object({
    status: z.boolean({
        error: "Status must be a boolean.",
    }),
});

// =====================================
// TYPES
// =====================================

export type CreateSellingItemInput = z.infer<
    typeof createSellingItemValidation
>;

export type UpdateSellingItemInput = z.infer<
    typeof updateSellingItemValidation
>;
