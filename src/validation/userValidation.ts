import z from "zod";
import { message } from "../constants/responseMessage";

export const changePasswordValidation = z
    .object({
        currentPassword: z
            .string()
            .min(1, message.CURRENT_PASSWORD_REQUIRED),
        newPassword: z
            .string()
            .min(6, message.PASSWORD_MIN),
        confirmPassword: z
            .string()
            .min(1, message.CONFIRM_PASSWORD_REQUIRED),
    })
    .refine(
        (data) => data.newPassword === data.confirmPassword,
        {
            message: message.PASSWORD_MISMATCH,
            path: ["confirmPassword"],
        },
    )
    .refine(
        (data) => data.currentPassword !== data.newPassword,
        {
            message: message.NEW_PASSWORD_SAME_AS_CURRENT,
            path: ["newPassword"],
        },
    );

export type ChangePasswordInput = z.infer<
    typeof changePasswordValidation
>;
