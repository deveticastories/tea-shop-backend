import { Router } from "express";
import verifyToken from "../../middleware/verifyToken.js";
import { validate } from "../../middleware/validate.js";

import {
    createPurchaseValidation,
    updatePurchaseValidation,
    updatePurchaseStatusValidation,
} from "../../validation/purhcaseValidation.js";

import * as purchaseController from "./purchaseController";


const router = Router();


/**
 * @swagger
 * tags:
 *   - name: Purchases
 *     description: Purchase management APIs
 */


/**
 * @swagger
 * /api/purchases:
 *   post:
 *     summary: Create a purchase
 *     tags: [Purchases]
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
 *               - category
 *               - vendorId
 *               - amount
 *             properties:
 *               name:
 *                 type: string
 *                 example: Tea powder
 *               category:
 *                 type: string
 *                 example: Groceries
 *               vendorId:
 *                 type: string
 *                 example: 694512345678901234567891
 *               amount:
 *                 type: number
 *                 example: 150
 *               quantity:
 *                 type: string
 *                 example: 2 kg
 *               purchasedAt:
 *                 type: string
 *                 format: date
 *                 example: "2026-12-18"
 *     responses:
 *       201:
 *         description: Purchase created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Vendor not found
 */
router.post(
    "/",
    verifyToken,
    validate(createPurchaseValidation),
    purchaseController.createPurchase,
);


/**
 * @swagger
 * /api/purchases:
 *   get:
 *     summary: Get all purchases
 *     tags: [Purchases]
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
 *         name: category
 *         schema:
 *           type: string
 *         example: Groceries
 *       - in: query
 *         name: vendorId
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: boolean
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
 *         example: "2026-12-18"
 *     responses:
 *       200:
 *         description: Purchases fetched successfully
 *       400:
 *         description: Invalid query parameters
 */
router.get(
    "/",
    purchaseController.getAllPurchases,
);


/**
 * @swagger
 * /api/purchases/{id}:
 *   get:
 *     summary: Get purchase by ID
 *     tags: [Purchases]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Purchase fetched successfully
 *       400:
 *         description: Invalid purchase ID
 *       404:
 *         description: Purchase not found
 */
router.get(
    "/:id",
    purchaseController.getPurchaseById,
);


/**
 * @swagger
 * /api/purchases/{id}:
 *   put:
 *     summary: Update purchase
 *     tags: [Purchases]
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
 *                 example: Tea powder
 *               category:
 *                 type: string
 *                 example: Groceries
 *               vendorId:
 *                 type: string
 *                 example: 694512345678901234567891
 *               amount:
 *                 type: number
 *                 example: 200
 *               quantity:
 *                 type: string
 *                 example: 3 kg
 *               purchasedAt:
 *                 type: string
 *                 format: date
 *                 example: "2026-12-18"
 *     responses:
 *       200:
 *         description: Purchase updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Purchase not found
 */
router.put(
    "/:id",
    verifyToken,
    validate(updatePurchaseValidation),
    purchaseController.editPurchase,
);


/**
 * @swagger
 * /api/purchases/{id}:
 *   delete:
 *     summary: Delete purchase
 *     tags: [Purchases]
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
 *         description: Purchase deleted successfully
 *       400:
 *         description: Invalid purchase ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Purchase not found
 */
router.delete(
    "/:id",
    verifyToken,
    purchaseController.deletePurchase,
);


/**
 * @swagger
 * /api/purchases/{id}/status:
 *   patch:
 *     summary: Update purchase active/inactive status
 *     tags: [Purchases]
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
 *         description: Purchase status updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Purchase not found
 */
router.patch(
    "/:id/status",
    verifyToken,
    validate(updatePurchaseStatusValidation),
    purchaseController.updatePurchaseStatus,
);


export default router;