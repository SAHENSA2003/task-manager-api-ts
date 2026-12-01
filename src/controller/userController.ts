import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt, { type JwtPayload } from "jsonwebtoken";
import dotenv from "dotenv/config";
import userSchema from "../model/userSchema.ts";
import { verifyMail } from "../mailVerify/regMail.ts";
import sessionSchema from "../model/sessionSchema.ts";



export const register = async (req: Request, res: Response): Promise<Response> => {
    try {
        const { userName, email, password } = req.body;

        if (!userName?.trim() || !email?.trim() || !password) {
            return res.status(401).json({
                success: false,
                message: "userName , password and email is required to register"
            })
        };
        const cleanEmali = email.toLowerCase().trim();
        const exist = await userSchema.findOne({ email: cleanEmali });

        if (exist) {
            return res.status(400).json({
                success: false,
                message: "This user already exist please go to login or verify your account !!"
            })
        };
        const hashPassword = await bcrypt.hash(password, 10)
        const user = await userSchema.create({
            userName: userName,
            email: cleanEmali,
            password: hashPassword,
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "unable to create the user "
            })
        };
        const secret = process.env.secretKey;

        if (!secret) {
            throw new Error("secretKey is not defined in .env");
        };

        const token = jwt.sign({ id: user._id }, secret, { "expiresIn": "5m" });
        await verifyMail(token, email, userName);

        return res.status(200).json({
            success: true,
            message: "user successfully register",
            data: user
        })

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            success: false,
            message: "Internal server error!!"
        })
    }
};

export const verifyToken = async (req: Request, res: Response): Promise<Response> => {
    try {
        const header = req.headers.authorization;
        if (!header || !header.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Invalid header please give a valid header !! "
            })
        };

        const token = header.split(" ")[1] as string;
        const secret = process.env.secretKey;
        console.log(token);

        if (!secret) {
            console.error("JWT_SECRET is not defined");
            return res.status(500).json({
                success: false,
                message: "Server configuration error",
            });
        };

        let decoded: JwtPayload;
        try {
            decoded = jwt.verify(token, secret) as JwtPayload;
            console.log(decoded);
        } catch (error) {
            if (error instanceof jwt.TokenExpiredError) {
                return res.status(401).json({
                    success: false,
                    message: "token expired"
                })
            };
            return res.status(400).json({
                success: false,
                message: "Invalid token formet or expired"
            })
        };

        const user = await userSchema.findById({ _id: decoded.id });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "No user found"
            })
        };
        user.isVerified = true;
        await user.save();
        return res.status(200).json({
            success: true,
            message: "user verified successfully"
        })
    } catch (error) {
        console.log(error);

        return res.status(500).json({
            success: false,
            message: "Internal server Error!!"
        })
    }
};

export const login = async (req: Request, res: Response): Promise<Response> => {
    try {
        const email = req.body.email?.toLowerCase().trim();
        const password = req.body.password;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "email and password is required  to login!!"
            });
        }

        const user = await userSchema.findOne({ email: email });



        const compare = user? await bcrypt.compare(password,user.password):false;

        if(!user || !compare){
            return res.status(400).json({
                success:false,
                message:"Invaid userName and password!!"
            })
        };


        const secret = process.env.secretKey;
        if (!secret) {
            return res.status(500).json({
                success: false,
                message: "server Configuration error!!"
            })
        }
        const accessToken = jwt.sign({ id: user._id }, secret, { "expiresIn": "15m" });
        const refreshToken = jwt.sign({ id: user._id }, secret, { "expiresIn": "10d" });

        await sessionSchema.findOneAndDelete({ userId: user._id });
        await sessionSchema.create({ userId: user._id });


        user.isLoggedin = true;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "user LoggedIn successfully!!",
            accessToken: accessToken,
            refreshToken: refreshToken,
            data: user
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error!!"
        })
    }
};