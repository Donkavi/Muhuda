import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { BookingRecord, ContactMessage, SiteSettings } from "@/types";
import { defaultSettings } from "@/lib/settings/shared";

export type BookingChange = Partial<Omit<BookingRecord, "reference" | "token" | "version" | "createdAt">>;
/** The admin password, scrambled with scrypt, and the key that signs sessions. Never the password itself. */
export interface AdminRecord { hash: string; secret: string }
export interface Photo { type: string; data: Buffer }

/** Everything the site and the admin area need from storage. */
export interface BookingRepository {
  create(booking: BookingRecord): Promise<void>;
  /** Newest first. */
  list(): Promise<BookingRecord[]>;
  get(reference: string): Promise<BookingRecord | null>;
  getByToken(token: string): Promise<BookingRecord | null>;
  /** Saves only if nobody else changed the booking since `version`. Returns false if they did. */
  update(reference: string, version: number, change: BookingChange): Promise<boolean>;
  /** The team's private note. Does not count as a change, so it never gets in the way of a guest's reply. */
  setNote(reference: string, note: string): Promise<void>;
  remove(reference: string): Promise<void>;

  saveMessage(message: ContactMessage): Promise<void>;
  listMessages(): Promise<ContactMessage[]>;
  setMessageDone(id: string, done: boolean): Promise<void>;
  removeMessage(id: string): Promise<void>;

  getSettings(): Promise<Partial<SiteSettings>>;
  /** Reads, changes and saves the settings as one step. */
  updateSettings(change: (current: SiteSettings) => Partial<SiteSettings>): Promise<void>;

  savePhoto(id: string, photo: Photo): Promise<void>;
  getPhoto(id: string): Promise<Photo | null>;
  removePhoto(id: string): Promise<void>;

  getAdmin(): Promise<AdminRecord | null>;
  setAdmin(admin: AdminRecord): Promise<void>;
  /** Removes everything made by "npm run demo:add" and returns how many records that was. */
  removeDemo(): Promise<number>;
}

const LIMIT = 5000;
/** Fills in fields that older records do not have. */
const whole = (b: BookingRecord): BookingRecord => ({ ...b, version: b.version ?? 0, token: b.token ?? "", suggestion: b.suggestion ?? null, note: b.note ?? "", events: b.events ?? [] });

const mongoRepository: BookingRepository = {
  async create(booking) { await (await ready()).BookingModel.create(booking); },
  async list() { return (await (await ready()).BookingModel.find({}, { _id: 0 }).sort({ createdAt: -1 }).limit(LIMIT).lean<BookingRecord[]>()).map(whole); },
  async get(reference) { const b = await (await ready()).BookingModel.findOne({ reference }, { _id: 0 }).lean<BookingRecord>(); return b && whole(b); },
  async getByToken(token) { const b = await (await ready()).BookingModel.findOne({ token }, { _id: 0 }).lean<BookingRecord>(); return b && whole(b); },
  async update(reference, version, change) {
    const { BookingModel } = await ready();
    return (await BookingModel.updateOne({ reference, version }, { $set: change, $inc: { version: 1 } })).matchedCount === 1;
  },
  async setNote(reference, note) { await (await ready()).BookingModel.updateOne({ reference }, { $set: { note } }); },
  async remove(reference) { await (await ready()).BookingModel.deleteOne({ reference }); },

  async saveMessage(message) { await (await ready()).MessageModel.create(message); },
  async listMessages() { return (await ready()).MessageModel.find({}, { _id: 0 }).sort({ createdAt: -1 }).limit(LIMIT).lean<ContactMessage[]>(); },
  async setMessageDone(id, done) { await (await ready()).MessageModel.updateOne({ id }, { $set: { done } }); },
  async removeMessage(id) { await (await ready()).MessageModel.deleteOne({ id }); },

  async getSettings() { return (await (await ready()).SettingsModel.findOne({ key: "site" }).lean<{ value: Partial<SiteSettings> }>())?.value ?? {}; },
  async updateSettings(change) {
    const { SettingsModel } = await ready();
    for (let attempt = 0; attempt < 5; attempt++) {
      const doc = await SettingsModel.findOne({ key: "site" }).lean<{ version: number; value: Partial<SiteSettings> }>();
      const current = { ...defaultSettings, ...doc?.value };
      const value = { ...current, ...change(current) };
      if (doc) {
        if ((await SettingsModel.updateOne({ key: "site", version: doc.version }, { $set: { value }, $inc: { version: 1 } })).matchedCount === 1) return;
      } else {
        try { await SettingsModel.create({ key: "site", version: 1, value }); return; }
        catch (error) { if ((error as { code?: number }).code !== 11000) throw error; }
      }
    }
    throw new Error("Settings are being changed by someone else");
  },

  async savePhoto(id, photo) { await (await ready()).PhotoModel.create({ id, ...photo }); },
  async getPhoto(id) { const p = await (await ready()).PhotoModel.findOne({ id }); return p ? { type: p.type, data: Buffer.from(p.data) } : null; },
  async removePhoto(id) { await (await ready()).PhotoModel.deleteOne({ id }); },

  async getAdmin() { return (await ready()).AdminModel.findOne({ key: "admin" }, { _id: 0, hash: 1, secret: 1 }).lean<AdminRecord>(); },
  async setAdmin(admin) { await (await ready()).AdminModel.updateOne({ key: "admin" }, { $set: { hash: admin.hash, secret: admin.secret } }, { upsert: true }); },
  async removeDemo() {
    const { BookingModel, MessageModel } = await ready();
    const [a, b] = await Promise.all([BookingModel.deleteMany({ demo: true }), MessageModel.deleteMany({ demo: true })]);
    return a.deletedCount + b.deletedCount;
  },
};
async function ready() {
  const [{ connectMongo }, models] = await Promise.all([import("@/lib/mongodb"), import("./models")]);
  await connectMongo();
  return models;
}

/** Local development store. Writes files to .data, which is ignored by git. */
const DIR = path.join(process.cwd(), ".data");
let queue: Promise<unknown> = Promise.resolve();
const locked = <T>(task: () => Promise<T>) => {
  const run = queue.then(task, task);
  queue = run.catch(() => {});
  return run;
};
async function read<T>(file: string, empty: T): Promise<T> {
  try {
    return JSON.parse(await readFile(path.join(DIR, file), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return empty;
    throw error;
  }
}
async function put(file: string, content: string | Buffer) {
  await mkdir(path.dirname(path.join(DIR, file)), { recursive: true });
  const temp = path.join(DIR, `${file}.${randomUUID()}.tmp`);
  await writeFile(temp, content);
  await rename(temp, path.join(DIR, file));
}
const write = (file: string, value: unknown) => put(file, JSON.stringify(value, null, 2));
const bookings = async () => (await read<BookingRecord[]>("bookings.json", [])).map(whole);
const messages = () => read<ContactMessage[]>("messages.json", []);
const newest = <T extends { createdAt: string }>(rows: T[]) => rows.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));

const fileRepository: BookingRepository = {
  create: (booking) => locked(async () => write("bookings.json", [...(await bookings()), booking])),
  list: async () => newest(await bookings()),
  get: async (reference) => (await bookings()).find((b) => b.reference === reference) ?? null,
  getByToken: async (token) => (await bookings()).find((b) => b.token === token) ?? null,
  update: (reference, version, change) =>
    locked(async () => {
      const rows = await bookings();
      const i = rows.findIndex((b) => b.reference === reference && b.version === version);
      if (i < 0) return false;
      rows[i] = { ...rows[i], ...change, version: version + 1 };
      await write("bookings.json", rows);
      return true;
    }),
  setNote: (reference, note) => locked(async () => write("bookings.json", (await bookings()).map((b) => (b.reference === reference ? { ...b, note } : b)))),
  remove: (reference) => locked(async () => write("bookings.json", (await bookings()).filter((b) => b.reference !== reference))),

  saveMessage: (message) => locked(async () => write("messages.json", [...(await messages()), message])),
  listMessages: async () => newest(await messages()),
  setMessageDone: (id, done) => locked(async () => write("messages.json", (await messages()).map((m) => (m.id === id ? { ...m, done } : m)))),
  removeMessage: (id) => locked(async () => write("messages.json", (await messages()).filter((m) => m.id !== id))),

  getSettings: () => read<Partial<SiteSettings>>("settings.json", {}),
  updateSettings: (change) =>
    locked(async () => {
      const current = { ...defaultSettings, ...(await read<Partial<SiteSettings>>("settings.json", {})) };
      await write("settings.json", { ...current, ...change(current) });
    }),

  savePhoto: (id, photo) => put(`photos/${id}`, photo.data),
  getPhoto: async (id) => {
    try {
      const data = await readFile(path.join(DIR, "photos", id));
      return { data, type: photoType(data) ?? "application/octet-stream" };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  },
  removePhoto: (id) => rm(path.join(DIR, "photos", id), { force: true }),

  getAdmin: () => read<AdminRecord | null>("admin.json", null),
  setAdmin: (admin) => locked(() => write("admin.json", admin)),
  removeDemo: () =>
    locked(async () => {
      const [b, m] = [await bookings(), await messages()];
      await write("bookings.json", b.filter((x) => !x.demo));
      await write("messages.json", m.filter((x) => !x.demo));
      return [...b, ...m].filter((x) => x.demo).length;
    }),
};

/** Reads the kind of picture from its first bytes, so a renamed file cannot pass as one. */
export function photoType(data: Buffer) {
  if (data.length > 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "image/jpeg";
  if (data.length > 12 && data.toString("latin1", 0, 4) === "RIFF" && data.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return null;
}

/** MongoDB when MONGODB_URI is set, otherwise local files. A failed write always surfaces to the visitor. */
export const getRepository = (): BookingRepository => (process.env.MONGODB_URI ? mongoRepository : fileRepository);
