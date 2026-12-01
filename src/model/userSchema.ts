import { model, Schema } from "mongoose";


interface Iuser {
    userName: string,
    email: string,
    password: string,
    isVerified: boolean,
    isLoggedin: boolean
};

const userSchema = new Schema<Iuser>({
    userName: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
    password: {
        type: String,
        required: true
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    isLoggedin: {
        type: Boolean,
        default: false,
    }
}, { timestamps: true });

export default model("userTs", userSchema);