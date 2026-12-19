import { Router } from "express";
import verifyToken from "../../middleware/verifyToken.js";

import * as savingController from "./savingController";

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Savings
 *     description: Savings management APIs
 */

/**
 * @swagger
 * /api/savings:
 *   post:
 *     summary: Create a saving
 *     tags: [Savings]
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
 *               - categoryId
 *               - amount
 *             properties:
 *               categoryId:
 *                 type: string
 *                 example: 694512345678901234567891
 *               amount:
 *                 type: number
 *                 example: 1000
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2026-12-19"
 *     responses:
 *       201:
 *         description: Saving created successfully
 *       400:
 *         description: Invalid saving data
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Saving category not found
 */
router.post(
    "/",
    verifyToken,
    savingController.createSaving,
);

/**
 * @swagger
 * /api/savings:
 *   get:
 *     summary: Get all savings
 *     tags: [Savings]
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
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: string
 *         example: 694512345678901234567891
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-12-01"
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-12-19"
 *     responses:
 *       200:
 *         description: Savings fetched successfully
 *       400:
 *         description: Invalid query parameters
 *       401:
 *         description: Unauthorized
 */
router.get(
    "/",
    verifyToken,
    savingController.getAllSavings,
);

/**
 * @swagger
 * /api/savings/{id}:
 *   get:
 *     summary: Get saving by ID
 *     tags: [Savings]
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
 *         description: Saving fetched successfully
 *       400:
 *         description: Invalid saving ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Saving not found
 */
router.get(
    "/:id",
    verifyToken,
    savingController.getSavingById,
);

/**
 * @swagger
 * /api/savings/category/{categoryId}/total:
 *   get:
 *     summary: Get total saved by category
 *     tags: [Savings]
 *     security:
 *       - apiKeyAuth: []
 *         bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Total savings fetched successfully
 *       400:
 *         description: Invalid category ID
 *       401:
 *         description: Unauthorized
 */
router.get(
    "/category/:categoryId/total",
    verifyToken,
    savingController.getTotalSavedByCategory,
);

/**
 * @swagger
 * /api/savings/{id}:
 *   delete:
 *     summary: Delete saving
 *     tags: [Savings]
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
 *         description: Saving deleted successfully
 *       400:
 *         description: Invalid saving ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Saving not found
 */
router.delete(
    "/:id",
    verifyToken,
    savingController.deleteSaving,
);

export default router;