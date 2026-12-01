import mongoose from "mongoose";
import dotenv from "dotenv/config";

const dbConnect = async (): Promise<void> => {
    try {
        const url = process.env.url;
        if (!url) {
            throw new Error("url is not defined in .env");
        }
        await mongoose.connect(url);
        console.log("successfully connected with database..");
    } catch (error) {
        console.log(`db not connected js..`)
    }
}

export default dbConnect;