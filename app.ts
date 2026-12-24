
import express, { Application, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import path from "path";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./src/config/swagger";
import apiKeyMiddleware from "./src/middleware/apiKeyMiddleware";
import authRoutes from "./src/modules/auth/authRoutes";
import sellingItemRoutes from "./src/modules/item/sellingItemRoutes";
import savingCategoryRoutes from "./src/modules/category/savingCategoryRoutes";
import orderRoutes from "./src/modules/order/orderRoutes";
import vendorRoutes from "./src/modules/vendor/vendorRoutes";
import purchaseRoutes from "./src/modules/purchase/purchaseRoutes";
import savingRoutes from "./src/modules/saving/savingRoutes";
import reportsRoutes from "./src/modules/reports/reportsRoutes";
import userRoutes from "./src/modules/user/userRoutes";

const app: Application = express();

app.disable("x-powered-by");

app.use(helmet());

app.use(
    cors({
        origin: [
            "http://localhost:3000",
            process.env.CLIENT_URL || "",
            "https://tea-shop-backend-3xzv.onrender.com",
        ].filter(Boolean),

        methods: [
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS",
        ],

        allowedHeaders: [
            "Content-Type",
            "Authorization",
            "x-api-key",
        ],

        credentials: true,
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
app.use("/api/items", sellingItemRoutes);
app.use("/api/categories", savingCategoryRoutes);
app.use("/api/orders", orderRoutes)
app.use("/api/vendors", vendorRoutes);
app.use("/api/purchases", purchaseRoutes);
app.use("/api/savings", savingRoutes)
app.use("/api/reports", reportsRoutes);
app.use("/api/users", userRoutes);

export default app;
