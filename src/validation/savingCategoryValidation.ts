
import { z } from "zod";

export const SAVING_REPEAT_TYPES = [
    "One time",
    "Daily",
    "Weekly",
    "Monthly",
    "Every 2 months",
    "Yearly",
] as const;

export const createSavingCategoryValidation = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Category name is required.")
        .max(100, "Category name cannot exceed 100 characters."),

    targetAmount: z
        .number({
            error: "Target amount must be a valid number.",
        })
        .positive("Target amount must be greater than zero.")
        .max(
            999999999,
            "Target amount exceeds the allowed limit.",
        )
        .finite("Target amount must be a valid number."),

    dueDate: z
        .string()
        .regex(
            /^\d{4}-\d{2}-\d{2}$/,
            "Due date must be in YYYY-MM-DD format.",
        )
        .refine((value) => {
            const date = new Date(`${value}T00:00:00Z`);

            return (
                !Number.isNaN(date.getTime()) &&
                date.toISOString().slice(0, 10) === value
            );
        }, "Invalid due date."),

    repeats: z.enum(SAVING_REPEAT_TYPES, {
        error: "Invalid saving repeat type.",
    }),
});

export type CreateSavingCategoryInput = z.infer<
    typeof createSavingCategoryValidation
>;
