
import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";
import { statusCode } from "../constants/statusCode";

export const validate = (
    schema: ZodType,
    source: "body" | "query" | "params" = "body",
) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const result = schema.safeParse(req[source]);

        if (!result.success) {
            return res.status(statusCode.BAD_REQUEST).json({
                success: false,
                message: result.error.issues
                    .map((issue: { message: string; }) => issue.message)
                    .join(", "),
            });
        }

        if (source === "body") {
            req.body = result.data;
        } else if (source === "query") {
            Object.assign(req.query, result.data);
        } else {
            Object.assign(req.params, result.data);
        }

        next();
    };
};
