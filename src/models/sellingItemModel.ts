
import mongoose, { Schema, type HydratedDocument } from "mongoose";
import { BaseDocument, BaseSchema } from "./baseModel.js";


export type SellingItemAvailabilityStatus = "Available" | "Sold out";

export interface SellingItem extends BaseDocument {
    name: string;
    price: number;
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
