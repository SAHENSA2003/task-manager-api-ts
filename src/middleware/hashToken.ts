import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import userSchema from "../model/userSchema.ts";
import sessionSchema from "../model/sessionSchema.ts";
import type { Types } from "mongoose";

declare global {
    namespace Express {
        interface Request {
            userId?: Types.ObjectId;
            sessionId?: Types.ObjectId;

        }
    }
}
const authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const header = req.headers.authorization;

        if (!header || !header.startsWith("Bearer ")) {
            res.status(401).json({
                success: false,
                message: "invalid headers"
            });
            return
        };

        const token = header.split(" ")[1] as string;
        const secret = process.env.secretKey;
        if (!secret) {
            console.error("secretKey is not defined");
            res.status(500).json({ success: false, message: "Server configuration error" });
            return;
        }
        let decoded: JwtPayload

        try {
            decoded = jwt.verify(token, secret) as JwtPayload;
            console.log(decoded)
        } catch (error) {
            if (error instanceof jwt.TokenExpiredError) {
                res.status(400).json({
                    success: false,
                    message: "Token expired!!"
                });
                return
            };
            res.status(400).json({
                success: false,
                message: "Invalid token expired!!!"
            });
            return
        };


        const session = await sessionSchema.findOne({ userId: decoded.id });

        if (!session) {
            res.status(401).json({
                success: false,
                message: "You have no any active seeeion , please login first "
            })
            return;
        };

        req.userId = session.userId;
        req.sessionId = session._id;

        next();
    } catch (error) {
        console.log(error);
    }
};

export default authenticate;