import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { BookingRecord, BookingStatus } from "@/types";

export interface ContactMessage { name: string; email: string; message: string; createdAt: string }

/**
 * Everything the site needs from storage. An admin screen, calendar sync or payment provider
 * can work against this interface without touching the pages.
 */
export interface BookingRepository {
  create(booking: BookingRecord): Promise<void>;
  /** For availability: requests and confirmed bookings at a beach on a given day. */
  listForDay(location: string, date: string): Promise<BookingRecord[]>;
  setStatus(reference: string, status: BookingStatus): Promise<boolean>;
  saveMessage(message: ContactMessage): Promise<void>;
}

const mongoRepository: BookingRepository = {
  async create(booking) {
    const { BookingModel } = await ready();
    await BookingModel.create(booking);
  },
  async listForDay(location, date) {
    const { BookingModel } = await ready();
    return BookingModel.find({ location, date, status: { $in: ["requested", "confirmed"] } }, { _id: 0 }).lean<BookingRecord[]>();
  },
  async setStatus(reference, status) {
    const { BookingModel } = await ready();
    return (await BookingModel.updateOne({ reference }, { status })).matchedCount === 1;
  },
  async saveMessage(message) {
    const { MessageModel } = await ready();
    await MessageModel.create(message);
  },
};
async function ready() {
  const [{ connectMongo }, models] = await Promise.all([import("@/lib/mongodb"), import("./models")]);
  await connectMongo();
  return models;
}

/** Local development store. Writes JSON files to .data, which is ignored by git. */
const DIR = path.join(process.cwd(), ".data");
let queue: Promise<unknown> = Promise.resolve();
const locked = <T>(task: () => Promise<T>) => {
  const run = queue.then(task, task);
  queue = run.catch(() => {});
  return run;
};
async function read<T>(file: string): Promise<T[]> {
  try {
    return JSON.parse(await readFile(path.join(DIR, file), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}
async function write(file: string, rows: unknown[]) {
  await mkdir(DIR, { recursive: true });
  const temp = path.join(DIR, `${file}.${randomUUID()}.tmp`);
  await writeFile(temp, JSON.stringify(rows, null, 2));
  await rename(temp, path.join(DIR, file));
}
const fileRepository: BookingRepository = {
  create: (booking) => locked(async () => write("bookings.json", [...(await read<BookingRecord>("bookings.json")), booking])),
  listForDay: async (location, date) => (await read<BookingRecord>("bookings.json")).filter((b) => b.location === location && b.date === date && (b.status === "requested" || b.status === "confirmed")),
  setStatus: (reference, status) =>
    locked(async () => {
      const rows = await read<BookingRecord>("bookings.json");
      const row = rows.find((b) => b.reference === reference);
      if (!row) return false;
      row.status = status;
      await write("bookings.json", rows);
      return true;
    }),
  saveMessage: (message) => locked(async () => write("messages.json", [...(await read<ContactMessage>("messages.json")), message])),
};

/** MongoDB when MONGODB_URI is set, otherwise local files. A failed write always surfaces to the visitor. */
export const getRepository = (): BookingRepository => (process.env.MONGODB_URI ? mongoRepository : fileRepository);
