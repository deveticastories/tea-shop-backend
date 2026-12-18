import mongoose, {
    Schema,
    Types,
    type HydratedDocument,
} from "mongoose";

import {
    BaseDocument,
    BaseSchema,
} from "./baseModel.js";

export type SavingRepeatType =
    | "One time"
    | "Daily"
    | "Weekly"
    | "Monthly"
    | "Every 2 months"
    | "Yearly";

export interface SavingCategory extends BaseDocument {
    name: string;
    targetAmount: number;
    dueDate: Date;
    repeats: SavingRepeatType;
    savePerDay: number;
}

export type SavingCategoryDocument =
    HydratedDocument<SavingCategory>;

const SavingCategorySchema = new Schema<SavingCategory>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        targetAmount: {
            type: Number,
            required: true,
            min: 0,
        },
        dueDate: {
            type: Date,
            required: true,
        },
        repeats: {
            type: String,
            enum: [
                "One time",
                "Daily",
                "Weekly",
                "Monthly",
                "Every 2 months",
                "Yearly",
            ],
            default: "One time",
            required: true,
        },
        savePerDay: {
            type: Number,
            required: true,
            min: 0,
            default: 0,
        },
    },
    {
        timestamps: true,
    },
);

SavingCategorySchema.add(BaseSchema);

SavingCategorySchema.index({ name: 1 });
SavingCategorySchema.index({ dueDate: 1 });

const SavingCategoryModel =
    mongoose.model<SavingCategory>(
        "SavingCategory",
        SavingCategorySchema,
    );

export default SavingCategoryModel;