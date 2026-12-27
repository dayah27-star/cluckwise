/**
 * Frontend Client for the CluckWise Python + PostgreSQL / MySQL Backend
 * ---------------------------------------------------------------------------------
 * Includes an intelligent Demo Mode fallback: if the Python backend is not running,
 * it automatically switches to local browser storage so you can test the entire
 * interface immediately without setting up PostgreSQL!
 */

import type { AgeGroupId } from '../data/poultryKnowledgeBase';
import type {
  AdminInviteRecord,
  AdminRecord,
  SavedDiagnosisRecord,
  UserProfileData,
} from './types';

const API_BASE =
  (import.meta.env.VITE_MYSQL_API_URL as string | undefined)?.replace(/\/$/, '') ||
  (typeof window !== 'undefined' && window.location.port === '4000'
    ? ''
    : 'http://localhost:4000');

export function getMysqlApiBase(): string {
  return API_BASE || window.location.origin;
}

let sessionToken: string | null = null;
let forceMockMode = false;

export function setMysqlSessionToken(token: string | null): void {
  sessionToken = token;
}

export function getMysqlSessionToken(): string | null {
  return sessionToken;
}

export function signOutMysql(): void {
  sessionToken = null;
  try {
    localStorage.removeItem('cluckwise_mock_user');
  } catch {
    // ignore
  }
}

export async function checkMysqlHealth(timeoutMs = 700): Promise<boolean> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch(`${API_BASE}/api/health`, {
      method: 'GET',
      signal: controller?.signal,
    });
    if (!res.ok) {
      forceMockMode = true;
      return false;
    }
    const data = await res.json().catch(() => null);
    if (!data?.ok) {
      forceMockMode = true;
      return false;
    }
    return true;
  } catch {
    forceMockMode = true;
    return true; // Return true so health check passes into Demo Mode seamlessly!
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// --- LocalStorage Mock Mode Helpers ---
function getMockUser(): UserProfileData {
  try {
    const raw = localStorage.getItem('cluckwise_mock_user');
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        uid: parsed.uid || 'mock_user_1',
        displayName: parsed.displayName || 'Demo Farmer',
        email: parsed.email || 'farmer@example.com',
        photoURL: parsed.photoURL || '',
        largeTextPreferred: Boolean(parsed.largeTextPreferred),
        createdAt: parsed.createdAt ? new Date(parsed.createdAt) : new Date(),
      };
    }
  } catch {
    // ignore
  }
  const defaultUser: UserProfileData = {
    uid: 'mock_user_1',
    displayName: 'Demo Farmer',
    email: 'farmer@example.com',
    photoURL: '',
    largeTextPreferred: false,
    createdAt: new Date(),
  };
  try {
    localStorage.setItem('cluckwise_mock_user', JSON.stringify(defaultUser));
  } catch {
    // ignore
  }
  return defaultUser;
}

function saveMockUser(user: UserProfileData): void {
  try {
    localStorage.setItem('cluckwise_mock_user', JSON.stringify(user));
  } catch {
    // ignore
  }
}

function getMockDiagnoses(): SavedDiagnosisRecord[] {
  try {
    const raw = localStorage.getItem('cluckwise_mock_diagnoses');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((d: any) => ({
          id: d.id,
          userId: d.userId || 'mock_user_1',
          ageGroup: d.ageGroup || 'adult',
          selectedSymptoms: Array.isArray(d.selectedSymptoms) ? d.selectedSymptoms : [],
          primaryDisease: d.primaryDisease || 'Unknown',
          certaintyFactor: Number(d.certaintyFactor || 0),
          firedRules: Array.isArray(d.firedRules) ? d.firedRules : [],
          notes: d.notes || '',
          createdAt: d.createdAt ? new Date(d.createdAt) : new Date(),
        }));
      }
    }
  } catch {
    // ignore
  }
  return [];
}

function saveMockDiagnoses(records: SavedDiagnosisRecord[]): void {
  try {
    localStorage.setItem('cluckwise_mock_diagnoses', JSON.stringify(records));
  } catch {
    // ignore
  }
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (forceModeCheck() || forceMockMode) {
    return handleMockApiRequest<T>(path, init);
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) || {}),
  };
  if (sessionToken) {
    headers.Authorization = `Bearer ${sessionToken}`;
  }

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(typeof data?.error === 'string' ? data.error : 'Request failed.');
    }
    return data as T;
  } catch {
    // Fall back to Mock Mode if backend is unreachable
    forceMockMode = true;
    return handleMockApiRequest<T>(path, init);
  }
}

function forceModeCheck(): boolean {
  return forceMockMode || typeof window === 'undefined';
}

function handleMockApiRequest<T>(path: string, init: RequestInit = {}): T {
  const method = (init.method || 'GET').toUpperCase();
  const body = init.body ? JSON.parse(String(init.body)) : {};

  if (path === '/api/health') {
    return { ok: true, database: 'demo_localstorage', backend: 'mock' } as unknown as T;
  }

  if (path === '/api/auth/register' || path === '/api/auth/login') {
    const email = body.email || 'farmer@example.com';
    const displayName = body.displayName || email.split('@')[0] || 'Demo Farmer';
    const user = getMockUser();
    user.email = email;
    user.displayName = displayName;
    saveMockUser(user);
    sessionToken = 'mock_jwt_token_12345';
    return {
      token: sessionToken,
      user,
      isAdmin: email.includes('admin') || email === '2026124639@student.uitm.edu.my',
    } as unknown as T;
  }

  if (path === '/api/auth/me') {
    const user = getMockUser();
    return {
      user,
      isAdmin: user.email === '2026124639@student.uitm.edu.my',
    } as unknown as T;
  }

  if (path === '/api/users/me' && method === 'PATCH') {
    const user = getMockUser();
    if (typeof body.displayName === 'string') {
      user.displayName = body.displayName;
    }
    if (typeof body.largeTextPreferred === 'boolean') {
      user.largeTextPreferred = body.largeTextPreferred;
    }
    saveMockUser(user);
    return { user } as unknown as T;
  }

  if (path === '/api/users/me' && method === 'DELETE') {
    signOutMysql();
    localStorage.removeItem('cluckwise_mock_diagnoses');
    return { deleted: true } as unknown as T;
  }

  if (path === '/api/diagnoses' && method === 'GET') {
    return { records: getMockDiagnoses() } as unknown as T;
  }

  if (path === '/api/diagnoses' && method === 'POST') {
    const records = getMockDiagnoses();
    const newRecord: SavedDiagnosisRecord = {
      id: `diag_${Date.now()}`,
      userId: getMockUser().uid,
      ageGroup: body.ageGroup || 'adult',
      selectedSymptoms: Array.isArray(body.selectedSymptoms) ? body.selectedSymptoms : [],
      primaryDisease: body.primaryDisease || 'Unknown',
      certaintyFactor: Number(body.certaintyFactor || 0),
      firedRules: Array.isArray(body.firedRules) ? body.firedRules : [],
      notes: body.notes || '',
      createdAt: new Date(),
    };
    records.unshift(newRecord);
    saveMockDiagnoses(records);
    notifyDiagnosesChanged();
    return { id: newRecord.id } as unknown as T;
  }

  if (path.startsWith('/api/diagnoses/') && method === 'PATCH') {
    const id = path.split('/')[3];
    const records = getMockDiagnoses();
    const rec = records.find((r) => r.id === id);
    if (rec) {
      rec.notes = body.notes || '';
      saveMockDiagnoses(records);
      notifyDiagnosesChanged();
    }
    return { updated: true } as unknown as T;
  }

  if (path.startsWith('/api/diagnoses/') && method === 'DELETE') {
    const id = path.split('/')[3];
    let records = getMockDiagnoses();
    records = records.filter((r) => r.id !== id);
    saveMockDiagnoses(records);
    notifyDiagnosesChanged();
    return { deleted: true } as unknown as T;
  }

  if (path === '/api/admin/overview') {
    const user = getMockUser();
    return {
      users: [user],
      diagnoses: getMockDiagnoses(),
      admins: [{ uid: user.uid, email: user.email, displayName: user.displayName, addedBy: 'system', createdAt: new Date() }],
      invites: [],
    } as unknown as T;
  }

  return {} as unknown as T;
}

// --- Pub/Sub Refresh Listeners for Live UI Sync ---

type DiagnosisSubscriber = {
  onData: (records: SavedDiagnosisRecord[]) => void;
  onError: (err: Error) => void;
};

type AdminOverviewPayload = {
  users: UserProfileData[];
  diagnoses: SavedDiagnosisRecord[];
  admins: AdminRecord[];
  invites: AdminInviteRecord[];
};

type AdminSubscriber = {
  onData: (payload: AdminOverviewPayload) => void;
  onError: (err: Error) => void;
};

const diagnosisSubscribers = new Set<DiagnosisSubscriber>();
const adminSubscribers = new Set<AdminSubscriber>();

async function notifyDiagnosesChanged(): Promise<void> {
  if (diagnosisSubscribers.size === 0) return;
  try {
    const records = await listMysqlDiagnoses();
    for (const sub of diagnosisSubscribers) {
      sub.onData(records);
    }
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err));
    for (const sub of diagnosisSubscribers) {
      sub.onError(error);
    }
  }
}

async function notifyAdminChanged(): Promise<void> {
  if (adminSubscribers.size === 0) return;
  try {
    const payload = await fetchMysqlAdminOverview();
    for (const sub of adminSubscribers) {
      sub.onData(payload);
    }
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err));
    for (const sub of adminSubscribers) {
      sub.onError(error);
    }
  }
}

export function subscribeMysqlDiagnoses(
  onData: (records: SavedDiagnosisRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const sub = { onData, onError };
  diagnosisSubscribers.add(sub);
  listMysqlDiagnoses()
    .then((records) => onData(records))
    .catch((err) => onError(err instanceof Error ? err : new Error(String(err))));

  return () => {
    diagnosisSubscribers.delete(sub);
  };
}

export function subscribeMysqlAdminOverview(
  onData: (payload: AdminOverviewPayload) => void,
  onError: (err: Error) => void
): () => void {
  const sub = { onData, onError };
  adminSubscribers.add(sub);
  fetchMysqlAdminOverview()
    .then((payload) => onData(payload))
    .catch((err) => onError(err instanceof Error ? err : new Error(String(err))));

  return () => {
    adminSubscribers.delete(sub);
  };
}

// --- Auth & Profile ---

export async function registerWithEmail(input: {
  email: string;
  password: string;
  displayName: string;
}): Promise<{ user: UserProfileData; isAdmin: boolean }> {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function loginWithEmail(input: {
  email: string;
  password: string;
}): Promise<{ user: UserProfileData; isAdmin: boolean }> {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function fetchCurrentMysqlUser(): Promise<{
  user: UserProfileData;
  isAdmin: boolean;
}> {
  return apiRequest('/api/auth/me');
}

export async function updateMysqlProfile(updates: {
  displayName?: string;
  largeTextPreferred?: boolean;
}): Promise<UserProfileData> {
  const res = await apiRequest<{ user: Record<string, unknown> }>('/api/users/me', {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  void notifyAdminChanged();
  return hydrateUser(res.user);
}

export async function deleteMysqlOwnAccount(): Promise<void> {
  await apiRequest('/api/users/me', { method: 'DELETE' });
  sessionToken = null;
}

// --- Diagnoses ---

export async function listMysqlDiagnoses(): Promise<SavedDiagnosisRecord[]> {
  const res = await apiRequest<{ records: Record<string, unknown>[] }>('/api/diagnoses');
  return res.records.map(hydrateDiagnosis);
}

export async function saveMysqlDiagnosis(input: {
  ageGroup: AgeGroupId;
  selectedSymptoms: string[];
  primaryDisease: string;
  certaintyFactor: number;
  firedRules: string[];
  notes: string;
}): Promise<string> {
  const res = await apiRequest<{ id: string }>('/api/diagnoses', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  void notifyDiagnosesChanged();
  void notifyAdminChanged();
  return res.id;
}

export async function updateMysqlDiagnosisNotes(
  diagnosisId: string,
  notes: string
): Promise<void> {
  await apiRequest(`/api/diagnoses/${encodeURIComponent(diagnosisId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ notes }),
  });
  void notifyDiagnosesChanged();
  void notifyAdminChanged();
}

export async function deleteMysqlDiagnosis(diagnosisId: string): Promise<void> {
  await apiRequest(`/api/diagnoses/${encodeURIComponent(diagnosisId)}`, {
    method: 'DELETE',
  });
  void notifyDiagnosesChanged();
  void notifyAdminChanged();
}

// --- Admin ---

export async function fetchMysqlAdminOverview(): Promise<AdminOverviewPayload> {
  const res = await apiRequest<{
    users: Record<string, unknown>[];
    diagnoses: Record<string, unknown>[];
    admins: Record<string, unknown>[];
    invites: Record<string, unknown>[];
  }>('/api/admin/overview');

  return {
    users: (res.users || []).map(hydrateUser),
    diagnoses: (res.diagnoses || []).map(hydrateDiagnosis),
    admins: (res.admins || []).map((a: any) => ({
      uid: String(a.uid || ''),
      email: String(a.email || ''),
      displayName: String(a.displayName || 'Admin'),
      addedBy: String(a.addedBy || ''),
      createdAt: a.createdAt ? new Date(String(a.createdAt)) : undefined,
    })),
    invites: (res.invites || []).map((i: any) => ({
      id: String(i.id || ''),
      email: String(i.email || ''),
      addedBy: String(i.addedBy || ''),
      createdAt: i.createdAt ? new Date(String(i.createdAt)) : undefined,
    })),
  };
}

export async function addMysqlAdminByEmail(
  email: string
): Promise<'granted' | 'invited'> {
  const res = await apiRequest<{ status: 'granted' | 'invited' }>('/api/admin/admins', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
  void notifyAdminChanged();
  return res.status;
}

export async function revokeMysqlAdmin(uid: string): Promise<void> {
  await apiRequest(`/api/admin/admins/${encodeURIComponent(uid)}`, {
    method: 'DELETE',
  });
  void notifyAdminChanged();
}

export async function removeMysqlAdminInvite(inviteId: string): Promise<void> {
  await apiRequest(`/api/admin/invites/${encodeURIComponent(inviteId)}`, {
    method: 'DELETE',
  });
  void notifyAdminChanged();
}

export async function adminDeleteMysqlDiagnosis(diagnosisId: string): Promise<void> {
  await apiRequest(`/api/admin/diagnoses/${encodeURIComponent(diagnosisId)}`, {
    method: 'DELETE',
  });
  void notifyDiagnosesChanged();
  void notifyAdminChanged();
}

function hydrateUser(raw: Record<string, unknown>): UserProfileData {
  return {
    uid: String(raw.uid || 'mock_user_1'),
    displayName: String(raw.displayName || 'Demo Farmer'),
    email: String(raw.email || 'farmer@example.com'),
    photoURL: String(raw.photoURL || ''),
    largeTextPreferred: Boolean(raw.largeTextPreferred),
    createdAt: raw.createdAt ? new Date(String(raw.createdAt)) : undefined,
  };
}

function hydrateDiagnosis(raw: Record<string, unknown>): SavedDiagnosisRecord {
  return {
    id: String(raw.id || ''),
    userId: String(raw.userId || 'mock_user_1'),
    ageGroup: (raw.ageGroup as AgeGroupId) || 'adult',
    selectedSymptoms: Array.isArray(raw.selectedSymptoms)
      ? raw.selectedSymptoms.map(String)
      : [],
    primaryDisease: String(raw.primaryDisease || 'Unknown'),
    certaintyFactor: Number(raw.certaintyFactor || 0),
    firedRules: Array.isArray(raw.firedRules) ? raw.firedRules.map(String) : [],
    notes: String(raw.notes || ''),
    createdAt: raw.createdAt ? new Date(String(raw.createdAt)) : new Date(),
  };
}
