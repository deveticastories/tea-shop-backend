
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
 *   - name: Items
 *     description: Item management APIs
 */

/**
 * @swagger
 * /api/items:
 *   post:
 *     summary: Create Item
 *     tags: [Items]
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
 *         
 *             properties:
 *               name:
 *                 type: string
 *                 example: Tea
 *               price:
 *                 type: number
 *                 example: 12
 *             
 *               availabilityStatus:
 *                 type: string
 *                 enum: [Available, Sold out]
 *                 example: Available
 *     responses:
 *       201:
 *         description: Item created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       409:
 *         description: Item already exists
 */
router.post(
    "/",
    verifyToken,
    validate(createSellingItemValidation),
    sellingItemController.createSellingItem,
);

/**
 * @swagger
 * /api/items:
 *   get:
 *     summary: Get all items
 *     tags: [Items]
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
 *         description: Items fetched successfully
 *       401:
 *         description: Invalid or missing API key
 */
router.get(
    "/",
    sellingItemController.getAllSellingItems,
);

/**
 * @swagger
 * /api/items/{id}:
 *   get:
 *     summary: Get item by ID
 *     tags: [Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item fetched successfully
 *       401:
 *         description: Invalid or missing API key
 *       404:
 *         description: Item not found
 */
router.get(
    "/:id",
    sellingItemController.getSellingItemById,
);

/**
 * @swagger
 * /api/items/{id}:
 *   put:
 *     summary: Update item
 *     tags: [Items]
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
 *            
 *               availabilityStatus:
 *                 type: string
 *                 enum: [Available, Sold out]
 *                 example: Available
 *     responses:
 *       200:
 *         description: Item updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Item not found
 */
router.put(
    "/:id",
    verifyToken,
    validate(updateSellingItemValidation),
    sellingItemController.editSellingItem,
);

/**
 * @swagger
 * /api/items/{id}:
 *   delete:
 *     summary: Delete item
 *     tags: [Items]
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
 *         description: Item deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Item not found
 */
router.delete(
    "/:id",
    verifyToken,
    sellingItemController.deleteSellingItem,
);

/**
 * @swagger
 * /api/items/{id}/availability-status:
 *   patch:
 *     summary: Update item availability status
 *     tags: [Items]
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
 *         description: Item availability status updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Item not found
 */
router.patch(
    "/:id/availability-status",
    verifyToken,
    validate(updateSellingItemAvailabilityStatusValidation),
    sellingItemController.updateSellingItemAvailabilityStatus,
);

/**
 * @swagger
 * /api/items/{id}/status:
 *   patch:
 *     summary: Update item active/inactive status
 *     tags: [Items]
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
 *         description: Item status updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Item not found
 */
router.patch(
    "/:id/status",
    verifyToken,
    validate(updateSellingItemStatusValidation),
    sellingItemController.updateSellingItemStatus,
);

export default router;
