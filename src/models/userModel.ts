
import mongoose, { Schema, type HydratedDocument } from "mongoose";
import { BaseDocument, BaseSchema } from "./baseModel.js";

export interface User extends BaseDocument {
    name: string;
    email: string;
    contactNumber: string;
    password: string;
    imageUrl?: string;
    address?: string;
    role: mongoose.Types.ObjectId;
}

export type UserDocument = HydratedDocument<User>;

const UserSchema = new Schema<User>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
        },
        contactNumber: {
            type: String,
            required: true,
            trim: true,
        },
        password: {
            type: String,
            required: true,
            select: false,
        },
        imageUrl: {
            type: String,
            trim: true,
        },
        address: {
            type: String,
            trim: true,
        },
        role: {
            type: Schema.Types.ObjectId,
            ref: "Role",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

UserSchema.add(BaseSchema);

UserSchema.index(
    { email: 1 },
    {
        unique: true,
        partialFilterExpression: { isDeleted: false },
    }
);

UserSchema.index(
    { contactNumber: 1 },
    {
        unique: true,
        partialFilterExpression: { isDeleted: false },
    }
);

const UserModel = mongoose.model<User>("User", UserSchema);

export default UserModel;
