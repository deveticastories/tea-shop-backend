
import { z } from "zod";

const ORDER_TYPES = ["Total only", "Pick items"] as const;

const orderItemValidation = z.object({
    sellingItemId: z
        .string()
        .regex(
            /^[0-9a-fA-F]{24}$/,
            "Invalid selling item ID.",
        ),
    quantity: z
        .number()
        .int("Quantity must be an integer.")
        .min(1, "Quantity must be at least 1."),
}).strict();

export const createOrderValidation = z
    .object({
        orderType: z.enum(ORDER_TYPES),

        orderDate: z.coerce
            .date()
            .optional(),

        items: z
            .array(orderItemValidation)
            .optional(),

        totalAmount: z
            .number()
            .finite()
            .min(0, "Total amount cannot be negative.")
            .optional(),

        note: z
            .string()
            .trim()
            .max(500, "Note cannot exceed 500 characters.")
            .optional(),
    })
    .strict()
    .superRefine((data, ctx) => {
        if (data.orderType === "Pick items") {
            if (!data.items || data.items.length === 0) {
                ctx.addIssue({
                    code: "custom",
                    path: ["items"],
                    message: "Please select at least one item.",
                });
            }

            if (data.totalAmount !== undefined) {
                ctx.addIssue({
                    code: "custom",
                    path: ["totalAmount"],
                    message:
                        "Total amount is calculated automatically for Pick items orders.",
                });
            }
        }

        if (data.orderType === "Total only") {
            if (data.totalAmount === undefined) {
                ctx.addIssue({
                    code: "custom",
                    path: ["totalAmount"],
                    message: "Total amount is required.",
                });
            }

            if (data.items && data.items.length > 0) {
                ctx.addIssue({
                    code: "custom",
                    path: ["items"],
                    message:
                        "Items are not allowed for Total only orders.",
                });
            }
        }
    });

export const updateOrderValidation = z
    .object({
        orderType: z.enum(ORDER_TYPES).optional(),

        orderDate: z.coerce
            .date()
            .optional(),

        items: z
            .array(orderItemValidation)
            .optional(),

        totalAmount: z
            .number()
            .finite()
            .min(0, "Total amount cannot be negative.")
            .optional(),

        note: z
            .string()
            .trim()
            .max(500, "Note cannot exceed 500 characters.")
            .optional(),
    })
    .strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        {
            message:
                "At least one field is required to update the order.",
        },
    )
    .superRefine((data, ctx) => {
        if (
            data.orderType === "Pick items" &&
            data.totalAmount !== undefined
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["totalAmount"],
                message:
                    "Total amount is calculated automatically for Pick items orders.",
            });
        }

        if (
            data.orderType === "Total only" &&
            data.items &&
            data.items.length > 0
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["items"],
                message:
                    "Items are not allowed for Total only orders.",
            });
        }
    });

export type CreateOrderInput = z.infer<
    typeof createOrderValidation
>;

export type UpdateOrderInput = z.infer<
    typeof updateOrderValidation
>;
