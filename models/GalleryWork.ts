import { Schema, model, models } from 'mongoose';

export const WORK_STATUSES = ['available', 'sold'] as const;
export type WorkStatus = (typeof WORK_STATUSES)[number];

const GalleryWorkSchema = new Schema({
    title: {
        type: String,
        required: [true, 'Please provide a title for the work.'],
        maxlength: [60, 'Title cannot be more than 60 characters'],
    },
    // Not shown on the redesigned site; kept for existing records.
    category: {
        type: String,
        required: false,
        maxlength: [40, 'Category cannot be more than 40 characters'],
    },
    year: {
        type: String,
        required: [true, 'Please specify the year.'],
    },
    images: {
        type: [String],
        required: [true, 'Please provide at least one image.'],
    },
    price: {
        type: Number,
        required: false,
    },
    // The story shown on the artwork page.
    description: {
        type: String,
        required: [true, 'Please provide a description.'],
        maxlength: [500, 'Description cannot be more than 500 characters'],
    },
    // e.g. "Acrylic on canvas"
    medium: {
        type: String,
        required: false,
        maxlength: [80, 'Medium cannot be more than 80 characters'],
    },
    widthCm: {
        type: Number,
        required: false,
        min: [1, 'Width must be at least 1 cm'],
    },
    heightCm: {
        type: Number,
        required: false,
        min: [1, 'Height must be at least 1 cm'],
    },
    // Source of truth for availability. A piece stays available while orders for it are
    // open; confirming an order marks it sold, which takes it off the Works page.
    status: {
        type: String,
        enum: WORK_STATUSES,
        required: false,
    },
    // Legacy flag, kept in sync with status (see lib/workInput.ts) for older code paths.
    isSold: {
        type: Boolean,
        default: false,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

export default models.GalleryWork || model('GalleryWork', GalleryWorkSchema);
