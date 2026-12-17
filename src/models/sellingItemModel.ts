
import mongoose, { Schema, type HydratedDocument } from "mongoose";
import { BaseDocument, BaseSchema } from "./baseModel.js";

export type SellingItemUnit = "pcs" | "cup" | "glass" | "plate";

export type SellingItemAvailabilityStatus = "Available" | "Sold out";

export interface SellingItem extends BaseDocument {
    name: string;
    price: number;
    unit: SellingItemUnit;
    availabilityStatus: SellingItemAvailabilityStatus;
}

export type SellingItemDocument = HydratedDocument<SellingItem>;

const SellingItemSchema = new Schema<SellingItem>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        price: {
            type: Number,
            required: true,
            min: 0,
        },
        unit: {
            type: String,
            enum: ["pcs", "cup", "glass", "plate"],
            required: true,
        },
        availabilityStatus: {
            type: String,
            enum: ["Available", "Sold out"],
            default: "Available",
        },
    },
    {
        timestamps: true,
    }
);

SellingItemSchema.add(BaseSchema);

SellingItemSchema.index({ name: 1 });

const SellingItemModel = mongoose.model<SellingItem>(
    "SellingItem",
    SellingItemSchema
);

export default SellingItemModel;
