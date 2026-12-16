
import { Request, Response, NextFunction } from "express";

const apiKeyMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction,
): void => {
    if (
        req.path === "/" ||
        req.path.startsWith("/api-docs")
    ) {
        next();
        return;
    }

    const apiKey = req.headers["x-api-key"];

    if (!process.env.API_KEY) {
        res.status(500).json({
            message: "API key configuration is missing",
        });
        return;
    }

    if (!apiKey || apiKey !== process.env.API_KEY) {
        res.status(401).json({
            message: "Invalid or missing API key",
        });
        return;
    }

    next();
};

export default apiKeyMiddleware;
