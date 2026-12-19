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
 *   name: Categories
 *   description: Category management
 */

/**
 * @swagger
 * /api/categories:
 *   post:
 *     summary: Create Category
 *     tags: [Categories]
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
 *         description: Category created successfully
 *       400:
 *         description: Invalid request
 *       409:
 *         description: Category already exists
 */
router.post(
    "/",
    verifyToken,
    validate(createSavingCategoryValidation),
    savingCategoryController.createSavingCategory,
);

/**
 * @swagger
 * /api/categories:
 *   get:
 *     summary: Get all saving categories
 *     tags: [Categories]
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
 * /api/categories/{id}:
 *   get:
 *     summary: Get Category by ID
 *     tags: [Categories]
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
 *         description: Category fetched successfully
 *       404:
 *         description: Category not found
 */
router.get(
    "/:id",
    verifyToken,
    savingCategoryController.getSavingCategoryById,
);

/**
 * @swagger
 * /api/categories/{id}:
 *   delete:
 *     summary: Delete Category
 *     tags: [Categories]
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
 *         description: Category deleted successfully
 *       404:
 *         description: Category not found
 */
router.delete(
    "/:id",
    verifyToken,
    savingCategoryController.deleteSavingCategory,
);

export default router;