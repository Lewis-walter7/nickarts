import { Schema, model, models } from 'mongoose';

// Atomic sequences, e.g. { _id: 'order', seq: 142 } for order numbers.
const CounterSchema = new Schema({
    _id: { type: String, required: true },
    seq: { type: Number, default: 0 },
});

export default models.Counter || model('Counter', CounterSchema);
