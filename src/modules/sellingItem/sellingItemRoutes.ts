
import { Router } from "express";
import verifyToken from "../../middleware/verifyToken";
import { validate } from "../../middleware/validate";
import {
    createSellingItemValidation,
    updateSellingItemValidation,
    updateSellingItemAvailabilityStatusValidation,
    updateSellingItemStatusValidation,
} from "../../validation/sellingItemValidation";
import * as sellingItemController from "./sellingItemController";

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Selling Items
 *     description: Selling item management APIs
 */

/**
 * @swagger
 * /api/selling-items:
 *   post:
 *     summary: Create a selling item
 *     tags: [Selling Items]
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
 *               - price
 *               - unit
 *             properties:
 *               name:
 *                 type: string
 *                 example: Tea
 *               price:
 *                 type: number
 *                 example: 12
 *               unit:
 *                 type: string
 *                 enum: [pcs, cup, glass, plate]
 *                 example: cup
 *               availabilityStatus:
 *                 type: string
 *                 enum: [Available, Sold out]
 *                 example: Available
 *     responses:
 *       201:
 *         description: Selling item created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       409:
 *         description: Selling item already exists
 */
router.post(
    "/",
    verifyToken,
    validate(createSellingItemValidation),
    sellingItemController.createSellingItem,
);

/**
 * @swagger
 * /api/selling-items:
 *   get:
 *     summary: Get all selling items
 *     tags: [Selling Items]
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
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: unit
 *         schema:
 *           type: string
 *           enum: [pcs, cup, glass, plate]
 *       - in: query
 *         name: availabilityStatus
 *         schema:
 *           type: string
 *           enum: [Available, Sold out]
 *       - in: query
 *         name: status
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Selling items fetched successfully
 *       401:
 *         description: Invalid or missing API key
 */
router.get(
    "/",
    sellingItemController.getAllSellingItems,
);

/**
 * @swagger
 * /api/selling-items/{id}:
 *   get:
 *     summary: Get selling item by ID
 *     tags: [Selling Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Selling item fetched successfully
 *       401:
 *         description: Invalid or missing API key
 *       404:
 *         description: Selling item not found
 */
router.get(
    "/:id",
    sellingItemController.getSellingItemById,
);

/**
 * @swagger
 * /api/selling-items/{id}:
 *   put:
 *     summary: Update selling item
 *     tags: [Selling Items]
 *     security:
 *       - apiKeyAuth: []
 *         bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Coffee
 *               price:
 *                 type: number
 *                 example: 15
 *               unit:
 *                 type: string
 *                 enum: [pcs, cup, glass, plate]
 *                 example: cup
 *               availabilityStatus:
 *                 type: string
 *                 enum: [Available, Sold out]
 *                 example: Available
 *     responses:
 *       200:
 *         description: Selling item updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Selling item not found
 */
router.put(
    "/:id",
    verifyToken,
    validate(updateSellingItemValidation),
    sellingItemController.editSellingItem,
);

/**
 * @swagger
 * /api/selling-items/{id}:
 *   delete:
 *     summary: Delete selling item
 *     tags: [Selling Items]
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
 *         description: Selling item deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Selling item not found
 */
router.delete(
    "/:id",
    verifyToken,
    sellingItemController.deleteSellingItem,
);

/**
 * @swagger
 * /api/selling-items/{id}/availability-status:
 *   patch:
 *     summary: Update selling item availability status
 *     tags: [Selling Items]
 *     security:
 *       - apiKeyAuth: []
 *         bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - availabilityStatus
 *             properties:
 *               availabilityStatus:
 *                 type: string
 *                 enum: [Available, Sold out]
 *                 example: Sold out
 *     responses:
 *       200:
 *         description: Selling item availability status updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Selling item not found
 */
router.patch(
    "/:id/availability-status",
    verifyToken,
    validate(updateSellingItemAvailabilityStatusValidation),
    sellingItemController.updateSellingItemAvailabilityStatus,
);

/**
 * @swagger
 * /api/selling-items/{id}/status:
 *   patch:
 *     summary: Update selling item active/inactive status
 *     tags: [Selling Items]
 *     security:
 *       - apiKeyAuth: []
 *         bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Selling item status updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Selling item not found
 */
router.patch(
    "/:id/status",
    verifyToken,
    validate(updateSellingItemStatusValidation),
    sellingItemController.updateSellingItemStatus,
);

export default router;
