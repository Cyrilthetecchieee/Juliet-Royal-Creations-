import crypto from "node:crypto";

/**
 * Lightweight, zero-dependency Google Cloud Firestore REST v1 client.
 * Supports either Service Account RS256 OAuth2 (`FIREBASE_CLIENT_EMAIL` + `FIREBASE_PRIVATE_KEY`)
 * or API Key (`FIREBASE_API_KEY`) whenever `FIREBASE_PROJECT_ID` is configured.
 */

interface FirestoreValue {
  nullValue?: null;
  booleanValue?: boolean;
  integerValue?: string;
  doubleValue?: number;
  timestampValue?: string;
  stringValue?: string;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields?: Record<string, FirestoreValue> };
}

let cachedAccessToken: { token: string; expiresAtMs: number } | null = null;

export function isFirestoreCloudConfigured(): boolean {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      (process.env.FIREBASE_API_KEY ||
        (process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY))
  );
}

function toFirestoreValue(val: unknown): FirestoreValue {
  if (val === null || val === undefined) {
    return { nullValue: null };
  }
  if (typeof val === "boolean") {
    return { booleanValue: val };
  }
  if (typeof val === "number") {
    if (Number.isInteger(val)) {
      return { integerValue: String(val) };
    }
    return { doubleValue: val };
  }
  if (typeof val === "string") {
    return { stringValue: val };
  }
  if (Array.isArray(val)) {
    return {
      arrayValue: {
        values: val.map((item) => toFirestoreValue(item)),
      },
    };
  }
  if (typeof val === "object") {
    const fields: Record<string, FirestoreValue> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        fields[k] = toFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function fromFirestoreValue(fv: FirestoreValue): unknown {
  if ("nullValue" in fv) return null;
  if (typeof fv.booleanValue === "boolean") return fv.booleanValue;
  if (typeof fv.integerValue === "string") return Number(fv.integerValue);
  if (typeof fv.doubleValue === "number") return fv.doubleValue;
  if (typeof fv.timestampValue === "string") return fv.timestampValue;
  if (typeof fv.stringValue === "string") return fv.stringValue;
  if (fv.arrayValue) {
    return (fv.arrayValue.values ?? []).map(fromFirestoreValue);
  }
  if (fv.mapValue) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(fv.mapValue.fields ?? {})) {
      obj[k] = fromFirestoreValue(v);
    }
    return obj;
  }
  return null;
}

async function getServiceAccountToken(): Promise<string | null> {
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;
  if (!clientEmail || !rawPrivateKey) return null;

  if (cachedAccessToken && Date.now() < cachedAccessToken.expiresAtMs - 60_000) {
    return cachedAccessToken.token;
  }

  const privateKey = rawPrivateKey.replace(/\\n/g, "\n");
  const nowSec = Math.floor(Date.now() / 1000);
  const header = Buffer.from(
    JSON.stringify({ alg: "RS256", typ: "JWT" })
  ).toString("base64url");
  const claimSet = Buffer.from(
    JSON.stringify({
      iss: clientEmail,
      scope: "https://www.googleapis.com/auth/datastore",
      aud: "https://oauth2.googleapis.com/token",
      iat: nowSec,
      exp: nowSec + 3600,
    })
  ).toString("base64url");

  const signer = crypto.createSign("RSA-SHA256");
  signer.update(`${header}.${claimSet}`);
  const signature = signer.sign(privateKey, "base64url");
  const assertion = `${header}.${claimSet}.${signature}`;

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });

  if (!res.ok) return null;
  const json = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!json.access_token) return null;

  cachedAccessToken = {
    token: json.access_token,
    expiresAtMs: Date.now() + (json.expires_in ?? 3600) * 1000,
  };
  return json.access_token;
}

export async function firestoreUpsertDocument<T extends object>(
  collection: string,
  docId: string,
  data: T
): Promise<boolean> {
  if (!isFirestoreCloudConfigured()) return false;
  try {
    const projectId = process.env.FIREBASE_PROJECT_ID!;
    const apiKey = process.env.FIREBASE_API_KEY;
    const bearer = await getServiceAccountToken();

    const safeDocId = encodeURIComponent(docId);
    const url = new URL(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${collection}/${safeDocId}`
    );
    if (apiKey && !bearer) {
      url.searchParams.set("key", apiKey);
    }

    const mapped = toFirestoreValue(data);
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (bearer) {
      headers.Authorization = `Bearer ${bearer}`;
    }

    const res = await fetch(url.toString(), {
      method: "PATCH",
      headers,
      body: JSON.stringify({ fields: mapped.mapValue?.fields ?? {} }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function firestoreGetDocument<T>(
  collection: string,
  docId: string
): Promise<T | null> {
  if (!isFirestoreCloudConfigured()) return null;
  try {
    const projectId = process.env.FIREBASE_PROJECT_ID!;
    const apiKey = process.env.FIREBASE_API_KEY;
    const bearer = await getServiceAccountToken();

    const safeDocId = encodeURIComponent(docId);
    const url = new URL(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${collection}/${safeDocId}`
    );
    if (apiKey && !bearer) {
      url.searchParams.set("key", apiKey);
    }

    const headers: Record<string, string> = {};
    if (bearer) {
      headers.Authorization = `Bearer ${bearer}`;
    }

    const res = await fetch(url.toString(), { headers, cache: "no-store" });
    if (!res.ok) return null;
    const json = (await res.json()) as { fields?: Record<string, FirestoreValue> };
    if (!json.fields) return null;
    return fromFirestoreValue({ mapValue: { fields: json.fields } }) as T;
  } catch {
    return null;
  }
}

export interface FirestoreAtomicWrite {
  collection: string;
  docId: string;
  data: object;
  serverTimestampFields?: string[];
}

/**
 * Performs an atomic multi-document commit in Cloud Firestore REST v1 (`:commit`)
 * when Service Account credentials are available, or parallel PATCH writes when
 * using a Web API key.
 */
export async function firestoreCommitAtomic(
  writes: FirestoreAtomicWrite[]
): Promise<boolean> {
  if (!isFirestoreCloudConfigured() || writes.length === 0) return false;

  try {
    const projectId = process.env.FIREBASE_PROJECT_ID!;
    const bearer = await getServiceAccountToken();

    if (!bearer) {
      const results = await Promise.all(
        writes.map((w) => firestoreUpsertDocument(w.collection, w.docId, w.data))
      );
      return results.every(Boolean);
    }

    const commitWrites = writes.map((w) => {
      const safeDocId = encodeURIComponent(w.docId);
      const docName = `projects/${projectId}/databases/(default)/documents/${w.collection}/${safeDocId}`;
      const mapped = toFirestoreValue(w.data);
      const writeOp: Record<string, unknown> = {
        update: {
          name: docName,
          fields: mapped.mapValue?.fields ?? {},
        },
      };
      if (w.serverTimestampFields && w.serverTimestampFields.length > 0) {
        writeOp.updateTransforms = w.serverTimestampFields.map((fieldPath) => ({
          fieldPath,
          setToServerValue: "REQUEST_TIME",
        }));
      }
      return writeOp;
    });

    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:commit`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${bearer}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ writes: commitWrites }),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}
