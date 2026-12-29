import { initializeApp } from 'firebase/app';
import {
  deleteUser,
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { AgeGroupId, DiseaseInfo, SymptomItem } from '../data/poultryKnowledgeBase';
import {
  isPrimaryAdminEmail,
  PRIMARY_ADMIN_EMAIL,
  type AdminInviteRecord,
  type AdminRecord,
  type SavedDiagnosisRecord,
  type UserProfileData,
} from './types';

export {
  isPrimaryAdminEmail,
  PRIMARY_ADMIN_EMAIL,
  type AdminInviteRecord,
  type AdminRecord,
  type SavedDiagnosisRecord,
  type UserProfileData,
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('email');
googleProvider.addScope('profile');
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Startup connection test
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function signInWithGoogle(): Promise<User> {
  try {
    const res = await signInWithPopup(auth, googleProvider);
    return res.user;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'auth');
  }
}

export async function signOutUser(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'auth');
  }
}

export async function ensureUserProfile(firebaseUser: User): Promise<UserProfileData> {
  const userRef = doc(db, 'users', firebaseUser.uid);
  const providerEmail = firebaseUser.providerData?.find((p) => p?.email)?.email || '';
  const providerName = firebaseUser.providerData?.find((p) => p?.displayName)?.displayName || '';
  const providerPhoto = firebaseUser.providerData?.find((p) => p?.photoURL)?.photoURL || '';
  const safeName = (firebaseUser.displayName || providerName || 'Farmer').trim().slice(0, 100) || 'Farmer';
  const safeEmail = (firebaseUser.email || providerEmail).trim().slice(0, 150);
  const safePhoto = (firebaseUser.photoURL || providerPhoto).trim().slice(0, 500);
  const allowedKeys = new Set([
    'uid',
    'displayName',
    'email',
    'photoURL',
    'largeTextPreferred',
    'createdAt',
  ]);
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      const resolvedName = (typeof data.displayName === 'string' && data.displayName.trim()
        ? data.displayName.trim()
        : safeName
      ).slice(0, 100);
      const existingEmail = typeof data.email === 'string' ? data.email.trim() : '';
      const resolvedEmail = (existingEmail || safeEmail).slice(0, 150);
      const existingPhoto = typeof data.photoURL === 'string' ? data.photoURL : '';
      const resolvedPhoto = (existingPhoto || safePhoto).slice(0, 500);
      const resolvedLargeText = Boolean(data.largeTextPreferred);

      const hasExtraKeys = Object.keys(data).some((k) => !allowedKeys.has(k));
      const needsRepair =
        data.uid !== firebaseUser.uid ||
        typeof data.displayName !== 'string' ||
        typeof data.email !== 'string' ||
        (!existingEmail && Boolean(safeEmail)) ||
        data.photoURL === null ||
        typeof data.largeTextPreferred !== 'boolean' ||
        !(data.createdAt instanceof Timestamp) ||
        hasExtraKeys;

      if (needsRepair) {
        try {
          await setDoc(userRef, {
            uid: firebaseUser.uid,
            displayName: resolvedName,
            email: resolvedEmail,
            photoURL: resolvedPhoto,
            largeTextPreferred: resolvedLargeText,
            createdAt:
              data.createdAt instanceof Timestamp ? data.createdAt : serverTimestamp(),
          });
        } catch (repairErr) {
          console.warn('User profile sync skipped:', repairErr);
        }
      }

      return {
        uid: firebaseUser.uid,
        displayName: resolvedName,
        email: resolvedEmail,
        photoURL: resolvedPhoto,
        largeTextPreferred: resolvedLargeText,
        createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
      };
    }

    const defaultProfile: UserProfileData = {
      uid: firebaseUser.uid,
      displayName: safeName,
      email: safeEmail,
      photoURL: safePhoto,
      largeTextPreferred: false,
      createdAt: new Date(),
    };

    await setDoc(userRef, {
      uid: firebaseUser.uid,
      displayName: defaultProfile.displayName,
      email: defaultProfile.email,
      photoURL: defaultProfile.photoURL,
      largeTextPreferred: false,
      createdAt: serverTimestamp(),
    });

    return defaultProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${firebaseUser.uid}`);
  }
}

export async function checkIsAdmin(firebaseUser: User, displayName?: string): Promise<boolean> {
  const email = (firebaseUser.email || '').trim().toLowerCase();
  if (firebaseUser.emailVerified && isPrimaryAdminEmail(email)) {
    return true;
  }
  const adminRef = doc(db, 'admins', firebaseUser.uid);
  try {
    const snap = await getDoc(adminRef);
    if (snap.exists()) return true;

    // Check invite only when the user has a verified email matching Firestore rules
    if (firebaseUser.emailVerified && email) {
      try {
        const inviteQuery = query(
          collection(db, 'admin_invites'),
          where('email', '==', email)
        );
        const invSnap = await getDocs(inviteQuery);
        if (!invSnap.empty) {
          const invDoc = invSnap.docs[0];
          const invData = invDoc.data();
          await setDoc(adminRef, {
            uid: firebaseUser.uid,
            email,
            displayName: (displayName || firebaseUser.displayName || 'Admin').slice(0, 100),
            addedBy: String(invData.addedBy || 'system').slice(0, 64),
            inviteId: invDoc.id,
            createdAt: serverTimestamp(),
          });
          await deleteDoc(invDoc.ref);
          return true;
        }
      } catch (inviteErr) {
        console.warn('Admin invite check skipped:', inviteErr);
      }
    }
    return false;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `admins/${firebaseUser.uid}`);
  }
}

export async function updateUserDisplayName(userId: string, displayName: string): Promise<string> {
  const userRef = doc(db, 'users', userId);
  const cleanName = displayName.trim().slice(0, 100) || 'Farmer';
  try {
    await updateDoc(userRef, { displayName: cleanName });
    return cleanName;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
  }
}

export async function updateUserLargeText(userId: string, largeTextPreferred: boolean): Promise<void> {
  const userRef = doc(db, 'users', userId);
  try {
    await updateDoc(userRef, { largeTextPreferred });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
  }
}

export async function deleteOwnAccount(): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser) return;
  const uid = currentUser.uid;
  try {
    const diagQuery = query(collection(db, 'users', uid, 'diagnoses'));
    const diags = await getDocs(diagQuery);
    for (const d of diags.docs) {
      await deleteDoc(d.ref);
    }
    await deleteDoc(doc(db, 'users', uid));
    try {
      await deleteDoc(doc(db, 'admins', uid));
    } catch {
      // Ignore if user does not have an admin document
    }
    await deleteUser(currentUser);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
  }
}

export async function saveDiagnosisRecord(input: {
  userId: string;
  ageGroup: AgeGroupId;
  selectedSymptoms: string[];
  primaryDisease: string;
  certaintyFactor: number;
  firedRules: string[];
  notes: string;
}): Promise<string> {
  const diagId = `diag_${Date.now()}`;
  const diagRef = doc(db, 'users', input.userId, 'diagnoses', diagId);
  try {
    await setDoc(diagRef, {
      id: diagId,
      userId: input.userId,
      ageGroup: input.ageGroup,
      selectedSymptoms: input.selectedSymptoms,
      primaryDisease: input.primaryDisease,
      certaintyFactor: input.certaintyFactor,
      firedRules: input.firedRules,
      notes: input.notes,
      createdAt: serverTimestamp(),
    });
    return diagId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${input.userId}/diagnoses/${diagId}`);
  }
}

export async function updateDiagnosisNotes(userId: string, diagnosisId: string, notes: string): Promise<void> {
  const diagRef = doc(db, 'users', userId, 'diagnoses', diagnosisId);
  try {
    await updateDoc(diagRef, { notes });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}/diagnoses/${diagnosisId}`);
  }
}

export async function deleteDiagnosisRecord(userId: string, diagnosisId: string): Promise<void> {
  const diagRef = doc(db, 'users', userId, 'diagnoses', diagnosisId);
  try {
    await deleteDoc(diagRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${userId}/diagnoses/${diagnosisId}`);
  }
}

export async function deleteMultipleDiagnosisRecords(
  items: { userId: string; id: string }[]
): Promise<void> {
  if (items.length === 0) return;
  const CHUNK_SIZE = 450;
  try {
    for (let i = 0; i < items.length; i += CHUNK_SIZE) {
      const chunk = items.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const item of chunk) {
        batch.delete(doc(db, 'users', item.userId, 'diagnoses', item.id));
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'users/*/diagnoses (batch)');
  }
}

export function subscribeDiagnoses(
  userId: string,
  onData: (records: SavedDiagnosisRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'users', userId, 'diagnoses'));
  return onSnapshot(
    q,
    (snap) => {
      const records: SavedDiagnosisRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: data.id || d.id,
          userId: data.userId || userId,
          ageGroup: data.ageGroup || 'adult',
          selectedSymptoms: data.selectedSymptoms || [],
          primaryDisease: data.primaryDisease || 'Unknown',
          certaintyFactor: Number(data.certaintyFactor || 0),
          firedRules: data.firedRules || [],
          notes: data.notes || '',
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
        };
      });
      records.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      onData(records);
    },
    (err) => onError(err)
  );
}

// Admin Subscriptions
export function subscribeAllUsers(
  onData: (users: UserProfileData[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'users'));
  return onSnapshot(
    q,
    (snap) => {
      const users: UserProfileData[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          uid: data.uid || d.id,
          displayName: data.displayName || 'Farmer',
          email: data.email || '',
          photoURL: data.photoURL || '',
          largeTextPreferred: Boolean(data.largeTextPreferred),
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : undefined,
        };
      });
      onData(users);
    },
    (err) => onError(err)
  );
}

export function subscribeAllDiagnosesAdmin(
  onData: (records: SavedDiagnosisRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(collectionGroup(db, 'diagnoses'));
  return onSnapshot(
    q,
    (snap) => {
      const records: SavedDiagnosisRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: data.id || d.id,
          userId: data.userId || '',
          ageGroup: data.ageGroup || 'adult',
          selectedSymptoms: data.selectedSymptoms || [],
          primaryDisease: data.primaryDisease || 'Unknown',
          certaintyFactor: Number(data.certaintyFactor || 0),
          firedRules: data.firedRules || [],
          notes: data.notes || '',
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
        };
      });
      records.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      onData(records);
    },
    (err) => onError(err)
  );
}

export function subscribeAdmins(
  onData: (admins: AdminRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'admins'));
  return onSnapshot(
    q,
    (snap) => {
      const admins: AdminRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          uid: data.uid || d.id,
          email: data.email || '',
          displayName: data.displayName || 'Admin',
          addedBy: data.addedBy || '',
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : undefined,
        };
      });
      onData(admins);
    },
    (err) => onError(err)
  );
}

export function subscribeAdminInvites(
  onData: (invites: AdminInviteRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'admin_invites'));
  return onSnapshot(
    q,
    (snap) => {
      const invites: AdminInviteRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: data.id || d.id,
          email: data.email || '',
          addedBy: data.addedBy || '',
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : undefined,
        };
      });
      onData(invites);
    },
    (err) => onError(err)
  );
}

export async function grantAdminToUser(currentAdminUid: string, targetUser: UserProfileData): Promise<void> {
  const adminRef = doc(db, 'admins', targetUser.uid);
  try {
    await setDoc(adminRef, {
      uid: targetUser.uid,
      email: targetUser.email,
      displayName: targetUser.displayName,
      addedBy: currentAdminUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `admins/${targetUser.uid}`);
  }
}

export async function addAdminByEmail(
  currentAdminUid: string,
  email: string,
  allUsers: UserProfileData[]
): Promise<'granted' | 'invited'> {
  const clean = email.trim().toLowerCase();
  const found = allUsers.find((u) => u.email.trim().toLowerCase() === clean);
  if (found) {
    await grantAdminToUser(currentAdminUid, found);
    return 'granted';
  }
  const inviteKey = clean.replace(/[^a-z0-9_-]/g, '_');
  const inviteRef = doc(db, 'admin_invites', inviteKey);
  try {
    await setDoc(inviteRef, {
      id: inviteKey,
      email: clean,
      addedBy: currentAdminUid,
      createdAt: serverTimestamp(),
    });
    return 'invited';
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `admin_invites/${inviteKey}`);
  }
}

export async function revokeAdminAccess(adminUid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', adminUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${adminUid}`);
  }
}

export async function revokeMultipleAdmins(adminUids: string[]): Promise<void> {
  if (adminUids.length === 0) return;
  const CHUNK_SIZE = 450;
  try {
    for (let i = 0; i < adminUids.length; i += CHUNK_SIZE) {
      const chunk = adminUids.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const uid of chunk) {
        batch.delete(doc(db, 'admins', uid));
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'admins (batch)');
  }
}

export async function deleteMultipleUsersAndDiagnoses(userIds: string[]): Promise<void> {
  if (userIds.length === 0) return;
  const CHUNK_SIZE = 450;
  try {
    const refsToDelete = [];
    for (const uid of userIds) {
      const diags = await getDocs(query(collection(db, 'users', uid, 'diagnoses')));
      for (const d of diags.docs) {
        refsToDelete.push(d.ref);
      }
      refsToDelete.push(doc(db, 'users', uid));
      refsToDelete.push(doc(db, 'admins', uid));
    }
    for (let i = 0; i < refsToDelete.length; i += CHUNK_SIZE) {
      const chunk = refsToDelete.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const ref of chunk) {
        batch.delete(ref);
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'users (batch)');
  }
}

export async function removeAdminInvite(emailKey: string): Promise<string> {
  try {
    await deleteDoc(doc(db, 'admin_invites', emailKey));
    return emailKey;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admin_invites/${emailKey}`);
  }
}

// Editable Diseases & Symptoms Firestore Functions for Admin
export async function saveCustomDisease(disease: DiseaseInfo): Promise<void> {
  const ref = doc(db, 'diseases', disease.id);
  try {
    await setDoc(ref, disease);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `diseases/${disease.id}`);
  }
}

export async function deleteCustomDisease(diseaseId: string): Promise<void> {
  const ref = doc(db, 'diseases', diseaseId);
  try {
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `diseases/${diseaseId}`);
  }
}

export async function deleteMultipleCustomDiseases(diseaseIds: string[]): Promise<void> {
  if (diseaseIds.length === 0) return;
  const CHUNK_SIZE = 450;
  try {
    for (let i = 0; i < diseaseIds.length; i += CHUNK_SIZE) {
      const chunk = diseaseIds.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      for (const id of chunk) {
        batch.delete(doc(db, 'diseases', id));
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'diseases (batch)');
  }
}

export function subscribeCustomDiseases(
  onData: (diseases: DiseaseInfo[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'diseases'));
  return onSnapshot(
    q,
    (snap) => {
      const items: DiseaseInfo[] = snap.docs.map((d) => d.data() as DiseaseInfo);
      onData(items);
    },
    (err) => onError(err)
  );
}
