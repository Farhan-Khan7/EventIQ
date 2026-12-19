import userModel from "../models/User.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import env from "../config/validateEnv.js";

export const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body ?? {};

        if (
            typeof username !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !username.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({ message: "Username, email, and password are required." });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await userModel.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(409).json({ message: "An account with this email already exists." });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await userModel.create({
            username: username,
            email: normalizedEmail,
            password: hashedPassword,
        });

        return res.status(201).json({
            success: true,
            message: "User registered successfully!",
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
            },
        });
    } catch (error) {
        if (error?.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }
        console.error("User registration failed:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to register user."
        });
    }
};

export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body ?? {};

        if (typeof email.trim() !== "string" || typeof password !== "string" || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const user = await userModel.findOne({ email: email });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }


        const token = jwt.sign({
            _id: user._id,
        },
            env.JWT_SECRET,
            {
                expiresIn: env.JWT_EXPIRES_IN
            }
        );

        return res.status(200).json({
            success: false,
            message: "Login successful.",
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
            },
        });
    } catch (error) {
        console.error("User login failed:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to log in."
        });
    }
};

export const verifyUser = async (req , res) => {
    
}