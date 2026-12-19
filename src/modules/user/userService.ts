

import mongoose from "mongoose";
import bcrypt from "bcrypt";
import logger from "../../utils/logger";
import * as userRepository from "./userRepository";


import type {
    ChangePasswordInput,
} from "../../validation/userValidation";


export const changePassword = async (
    userId: string,
    passwordData: ChangePasswordInput,
): Promise<void> => {
    try {
        logger.info("Changing password", { userId });

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            throw new Error("Invalid user ID.");
        }

        const user = await userRepository.findByIdWithPassword(userId);

        if (!user) {
            throw new Error("User not found.");
        }

        const isPasswordValid = await bcrypt.compare(
            passwordData.currentPassword,
            user.password,
        );

        if (!isPasswordValid) {
            throw new Error("Current password is incorrect.");
        }

        const hashedPassword = await bcrypt.hash(
            passwordData.newPassword,
            12,
        );

        const updatedUser = await userRepository.updatePassword(
            userId,
            hashedPassword,
        );

        if (!updatedUser) {
            throw new Error("Failed to update password.");
        }

        logger.info("Password changed successfully", { userId });
    } catch (error: unknown) {
        const errorMessage =
            error instanceof Error
                ? error.message
                : "Failed to change password.";

        logger.error("Error changing password", {
            userId,
            error: errorMessage,
        });

        throw new Error(errorMessage);
    }
};
