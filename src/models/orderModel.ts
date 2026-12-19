import mongoose, {
    Schema,
    type HydratedDocument,
    Types,
} from "mongoose";

import { BaseDocument, BaseSchema } from "./baseModel.js";

export type OrderType = "Total only" | "Pick items";

export interface OrderItem {
    sellingItemId: Types.ObjectId;
    quantity: number;
    total: number;
}

export interface Order extends BaseDocument {
    orderType: OrderType;
    orderDate: Date;
    items: OrderItem[];
    totalAmount: number;
    note?: string;
}

export type OrderDocument = HydratedDocument<Order>;

const OrderItemSchema = new Schema<OrderItem>(
    {
        sellingItemId: {
            type: Schema.Types.ObjectId,
            ref: "Item",
            required: true,
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
        },
        total: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    {
        _id: true,
    }
);

const OrderSchema = new Schema<Order>(
    {
        orderType: {
            type: String,
            enum: ["Total only", "Pick items"],
            required: true,
        },
        orderDate: {
            type: Date,
            required: true,
            default: Date.now,
        },
        items: {
            type: [OrderItemSchema],
            default: [],
        },
        totalAmount: {
            type: Number,
            required: true,
            min: 0,
        },
        note: {
            type: String,
            trim: true,
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

OrderSchema.add(BaseSchema);

OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ orderDate: -1 });
OrderSchema.index({ "items.sellingItemId": 1 });

const OrderModel = mongoose.model<Order>("Order", OrderSchema);

export default OrderModel;