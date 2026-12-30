import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckSquare,
  ClipboardList,
  ImagePlus,
  Plus,
  Search,
  ShieldCheck,
  Square,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  DISEASES,
  SYMPTOMS,
  SYMPTOM_BY_ID,
  getDiseaseSymptoms,
  getRecordMatchPercent,
  mergeDiseasesWithCustom,
  resolveDiseaseSymptoms,
  type DiseaseInfo,
} from '../data/poultryKnowledgeBase';
import {
  addAdminByEmail,
  deleteCustomDisease,
  deleteDiagnosisRecord,
  deleteMultipleCustomDiseases,
  deleteMultipleDiagnosisRecords,
  deleteMultipleUsersAndDiagnoses,
  grantAdminToUser,
  isPrimaryAdminEmail,
  removeAdminInvite,
  revokeAdminAccess,
  revokeMultipleAdmins,
  saveCustomDisease,
  subscribeCustomDiseases,
  type AdminInviteRecord,
  type AdminRecord,
  type SavedDiagnosisRecord,
  type UserProfileData,
} from '../lib/backend';
import { compressDiseaseImage, compressSymptomImage } from '../lib/imageUtils';
import { SymptomIllustration } from './SymptomIllustration';

interface AdminViewProps {
  currentAdminUid: string;
  allUsers: UserProfileData[];
  allDiagnoses: SavedDiagnosisRecord[];
  admins: AdminRecord[];
  adminInvites: AdminInviteRecord[];
  loading: boolean;
}

const AFFECTED_AGE_PRESETS = [
  'All ages',
  'Chicks (0–2 weeks)',
  'Young chickens (3–7 weeks)',
  'Adult chickens (over 7 weeks)',
  'Chicks & young chickens (0–7 weeks)',
  'Growing and adult chickens',
  'All ages (chicks and laying hens)',
  'Laying adult hens',
] as const;

const isPresetAge = (val: string) =>
  (AFFECTED_AGE_PRESETS as readonly string[]).includes(val);

export const AdminView: React.FC<AdminViewProps> = ({
  currentAdminUid,
  allUsers,
  allDiagnoses,
  admins,
  adminInvites,
  loading,
}) => {
  const [tab, setTab] = useState<'diagnoses' | 'users' | 'admins' | 'diseases'>('diagnoses');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterUserId, setFilterUserId] = useState<string>('all');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [diagSortOrder, setDiagSortOrder] = useState<'recent' | 'oldest'>('recent');
  const [selectedRecord, setSelectedRecord] = useState<SavedDiagnosisRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Multi-select state for Diagnoses
  const [diagSelectMode, setDiagSelectMode] = useState(false);
  const [selectedDiagKeys, setSelectedDiagKeys] = useState<Set<string>>(new Set());
  const [confirmBulkDiagDelete, setConfirmBulkDiagDelete] = useState(false);
  const [bulkDeletingDiags, setBulkDeletingDiags] = useState(false);

  // Multi-select state for Users
  const [userSelectMode, setUserSelectMode] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set());
  const [confirmBulkUserDelete, setConfirmBulkUserDelete] = useState(false);
  const [bulkDeletingUsers, setBulkDeletingUsers] = useState(false);

  // Multi-select state for Admins & Invites
  const [adminSelectMode, setAdminSelectMode] = useState(false);
  const [selectedAdminUids, setSelectedAdminUids] = useState<Set<string>>(new Set());
  const [confirmBulkAdminRevoke, setConfirmBulkAdminRevoke] = useState(false);
  const [bulkRevokingAdmins, setBulkRevokingAdmins] = useState(false);

  // Multi-select state for Diseases
  const [diseaseSelectMode, setDiseaseSelectMode] = useState(false);
  const [selectedDiseaseIds, setSelectedDiseaseIds] = useState<Set<string>>(new Set());
  const [confirmBulkDiseaseDelete, setConfirmBulkDiseaseDelete] = useState(false);
  const [bulkDeletingDiseases, setBulkDeletingDiseases] = useState(false);
  const [confirmSingleDiseaseId, setConfirmSingleDiseaseId] = useState<string | null>(null);

  // Add admin form state
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [adminMsg, setAdminMsg] = useState<string | null>(null);
  const [adminErr, setAdminErr] = useState<string | null>(null);

  // Diseases & symptoms management state
  const [customDiseases, setCustomDiseases] = useState<DiseaseInfo[]>(DISEASES);
  const [editingDisease, setEditingDisease] = useState<DiseaseInfo | null>(null);
  const [isNewDisease, setIsNewDisease] = useState(false);
  const [actionInput, setActionInput] = useState('');
  const [selectedStandardSymptomId, setSelectedStandardSymptomId] = useState('');
  const [customSymptomLabel, setCustomSymptomLabel] = useState('');
  const [customSymptomDesc, setCustomSymptomDesc] = useState('');
  const [customSymptomImage, setCustomSymptomImage] = useState('');
  const [editingSymptomIdx, setEditingSymptomIdx] = useState<number | null>(null);
  const [editingSymptomDraft, setEditingSymptomDraft] = useState('');
  const [editingSymptomDescDraft, setEditingSymptomDescDraft] = useState('');
  const [editingSymptomImageDraft, setEditingSymptomImageDraft] = useState('');
  const [symptomImgErr, setSymptomImgErr] = useState<string | null>(null);
  const [diseaseImgErr, setDiseaseImgErr] = useState<string | null>(null);
  const [customAgeMode, setCustomAgeMode] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeCustomDiseases(
      (items) => {
        setCustomDiseases(mergeDiseasesWithCustom(items));
      },
      () => {}
    );
    return () => unsub();
  }, []);

  const showTempStatus = (msg: string) => {
    setActionErr(null);
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const resetAllSelectionModes = () => {
    setDiagSelectMode(false);
    setSelectedDiagKeys(new Set());
    setConfirmBulkDiagDelete(false);
    setUserSelectMode(false);
    setSelectedUserIds(new Set());
    setConfirmBulkUserDelete(false);
    setAdminSelectMode(false);
    setSelectedAdminUids(new Set());
    setConfirmBulkAdminRevoke(false);
    setDiseaseSelectMode(false);
    setSelectedDiseaseIds(new Set());
    setConfirmBulkDiseaseDelete(false);
    setConfirmSingleDiseaseId(null);
  };

  const userById = useMemo(() => {
    const map = new Map<string, UserProfileData>();
    for (const u of allUsers) {
      map.set(u.uid, u);
    }
    return map;
  }, [allUsers]);

  const adminUidSet = useMemo(() => new Set(admins.map((a) => a.uid)), [admins]);

  const diagnosisCountByUser = useMemo(() => {
    const counts = new Map<string, number>();
    for (const d of allDiagnoses) {
      counts.set(d.userId, (counts.get(d.userId) || 0) + 1);
    }
    return counts;
  }, [allDiagnoses]);

  const getDiagKey = (rec: SavedDiagnosisRecord) => `${rec.userId}::${rec.id}`;

  const filteredDiagnoses = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const startBound = filterStartDate ? new Date(`${filterStartDate}T00:00:00`).getTime() : null;
    const endBound = filterEndDate ? new Date(`${filterEndDate}T23:59:59.999`).getTime() : null;

    const filtered = allDiagnoses.filter((rec) => {
      if (filterUserId !== 'all' && rec.userId !== filterUserId) return false;
      if (startBound !== null || endBound !== null) {
        if (!rec.createdAt) return false;
        const recTime = new Date(rec.createdAt).getTime();
        if (Number.isNaN(recTime)) return false;
        if (startBound !== null && recTime < startBound) return false;
        if (endBound !== null && recTime > endBound) return false;
      }
      if (!q) return true;
      const owner = userById.get(rec.userId);
      const ownerText = `${owner?.displayName || ''} ${owner?.email || ''}`.toLowerCase();
      const symText = rec.selectedSymptoms
        .map((s) => SYMPTOM_BY_ID[s]?.label || s)
        .join(' ')
        .toLowerCase();
      return (
        rec.primaryDisease.toLowerCase().includes(q) ||
        ownerText.includes(q) ||
        symText.includes(q) ||
        rec.notes.toLowerCase().includes(q)
      );
    });

    const getRecTime = (rec: SavedDiagnosisRecord) => {
      if (!rec.createdAt) return 0;
      const t = new Date(rec.createdAt).getTime();
      return Number.isNaN(t) ? 0 : t;
    };

    return [...filtered].sort((a, b) =>
      diagSortOrder === 'recent' ? getRecTime(b) - getRecTime(a) : getRecTime(a) - getRecTime(b)
    );
  }, [allDiagnoses, diagSortOrder, filterEndDate, filterStartDate, filterUserId, searchTerm, userById]);

  const filteredDiseases = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return customDiseases;
    return customDiseases.filter((d) => {
      const signsText = resolveDiseaseSymptoms(d)
        .map((s) => `${s.label} ${s.plainDescription}`)
        .join(' ')
        .toLowerCase();
      return (
        d.name.toLowerCase().includes(q) ||
        d.causeType.toLowerCase().includes(q) ||
        d.affectedAges.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q) ||
        d.actions.some((a) => a.toLowerCase().includes(q)) ||
        signsText.includes(q)
      );
    });
  }, [customDiseases, searchTerm]);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return allUsers;
    return allUsers.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [allUsers, searchTerm]);

  const selectableUsers = useMemo(
    () =>
      filteredUsers.filter(
        (u) => u.uid !== currentAdminUid && !isPrimaryAdminEmail(u.email)
      ),
    [filteredUsers, currentAdminUid]
  );

  const revocableAdmins = useMemo(
    () =>
      admins.filter(
        (a) => a.uid !== currentAdminUid && !isPrimaryAdminEmail(a.email)
      ),
    [admins, currentAdminUid]
  );

  const toggleDiagKey = (key: string) => {
    setSelectedDiagKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
    setConfirmBulkDiagDelete(false);
  };

  const allFilteredDiagsSelected =
    filteredDiagnoses.length > 0 &&
    filteredDiagnoses.every((rec) => selectedDiagKeys.has(getDiagKey(rec)));

  const toggleSelectAllFilteredDiags = () => {
    if (allFilteredDiagsSelected) {
      setSelectedDiagKeys(new Set());
    } else {
      setSelectedDiagKeys(new Set(filteredDiagnoses.map(getDiagKey)));
    }
    setConfirmBulkDiagDelete(false);
  };

  const handleBulkDeleteDiagnoses = async () => {
    const itemsToDelete = allDiagnoses
      .filter((rec) => selectedDiagKeys.has(getDiagKey(rec)))
      .map((rec) => ({ userId: rec.userId, id: rec.id }));
    if (itemsToDelete.length === 0) return;

    setBulkDeletingDiags(true);
    setActionErr(null);
    try {
      await deleteMultipleDiagnosisRecords(itemsToDelete);
      setSelectedDiagKeys(new Set());
      setConfirmBulkDiagDelete(false);
      setDiagSelectMode(false);
      showTempStatus(`Deleted ${itemsToDelete.length} diagnosis record(s).`);
    } catch (err) {
      setActionErr(err instanceof Error ? err.message : 'Could not delete selected diagnoses.');
    } finally {
      setBulkDeletingDiags(false);
    }
  };

  const toggleUserSelection = (uid: string) => {
    setSelectedUserIds((prev) => {
      const next = new Set(prev);
      if (next.has(uid)) next.delete(uid);
      else next.add(uid);
      return next;
    });
    setConfirmBulkUserDelete(false);
  };

  const allSelectableUsersSelected =
    selectableUsers.length > 0 &&
    selectableUsers.every((u) => selectedUserIds.has(u.uid));

  const toggleSelectAllUsers = () => {
    if (allSelectableUsersSelected) {
      setSelectedUserIds(new Set());
    } else {
      setSelectedUserIds(new Set(selectableUsers.map((u) => u.uid)));
    }
    setConfirmBulkUserDelete(false);
  };

  const handleBulkDeleteUsers = async () => {
    const uids = Array.from(selectedUserIds);
    if (uids.length === 0) return;
    setBulkDeletingUsers(true);
    setActionErr(null);
    try {
      await deleteMultipleUsersAndDiagnoses(uids);
      setSelectedUserIds(new Set());
      setConfirmBulkUserDelete(false);
      setUserSelectMode(false);
      showTempStatus(`Removed ${uids.length} user profile(s) and their saved diagnoses.`);
    } catch (err) {
      setActionErr(err instanceof Error ? err.message : 'Could not delete selected users.');
    } finally {
      setBulkDeletingUsers(false);
    }
  };

  const toggleAdminSelection = (uid: string) => {
    setSelectedAdminUids((prev) => {
      const next = new Set(prev);
      if (next.has(uid)) next.delete(uid);
      else next.add(uid);
      return next;
    });
    setConfirmBulkAdminRevoke(false);
  };

  const allRevocableAdminsSelected =
    revocableAdmins.length > 0 &&
    revocableAdmins.every((a) => selectedAdminUids.has(a.uid));

  const toggleSelectAllAdmins = () => {
    if (allRevocableAdminsSelected) {
      setSelectedAdminUids(new Set());
    } else {
      setSelectedAdminUids(new Set(revocableAdmins.map((a) => a.uid)));
    }
    setConfirmBulkAdminRevoke(false);
  };

  const handleBulkRevokeAdmins = async () => {
    const uids = Array.from(selectedAdminUids);
    if (uids.length === 0) return;
    setBulkRevokingAdmins(true);
    setActionErr(null);
    try {
      await revokeMultipleAdmins(uids);
      setSelectedAdminUids(new Set());
      setConfirmBulkAdminRevoke(false);
      setAdminSelectMode(false);
      showTempStatus(`Revoked admin access for ${uids.length} account(s).`);
    } catch (err) {
      setActionErr(err instanceof Error ? err.message : 'Could not revoke selected admins.');
    } finally {
      setBulkRevokingAdmins(false);
    }
  };

  const toggleDiseaseSelection = (id: string) => {
    setSelectedDiseaseIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setConfirmBulkDiseaseDelete(false);
  };

  const allDiseasesSelected =
    filteredDiseases.length > 0 &&
    filteredDiseases.every((d) => selectedDiseaseIds.has(d.id));

  const toggleSelectAllDiseases = () => {
    if (allDiseasesSelected) {
      setSelectedDiseaseIds(new Set());
    } else {
      setSelectedDiseaseIds(new Set(filteredDiseases.map((d) => d.id)));
    }
    setConfirmBulkDiseaseDelete(false);
  };

  const handleBulkDeleteDiseases = async () => {
    const ids = Array.from(selectedDiseaseIds);
    if (ids.length === 0) return;
    setBulkDeletingDiseases(true);
    setActionErr(null);
    try {
      await deleteMultipleCustomDiseases(ids);
      setCustomDiseases((prev) => prev.filter((d) => !selectedDiseaseIds.has(d.id)));
      setSelectedDiseaseIds(new Set());
      setConfirmBulkDiseaseDelete(false);
      setDiseaseSelectMode(false);
      showTempStatus(`Deleted ${ids.length} disease entry(ies).`);
    } catch (err) {
      setActionErr(err instanceof Error ? err.message : 'Could not delete selected diseases.');
    } finally {
      setBulkDeletingDiseases(false);
    }
  };

  const handleDeleteRecord = async () => {
    if (!selectedRecord || !confirmDeleteId) return;
    setDeleting(true);
    try {
      await deleteDiagnosisRecord(selectedRecord.userId, selectedRecord.id);
      setConfirmDeleteId(null);
      setSelectedRecord(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleAddAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminMsg(null);
    setAdminErr(null);
    const clean = newAdminEmail.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      setAdminErr('Please enter a valid email address.');
      return;
    }
    setAddingAdmin(true);
    try {
      const result = await addAdminByEmail(currentAdminUid, clean, allUsers);
      if (result === 'granted') {
        setAdminMsg(`Successfully granted admin access to ${clean}.`);
      } else {
        setAdminMsg(`Sent admin invite to ${clean}. They will become admin when they sign in.`);
      }
      setNewAdminEmail('');
    } catch (err) {
      setAdminErr(err instanceof Error ? err.message : 'Could not add admin.');
    } finally {
      setAddingAdmin(false);
    }
  };

  const resetDiseaseModalExtras = (customAge = false) => {
    setActionInput('');
    setSelectedStandardSymptomId('');
    setCustomSymptomLabel('');
    setCustomSymptomDesc('');
    setCustomSymptomImage('');
    setEditingSymptomIdx(null);
    setEditingSymptomDraft('');
    setEditingSymptomDescDraft('');
    setEditingSymptomImageDraft('');
    setSymptomImgErr(null);
    setDiseaseImgErr(null);
    setCustomAgeMode(customAge);
  };

  const handleDiseaseFilePick = async (file: File | undefined) => {
    if (!file || !editingDisease) return;
    setDiseaseImgErr(null);
    try {
      const compressed = await compressDiseaseImage(file);
      setEditingDisease((prev) => (prev ? { ...prev, image: compressed } : prev));
    } catch (err) {
      setDiseaseImgErr(err instanceof Error ? err.message : 'Could not load disease photo.');
    }
  };

  const handleSymptomFilePick = async (
    file: File | undefined,
    onLoaded: (dataUrl: string) => void
  ) => {
    if (!file) return;
    setSymptomImgErr(null);
    try {
      const compressed = await compressSymptomImage(file);
      onLoaded(compressed);
    } catch (err) {
      setSymptomImgErr(err instanceof Error ? err.message : 'Could not load image.');
    }
  };

  const handleSaveDisease = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDisease) return;
    setActionErr(null);
    const sanitizedId =
      editingDisease.id
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 80) || `disease_${Date.now()}`;

    const workingSymptoms = [...(editingDisease.symptoms || [])];
    const workingImages: Record<string, string> = { ...(editingDisease.symptomImages || {}) };

    if (editingSymptomIdx !== null && editingSymptomIdx >= 0 && editingSymptomIdx < workingSymptoms.length) {
      const oldEntry = workingSymptoms[editingSymptomIdx];
      const std = SYMPTOM_BY_ID[oldEntry];
      const cleanLabel = editingSymptomDraft.trim();
      if (cleanLabel) {
        const cleanDesc = editingSymptomDescDraft.trim();
        const nextEntry =
          std && cleanLabel === std.label && cleanDesc === std.plainDescription
            ? oldEntry
            : cleanDesc
              ? `${cleanLabel} — ${cleanDesc}`
              : cleanLabel;
        workingSymptoms[editingSymptomIdx] = nextEntry;
        delete workingImages[oldEntry];
        if (editingSymptomImageDraft) {
          workingImages[nextEntry] = editingSymptomImageDraft;
        }
      }
    }

    const sanitizedSymptoms = workingSymptoms
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 60);

    const symptomKeySet = new Set(sanitizedSymptoms);
    const cleanSymptomImages: Record<string, string> = {};
    for (const [k, v] of Object.entries(workingImages)) {
      const cleanKey = k.trim();
      if (symptomKeySet.has(cleanKey) && typeof v === 'string' && v.trim()) {
        cleanSymptomImages[cleanKey] = v.trim();
      }
    }

    const sanitizedDisease: DiseaseInfo = {
      ...editingDisease,
      id: sanitizedId,
      name: editingDisease.name.trim().slice(0, 120),
      affectedAges: editingDisease.affectedAges.trim().slice(0, 150) || 'All ages',
      summary: editingDisease.summary.trim().slice(0, 500),
      image: (
        editingDisease.image || '/src/assets/images/disease_flock_coop_1795249935595.jpg'
      ).slice(0, 150000),
      actions: editingDisease.actions
        .map((a) => a.trim())
        .filter(Boolean)
        .slice(0, 30),
      symptoms: sanitizedSymptoms,
      symptomImages: cleanSymptomImages,
    };

    try {
      await saveCustomDisease(sanitizedDisease);
      setEditingDisease(null);
      resetDiseaseModalExtras();
      showTempStatus('Disease, symptoms, and care instructions updated (live in Disease Info).');
    } catch (err) {
      setActionErr(err instanceof Error ? err.message : 'Could not save disease.');
    }
  };

  const handleDeleteDisease = async (diseaseId: string) => {
    setActionErr(null);
    try {
      await deleteCustomDisease(diseaseId);
      setCustomDiseases((prev) => prev.filter((d) => d.id !== diseaseId));
      setConfirmSingleDiseaseId(null);
      showTempStatus('Disease guideline deleted.');
    } catch (err) {
      setActionErr(err instanceof Error ? err.message : 'Could not delete disease.');
    }
  };

  const matchedDiseaseInfo = useMemo(() => {
    if (!selectedRecord) return null;
    return customDiseases.find(
      (d) => d.name.toLowerCase() === selectedRecord.primaryDisease.toLowerCase()
    );
  }, [selectedRecord, customDiseases]);

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <div className="bg-white border border-[#DCE4DE] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF3ED] text-[#195E3B] text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span>Administrator Control Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#14231B]">
            System Administration
          </h1>
          <p className="text-sm sm:text-base text-[#4A5D52] mt-1">
            Manage all farmer accounts, review diagnosis records, configure admin permissions, and edit diseases.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center gap-2 p-1 bg-[#F2F6F3] rounded-xl border border-[#DCE4DE]">
          <button
            type="button"
            onClick={() => {
              setTab('diagnoses');
              setSearchTerm('');
              resetAllSelectionModes();
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              tab === 'diagnoses'
                ? 'bg-white text-[#14231B] shadow-sm border border-[#DCE4DE]'
                : 'text-[#4A5D52] hover:text-[#14231B]'
            }`}
          >
            <ClipboardList className="w-4 h-4 text-[#195E3B]" />
            <span>All Diagnoses ({allDiagnoses.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('users');
              setSearchTerm('');
              resetAllSelectionModes();
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              tab === 'users'
                ? 'bg-white text-[#14231B] shadow-sm border border-[#DCE4DE]'
                : 'text-[#4A5D52] hover:text-[#14231B]'
            }`}
          >
            <Users className="w-4 h-4 text-[#195E3B]" />
            <span>Users ({allUsers.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('admins');
              setSearchTerm('');
              resetAllSelectionModes();
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              tab === 'admins'
                ? 'bg-white text-[#14231B] shadow-sm border border-[#DCE4DE]'
                : 'text-[#4A5D52] hover:text-[#14231B]'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-[#195E3B]" />
            <span>Admins ({admins.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('diseases');
              setSearchTerm('');
              resetAllSelectionModes();
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              tab === 'diseases'
                ? 'bg-white text-[#14231B] shadow-sm border border-[#DCE4DE]'
                : 'text-[#4A5D52] hover:text-[#14231B]'
            }`}
          >
            <BookOpen className="w-4 h-4 text-[#195E3B]" />
            <span>Diseases & Care ({customDiseases.length})</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div role="status" className="p-4 rounded-xl bg-[#EAF3ED] border border-[#C5DEC9] text-[#134A2E] text-base font-semibold">
          {statusMsg}
        </div>
      )}
      {actionErr && (
        <div role="alert" className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-base font-semibold">
          {actionErr}
        </div>
      )}

      {/* Tab 1: Diagnoses */}
      {tab === 'diagnoses' && (
        <div className="bg-white border border-[#DCE4DE] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#4A5D52]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search disease, symptoms, notes, or user..."
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-[#CBD6CE] text-base text-[#14231B] focus:outline-none focus:border-[#195E3B]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label htmlFor="filter-farmer" className="text-sm font-bold text-[#14231B] whitespace-nowrap">
                  Filter Farmer:
                </label>
                <select
                  id="filter-farmer"
                  value={filterUserId}
                  onChange={(e) => setFilterUserId(e.target.value)}
                  className="px-4 py-3 rounded-xl border border-[#CBD6CE] text-base text-[#14231B] bg-white focus:outline-none focus:border-[#195E3B]"
                >
                  <option value="all">All Farmers ({allUsers.length})</option>
                  {allUsers.map((u) => (
                    <option key={u.uid} value={u.uid}>
                      {u.displayName} ({u.email})
                    </option>
                  ))}
                </select>

                {filteredDiagnoses.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (diagSelectMode) {
                        setDiagSelectMode(false);
                        setSelectedDiagKeys(new Set());
                        setConfirmBulkDiagDelete(false);
                      } else {
                        setDiagSelectMode(true);
                      }
                    }}
                    className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      diagSelectMode
                        ? 'bg-[#195E3B] border-[#195E3B] text-white'
                        : 'border-[#CBD6CE] bg-white text-[#14231B] hover:bg-[#F2F6F3]'
                    }`}
                  >
                    {diagSelectMode ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                    <span>{diagSelectMode ? 'Cancel Select' : 'Select'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Date Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EAEFEB]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#14231B]">
                  <Calendar className="w-4 h-4 text-[#195E3B]" />
                  <span>Filter Date:</span>
                </span>
                <div className="flex items-center gap-2">
                  <label htmlFor="diag-start-date" className="text-xs font-semibold text-[#4A5D52]">
                    From
                  </label>
                  <input
                    id="diag-start-date"
                    type="date"
                    value={filterStartDate}
                    onChange={(e) => setFilterStartDate(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-[#CBD6CE] text-sm text-[#14231B] bg-white focus:outline-none focus:border-[#195E3B]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="diag-end-date" className="text-xs font-semibold text-[#4A5D52]">
                    To
                  </label>
                  <input
                    id="diag-end-date"
                    type="date"
                    value={filterEndDate}
                    onChange={(e) => setFilterEndDate(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-[#CBD6CE] text-sm text-[#14231B] bg-white focus:outline-none focus:border-[#195E3B]"
                  />
                </div>
                {(filterStartDate || filterEndDate) && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilterStartDate('');
                      setFilterEndDate('');
                    }}
                    className="px-3 py-2 rounded-xl border border-[#CBD6CE] text-xs font-semibold text-[#4A5D52] hover:bg-[#F2F6F3] hover:text-[#14231B] cursor-pointer"
                  >
                    Clear Dates
                  </button>
                )}

                <div
                  className="inline-flex items-center rounded-xl border border-[#CBD6CE] bg-[#F2F6F3] p-0.5"
                  role="group"
                  aria-label="Sort diagnoses by date"
                >
                  <button
                    type="button"
                    onClick={() => setDiagSortOrder('recent')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      diagSortOrder === 'recent'
                        ? 'bg-[#195E3B] text-white'
                        : 'text-[#4A5D52] hover:text-[#14231B]'
                    }`}
                  >
                    Recent First
                  </button>
                  <button
                    type="button"
                    onClick={() => setDiagSortOrder('oldest')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      diagSortOrder === 'oldest'
                        ? 'bg-[#195E3B] text-white'
                        : 'text-[#4A5D52] hover:text-[#14231B]'
                    }`}
                  >
                    Oldest First
                  </button>
                </div>
              </div>

              {(searchTerm.trim() || filterUserId !== 'all' || filterStartDate || filterEndDate) && (
                <p className="text-xs sm:text-sm font-semibold text-[#4A5D52] font-mono-num">
                  Showing {filteredDiagnoses.length} of {allDiagnoses.length} records
                </p>
              )}
            </div>
          </div>

          {diagSelectMode && (
            <div className="p-4 rounded-xl bg-[#F4F8F5] border border-[#C5DEC9] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={toggleSelectAllFilteredDiags}
                  className="px-3.5 py-2 rounded-xl border border-[#CBD6CE] bg-white text-sm font-semibold text-[#14231B] hover:bg-[#EAF3ED] cursor-pointer"
                >
                  {allFilteredDiagsSelected
                    ? `Deselect All (${filteredDiagnoses.length})`
                    : `Select All (${filteredDiagnoses.length})`}
                </button>
                <span className="text-sm font-bold text-[#14231B] font-mono-num">
                  {selectedDiagKeys.size} selected
                </span>
                {selectedDiagKeys.size > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDiagKeys(new Set());
                      setConfirmBulkDiagDelete(false);
                    }}
                    className="text-sm font-semibold text-[#4A5D52] hover:text-[#14231B] underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              {confirmBulkDiagDelete ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-sm font-semibold text-[#991B1B]">
                    Delete {selectedDiagKeys.size} record(s)?
                  </span>
                  <button
                    type="button"
                    onClick={handleBulkDeleteDiagnoses}
                    disabled={bulkDeletingDiags}
                    className="px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {bulkDeletingDiags ? 'Deleting...' : 'Yes, Delete Selected'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmBulkDiagDelete(false)}
                    className="px-3.5 py-2 rounded-xl border border-[#CBD6CE] bg-white text-sm font-semibold text-[#14231B] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={selectedDiagKeys.size === 0}
                  onClick={() => setConfirmBulkDiagDelete(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Selected ({selectedDiagKeys.size})</span>
                </button>
              )}
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-[#4A5D52] font-semibold">Loading records...</div>
          ) : filteredDiagnoses.length === 0 ? (
            <div className="py-12 text-center text-[#4A5D52] bg-[#F9FBF9] rounded-2xl border border-dashed border-[#CBD6CE]">
              <p className="text-base font-semibold">No diagnosis records found.</p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#56695E] sm:hidden">
                ← Swipe left or right on the table to see all details →
              </p>
              <div className="w-full overflow-x-auto touch-pan-x pb-2">
                <table className="w-full min-w-[760px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#DCE4DE] text-xs font-bold text-[#4A5D52] uppercase tracking-wider whitespace-nowrap">
                    {diagSelectMode && (
                      <th className="py-3.5 pl-3 pr-2 w-10">
                        <input
                          type="checkbox"
                          checked={allFilteredDiagsSelected}
                          onChange={toggleSelectAllFilteredDiags}
                          aria-label="Select all visible diagnoses"
                          className="w-4 h-4 accent-[#195E3B] cursor-pointer rounded"
                        />
                      </th>
                    )}
                    <th className="py-3.5 px-4">Farmer</th>
                    <th className="py-3.5 px-4">Date & Age</th>
                    <th className="py-3.5 px-4">Primary Disease Match</th>
                    <th className="py-3.5 px-4">Match</th>
                    <th className="py-3.5 px-4">Symptoms</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEFEB]">
                  {filteredDiagnoses.map((rec) => {
                    const owner = userById.get(rec.userId);
                    const key = getDiagKey(rec);
                    const isChecked = selectedDiagKeys.has(key);
                    return (
                      <tr
                        key={key}
                        onClick={() => {
                          if (diagSelectMode) toggleDiagKey(key);
                        }}
                        className={`transition-colors ${
                          diagSelectMode ? 'cursor-pointer' : ''
                        } ${isChecked ? 'bg-[#EAF3ED]/60' : 'hover:bg-[#F8FBF9]'}`}
                      >
                        {diagSelectMode && (
                          <td
                            className="py-4 pl-3 pr-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleDiagKey(key)}
                              aria-label={`Select diagnosis ${rec.primaryDisease} for ${owner?.displayName || 'Unknown Farmer'}`}
                              className="w-4 h-4 accent-[#195E3B] cursor-pointer rounded"
                            />
                          </td>
                        )}
                        <td className="py-4 px-4">
                          <p className="font-bold text-[#14231B]">{owner?.displayName || 'Unknown Farmer'}</p>
                          <p className="text-xs text-[#4A5D52]">{owner?.email || rec.userId}</p>
                        </td>
                        <td className="py-4 px-4">
                          <p className="text-sm font-medium text-[#14231B]">
                            {rec.createdAt ? new Date(rec.createdAt).toLocaleDateString() : 'N/A'}
                          </p>
                          <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[#EAF3ED] text-[#195E3B] text-xs font-bold uppercase">
                            {rec.ageGroup}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-bold text-[#195E3B]">
                          {rec.primaryDisease}
                        </td>
                        <td className="py-4 px-4 font-mono-num font-bold text-[#14231B]">
                          {getRecordMatchPercent(
                            rec.ageGroup,
                            rec.selectedSymptoms,
                            rec.primaryDisease,
                            rec.certaintyFactor
                          )}
                          %
                        </td>
                        <td className="py-4 px-4 text-sm text-[#4A5D52]">
                          {rec.selectedSymptoms.length} symptoms matched
                        </td>
                        <td
                          className="py-4 px-4 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedRecord(rec)}
                            className="px-4 py-2 rounded-xl bg-[#EAF3ED] hover:bg-[#D5EADB] text-[#195E3B] text-sm font-semibold cursor-pointer"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Users */}
      {tab === 'users' && (
        <div className="bg-white border border-[#DCE4DE] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#4A5D52]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search user name or email..."
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-[#CBD6CE] text-base text-[#14231B] focus:outline-none focus:border-[#195E3B]"
              />
            </div>

            {selectableUsers.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (userSelectMode) {
                    setUserSelectMode(false);
                    setSelectedUserIds(new Set());
                    setConfirmBulkUserDelete(false);
                  } else {
                    setUserSelectMode(true);
                  }
                }}
                className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto ${
                  userSelectMode
                    ? 'bg-[#195E3B] border-[#195E3B] text-white'
                    : 'border-[#CBD6CE] bg-white text-[#14231B] hover:bg-[#F2F6F3]'
                }`}
              >
                {userSelectMode ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                <span>{userSelectMode ? 'Cancel Select' : 'Select'}</span>
              </button>
            )}
          </div>

          {userSelectMode && (
            <div className="p-4 rounded-xl bg-[#F4F8F5] border border-[#C5DEC9] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={toggleSelectAllUsers}
                  className="px-3.5 py-2 rounded-xl border border-[#CBD6CE] bg-white text-sm font-semibold text-[#14231B] hover:bg-[#EAF3ED] cursor-pointer"
                >
                  {allSelectableUsersSelected
                    ? `Deselect All (${selectableUsers.length})`
                    : `Select All (${selectableUsers.length})`}
                </button>
                <span className="text-sm font-bold text-[#14231B] font-mono-num">
                  {selectedUserIds.size} selected
                </span>
              </div>

              {confirmBulkUserDelete ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-sm font-semibold text-[#991B1B]">
                    Delete {selectedUserIds.size} user(s) and all their diagnoses?
                  </span>
                  <button
                    type="button"
                    onClick={handleBulkDeleteUsers}
                    disabled={bulkDeletingUsers}
                    className="px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {bulkDeletingUsers ? 'Deleting...' : 'Yes, Delete Selected'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmBulkUserDelete(false)}
                    className="px-3.5 py-2 rounded-xl border border-[#CBD6CE] bg-white text-sm font-semibold text-[#14231B] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={selectedUserIds.size === 0}
                  onClick={() => setConfirmBulkUserDelete(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Selected ({selectedUserIds.size})</span>
                </button>
              )}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCE4DE] text-xs font-bold text-[#4A5D52] uppercase tracking-wider">
                  {userSelectMode && (
                    <th className="py-3.5 pl-3 pr-2 w-10">
                      <input
                        type="checkbox"
                        checked={allSelectableUsersSelected}
                        onChange={toggleSelectAllUsers}
                        aria-label="Select all deletable users"
                        className="w-4 h-4 accent-[#195E3B] cursor-pointer rounded"
                      />
                    </th>
                  )}
                  <th className="py-3.5 px-4">Farmer Name</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Saved Diagnoses</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEFEB]">
                {filteredUsers.map((user) => {
                  const isAdm = adminUidSet.has(user.uid) || isPrimaryAdminEmail(user.email);
                  const canSelectUser =
                    user.uid !== currentAdminUid && !isPrimaryAdminEmail(user.email);
                  const isChecked = selectedUserIds.has(user.uid);
                  const count = diagnosisCountByUser.get(user.uid) || 0;
                  return (
                    <tr
                      key={user.uid}
                      onClick={() => {
                        if (userSelectMode && canSelectUser) toggleUserSelection(user.uid);
                      }}
                      className={`transition-colors ${
                        userSelectMode && canSelectUser ? 'cursor-pointer' : ''
                      } ${isChecked ? 'bg-[#EAF3ED]/60' : 'hover:bg-[#F8FBF9]'}`}
                    >
                      {userSelectMode && (
                        <td
                          className="py-4 pl-3 pr-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {canSelectUser ? (
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleUserSelection(user.uid)}
                              aria-label={`Select user ${user.displayName}`}
                              className="w-4 h-4 accent-[#195E3B] cursor-pointer rounded"
                            />
                          ) : null}
                        </td>
                      )}
                      <td className="py-4 px-4 font-bold text-[#14231B]">{user.displayName}</td>
                      <td className="py-4 px-4 text-[#4A5D52]">
                        {user.email || <span className="italic text-[#6E8075]">No email provided</span>}
                      </td>
                      <td className="py-4 px-4 font-mono-num font-semibold text-[#14231B]">{count}</td>
                      <td className="py-4 px-4">
                        {isAdm ? (
                          <span className="px-3 py-1 rounded-full bg-[#EAF3ED] text-[#195E3B] text-xs font-bold">
                            Administrator
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full bg-[#F2F6F3] text-[#4A5D52] text-xs font-medium">
                            Farmer
                          </span>
                        )}
                      </td>
                      <td
                        className="py-4 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {!isAdm && (
                          <button
                            type="button"
                            onClick={async () => {
                              setActionErr(null);
                              try {
                                await grantAdminToUser(currentAdminUid, user);
                                showTempStatus(`Granted admin access to ${user.displayName}.`);
                              } catch (err) {
                                setActionErr(
                                  err instanceof Error ? err.message : 'Could not grant admin access.'
                                );
                              }
                            }}
                            className="px-4 py-2 rounded-xl bg-[#195E3B] hover:bg-[#134A2E] text-white text-sm font-semibold cursor-pointer"
                          >
                            Make Admin
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Admins */}
      {tab === 'admins' && (
        <div className="bg-white border border-[#DCE4DE] rounded-2xl p-6 sm:p-8 space-y-8">
          <div>
            <h2 className="text-xl font-bold text-[#14231B] mb-2">Grant Admin Access</h2>
            <p className="text-sm sm:text-base text-[#4A5D52] mb-4">
              Enter a farmer&apos;s email address to grant them administrator privileges.
            </p>

            <form onSubmit={handleAddAdminSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                required
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                placeholder="farmer@example.com"
                className="flex-1 px-4 py-3 rounded-xl border border-[#CBD6CE] text-base text-[#14231B] focus:outline-none focus:border-[#195E3B]"
              />
              <button
                type="submit"
                disabled={addingAdmin}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#195E3B] hover:bg-[#134A2E] text-white text-base font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                <UserPlus className="w-5 h-5" />
                <span>{addingAdmin ? 'Processing...' : 'Add Administrator'}</span>
              </button>
            </form>

            {adminMsg && (
              <p className="mt-3 text-sm font-semibold text-[#195E3B]">{adminMsg}</p>
            )}
            {adminErr && (
              <p className="mt-3 text-sm font-semibold text-[#991B1B]">{adminErr}</p>
            )}
          </div>

          <div className="pt-6 border-t border-[#E6ECE7] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-[#14231B]">Current Administrators</h2>
              {revocableAdmins.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (adminSelectMode) {
                      setAdminSelectMode(false);
                      setSelectedAdminUids(new Set());
                      setConfirmBulkAdminRevoke(false);
                    } else {
                      setAdminSelectMode(true);
                    }
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    adminSelectMode
                      ? 'bg-[#195E3B] border-[#195E3B] text-white'
                      : 'border-[#CBD6CE] bg-white text-[#14231B] hover:bg-[#F2F6F3]'
                  }`}
                >
                  {adminSelectMode ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                  <span>{adminSelectMode ? 'Cancel Select' : 'Select'}</span>
                </button>
              )}
            </div>

            {adminSelectMode && (
              <div className="p-4 rounded-xl bg-[#F4F8F5] border border-[#C5DEC9] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={toggleSelectAllAdmins}
                    className="px-3.5 py-2 rounded-xl border border-[#CBD6CE] bg-white text-sm font-semibold text-[#14231B] hover:bg-[#EAF3ED] cursor-pointer"
                  >
                    {allRevocableAdminsSelected
                      ? `Deselect All (${revocableAdmins.length})`
                      : `Select All (${revocableAdmins.length})`}
                  </button>
                  <span className="text-sm font-bold text-[#14231B] font-mono-num">
                    {selectedAdminUids.size} selected
                  </span>
                </div>

                {confirmBulkAdminRevoke ? (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-sm font-semibold text-[#991B1B]">
                      Revoke {selectedAdminUids.size} admin(s)?
                    </span>
                    <button
                      type="button"
                      onClick={handleBulkRevokeAdmins}
                      disabled={bulkRevokingAdmins}
                      className="px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                    >
                      {bulkRevokingAdmins ? 'Revoking...' : 'Yes, Revoke Selected'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmBulkAdminRevoke(false)}
                      className="px-3.5 py-2 rounded-xl border border-[#CBD6CE] bg-white text-sm font-semibold text-[#14231B] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={selectedAdminUids.size === 0}
                    onClick={() => setConfirmBulkAdminRevoke(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Revoke Selected ({selectedAdminUids.size})</span>
                  </button>
                )}
              </div>
            )}

            <div className="space-y-3">
              {admins.map((admin) => {
                const isPrimary = isPrimaryAdminEmail(admin.email);
                const canRevoke = !isPrimary && admin.uid !== currentAdminUid;
                const isChecked = selectedAdminUids.has(admin.uid);
                return (
                  <div
                    key={admin.uid}
                    onClick={() => {
                      if (adminSelectMode && canRevoke) toggleAdminSelection(admin.uid);
                    }}
                    className={`p-4 rounded-xl border flex items-center justify-between gap-4 transition-colors ${
                      adminSelectMode && canRevoke ? 'cursor-pointer' : ''
                    } ${
                      isChecked
                        ? 'bg-[#EAF3ED]/60 border-[#195E3B]'
                        : 'bg-[#F8FBF9] border-[#DCE4DE]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {adminSelectMode && canRevoke && (
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleAdminSelection(admin.uid)}
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Select admin ${admin.email}`}
                          className="w-4 h-4 accent-[#195E3B] cursor-pointer rounded shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="font-bold text-[#14231B]">{admin.displayName}</p>
                        <p className="text-sm text-[#4A5D52] truncate">{admin.email}</p>
                      </div>
                    </div>
                    {isPrimary ? (
                      <span className="px-3 py-1 rounded-full bg-[#EAF3ED] text-[#195E3B] text-xs font-bold shrink-0">
                        Primary Admin
                      </span>
                    ) : canRevoke ? (
                      <button
                        type="button"
                        onClick={async (e) => {
                          e.stopPropagation();
                          setActionErr(null);
                          try {
                            await revokeAdminAccess(admin.uid);
                            showTempStatus(`Revoked admin access for ${admin.email}.`);
                          } catch (err) {
                            setActionErr(
                              err instanceof Error ? err.message : 'Could not revoke admin access.'
                            );
                          }
                        }}
                        className="px-3.5 py-2 rounded-xl border border-[#CBD6CE] text-sm font-semibold text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer shrink-0"
                      >
                        Revoke
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-[#4A5D52] shrink-0">You</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {adminInvites.length > 0 && (
            <div className="pt-6 border-t border-[#E6ECE7] space-y-3">
              <h2 className="text-xl font-bold text-[#14231B]">Pending Admin Invites</h2>
              <div className="space-y-2.5">
                {adminInvites.map((inv) => (
                  <div
                    key={inv.id}
                    className="p-4 rounded-xl bg-[#F8FBF9] border border-[#DCE4DE] flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-[#14231B]">{inv.email}</p>
                      <p className="text-xs text-[#4A5D52]">Waiting for first sign-in</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        setActionErr(null);
                        try {
                          await removeAdminInvite(inv.id);
                          showTempStatus(`Removed invite for ${inv.email}.`);
                        } catch (err) {
                          setActionErr(
                            err instanceof Error ? err.message : 'Could not remove invite.'
                          );
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl border border-[#CBD6CE] text-sm font-semibold text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Diseases & Care Management (Add, Edit, Delete) */}
      {tab === 'diseases' && (
        <div className="bg-white border border-[#DCE4DE] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#14231B]">Manage Diseases & Symptoms</h2>
              <p className="text-sm sm:text-base text-[#4A5D52]">
                Add new disease guidelines or edit existing disease summaries and care instructions.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {customDiseases.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (diseaseSelectMode) {
                      setDiseaseSelectMode(false);
                      setSelectedDiseaseIds(new Set());
                      setConfirmBulkDiseaseDelete(false);
                    } else {
                      setDiseaseSelectMode(true);
                    }
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl border text-sm sm:text-base font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    diseaseSelectMode
                      ? 'bg-[#195E3B] border-[#195E3B] text-white'
                      : 'border-[#CBD6CE] bg-white text-[#14231B] hover:bg-[#F2F6F3]'
                  }`}
                >
                  {diseaseSelectMode ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                  <span>{diseaseSelectMode ? 'Cancel Select' : 'Select'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsNewDisease(true);
                  setEditingDisease({
                    id: `disease_${Date.now()}`,
                    name: '',
                    causeType: 'Viral',
                    summary: '',
                    image: '/src/assets/images/disease_flock_coop_1795249935595.jpg',
                    affectedAges: 'All ages',
                    actions: ['Isolate affected birds', 'Maintain clean biosecurity'],
                    symptoms: [],
                    symptomImages: {},
                  });
                  resetDiseaseModalExtras(false);
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#195E3B] hover:bg-[#134A2E] text-white text-base font-semibold cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-5 h-5" />
                <span>Add New Disease</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#4A5D52]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search disease name, symptoms, or care steps..."
                aria-label="Search diseases and care"
                className="w-full pl-12 pr-10 py-3 rounded-xl border border-[#CBD6CE] text-base text-[#14231B] focus:outline-none focus:border-[#195E3B]"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear disease search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#4A5D52] hover:text-[#14231B] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            {searchTerm.trim() && (
              <p className="text-xs sm:text-sm font-semibold text-[#4A5D52] font-mono-num">
                Showing {filteredDiseases.length} of {customDiseases.length} diseases
              </p>
            )}
          </div>

          {diseaseSelectMode && (
            <div className="p-4 rounded-xl bg-[#F4F8F5] border border-[#C5DEC9] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={toggleSelectAllDiseases}
                  className="px-3.5 py-2 rounded-xl border border-[#CBD6CE] bg-white text-sm font-semibold text-[#14231B] hover:bg-[#EAF3ED] cursor-pointer"
                >
                  {allDiseasesSelected
                    ? `Deselect All (${filteredDiseases.length})`
                    : `Select All (${filteredDiseases.length})`}
                </button>
                <span className="text-sm font-bold text-[#14231B] font-mono-num">
                  {selectedDiseaseIds.size} selected
                </span>
              </div>

              {confirmBulkDiseaseDelete ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-sm font-semibold text-[#991B1B]">
                    Delete {selectedDiseaseIds.size} disease(s)?
                  </span>
                  <button
                    type="button"
                    onClick={handleBulkDeleteDiseases}
                    disabled={bulkDeletingDiseases}
                    className="px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {bulkDeletingDiseases ? 'Deleting...' : 'Yes, Delete Selected'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmBulkDiseaseDelete(false)}
                    className="px-3.5 py-2 rounded-xl border border-[#CBD6CE] bg-white text-sm font-semibold text-[#14231B] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={selectedDiseaseIds.size === 0}
                  onClick={() => setConfirmBulkDiseaseDelete(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Selected ({selectedDiseaseIds.size})</span>
                </button>
              )}
            </div>
          )}

          {filteredDiseases.length === 0 ? (
            <div className="py-12 text-center text-[#4A5D52] bg-[#F9FBF9] rounded-2xl border border-dashed border-[#CBD6CE]">
              <p className="text-base font-semibold">No diseases matched "{searchTerm}".</p>
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredDiseases.map((d) => {
              const isChecked = selectedDiseaseIds.has(d.id);
              return (
                <div
                  key={d.id}
                  onClick={() => {
                    if (diseaseSelectMode) toggleDiseaseSelection(d.id);
                  }}
                  className={`p-6 rounded-2xl border space-y-4 flex flex-col justify-between transition-colors ${
                    diseaseSelectMode ? 'cursor-pointer' : ''
                  } ${
                    isChecked
                      ? 'bg-[#EAF3ED]/60 border-[#195E3B]'
                      : 'bg-[#F9FBF9] border-[#DCE4DE]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="flex items-center gap-3 min-w-0">
                        {diseaseSelectMode && (
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleDiseaseSelection(d.id)}
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Select disease ${d.name}`}
                            className="w-4 h-4 accent-[#195E3B] cursor-pointer rounded shrink-0"
                          />
                        )}
                        <h3 className="text-lg font-bold text-[#14231B]">{d.name}</h3>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#EAF3ED] text-[#195E3B] text-xs font-bold uppercase shrink-0">
                        {d.causeType}
                      </span>
                    </div>
                    <p className="text-sm text-[#4A5D52] mb-3">{d.summary}</p>
                    <p className="text-xs font-semibold text-[#195E3B] mb-2">
                      Affected: {d.affectedAges} · {resolveDiseaseSymptoms(d).length} warning signs
                    </p>
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-[#14231B]">Care Actions:</p>
                      <ul className="list-disc list-inside text-xs text-[#4A5D52] space-y-0.5">
                        {d.actions.slice(0, 3).map((a, i) => (
                          <li key={i} className="truncate">{a}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-3 pt-4 border-t border-[#E2EBE5]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewDisease(false);
                        setEditingDisease({
                          ...d,
                          actions: [...d.actions],
                          symptoms: Array.isArray(d.symptoms)
                            ? [...d.symptoms]
                            : getDiseaseSymptoms(d.id).map((s) => s.id),
                          symptomImages: d.symptomImages ? { ...d.symptomImages } : {},
                        });
                        resetDiseaseModalExtras(!isPresetAge(d.affectedAges));
                      }}
                      className="flex-1 py-2 rounded-xl border border-[#CBD6CE] text-sm font-semibold text-[#14231B] hover:bg-white cursor-pointer"
                    >
                      Edit Disease
                    </button>
                    {confirmSingleDiseaseId === d.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDeleteDisease(d.id)}
                          className="px-3 py-2 rounded-xl bg-[#DC2626] text-white text-xs font-semibold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmSingleDiseaseId(null)}
                          className="px-2.5 py-2 rounded-xl border border-[#CBD6CE] text-xs font-semibold text-[#14231B] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmSingleDiseaseId(d.id)}
                        className="p-2 rounded-xl border border-[#FDCBCE] text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                        title="Delete Disease"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          )}
        </div>
      )}

      {/* Edit / Add Disease Modal */}
      {editingDisease && (
        <div className="fixed inset-0 z-50 bg-[#0D2E1D]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#DCE4DE] rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#DCE4DE]">
              <h2 className="text-xl font-bold text-[#14231B]">
                {isNewDisease ? 'Add New Disease' : `Edit: ${editingDisease.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingDisease(null)}
                className="p-2 rounded-xl text-[#4A5D52] hover:bg-[#F2F6F3] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDisease} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-[#14231B] mb-1.5">Disease Name</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={editingDisease.name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setEditingDisease({
                      ...editingDisease,
                      name: nextName,
                      id: isNewDisease
                        ? nextName
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, '_')
                            .replace(/^_+|_+$/g, '')
                            .slice(0, 80) || editingDisease.id
                        : editingDisease.id,
                    });
                  }}
                  className="w-full px-4 py-3 rounded-xl border border-[#CBD6CE] text-base text-[#14231B] focus:outline-none focus:border-[#195E3B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-[#14231B] mb-1.5">Cause Type</label>
                  <select
                    value={editingDisease.causeType}
                    onChange={(e) =>
                      setEditingDisease({
                        ...editingDisease,
                        causeType: e.target.value as 'Viral' | 'Bacterial' | 'Parasitic',
                      })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-[#CBD6CE] text-base text-[#14231B] bg-white focus:outline-none focus:border-[#195E3B]"
                  >
                    <option value="Viral">Viral</option>
                    <option value="Bacterial">Bacterial</option>
                    <option value="Parasitic">Parasitic</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="disease-affected-ages" className="block text-sm font-bold text-[#14231B] mb-1.5">
                    Affected Chicken Age
                  </label>
                  <select
                    id="disease-affected-ages"
                    value={
                      customAgeMode || !isPresetAge(editingDisease.affectedAges)
                        ? '__custom__'
                        : editingDisease.affectedAges
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '__custom__') {
                        setCustomAgeMode(true);
                      } else {
                        setCustomAgeMode(false);
                        setEditingDisease({ ...editingDisease, affectedAges: val });
                      }
                    }}
                    className="w-full px-4 py-3 rounded-xl border border-[#CBD6CE] text-base text-[#14231B] bg-white focus:outline-none focus:border-[#195E3B]"
                  >
                    {AFFECTED_AGE_PRESETS.map((ageOption) => (
                      <option key={ageOption} value={ageOption}>
                        {ageOption}
                      </option>
                    ))}
                    <option value="__custom__">Custom age note...</option>
                  </select>
                  {(customAgeMode || !isPresetAge(editingDisease.affectedAges)) && (
                    <input
                      type="text"
                      required
                      maxLength={150}
                      value={editingDisease.affectedAges}
                      onChange={(e) =>
                        setEditingDisease({ ...editingDisease, affectedAges: e.target.value })
                      }
                      placeholder="Enter custom affected age group..."
                      aria-label="Custom affected chicken age"
                      className="mt-2 w-full px-4 py-2.5 rounded-xl border border-[#CBD6CE] text-sm sm:text-base text-[#14231B] focus:outline-none focus:border-[#195E3B]"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-[#14231B] mb-1.5">Summary</label>
                <textarea
                  required
                  rows={3}
                  maxLength={500}
                  value={editingDisease.summary}
                  onChange={(e) =>
                    setEditingDisease({ ...editingDisease, summary: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-[#CBD6CE] text-base text-[#14231B] focus:outline-none focus:border-[#195E3B]"
                />
              </div>

              {/* Disease Cover Picture */}
              <div className="pt-2 border-t border-[#EAEFEB] space-y-2.5">
                <label className="block text-sm font-bold text-[#14231B]">
                  Disease Photo
                </label>
                <div className="p-3 rounded-xl bg-[#F7FAF8] border border-[#DCE4DE] flex flex-wrap items-center gap-4">
                  <img
                    src={
                      editingDisease.image ||
                      '/src/assets/images/disease_flock_coop_1795249935595.jpg'
                    }
                    alt={editingDisease.name || 'Disease preview'}
                    className="w-24 h-18 rounded-xl object-cover border border-[#CBD6CE] bg-white shrink-0"
                  />
                  <div className="flex flex-wrap items-center gap-2.5">
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#CBD6CE] bg-white hover:bg-[#EAF3ED] text-xs sm:text-sm font-semibold text-[#195E3B] cursor-pointer">
                      <ImagePlus className="w-4 h-4" />
                      <span>Upload Disease Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          void handleDiseaseFilePick(file);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {editingDisease.image &&
                      editingDisease.image !==
                        '/src/assets/images/disease_flock_coop_1795249935595.jpg' && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditingDisease({
                              ...editingDisease,
                              image: '/src/assets/images/disease_flock_coop_1795249935595.jpg',
                            })
                          }
                          className="px-3 py-2 rounded-xl border border-[#CBD6CE] bg-white text-xs font-semibold text-[#4A5D52] hover:text-[#14231B] cursor-pointer"
                        >
                          Use Default Photo
                        </button>
                      )}
                  </div>
                </div>
                {diseaseImgErr && (
                  <p className="text-xs font-semibold text-[#991B1B]">{diseaseImgErr}</p>
                )}
              </div>

              {/* Warning Signs / Symptoms Editor */}
              <div className="pt-2 border-t border-[#EAEFEB] space-y-3">
                <div>
                  <label className="block text-sm font-bold text-[#14231B]">
                    Common Warning Signs / Symptoms ({(editingDisease.symptoms || []).length})
                  </label>
                  <p className="text-xs text-[#4A5D52]">
                    Changes here appear on the Disease Information page. You can add existing visual signs, add custom signs, or edit existing ones.
                  </p>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {(editingDisease.symptoms || []).length === 0 ? (
                    <p className="text-xs text-[#56695E] p-3 rounded-xl bg-[#F7FAF8] border border-dashed border-[#CBD6CE]">
                      No symptoms listed yet. Add from the list below or type a custom symptom.
                    </p>
                  ) : (
                    (editingDisease.symptoms || []).map((entry, idx) => {
                      const std = SYMPTOM_BY_ID[entry];
                      const isEditingThis = editingSymptomIdx === idx;
                      const entryImage = editingDisease.symptomImages?.[entry];
                      return (
                        <div
                          key={`${entry}-${idx}`}
                          className="p-2.5 rounded-xl bg-[#F7FAF8] border border-[#DCE4DE] space-y-2"
                        >
                          {isEditingThis ? (
                            <div className="space-y-2.5">
                              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                                <input
                                  type="text"
                                  value={editingSymptomDraft}
                                  onChange={(e) => setEditingSymptomDraft(e.target.value)}
                                  placeholder="Symptom name"
                                  aria-label="Edit symptom name"
                                  className="sm:col-span-5 px-3 py-2 rounded-lg border border-[#CBD6CE] text-sm text-[#14231B] bg-white focus:outline-none focus:border-[#195E3B]"
                                />
                                <input
                                  type="text"
                                  value={editingSymptomDescDraft}
                                  onChange={(e) => setEditingSymptomDescDraft(e.target.value)}
                                  placeholder="Short description (optional)"
                                  aria-label="Edit symptom description"
                                  className="sm:col-span-7 px-3 py-2 rounded-lg border border-[#CBD6CE] text-sm text-[#14231B] bg-white focus:outline-none focus:border-[#195E3B]"
                                />
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-2.5">
                                <div className="flex flex-wrap items-center gap-2.5">
                                  {editingSymptomImageDraft && (
                                    <img
                                      src={editingSymptomImageDraft}
                                      alt="Symptom preview"
                                      className="w-10 h-10 rounded-lg object-cover border border-[#CBD6CE]"
                                    />
                                  )}
                                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CBD6CE] bg-white text-xs font-semibold text-[#195E3B] hover:bg-[#EAF3ED] cursor-pointer">
                                    <ImagePlus className="w-3.5 h-3.5" />
                                    <span>{editingSymptomImageDraft ? 'Change Photo' : 'Upload Photo'}</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="sr-only"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        void handleSymptomFilePick(file, setEditingSymptomImageDraft);
                                        e.target.value = '';
                                      }}
                                    />
                                  </label>
                                  {editingSymptomImageDraft && (
                                    <button
                                      type="button"
                                      onClick={() => setEditingSymptomImageDraft('')}
                                      className="text-xs font-semibold text-[#991B1B] hover:underline cursor-pointer"
                                    >
                                      Remove Photo
                                    </button>
                                  )}
                                </div>

                                <div className="flex gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const cleanLabel = editingSymptomDraft.trim();
                                      if (!cleanLabel) return;
                                      const cleanDesc = editingSymptomDescDraft.trim();
                                      const nextEntry =
                                        std &&
                                        cleanLabel === std.label &&
                                        cleanDesc === std.plainDescription
                                          ? entry
                                          : cleanDesc
                                            ? `${cleanLabel} — ${cleanDesc}`
                                            : cleanLabel;
                                      const next = [...(editingDisease.symptoms || [])];
                                      next[idx] = nextEntry;
                                      const nextImages = { ...(editingDisease.symptomImages || {}) };
                                      delete nextImages[entry];
                                      if (editingSymptomImageDraft) {
                                        nextImages[nextEntry] = editingSymptomImageDraft;
                                      }
                                      setEditingDisease({
                                        ...editingDisease,
                                        symptoms: next,
                                        symptomImages: nextImages,
                                      });
                                      setEditingSymptomIdx(null);
                                      setEditingSymptomDraft('');
                                      setEditingSymptomDescDraft('');
                                      setEditingSymptomImageDraft('');
                                      setSymptomImgErr(null);
                                    }}
                                    className="px-3 py-1.5 rounded-lg bg-[#195E3B] text-white text-xs font-semibold cursor-pointer"
                                  >
                                    Update
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingSymptomIdx(null);
                                      setEditingSymptomDraft('');
                                      setEditingSymptomDescDraft('');
                                      setEditingSymptomImageDraft('');
                                      setSymptomImgErr(null);
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg border border-[#CBD6CE] bg-white text-xs font-semibold text-[#14231B] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                              {symptomImgErr && (
                                <p className="text-xs font-semibold text-[#991B1B]">{symptomImgErr}</p>
                              )}
                            </div>
                          ) : (
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-3 min-w-0">
                                <SymptomIllustration
                                  id={entry}
                                  imageSrc={entryImage}
                                  className="w-11 h-11"
                                />
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[#14231B]">
                                    {std ? std.label : entry.split(' — ')[0]}
                                  </p>
                                  <p className="text-xs text-[#4A5D52]">
                                    {std
                                      ? std.plainDescription
                                      : entry.split(' — ').slice(1).join(' — ') || 'Custom symptom'}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingSymptomIdx(idx);
                                    setEditingSymptomDraft(
                                      std ? std.label : entry.split(' — ')[0]
                                    );
                                    setEditingSymptomDescDraft(
                                      std
                                        ? std.plainDescription
                                        : entry.split(' — ').slice(1).join(' — ')
                                    );
                                    setEditingSymptomImageDraft(entryImage || '');
                                    setSymptomImgErr(null);
                                  }}
                                  className="text-xs font-semibold text-[#195E3B] hover:underline cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextImages = { ...(editingDisease.symptomImages || {}) };
                                    delete nextImages[entry];
                                    setEditingDisease({
                                      ...editingDisease,
                                      symptoms: (editingDisease.symptoms || []).filter((_, i) => i !== idx),
                                      symptomImages: nextImages,
                                    });
                                    if (editingSymptomIdx === idx) {
                                      setEditingSymptomIdx(null);
                                      setEditingSymptomDraft('');
                                      setEditingSymptomDescDraft('');
                                      setEditingSymptomImageDraft('');
                                    }
                                  }}
                                  className="text-xs font-semibold text-[#991B1B] hover:underline cursor-pointer"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Add existing symptom from catalog */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={selectedStandardSymptomId}
                    onChange={(e) => setSelectedStandardSymptomId(e.target.value)}
                    aria-label="Choose a standard symptom"
                    className="flex-1 px-3 py-2.5 rounded-xl border border-[#CBD6CE] text-sm text-[#14231B] bg-white focus:outline-none focus:border-[#195E3B]"
                  >
                    <option value="">Select existing symptom with picture...</option>
                    {SYMPTOMS.filter((s) => !(editingDisease.symptoms || []).includes(s.id)).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!selectedStandardSymptomId}
                    onClick={() => {
                      if (!selectedStandardSymptomId) return;
                      const current = editingDisease.symptoms || [];
                      if (!current.includes(selectedStandardSymptomId)) {
                        setEditingDisease({
                          ...editingDisease,
                          symptoms: [...current, selectedStandardSymptomId],
                        });
                      }
                      setSelectedStandardSymptomId('');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#EAF3ED] hover:bg-[#D5EADB] disabled:opacity-45 text-[#195E3B] text-sm font-semibold cursor-pointer shrink-0"
                  >
                    Add Sign
                  </button>
                </div>

                {/* Add custom symptom with optional uploaded photo */}
                <div className="p-3 rounded-xl bg-[#F7FAF8] border border-[#DCE4DE] space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={customSymptomLabel}
                      onChange={(e) => setCustomSymptomLabel(e.target.value)}
                      placeholder="Or type custom symptom..."
                      className="sm:col-span-5 px-3 py-2.5 rounded-xl border border-[#CBD6CE] bg-white text-sm text-[#14231B] focus:outline-none focus:border-[#195E3B]"
                    />
                    <input
                      type="text"
                      value={customSymptomDesc}
                      onChange={(e) => setCustomSymptomDesc(e.target.value)}
                      placeholder="Short description (optional)"
                      className="sm:col-span-5 px-3 py-2.5 rounded-xl border border-[#CBD6CE] bg-white text-sm text-[#14231B] focus:outline-none focus:border-[#195E3B]"
                    />
                    <button
                      type="button"
                      disabled={!customSymptomLabel.trim()}
                      onClick={() => {
                        const label = customSymptomLabel.trim();
                        if (!label) return;
                        const desc = customSymptomDesc.trim();
                        const formatted = desc ? `${label} — ${desc}` : label;
                        const nextImages = { ...(editingDisease.symptomImages || {}) };
                        if (customSymptomImage) {
                          nextImages[formatted] = customSymptomImage;
                        }
                        setEditingDisease({
                          ...editingDisease,
                          symptoms: [...(editingDisease.symptoms || []), formatted],
                          symptomImages: nextImages,
                        });
                        setCustomSymptomLabel('');
                        setCustomSymptomDesc('');
                        setCustomSymptomImage('');
                        setSymptomImgErr(null);
                      }}
                      className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-[#195E3B] disabled:opacity-45 text-white text-sm font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#CBD6CE] bg-white hover:bg-[#EAF3ED] text-xs font-semibold text-[#195E3B] cursor-pointer">
                      <ImagePlus className="w-4 h-4" />
                      <span>{customSymptomImage ? 'Change Symptom Photo' : 'Upload Symptom Photo (Optional)'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          void handleSymptomFilePick(file, setCustomSymptomImage);
                          e.target.value = '';
                        }}
                      />
                    </label>

                    {customSymptomImage && (
                      <div className="inline-flex items-center gap-2 p-1 pr-2 rounded-xl bg-white border border-[#DCE4DE]">
                        <img
                          src={customSymptomImage}
                          alt="Uploaded custom symptom preview"
                          className="w-9 h-9 rounded-lg object-cover"
                        />
                        <span className="text-xs font-medium text-[#195E3B]">Photo ready</span>
                        <button
                          type="button"
                          onClick={() => setCustomSymptomImage('')}
                          aria-label="Remove uploaded symptom photo"
                          className="p-1 text-[#991B1B] hover:bg-[#FEF2F2] rounded-md cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {symptomImgErr && (
                    <p className="text-xs font-semibold text-[#991B1B]">{symptomImgErr}</p>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-[#EAEFEB]">
                <label className="block text-sm font-bold text-[#14231B] mb-1.5">Recommended Actions (Care Steps)</label>
                <div className="space-y-2 mb-3">
                  {editingDisease.actions.map((act, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#F7FAF8] border border-[#DCE4DE]">
                      <span className="text-sm text-[#14231B]">{idx + 1}. {act}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingDisease({
                            ...editingDisease,
                            actions: editingDisease.actions.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-xs font-semibold text-[#991B1B] hover:underline cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={actionInput}
                    onChange={(e) => setActionInput(e.target.value)}
                    placeholder="Add a care action step..."
                    className="flex-1 px-4 py-2.5 rounded-xl border border-[#CBD6CE] text-sm text-[#14231B] focus:outline-none focus:border-[#195E3B]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!actionInput.trim()) return;
                      setEditingDisease({
                        ...editingDisease,
                        actions: [...editingDisease.actions, actionInput.trim()],
                      });
                      setActionInput('');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#195E3B] text-white text-sm font-semibold cursor-pointer"
                  >
                    Add Step
                  </button>
                </div>
              </div>

              {actionErr && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm font-semibold"
                >
                  {actionErr}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#DCE4DE]">
                <button
                  type="button"
                  onClick={() => {
                    setEditingDisease(null);
                    resetDiseaseModalExtras();
                  }}
                  className="px-5 py-2.5 rounded-xl border border-[#CBD6CE] text-base font-semibold text-[#14231B] hover:bg-[#F3F7F4] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#195E3B] hover:bg-[#134A2E] text-white text-base font-semibold cursor-pointer"
                >
                  Save Disease Guidelines
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Diagnosis Details Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 bg-[#0D2E1D]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#DCE4DE] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 sm:p-8 border-b border-[#DCE4DE] flex items-center justify-between">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-[#EAF3ED] text-[#195E3B] text-xs font-bold uppercase tracking-wider mb-1">
                  {selectedRecord.ageGroup} Flock
                </span>
                <h2 className="text-2xl font-bold text-[#14231B]">
                  {selectedRecord.primaryDisease}
                </h2>
                <p className="text-sm text-[#4A5D52] mt-0.5">
                  Symptom Match:{' '}
                  <strong className="font-mono-num text-[#195E3B]">
                    {getRecordMatchPercent(
                      selectedRecord.ageGroup,
                      selectedRecord.selectedSymptoms,
                      selectedRecord.primaryDisease,
                      selectedRecord.certaintyFactor
                    )}
                    %
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="p-2 rounded-xl text-[#4A5D52] hover:bg-[#F2F6F3] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <h3 className="text-sm font-bold text-[#14231B] uppercase tracking-wider mb-3">
                  Observed Symptoms ({selectedRecord.selectedSymptoms.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedRecord.selectedSymptoms.map((id) => {
                    const sym = SYMPTOM_BY_ID[id];
                    return (
                      <div
                        key={id}
                        className="p-3 rounded-xl bg-[#F7FAF8] border border-[#DCE4DE] flex items-center gap-3"
                      >
                        <SymptomIllustration id={id} className="w-12 h-12" />
                        <span className="text-sm sm:text-base font-semibold text-[#14231B]">
                          {sym ? sym.label : id}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {selectedRecord.notes && (
                <div className="p-4 rounded-xl bg-[#F8FAF8] border border-[#DCE4DE]">
                  <p className="text-sm font-bold text-[#14231B] mb-1">Farmer Note</p>
                  <p className="text-base text-[#23372C]">{selectedRecord.notes}</p>
                </div>
              )}

              {matchedDiseaseInfo && (
                <div className="p-4 rounded-xl bg-[#EEF6F0] border border-[#C5DEC9]">
                  <p className="text-sm font-bold text-[#14231B] mb-2">
                    Recommended Actions
                  </p>
                  <ul className="space-y-1.5 text-sm sm:text-base text-[#1E3327]">
                    {matchedDiseaseInfo.actions.map((a, i) => (
                      <li key={i}>
                        {i + 1}. {a}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-[#E6ECE7] flex flex-wrap items-center justify-between gap-3">
              {confirmDeleteId === selectedRecord.id ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-[#991B1B]">
                    Delete this record?
                  </span>
                  <button
                    type="button"
                    onClick={handleDeleteRecord}
                    disabled={deleting}
                    className="px-4 py-2 rounded-xl bg-[#DC2626] text-white text-sm font-semibold cursor-pointer"
                  >
                    {deleting ? 'Deleting...' : 'Yes, Delete'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="px-3 py-2 rounded-xl border border-[#CBD6CE] text-sm font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(selectedRecord.id)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Record</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="px-5 py-2.5 rounded-xl border border-[#CBD6CE] text-base font-semibold text-[#14231B] hover:bg-[#F3F7F4] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
