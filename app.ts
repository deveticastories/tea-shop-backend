
import express, { Application, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import path from "path";
import swaggerUi from "swagger-ui-express";

import { swaggerSpec } from "./src/config/swagger";
import apiKeyMiddleware from "./src/middleware/apiKeyMiddleware";
import authRoutes from "./src/modules/auth/authRoutes";

const app: Application = express();

app.disable("x-powered-by");

app.use(helmet());

app.use(
    cors({
        origin: process.env.CLIENT_URL,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization", "x-api-key"],
    }),
);

app.use(express.json());

app.use(
    "/static",
    express.static(path.resolve("static")),
);

app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec),
);

app.get("/", (req: Request, res: Response) => {
    res.status(200).json({
        message: "Tea Shop Backend API is running",
    });
});

app.use(apiKeyMiddleware);

app.use("/api/auth", authRoutes);

export default app;
