import express from "express"
import dbConnect from "./config/dbConnect.ts";
import userRoute from "./Router/userRouter.ts";

const app = express();

const port = process.env.port || 9005;

dbConnect();
app.use(express.json());
app.use("/",userRoute);
app.listen(port,():void=>{
    console.log(`server is running on ${port}`);
});