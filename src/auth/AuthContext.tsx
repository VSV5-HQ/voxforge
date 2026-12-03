import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  getIdToken,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  buildFirestoreErrorInfo,
  db,
  googleProvider,
  handleFirestoreError,
  isFirebaseReady,
  OperationType,
} from '../firebase';
import {
  mapFirebaseAuthError,
  sanitizeEmail,
  sanitizeFullName,
} from './validation';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  createdAt: Date | null;
}

export interface RegisterResult {
  verificationSent: boolean;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isConfigured: boolean;
  sessionNotice: string | null;
  clearSessionNotice: () => void;
  loginWithEmail: (params: {
    email: string;
    password: string;
    rememberMe: boolean;
  }) => Promise<void>;
  registerWithEmail: (params: {
    fullName: string;
    email: string;
    password: string;
  }) => Promise<RegisterResult>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshAuthUser: () => Promise<boolean>;
  updateFullName: (nextName: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function parseCreatedAt(
  value: unknown,
  fallbackCreationTime?: string
): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof (value as { toDate: unknown }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate();
  }
  if (fallbackCreationTime) {
    const parsed = new Date(fallbackCreationTime);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return null;
}

function buildFallbackProfile(firebaseUser: User): UserProfile {
  return {
    uid: firebaseUser.uid,
    fullName:
      firebaseUser.displayName ||
      firebaseUser.email?.split('@')[0] ||
      'VoxForging User',
    email: firebaseUser.email || '',
    createdAt: parseCreatedAt(null, firebaseUser.metadata.creationTime),
  };
}

async function ensureUserProfileDoc(
  firebaseUser: User,
  overrideName?: string
): Promise<void> {
  if (!db) return;

  const profilePath = `users/${firebaseUser.uid}`;
  const ref = doc(db, 'users', firebaseUser.uid);

  let existingSnap;
  try {
    existingSnap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, profilePath);
  }

  const resolvedEmail = sanitizeEmail(
    firebaseUser.email || 'unknown@example.com'
  );
  const resolvedName = sanitizeFullName(
    overrideName ||
      firebaseUser.displayName ||
      resolvedEmail.split('@')[0] ||
      'VoxForging User'
  );

  if (!existingSnap.exists()) {
    try {
      await setDoc(ref, {
        uid: firebaseUser.uid,
        fullName: resolvedName || 'VoxForging User',
        email: resolvedEmail,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, profilePath);
    }
  }
}

async function syncUserProfileSafe(
  firebaseUser: User,
  overrideName?: string
): Promise<void> {
  try {
    await ensureUserProfileDoc(firebaseUser, overrideName);
  } catch (err) {
    // Log structured Firestore error telemetry without blocking auth sign-in or
    // leaking raw JSON payloads into user-facing auth banners.
    console.warn('Profile document sync deferred:', err);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authRevision, setAuthRevision] = useState(0);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  const hadAuthenticatedUserRef = useRef(false);
  const explicitLogoutRef = useRef(false);

  const clearSessionNotice = useCallback(() => {
    setSessionNotice(null);
  }, []);

  useEffect(() => {
    if (!isFirebaseReady || !auth) {
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      if (nextUser) {
        hadAuthenticatedUserRef.current = true;
        explicitLogoutRef.current = false;
        setUser(nextUser);
      } else {
        if (hadAuthenticatedUserRef.current && !explicitLogoutRef.current) {
          setSessionNotice(
            'Your session ended or expired. Please log in again to access your dashboard.'
          );
        }
        hadAuthenticatedUserRef.current = false;
        explicitLogoutRef.current = false;
        setUser(null);
        setProfile(null);
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!authReady || !user || !isFirebaseReady || !db) {
      return;
    }

    const profilePath = `users/${user.uid}`;
    const ref = doc(db, 'users', user.uid);

    const unsubscribe = onSnapshot(
      ref,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          setProfile({
            uid: typeof data.uid === 'string' ? data.uid : user.uid,
            fullName:
              typeof data.fullName === 'string'
                ? data.fullName
                : user.displayName || 'VoxForging User',
            email:
              typeof data.email === 'string' ? data.email : user.email || '',
            createdAt: parseCreatedAt(
              data.createdAt,
              user.metadata.creationTime
            ),
          });
        } else {
          setProfile(buildFallbackProfile(user));
        }
      },
      (error) => {
        const info = buildFirestoreErrorInfo(
          error,
          OperationType.GET,
          profilePath
        );
        console.error('Firestore Error: ', JSON.stringify(info));
        // Fall back to Auth identity details so the dashboard never crashes
        // while Firestore rules or connectivity settle.
        setProfile(buildFallbackProfile(user));
      }
    );

    return () => unsubscribe();
  }, [authReady, user, authRevision]);

  const loginWithEmail = useCallback(
    async ({
      email,
      password,
      rememberMe,
    }: {
      email: string;
      password: string;
      rememberMe: boolean;
    }) => {
      if (!isFirebaseReady || !auth) {
        throw new Error('Firebase configuration is missing.');
      }
      const cleanEmail = sanitizeEmail(email);
      try {
        await setPersistence(
          auth,
          rememberMe ? browserLocalPersistence : browserSessionPersistence
        );
        const cred = await signInWithEmailAndPassword(
          auth,
          cleanEmail,
          password
        );
        setSessionNotice(null);
        await syncUserProfileSafe(cred.user);
      } catch (err) {
        throw new Error(mapFirebaseAuthError(err));
      }
    },
    []
  );

  const registerWithEmail = useCallback(
    async ({
      fullName,
      email,
      password,
    }: {
      fullName: string;
      email: string;
      password: string;
    }): Promise<RegisterResult> => {
      if (!isFirebaseReady || !auth) {
        throw new Error('Firebase configuration is missing.');
      }
      const cleanName = sanitizeFullName(fullName);
      const cleanEmail = sanitizeEmail(email);

      let cred;
      try {
        await setPersistence(auth, browserLocalPersistence);
        cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      } catch (err) {
        throw new Error(mapFirebaseAuthError(err));
      }

      try {
        await updateProfile(cred.user, { displayName: cleanName });
      } catch {
        // Non-fatal; Firestore profile stores canonical fullName
      }

      await syncUserProfileSafe(cred.user, cleanName);

      let verificationSent = false;
      try {
        await sendEmailVerification(cred.user);
        verificationSent = true;
      } catch {
        verificationSent = false;
      }

      setSessionNotice(null);
      return { verificationSent };
    },
    []
  );

  const loginWithGoogle = useCallback(async () => {
    if (!isFirebaseReady || !auth || !googleProvider) {
      throw new Error(
        'Google Sign-In is unavailable until Firebase is configured.'
      );
    }
    try {
      await setPersistence(auth, browserLocalPersistence);
      const cred = await signInWithPopup(auth, googleProvider);
      setSessionNotice(null);
      await syncUserProfileSafe(cred.user);
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err));
    }
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (!isFirebaseReady || !auth) {
      throw new Error('Firebase configuration is missing.');
    }
    try {
      await sendPasswordResetEmail(auth, sanitizeEmail(email));
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err));
    }
  }, []);

  const logout = useCallback(async () => {
    explicitLogoutRef.current = true;
    setSessionNotice(null);
    if (!auth) return;
    await signOut(auth);
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth?.currentUser) {
      throw new Error('No active user session found.');
    }
    try {
      await sendEmailVerification(auth.currentUser);
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err));
    }
  }, []);

  const refreshAuthUser = useCallback(async () => {
    if (!auth?.currentUser) {
      return false;
    }
    try {
      await reload(auth.currentUser);
      await getIdToken(auth.currentUser, true);
      // Preserve the genuine Firebase User class instance instead of shallow-cloning.
      setUser(auth.currentUser);
      setAuthRevision((v) => v + 1);
      return auth.currentUser.emailVerified;
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err));
    }
  }, []);

  const updateFullName = useCallback(async (nextName: string) => {
    if (!auth?.currentUser) {
      throw new Error('You must be signed in to update your profile.');
    }
    const cleanName = sanitizeFullName(nextName);
    if (cleanName.length < 2) {
      throw new Error('Full name must be at least 2 characters.');
    }

    try {
      await updateProfile(auth.currentUser, { displayName: cleanName });
    } catch {
      // Continue syncing Firestore document
    }

    if (db) {
      const profilePath = `users/${auth.currentUser.uid}`;
      try {
        await ensureUserProfileDoc(auth.currentUser, cleanName);
        await updateDoc(doc(db, 'users', auth.currentUser.uid), {
          fullName: cleanName,
        });
      } catch (err) {
        const info = buildFirestoreErrorInfo(
          err,
          OperationType.UPDATE,
          profilePath
        );
        console.error('Firestore Error: ', JSON.stringify(info));
        throw new Error(
          'Could not save your profile name right now. Please try again.'
        );
      }
    }

    setUser(auth.currentUser);
    setAuthRevision((v) => v + 1);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      authReady,
      isConfigured: isFirebaseReady,
      sessionNotice,
      clearSessionNotice,
      loginWithEmail,
      registerWithEmail,
      loginWithGoogle,
      resetPassword,
      logout,
      resendVerificationEmail,
      refreshAuthUser,
      updateFullName,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      user,
      profile,
      authReady,
      authRevision,
      sessionNotice,
      clearSessionNotice,
      loginWithEmail,
      registerWithEmail,
      loginWithGoogle,
      resetPassword,
      logout,
      resendVerificationEmail,
      refreshAuthUser,
      updateFullName,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
