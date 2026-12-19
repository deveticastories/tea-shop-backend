
import { Router } from "express";
import verifyToken from "../../middleware/verifyToken";
import { validate } from "../../middleware/validate";
import * as orderController from "./orderController";

import {
    createOrderValidation,
    updateOrderValidation,
} from "../../validation/orderValidation.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: Order management
 */

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Create order
 *     tags: [Orders]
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
 *               - orderType
 *             properties:
 *               orderType:
 *                 type: string
 *                 enum:
 *                   - Total only
 *                   - Pick items
 *                 example: Pick items
 *               orderDate:
 *                 type: string
 *                 format: date-time
 *                 description: Order date. Defaults to the current date and time if omitted.
 *                 example: "2026-12-18T10:30:00.000Z"
 *               items:
 *                 type: array
 *                 description: Required for Pick items orders. Total is calculated automatically.
 *                 items:
 *                   type: object
 *                   required:
 *                     - sellingItemId
 *                     - quantity
 *                   properties:
 *                     sellingItemId:
 *                       type: string
 *                       example: "6b24cd7e4beadbeee78a4c99"
 *                     quantity:
 *                       type: integer
 *                       minimum: 1
 *                       example: 5
 *               totalAmount:
 *                 type: number
 *                 minimum: 0
 *                 description: Required only for Total only orders.
 *                 example: 1250
 *               note:
 *                 type: string
 *                 example: Regular customer order
 *           examples:
 *             pickItems:
 *               summary: Pick items order
 *               value:
 *                 orderType: Pick items
 *                 orderDate: "2026-12-18T10:30:00.000Z"
 *                 items:
 *                   - sellingItemId: "6b24cd7e4beadbeee78a4c99"
 *                     quantity: 5
 *                   - sellingItemId: "6b242a5671cae2e60b11b69f"
 *                     quantity: 3
 *                 note: Multiple items order
 *             totalOnly:
 *               summary: Total only order
 *               value:
 *                 orderType: Total only
 *                 orderDate: "2026-12-18T10:30:00.000Z"
 *                 totalAmount: 5000
 *                 note: Bulk order
 *     responses:
 *       201:
 *         description: Order created successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 */
router.post(
    "/",
    verifyToken,
    validate(createOrderValidation),
    orderController.createOrder,
);

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Get all orders
 *     tags: [Orders]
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
 *         description: Search by note or selling item name.
 *       - in: query
 *         name: orderType
 *         schema:
 *           type: string
 *           enum:
 *             - Total only
 *             - Pick items
 *         description: Filter by order type.
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-12-01"
 *         description: Filter orders by orderDate from this date (inclusive).
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-12-18"
 *         description: Filter orders by orderDate until this date (inclusive).
 *     responses:
 *       200:
 *         description: Orders fetched successfully.
 *       400:
 *         description: Invalid request.
 *       401:
 *         description: Unauthorized.
 */
router.get(
    "/",
    verifyToken,
    orderController.getAllOrders,
);

/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     summary: Get order by ID
 *     tags: [Orders]
 *     security:
 *       - apiKeyAuth: []
 *         bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: "694a98765432109876543210"
 *     responses:
 *       200:
 *         description: Order fetched successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Order not found
 */
router.get(
    "/:id",
    verifyToken,
    orderController.getOrderById,
);

/**
 * @swagger
 * /api/orders/{id}:
 *   patch:
 *     summary: Update order
 *     tags: [Orders]
 *     security:
 *       - apiKeyAuth: []
 *         bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: "694a98765432109876543210"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               orderType:
 *                 type: string
 *                 enum:
 *                   - Total only
 *                   - Pick items
 *               orderDate:
 *                 type: string
 *                 format: date-time
 *                 description: Updated order date.
 *                 example: "2026-12-18T10:30:00.000Z"
 *               items:
 *                 type: array
 *                 description: Send sellingItemId and quantity only. Totals are calculated automatically.
 *                 items:
 *                   type: object
 *                   required:
 *                     - sellingItemId
 *                     - quantity
 *                   properties:
 *                     sellingItemId:
 *                       type: string
 *                       example: "6b24cd7e4beadbeee78a4c99"
 *                     quantity:
 *                       type: integer
 *                       minimum: 1
 *                       example: 5
 *               totalAmount:
 *                 type: number
 *                 minimum: 0
 *                 description: Required when changing to Total only.
 *               note:
 *                 type: string
 *     responses:
 *       200:
 *         description: Order updated successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Order not found
 */
router.patch(
    "/:id",
    verifyToken,
    validate(updateOrderValidation),
    orderController.updateOrder,
);

/**
 * @swagger
 * /api/orders/{id}:
 *   delete:
 *     summary: Delete order
 *     tags: [Orders]
 *     security:
 *       - apiKeyAuth: []
 *         bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: "694a98765432109876543210"
 *     responses:
 *       200:
 *         description: Order deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Order not found
 */
router.delete(
    "/:id",
    verifyToken,
    orderController.deleteOrder,
);

export default router;
