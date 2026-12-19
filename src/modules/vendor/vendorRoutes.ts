
import { Router } from "express";
import verifyToken from "../../middleware/verifyToken.js";
import { validate } from "../../middleware/validate.js";
import {
    createVendorValidation,
    updateVendorValidation,
    updateVendorStatusValidation,
} from "../../validation/vendorValidation.js";
import * as vendorController from "./vendorController.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Vendors
 *     description: Vendor management APIs
 */

/**
 * @swagger
 * /api/vendors:
 *   post:
 *     summary: Create a vendor
 *     tags: [Vendors]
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
 *             properties:
 *               name:
 *                 type: string
 *                 example: ABC Traders
 *     responses:
 *       201:
 *         description: Vendor created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       409:
 *         description: Vendor already exists
 */
router.post(
    "/",
    verifyToken,
    validate(createVendorValidation),
    vendorController.createVendor,
);

/**
 * @swagger
 * /api/vendors:
 *   get:
 *     summary: Get all vendors
 *     tags: [Vendors]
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
 *         name: status
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Vendors fetched successfully
 *       401:
 *         description: Invalid or missing API key
 */
router.get(
    "/",
    vendorController.getAllVendors,
);

/**
 * @swagger
 * /api/vendors/{id}:
 *   get:
 *     summary: Get vendor by ID
 *     tags: [Vendors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Vendor fetched successfully
 *       401:
 *         description: Invalid or missing API key
 *       404:
 *         description: Vendor not found
 */
router.get(
    "/:id",
    vendorController.getVendorById,
);

/**
 * @swagger
 * /api/vendors/{id}:
 *   put:
 *     summary: Update vendor
 *     tags: [Vendors]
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
 *                 example: XYZ Traders
 *     responses:
 *       200:
 *         description: Vendor updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Vendor not found
 */
router.put(
    "/:id",
    verifyToken,
    validate(updateVendorValidation),
    vendorController.editVendor,
);

/**
 * @swagger
 * /api/vendors/{id}:
 *   delete:
 *     summary: Delete vendor
 *     tags: [Vendors]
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
 *         description: Vendor deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Vendor not found
 */
router.delete(
    "/:id",
    verifyToken,
    vendorController.deleteVendor,
);

/**
 * @swagger
 * /api/vendors/{id}/status:
 *   patch:
 *     summary: Update vendor active/inactive status
 *     tags: [Vendors]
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
 *         description: Vendor status updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Vendor not found
 */
router.patch(
    "/:id/status",
    verifyToken,
    validate(updateVendorStatusValidation),
    vendorController.updateVendorStatus,
);

export default router;
