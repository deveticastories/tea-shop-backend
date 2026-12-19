
import type {  Response } from "express";
import logger from "../../utils/logger.js";
import * as userService from "./userService.js";
import { statusCode } from "../../constants/statusCode.js";
import { message } from "../../constants/responseMessage.js";
import type { RequestWithAuthData } from "../../@types/express.js";

export const changePassword = async (
    req: RequestWithAuthData,
    res: Response,
): Promise<void> => {
    try {
        if (!req.userId) {
            res.status(statusCode.UNAUTHORIZED).json({
                message: message.UNAUTHORIZED,
            });
            return;
        }

        await userService.changePassword(
            req.userId.toString(),
            req.body,
        );

        res.status(statusCode.OK).json({
            message: message.PASSWORD_CHANGED_SUCCESSFULLY,
        });
    } catch (error: unknown) {
        const errorMessage =
            error instanceof Error
                ? error.message
                : message.INTERNAL_SERVER_ERROR;

        logger.error("Error changing user password", {
            error: errorMessage,
        });

        if (errorMessage.toLowerCase().includes("incorrect")) {
            res.status(statusCode.BAD_REQUEST).json({
                message: errorMessage,
            });
            return;
        }

        if (errorMessage.toLowerCase().includes("not found")) {
            res.status(statusCode.NOT_FOUND).json({
                message: errorMessage,
            });
            return;
        }

        res.status(statusCode.INTERNAL_SERVER_ERROR).json({
            message: message.INTERNAL_SERVER_ERROR,
        });
    }
};