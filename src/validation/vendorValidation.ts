
import { z } from "zod";

export const createVendorValidation = z
    .object({
        name: z
            .string()
            .trim()
            .min(2, "Vendor name must be at least 2 characters.")
            .max(100, "Vendor name cannot exceed 100 characters."),
    })
    .strict();

export const updateVendorValidation = z
    .object({
        name: z
            .string()
            .trim()
            .min(2, "Vendor name must be at least 2 characters.")
            .max(100, "Vendor name cannot exceed 100 characters.")
            .optional(),
    })
    .strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        {
            message: "At least one field is required to update the vendor.",
        },
    );

export const updateVendorStatusValidation = z
    .object({
        status: z.boolean({
            error: "Status must be true or false.",
        }),
    })
    .strict();

export type CreateVendorInput = z.infer<
    typeof createVendorValidation
>;

export type UpdateVendorInput = z.infer<
    typeof updateVendorValidation
>;

export type UpdateVendorStatusInput = z.infer<
    typeof updateVendorStatusValidation
>;
