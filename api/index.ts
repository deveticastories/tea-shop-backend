
import app from "../app";
import { connectDB } from "../src/config/db";

export default async function handler(req: any, res: any) {
    try {
        await connectDB();
        return app(req, res);
    } catch (error) {
        console.error("MongoDB connection error:", error);

        return res.status(503).json({
            success: false,
            message: "Database connection failed",
        });
    }
}
