import { Router } from "express"
import { registerUser , loginUser , verifyUser } from "../controllers/authController.js";

export const router = Router()

// Register Router


router.post("/register", registerUser)
router.post("/login" , loginUser)
router.post("/verify" , verifyUser)
