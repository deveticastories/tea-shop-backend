import { z } from "zod";

export const createSaleValidation = z.object({
    sellingItemId: z
        .string()
        .regex(
            /^[0-9a-fA-F]{24}$/,
            "Invalid selling item ID.",
        ),

    quantity: z
        .number()
        .int()
        .min(1, "Quantity must be at least 1."),

    amountEach: z
        .number()
        .min(0, "Amount cannot be negative."),
});

export type CreateSaleInput = z.infer<
    typeof createSaleValidation
>;