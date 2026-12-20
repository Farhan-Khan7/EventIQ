import jwt from "jsonwebtoken";
import env from "../config/validateEnv.js";
import { verifyToken } from "../utils/jwtToken.js";
import userModel from "../models/User.model.js";


export const isLoggedIn = async (req, res, next) => {
    try {


        const authorization = req.headers.authorization;

        const bearerToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
        const token = bearerToken || req.cookies?.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized, no token'
            })
        }

        const decode = await verifyToken(token, env.JWT_SECRET);

        const user = await userModel.findById(decode._id).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                sage: 'user not found!'
            })
        }

        req.user = user;

        next();

    } catch (error) {
        console.error("Authentication failed:", error.message);
        res.status(401).json({
            success: false,
            message: 'Not authorized, invalid or expired token'
        });
    }
}

export const isAdmin = async (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({
            success: false,
            message: 'Not authorized as an admin'
        });
    }
}