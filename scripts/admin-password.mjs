// Sets the password for the admin area. Run: npm run admin:password
// Only a scrambled (scrypt) version is saved, in MongoDB if MONGODB_URI is set and in .data/ if not.
import { randomBytes, scryptSync } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

function ask(question) {
  const { stdin, stdout } = process;
  if (!stdin.isTTY) { console.error("Run this in a terminal, so the password can be typed in privately."); process.exit(1); }
  return new Promise((resolve) => {
    stdout.write(question);
    let value = "";
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === "\u0003") { stdout.write("\n"); process.exit(1); }
        if (ch === "\r" || ch === "\n") { stdin.off("data", onData); stdin.setRawMode(false); stdin.pause(); stdout.write("\n"); return resolve(value); }
        if (ch === "\u007f" || ch === "\b") { if (value) { value = value.slice(0, -1); stdout.write("\b \b"); } }
        else if (ch >= " ") { value += ch; stdout.write("*"); }
      }
    };
    stdin.on("data", onData);
  });
}

const password = await ask("New admin password (at least 10 characters): ");
if (password.length < 10) { console.error("Too short. Use at least 10 characters. Nothing was changed."); process.exit(1); }
if ((await ask("Type it again: ")) !== password) { console.error("The two did not match. Nothing was changed."); process.exit(1); }

const salt = randomBytes(16);
const admin = {
  hash: `${salt.toString("hex")}:${scryptSync(password, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 128 * 1024 * 1024 }).toString("hex")}`,
  secret: randomBytes(32).toString("hex"),
};
if (process.env.MONGODB_URI) {
  const { default: mongoose } = await import("mongoose");
  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
    await mongoose.connection.collection(`${process.env.MONGODB_PREFIX || "muhuda_"}admin`).updateOne({ key: "admin" }, { $set: admin }, { upsert: true });
  } catch {
    console.error("The database did not answer. Nothing was changed. Check MONGODB_URI and your connection.");
    process.exit(1);
  }
  await mongoose.disconnect();
} else {
  mkdirSync(".data", { recursive: true });
  writeFileSync(".data/admin.json", JSON.stringify(admin));
}
console.log(`Saved in ${process.env.MONGODB_URI ? "MongoDB" : ".data/"}. Sign in at /admin. Everyone who was signed in has been signed out.`);
