
import { Request, Response } from "express";
import * as reportService from "./reportsService";
export const getMonthlyReport = async (
    req: Request,
    res: Response
) => {
    try {
        const { startDate, endDate } = req.query;

        if (
            typeof startDate !== "string" ||
            typeof endDate !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "startDate and endDate are required",
            });
        }

        const report = await reportService.getMonthlyReport(
            startDate,
            endDate
        );

        return res.status(200).json({
            success: true,
            message: "Monthly report fetched successfully",
            data: report,
        });
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Something went wrong";

        return res.status(400).json({
            success: false,
            message,
        });
    }
};
