import mongoose, {
    Schema,
    Types,
    type HydratedDocument,
} from "mongoose";

import { BaseDocument, BaseSchema } from "./baseModel.js";

export interface Purchase extends BaseDocument {
    name: string;
    category: string;
    vendorId: Types.ObjectId;
    amount: number;
    quantity?: string;
    purchasedAt: Date;
}

export type PurchaseDocument = HydratedDocument<Purchase>;

const PurchaseSchema = new Schema<Purchase>({
    name: {
        type: String,
        required: true,
        trim: true,
    },

    category: {
        type: String,
        required: true,
        trim: true,
    },

    vendorId: {
        type: Schema.Types.ObjectId,
        ref: "Vendor",
        required: true,
    },

    amount: {
        type: Number,
        required: true,
    },

    quantity: {
        type: String,
        required: false,
        trim: true,
    },

    purchasedAt: {
        type: Date,
        required: true,
        default: Date.now,
    },
});

PurchaseSchema.add(BaseSchema);

PurchaseSchema.index({ category: 1 });

PurchaseSchema.index({ vendorId: 1 });

PurchaseSchema.index({ purchasedAt: -1 });

const PurchaseModel = mongoose.model<Purchase>(
    "Purchase",
    PurchaseSchema,
);

export default PurchaseModel;