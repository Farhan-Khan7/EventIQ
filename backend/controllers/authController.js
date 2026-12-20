import userModel from "../models/User.model.js";
import bcrypt from "bcryptjs";
import { generateOtp } from "../utils/generateOTP.js";
import { sendOtpEmail } from "../utils/sendMail.js";
import { otpModel } from "../models/OTP.model.js";
import { generateToken } from "../utils/jwtToken.js";

export const registerUser = async (req, res) => {
    try {
        const { username, email, password , role} = req.body ?? {};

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
            role
        });


        const otp = generateOtp()

        await otpModel.create({
            email,
            otp,
            action: 'account_verification'
        })

        const sentEmail = await sendOtpEmail(email, otp, "account_verification")

        console.log(sentEmail)


        return res.status(201).json({
            success: true,
            message: "User registered successfully. Please Check your email !",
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
                message: "Invalid Credentials!"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password)

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Invalid Password!"
            })
        }

        if (!user.isVerified && user.role === "user") {
            const otp = generateOtp();
            await otpModel.deleteMany({
                email,
                action: "account_verification"
            });

            await otpModel.create({
                email,
                otp,
                action: "account_verification"
            });

            await sendOtpEmail(email, otp, "account_verification");

            return res.status(400).json({
                success: false,
                error: "Account not verified. A new OTP sent your email."
            })
        }

        const token = await generateToken(user._id)

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.status(200).json({
            success: false,
            message: "Login successful.",
            data: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
            },
            token,
        });
    } catch (error) {
        console.error("User login failed:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to log in."
        });
    }
};

export const verifyUser = async (req, res) => {

    try {
        const { otp, email } = req.body;

        if (!otp) {
            return res.status(400).json({
                success: false,
                message: "otp does not exist!"
            })
        }

        const otpRecord = await otpModel.findOne({
            email,
            otp,
            action: "account_verification"
        })

        if (!otpRecord) {
            return res.status(400).json({
                error: "Invalid or expired OTP!"
            })
        }

        const user = await userModel.findOneAndUpdate({ email }, {
            isVerified: true
        });

        await otpModel.deleteMany({ email, action: "account_verification" });

        const token = await generateToken(user._id)

        return res.status(200).json({
            success: true,
            message: `Account Verified successfully. you can now log In.`,
            data: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
            },
            token,
        })

    } catch (error) {
        console.log(`Verify controller failed ${error}`)
    }

}