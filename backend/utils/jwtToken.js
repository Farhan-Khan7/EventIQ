import jwt from "jsonwebtoken";
import env from "../config/validateEnv.js";

export const generateToken = async (id) => {

    return jwt.sign({
        _id: id,
    },
        env.JWT_SECRET,
        {
            expiresIn: env.JWT_EXPIRES_IN
        }
    );

}

export const verifyToken = async (token, secret) => {

    return jwt.verify(token, secret)

}