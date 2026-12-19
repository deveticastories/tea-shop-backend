
import { Router } from "express";
import verifyToken from "../../middleware/verifyToken";
import * as reportController from "./reportsController";
const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Reports
 *     description: Monthly report APIs
 */

/**
 * @swagger
 * /api/reports/monthly:
 *   get:
 *     summary: Get monthly report by date range
 *     tags: [Reports]
 *     security:
 *       - apiKeyAuth: []
 *         bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: 2026-12-01
 *         description: Start date of the report
 *       - in: query
 *         name: endDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: 2026-12-31
 *         description: End date of the report
 *     responses:
 *       200:
 *         description: Monthly report fetched successfully
 *       400:
 *         description: Invalid date range or missing dates
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get(
    "/monthly",
    verifyToken,
    reportController.getMonthlyReport,
);

export default router;
