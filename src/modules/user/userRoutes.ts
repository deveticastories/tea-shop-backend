
import { Router } from "express";

import * as userController from "./userController";
import verifyToken from "../../middleware/verifyToken";
import { validate } from "../../middleware/validate";
import { changePasswordValidation } from "../../validation/userValidation";

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     ChangePassword:
 *       type: object
 *       required:
 *         - currentPassword
 *         - newPassword
 *         - confirmPassword
 *       properties:
 *         currentPassword:
 *           type: string
 *           example: "OldPassword@123"
 *         newPassword:
 *           type: string
 *           example: "NewPassword@123"
 *         confirmPassword:
 *           type: string
 *           example: "NewPassword@123"
 */

/**
 * @swagger
 * /api/users/change-password:
 *   patch:
 *     summary: Change logged-in user's password
 *     tags: [Users]
 *     security:
 *       - apiKeyAuth: []
 *         bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChangePassword'
 *     responses:
 *       200:
 *         description: Password changed successfully
 *       400:
 *         description: Validation error or password update failed
 *       401:
 *         description: Unauthorized or current password is incorrect
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.patch(
    "/change-password",
    verifyToken,
    validate(changePasswordValidation),
    userController.changePassword,
);

export default router;
