import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";

/**
 * AES-256-GCM encryption for secrets at rest (user API keys).
 *
 * Ciphertext format: `v1.<iv>.<authTag>.<ciphertext>` (each part base64url).
 * The key comes from ENCRYPTION_KEY (32 bytes as base64 or hex). When it is
 * missing, a key is derived from BETTER_AUTH_SECRET so local setups keep working;
 * rotating either value makes previously stored keys unreadable.
 */

const VERSION = "v1";
const IV_BYTES = 12;

let cachedKey: Buffer | null = null;

function parseKey(raw: string): Buffer | null {
  const trimmed = raw.trim();
  if (/^[0-9a-f]{64}$/i.test(trimmed)) return Buffer.from(trimmed, "hex");
  const decoded = Buffer.from(trimmed, "base64");
  return decoded.length === 32 ? decoded : null;
}

function getKey(): Buffer {
  if (cachedKey) return cachedKey;

  const configured = process.env.ENCRYPTION_KEY;
  if (configured) {
    const key = parseKey(configured);
    if (!key) {
      throw new Error(
        "ENCRYPTION_KEY must be 32 bytes encoded as base64 or 64 hex characters (try: openssl rand -base64 32)"
      );
    }
    cachedKey = key;
    return key;
  }

  const fallback = process.env.BETTER_AUTH_SECRET;
  if (!fallback) {
    throw new Error(
      "Set ENCRYPTION_KEY (or BETTER_AUTH_SECRET) to store API keys securely"
    );
  }
  console.error(
    "[crypto] ENCRYPTION_KEY is not set; deriving the encryption key from BETTER_AUTH_SECRET. Set ENCRYPTION_KEY in production."
  );
  cachedKey = createHash("sha256").update(fallback).digest();
  return cachedKey;
}

export function encryptSecret(plaintext: string): string {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", getKey(), iv);
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return [VERSION, iv, tag, ciphertext]
    .map((part) =>
      typeof part === "string" ? part : part.toString("base64url")
    )
    .join(".");
}

export function decryptSecret(payload: string): string {
  const [version, iv, tag, ciphertext] = payload.split(".");
  if (version !== VERSION || !iv || !tag || !ciphertext) {
    throw new Error("Unrecognized encrypted secret format");
  }
  const decipher = createDecipheriv(
    "aes-256-gcm",
    getKey(),
    Buffer.from(iv, "base64url")
  );
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(ciphertext, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

/** Last 4 characters of a secret, for display only. */
export function secretHint(secret: string): string {
  return secret.slice(-4);
}
