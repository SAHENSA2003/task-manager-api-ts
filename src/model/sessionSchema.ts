import mongoose, { model, Schema, Types } from "mongoose"

interface Isession {
    userId: Types.ObjectId;
};

const sessionSchema = new Schema<Isession>({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "userTs",
        required: true
    }
}, { timestamps: true });

export default model<Isession>("session_TS", sessionSchema);