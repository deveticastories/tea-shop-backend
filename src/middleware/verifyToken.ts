
import jwt, { JwtPayload } from "jsonwebtoken";
import { Response, NextFunction } from "express";
import { config } from "dotenv";
import { RequestWithAuthData } from "../@types/express";
import { message } from "../constants/responseMessage";
import UserModel from "../models/userModel";

config();

const verifyToken = async (
    req: RequestWithAuthData,
    res: Response,
    next: NextFunction,
) => {
    try {
        const authHeader = req.header("Authorization");

        if (!authHeader) {
            return res.status(401).json({
                message: "Authorization token is required.",
            });
        }

        if (!authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Invalid authorization format. Use Bearer token.",
            });
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                message: "Authorization token is required.",
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                message: message.INTERNAL_SERVER_ERROR,
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
        ) as JwtPayload;

        if (!decoded._id) {
            return res.status(401).json({
                message: "Invalid authorization token.",
            });
        }

        const user = await UserModel.findOne({
            _id: decoded._id,
            isDeleted: false,
            status: true,
        }).select("_id role");

        if (!user) {
            return res.status(401).json({
                message: "Your account is no longer active. Please contact the administrator.",
            });
        }

        req.userId = user._id;
        req.role = user.role?.toString() || "user";

        return next();
    } catch (err) {
        if (err instanceof jwt.TokenExpiredError) {
            return res.status(401).json({
                message: "Your session has expired. Please login again.",
            });
        }

        if (err instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({
                message: "Invalid authorization token.",
            });
        }

        return res.status(500).json({
            message: message.INTERNAL_SERVER_ERROR,
        });
    }
};

export default verifyToken;
