import { FirebaseApp, FirebaseOptions, initializeApp } from 'firebase/app';
import { Auth, getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  doc,
  Firestore,
  getDocFromServer,
  getFirestore,
} from 'firebase/firestore';
import firebaseAppletConfig from '../firebase-applet-config.json';

export interface ExtendedFirebaseConfig extends FirebaseOptions {
  firestoreDatabaseId?: string;
}

function readEnv(key: string): string {
  const value = import.meta.env?.[key];
  return typeof value === 'string' ? value.trim() : '';
}

const envApiKey = readEnv('VITE_FIREBASE_API_KEY');
const envAuthDomain = readEnv('VITE_FIREBASE_AUTH_DOMAIN');
const envProjectId = readEnv('VITE_FIREBASE_PROJECT_ID');
const envStorageBucket = readEnv('VITE_FIREBASE_STORAGE_BUCKET');
const envMessagingSenderId = readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID');
const envAppId = readEnv('VITE_FIREBASE_APP_ID');
const envDatabaseId = readEnv('VITE_FIREBASE_FIRESTORE_DATABASE_ID');

const hasCompleteEnvOverride = Boolean(
  envApiKey && envAuthDomain && envProjectId && envAppId
);

export const firebaseConfig: ExtendedFirebaseConfig = hasCompleteEnvOverride
  ? {
      apiKey: envApiKey,
      authDomain: envAuthDomain,
      projectId: envProjectId,
      storageBucket: envStorageBucket || undefined,
      messagingSenderId: envMessagingSenderId || undefined,
      appId: envAppId,
      firestoreDatabaseId: envDatabaseId || undefined,
    }
  : {
      apiKey: envApiKey || firebaseAppletConfig.apiKey,
      authDomain: envAuthDomain || firebaseAppletConfig.authDomain,
      projectId: envProjectId || firebaseAppletConfig.projectId,
      storageBucket: envStorageBucket || firebaseAppletConfig.storageBucket,
      messagingSenderId:
        envMessagingSenderId || firebaseAppletConfig.messagingSenderId,
      appId: envAppId || firebaseAppletConfig.appId,
      firestoreDatabaseId:
        envDatabaseId || firebaseAppletConfig.firestoreDatabaseId,
    };

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId &&
    firebaseConfig.projectId !== 'remixed-project-id'
);

let initializedApp: FirebaseApp | null = null;
let initializedDb: Firestore | null = null;
let initializedAuth: Auth | null = null;
let initializedGoogleProvider: GoogleAuthProvider | null = null;

if (isFirebaseConfigured) {
  try {
    initializedApp = initializeApp(firebaseConfig);
    initializedDb = firebaseConfig.firestoreDatabaseId
      ? getFirestore(initializedApp, firebaseConfig.firestoreDatabaseId)
      : getFirestore(initializedApp);
    initializedAuth = getAuth(initializedApp);
    initializedGoogleProvider = new GoogleAuthProvider();
    initializedGoogleProvider.setCustomParameters({ prompt: 'select_account' });
  } catch (err) {
    console.error('Failed to initialize Firebase SDK:', err);
    initializedApp = null;
    initializedDb = null;
    initializedAuth = null;
    initializedGoogleProvider = null;
  }
}

export const app = initializedApp;
export const db = initializedDb;
export const auth = initializedAuth;
export const googleProvider = initializedGoogleProvider;

export const isFirebaseReady = Boolean(app && db && auth);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function buildFirestoreErrorInfo(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  return {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid ?? null,
      email: auth?.currentUser?.email ?? null,
      emailVerified: auth?.currentUser?.emailVerified ?? null,
      isAnonymous: auth?.currentUser?.isAnonymous ?? null,
      tenantId: auth?.currentUser?.tenantId ?? null,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo = buildFirestoreErrorInfo(error, operationType, path);
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;

export async function testConnection(): Promise<void> {
  if (connectionTested || !isFirebaseReady || !db) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
