
import mongoose, {
    Schema,
    Types,
    type HydratedDocument,
} from "mongoose";

import {
    BaseDocument,
    BaseSchema,
} from "./baseModel";

export interface Saving extends BaseDocument {
    categoryId: Types.ObjectId;
    amount: number;
    date: Date;
}

export type SavingDocument =
    HydratedDocument<Saving>;

const SavingSchema = new Schema<Saving>(
    {
        categoryId: {
            type: Schema.Types.ObjectId,
            ref: "Category",
            required: true,
        },
        amount: {
            type: Number,
            required: true,
            min: 0.01,
        },
        date: {
            type: Date,
            required: true,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    },
);

SavingSchema.add(BaseSchema);

SavingSchema.index({ categoryId: 1 });
SavingSchema.index({ date: 1 });

const SavingModel = mongoose.model<Saving>(
    "Saving",
    SavingSchema,
);

export default SavingModel;
