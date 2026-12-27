import type { AgeGroupId } from '../data/poultryKnowledgeBase';

export const PRIMARY_ADMIN_EMAIL = '2026124639@student.uitm.edu.my';

export function isPrimaryAdminEmail(email?: string | null): boolean {
  return Boolean(email && email.trim().toLowerCase() === PRIMARY_ADMIN_EMAIL);
}

export interface UserProfileData {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  largeTextPreferred: boolean;
  createdAt?: Date;
}

export interface SavedDiagnosisRecord {
  id: string;
  userId: string;
  ageGroup: AgeGroupId;
  selectedSymptoms: string[];
  primaryDisease: string;
  certaintyFactor: number;
  firedRules: string[];
  notes: string;
  createdAt: Date;
}

export interface AdminRecord {
  uid: string;
  email: string;
  displayName: string;
  addedBy: string;
  createdAt?: Date;
}

export interface AdminInviteRecord {
  id: string;
  email: string;
  addedBy: string;
  createdAt?: Date;
}
