import { z } from "zod";
import mongoose from "mongoose";


export const createPurchaseValidation = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Purchase name is required."),

    category: z
        .string()
        .trim()
        .min(1, "Category is required."),

    vendorId: z
        .string()
        .refine(
            (value) => mongoose.Types.ObjectId.isValid(value),
            "Invalid vendor ID.",
        ),

    amount: z
        .number()
        .positive("Amount must be greater than zero."),

    quantity: z
        .string()
        .trim()
        .optional(),

    purchasedAt: z.coerce
        .date({
            error: "Invalid purchase date.",
        })
        .optional(),
});


export const updatePurchaseValidation =
    createPurchaseValidation.partial();


export const updatePurchaseStatusValidation = z.object({
    status: z.boolean({
        error: "Status must be a boolean.",
    }),
});


export type CreatePurchaseInput = z.infer<
    typeof createPurchaseValidation
>;

export type UpdatePurchaseInput = z.infer<
    typeof updatePurchaseValidation
>;

export type UpdatePurchaseStatusInput = z.infer<
    typeof updatePurchaseStatusValidation
>;
