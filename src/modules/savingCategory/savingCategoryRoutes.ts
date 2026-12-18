import { Router } from "express";
import verifyToken from "../../middleware/verifyToken";
import { validate } from "../../middleware/validate";
import * as savingCategoryController from "./savingCategoryController";
import {
    createSavingCategoryValidation,
} from "../../validation/savingCategoryValidation";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Saving Categories
 *   description: Saving category management
 */

/**
 * @swagger
 * /api/saving-categories:
 *   post:
 *     summary: Create saving category
 *     tags: [Saving Categories]
 *     security:
 *       - apiKeyAuth: []
 *         bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - targetAmount
 *               - dueDate
 *               - repeats
 *             properties:
 *               name:
 *                 type: string
 *                 example: Gas cylinder
 *               targetAmount:
 *                 type: number
 *                 example: 1100
 *               dueDate:
 *                 type: string
 *                 format: date
 *                 example: "2027-01-12"
 *               repeats:
 *                 type: string
 *                 enum:
 *                   - One time
 *                   - Daily
 *                   - Weekly
 *                   - Monthly
 *                   - Every 2 months
 *                   - Yearly
 *                 example: One time
 *     responses:
 *       201:
 *         description: Saving category created successfully
 *       400:
 *         description: Invalid request
 *       409:
 *         description: Saving category already exists
 */
router.post(
    "/",
    verifyToken,
    validate(createSavingCategoryValidation),
    savingCategoryController.createSavingCategory,
);

/**
 * @swagger
 * /api/saving-categories:
 *   get:
 *     summary: Get all saving categories
 *     tags: [Saving Categories]
 *     security:
 *       - apiKeyAuth: []
 *         bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 100
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search categories by name
 *     responses:
 *       200:
 *         description: Saving categories fetched successfully
 */
router.get(
    "/",
    verifyToken,
    savingCategoryController.getAllSavingCategories,
);

/**
 * @swagger
 * /api/saving-categories/{id}:
 *   get:
 *     summary: Get saving category by ID
 *     tags: [Saving Categories]
 *     security:
 *       - apiKeyAuth: []
 *         bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Saving category fetched successfully
 *       404:
 *         description: Saving category not found
 */
router.get(
    "/:id",
    verifyToken,
    savingCategoryController.getSavingCategoryById,
);

/**
 * @swagger
 * /api/saving-categories/{id}:
 *   delete:
 *     summary: Delete saving category
 *     tags: [Saving Categories]
 *     security:
 *       - apiKeyAuth: []
 *         bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Saving category deleted successfully
 *       404:
 *         description: Saving category not found
 */
router.delete(
    "/:id",
    verifyToken,
    savingCategoryController.deleteSavingCategory,
);

export default router;