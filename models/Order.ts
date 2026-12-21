import { Schema, model, models, type InferSchemaType } from 'mongoose';

export const ORDER_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

// One line of an order. Title, price and image are copied at the time of purchase,
// so the order stays correct if the work is edited or deleted later.
const OrderItemSchema = new Schema(
    {
        work: { type: Schema.Types.ObjectId, ref: 'GalleryWork', required: true },
        title: { type: String, required: true },
        price: { type: Number, required: true, min: 0 },
        image: { type: String },
    },
    { _id: false }
);

const OrderSchema = new Schema(
    {
        // Unguessable id used in the confirmation link (/order/[token]).
        token: { type: String, required: true, unique: true, index: true },
        // Human-friendly number, e.g. "NW-0142".
        number: { type: String, required: true, unique: true },
        items: { type: [OrderItemSchema], required: true },
        customer: {
            name: { type: String, required: true, maxlength: 100 },
            phone: { type: String, required: true, maxlength: 20 },
            email: { type: String, required: true, maxlength: 200 },
            area: { type: String, required: true, maxlength: 120 },
        },
        total: { type: Number, required: true, min: 0 },
        // pending: placed, pieces still on the site · confirmed: pieces sold and off the site
        // completed: paid and handed over · cancelled: if it was confirmed, pieces back on sale
        status: { type: String, enum: ORDER_STATUSES, default: 'pending' },
    },
    { timestamps: true }
);

export type OrderDocument = InferSchemaType<typeof OrderSchema>;

export default models.Order || model('Order', OrderSchema);
