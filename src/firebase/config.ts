import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from "firebase/auth";
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  Timestamp,
  type Firestore,
  type FirestoreSettings,
} from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";
import type { RecordTimestamp } from "../types/models";

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;
let connectionProbePromise: Promise<boolean> | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (cachedApp) return cachedApp;
  const existing = getApps();
  cachedApp = existing.length > 0 ? existing[0] : initializeApp(firebaseConfig);
  return cachedApp;
}

export function getFirebaseAuth(): Auth {
  if (cachedAuth) return cachedAuth;
  cachedAuth = getAuth(getFirebaseApp());
  return cachedAuth;
}

export function getFirebaseDb(): Firestore {
  if (cachedDb) return cachedDb;
  const app = getFirebaseApp();
  const dbId = firebaseConfig.firestoreDatabaseId;
  try {
    const settings: FirestoreSettings =
      typeof window !== "undefined"
        ? {
            experimentalForceLongPolling: true,
            experimentalLongPollingOptions: { timeoutSeconds: 20 },
            ignoreUndefinedProperties: true,
          }
        : { ignoreUndefinedProperties: true };
    cachedDb = dbId
      ? initializeFirestore(app, settings, dbId)
      : initializeFirestore(app, settings);
  } catch {
    cachedDb = dbId ? getFirestore(app, dbId) : getFirestore(app);
  }
  return cachedDb;
}

export const OperationType = {
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  LIST: "list",
  GET: "get",
  WRITE: "write",
} as const;

export type OperationTypeValue = (typeof OperationType)[keyof typeof OperationType];

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationTypeValue;
  path: string | null;
  authInfo: {
    userId: string | null;
    email: string | null;
    emailVerified: boolean | null;
    isAnonymous: boolean | null;
    providerInfo: Array<{
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }>;
  };
}

export function buildFirestoreErrorInfo(
  error: unknown,
  operationType: OperationTypeValue,
  path: string | null
): FirestoreErrorInfo {
  const auth = getFirebaseAuth();
  const user: User | null = auth.currentUser;
  return {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: user?.uid ?? null,
      email: user?.email ?? null,
      emailVerified: user?.emailVerified ?? null,
      isAnonymous: user?.isAnonymous ?? null,
      providerInfo: (user?.providerData ?? []).map((p) => ({
        providerId: p.providerId,
        displayName: p.displayName ?? null,
        email: p.email ?? null,
        photoUrl: p.photoURL ?? null,
      })),
    },
  };
}

export function logFirestoreError(
  error: unknown,
  operationType: OperationTypeValue,
  path: string | null
): FirestoreErrorInfo {
  const info = buildFirestoreErrorInfo(error, operationType, path);
  console.error("Firestore Error:", JSON.stringify(info));
  return info;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationTypeValue,
  path: string | null
): never {
  const info = logFirestoreError(error, operationType, path);
  throw new Error(JSON.stringify(info));
}

export async function testFirestoreConnection(): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return false;
  }
  if (connectionProbePromise) return connectionProbePromise;
  connectionProbePromise = (async () => {
    try {
      const db = getFirebaseDb();
      await getDocFromServer(doc(db, "test", "connection"));
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes("the client is offline") ||
        msg.includes("unavailable") ||
        msg.includes("Could not reach Cloud Firestore backend")
      ) {
        console.warn(
          "Cloud Firestore backend unreachable; operating in offline/local mode until reconnected.",
          msg
        );
        return false;
      }
      // Permission error on nonexistent probe doc still indicates reachable server
      return true;
    } finally {
      connectionProbePromise = null;
    }
  })();
  return connectionProbePromise;
}

export async function signInWithGooglePopup(): Promise<User> {
  const auth = getFirebaseAuth();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutUser(): Promise<void> {
  const auth = getFirebaseAuth();
  await signOut(auth);
}

export function isCloudUid(uid?: string | null): boolean {
  return Boolean(uid && uid.trim().length > 0 && !uid.startsWith("local") && !uid.startsWith("test_"));
}

export function timestampToRecord(val: unknown): RecordTimestamp | null {
  if (!val) return null;
  if (val instanceof Timestamp) {
    return { seconds: val.seconds, nanoseconds: val.nanoseconds };
  }
  if (typeof val === "object" && val !== null) {
    const obj = val as Record<string, unknown>;
    if (typeof obj.seconds === "number") {
      return {
        seconds: obj.seconds,
        nanoseconds: typeof obj.nanoseconds === "number" ? obj.nanoseconds : 0,
      };
    }
  }
  return null;
}

export function recordToTimestamp(rec?: RecordTimestamp | null): Timestamp | null {
  if (!rec) return null;
  return new Timestamp(rec.seconds, rec.nanoseconds);
}

export function newDocId(len = 24): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let out = "";
  const cryptoObj = typeof globalThis !== "undefined" ? globalThis.crypto : undefined;
  if (cryptoObj?.getRandomValues) {
    const bytes = new Uint8Array(len);
    cryptoObj.getRandomValues(bytes);
    for (let i = 0; i < len; i++) {
      out += chars[bytes[i] % chars.length];
    }
    return out;
  }
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}
