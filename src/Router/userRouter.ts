import express from "express";
import { login, register, verifyToken } from "../controller/userController.ts";

const userRoute=express.Router();

userRoute.post("/reg",register);
userRoute.get("/verify",verifyToken);
userRoute.post("/login",login);

export default userRoute;
