import mongoose, { Schema, type Model } from "mongoose";
import type { AdminRecord } from "./repository";
import type { BookingRecord, ContactMessage, SiteSettings } from "@/types";

/** Every collection starts with "muhuda_", so the site can share a database with other apps. */
const named = (what: string) => `${process.env.MONGODB_PREFIX || "muhuda_"}${what}`;

const bookingSchema = new Schema<BookingRecord>(
  {
    reference: { type: String, required: true, unique: true },
    status: { type: String, enum: ["requested", "suggested", "confirmed", "declined", "cancelled"], default: "requested", index: true },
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
    createdAt: { type: String, required: true, index: true },
    version: { type: Number, default: 0 },
    token: { type: String, index: true },
    suggestion: { type: Schema.Types.Mixed, default: null },
    note: { type: String, default: "" },
    events: { type: [Schema.Types.Mixed], default: [] } as never,
    demo: Boolean,
  },
  { versionKey: false, collection: named("bookings") },
);

const messageSchema = new Schema<ContactMessage>({ id: { type: String, unique: true }, name: String, email: String, message: String, createdAt: String, done: { type: Boolean, default: false }, demo: Boolean }, { versionKey: false, collection: named("messages") });

interface SettingsDoc { key: string; version: number; value: SiteSettings }
const settingsSchema = new Schema<SettingsDoc>({ key: { type: String, unique: true }, version: Number, value: Schema.Types.Mixed }, { versionKey: false, minimize: false, collection: named("settings") });
interface PhotoDoc { id: string; type: string; data: Buffer }
const photoSchema = new Schema<PhotoDoc>({ id: { type: String, unique: true }, type: { type: String }, data: Buffer }, { versionKey: false, collection: named("photos") });
const adminSchema = new Schema<AdminRecord & { key: string }>({ key: { type: String, unique: true }, hash: String, secret: String }, { versionKey: false, collection: named("admin") });

export const BookingModel = (mongoose.models.MuhudaBooking as Model<BookingRecord>) ?? mongoose.model<BookingRecord>("MuhudaBooking", bookingSchema);
export const MessageModel = (mongoose.models.MuhudaMessage as Model<ContactMessage>) ?? mongoose.model<ContactMessage>("MuhudaMessage", messageSchema);
export const SettingsModel = (mongoose.models.MuhudaSettings as Model<SettingsDoc>) ?? mongoose.model<SettingsDoc>("MuhudaSettings", settingsSchema);
export const PhotoModel = (mongoose.models.MuhudaPhoto as Model<PhotoDoc>) ?? mongoose.model<PhotoDoc>("MuhudaPhoto", photoSchema);
export const AdminModel = (mongoose.models.MuhudaAdmin as Model<AdminRecord & { key: string }>) ?? mongoose.model<AdminRecord & { key: string }>("MuhudaAdmin", adminSchema);
