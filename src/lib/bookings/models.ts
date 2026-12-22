import mongoose, { Schema, type Model } from "mongoose";
import type { BookingRecord } from "@/types";
import type { ContactMessage } from "./repository";

const bookingSchema = new Schema<BookingRecord>(
  {
    reference: { type: String, required: true, unique: true },
    status: { type: String, enum: ["requested", "confirmed", "declined", "cancelled"], default: "requested", index: true },
    paymentStatus: { type: String, enum: ["not_required", "pending", "paid", "refunded"], default: "not_required" },
    location: { type: String, required: true },
    lesson: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    participants: { type: Number, required: true },
    level: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    notes: { type: String, default: "" },
    estimate: { amount: Number, currency: String, isSample: Boolean },
    createdAt: { type: String, required: true },
  },
  { versionKey: false },
);
// Supports availability checks: everything at one beach on one day.
bookingSchema.index({ location: 1, date: 1, status: 1 });

const messageSchema = new Schema<ContactMessage>({ name: String, email: String, message: String, createdAt: String }, { versionKey: false });

export const BookingModel = (mongoose.models.Booking as Model<BookingRecord>) ?? mongoose.model<BookingRecord>("Booking", bookingSchema);
export const MessageModel = (mongoose.models.Message as Model<ContactMessage>) ?? mongoose.model<ContactMessage>("Message", messageSchema);
