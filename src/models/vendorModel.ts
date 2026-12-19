
import mongoose, { Schema, type HydratedDocument } from "mongoose";
import { BaseDocument, BaseSchema } from "./baseModel.js";

export interface Vendor extends BaseDocument {
    name: string;
    slug: string;
}

export type VendorDocument = HydratedDocument<Vendor>;

const VendorSchema = new Schema<Vendor>({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    slug: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
    },
});

VendorSchema.add(BaseSchema);

VendorSchema.index(
    { slug: 1 },
    {
        unique: true,
        partialFilterExpression: { isDeleted: false },
    },
);

VendorSchema.index(
    { name: 1 },
    {
        unique: true,
        partialFilterExpression: { isDeleted: false },
        collation: { locale: "en", strength: 2 },
    },
);

const VendorModel = mongoose.model<Vendor>(
    "Vendor",
    VendorSchema,
);

export default VendorModel;
