import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AdminView } from './components/AdminView';
import { DashboardView } from './components/DashboardView';
import { DiagnosisWizard } from './components/DiagnosisWizard';
import { DiseaseInfoView } from './components/DiseaseInfoView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HistoryView } from './components/HistoryView';
import { LoginScreen } from './components/LoginScreen';
import { ProfileView } from './components/ProfileView';
import { Sidebar, type AppView } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import {
  auth,
  checkIsAdmin,
  deleteOwnAccount,
  ensureUserProfile,
  signOutUser,
  subscribeAdminInvites,
  subscribeAdmins,
  subscribeAllDiagnosesAdmin,
  subscribeAllUsers,
  subscribeDiagnoses,
  updateUserDisplayName,
  updateUserLargeText,
  type AdminInviteRecord,
  type AdminRecord,
  type SavedDiagnosisRecord,
  type UserProfileData,
} from './lib/backend';

function AppContent() {
  const [authLoading, setAuthLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [userIsAdmin, setUserIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [largeText, setLargeText] = useState(false);

  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [diagnoses, setDiagnoses] = useState<SavedDiagnosisRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [selectedHistoryRecord, setSelectedHistoryRecord] =
    useState<SavedDiagnosisRecord | null>(null);

  // Admin state
  const [allUsers, setAllUsers] = useState<UserProfileData[]>([]);
  const [allDiagnosesAdmin, setAllDiagnosesAdmin] = useState<SavedDiagnosisRecord[]>([]);
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [adminInvites, setAdminInvites] = useState<AdminInviteRecord[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);

  const sessionLoadRef = useRef<{ uid: string; promise: Promise<void> } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (largeText) {
      root.classList.add('large-text');
    } else {
      root.classList.remove('large-text');
    }
  }, [largeText]);

  const loadUserSession = useCallback(async (firebaseUser: User) => {
    if (sessionLoadRef.current?.uid === firebaseUser.uid) {
      return sessionLoadRef.current.promise;
    }

    const promise = (async () => {
      try {
        const userProf = await ensureUserProfile(firebaseUser);
        const isAdm = await checkIsAdmin(firebaseUser, userProf.displayName);
        setAuthError(null);
        setProfile(userProf);
        setUserIsAdmin(isAdm);
        setLargeText(userProf.largeTextPreferred);
      } catch (err) {
        const raw = err instanceof Error ? err.message : '';
        const detail = raw.includes('permission-denied')
          ? 'permission-denied'
          : raw.includes('offline')
            ? 'client-offline'
            : '';
        setAuthError(
          detail
            ? `Could not load your account (${detail}). Please try signing in again.`
            : 'Could not load your account. Please try signing in again.'
        );
        setProfile(null);
        setUserIsAdmin(false);
      } finally {
        if (sessionLoadRef.current?.uid === firebaseUser.uid) {
          sessionLoadRef.current = null;
        }
        setAuthLoading(false);
      }
    })();

    sessionLoadRef.current = { uid: firebaseUser.uid, promise };
    return promise;
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        sessionLoadRef.current = null;
        setProfile(null);
        setUserIsAdmin(false);
        setDiagnoses([]);
        setAllUsers([]);
        setAllDiagnosesAdmin([]);
        setAdmins([]);
        setAdminInvites([]);
        setAuthLoading(false);
        return;
      }

      void loadUserSession(firebaseUser);
    });

    return () => unsub();
  }, [loadUserSession]);

  // Personal diagnosis history subscription
  useEffect(() => {
    if (!profile) return;
    setHistoryLoading(true);
    setHistoryError(null);

    const unsub = subscribeDiagnoses(
      profile.uid,
      (records) => {
        setDiagnoses(records);
        setHistoryLoading(false);
      },
      () => {
        setHistoryError('Could not load diagnosis history right now.');
        setHistoryLoading(false);
      }
    );

    return () => unsub();
  }, [profile?.uid]);

  // Admin subscriptions (all users, all diagnoses, admins, invites)
  useEffect(() => {
    if (!profile || !userIsAdmin) return;
    setAdminLoading(true);

    const unsubUsers = subscribeAllUsers(
      (usersList) => setAllUsers(usersList),
      () => {}
    );
    const unsubAllDiag = subscribeAllDiagnosesAdmin(
      (allDiag) => {
        setAllDiagnosesAdmin(allDiag);
        setAdminLoading(false);
      },
      () => setAdminLoading(false)
    );
    const unsubAdmins = subscribeAdmins(
      (admList) => setAdmins(admList),
      () => {}
    );
    const unsubInvites = subscribeAdminInvites(
      (invList) => setAdminInvites(invList),
      () => {}
    );

    return () => {
      unsubUsers();
      unsubAllDiag();
      unsubAdmins();
      unsubInvites();
    };
  }, [profile?.uid, userIsAdmin]);

  const handleToggleLargeText = async () => {
    const next = !largeText;
    setLargeText(next);
    if (profile) {
      setProfile({ ...profile, largeTextPreferred: next });
      try {
        await updateUserLargeText(profile.uid, next);
      } catch {
        // Keep local preference active
      }
    }
  };

  const handleUpdateName = async (newName: string) => {
    if (!profile) return;
    const saved = await updateUserDisplayName(profile.uid, newName);
    setProfile({ ...profile, displayName: saved });
  };

  const clearSessionState = () => {
    setProfile(null);
    setUserIsAdmin(false);
    setDiagnoses([]);
    setAllUsers([]);
    setAllDiagnosesAdmin([]);
    setAdmins([]);
    setAdminInvites([]);
    setActiveView('dashboard');
    setSidebarOpen(true);
    setSelectedHistoryRecord(null);
  };

  const handleDeleteAccount = async () => {
    await deleteOwnAccount();
    clearSessionState();
  };

  const handleLogout = async () => {
    await signOutUser();
    clearSessionState();
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F6F8F6] flex items-center justify-center p-6">
        <div className="bg-white border border-[#DCE4DE] rounded-2xl px-8 py-6 text-center">
          <p className="text-lg font-semibold text-[#14231B]">
            Loading CluckWise...
          </p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <LoginScreen
        largeText={largeText}
        onToggleLargeText={handleToggleLargeText}
        externalError={authError}
        onClearExternalError={() => setAuthError(null)}
        onSignedIn={loadUserSession}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F6F8F6] text-[#14231B] print-block">
      <Sidebar
        activeView={activeView}
        isAdmin={userIsAdmin}
        onNavigate={(view) => {
          setActiveView(view);
          if (view !== 'history') {
            setSelectedHistoryRecord(null);
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLogout={handleLogout}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col print-block">
        <TopBar
          activeView={activeView}
          profile={profile}
          largeText={largeText}
          sidebarOpen={sidebarOpen}
          onToggleLargeText={handleToggleLargeText}
          onOpenMenu={() => setSidebarOpen(true)}
          onOpenProfile={() => {
            setActiveView('profile');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />

        <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {historyError && (
            <div
              role="alert"
              className="mb-6 p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-base font-medium"
            >
              {historyError}
            </div>
          )}

          {activeView === 'dashboard' && (
            <DashboardView
              userName={profile.displayName}
              recentDiagnoses={diagnoses}
              loadingHistory={historyLoading}
              onStartDiagnosis={() => {
                setActiveView('diagnosis');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenDiseases={() => {
                setActiveView('diseases');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenHistory={() => {
                setActiveView('history');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onSelectRecord={(rec) => {
                setSelectedHistoryRecord(rec);
                setActiveView('history');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {activeView === 'diagnosis' && (
            <DiagnosisWizard
              userId={profile.uid}
              onCancelToDashboard={() => {
                setActiveView('dashboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {activeView === 'history' && (
            <HistoryView
              userId={profile.uid}
              records={diagnoses}
              loading={historyLoading}
              selectedRecord={selectedHistoryRecord}
              onSelectRecord={setSelectedHistoryRecord}
              onStartNew={() => {
                setActiveView('diagnosis');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {activeView === 'diseases' && <DiseaseInfoView />}

          {activeView === 'profile' && (
            <ProfileView
              profile={profile}
              totalDiagnoses={diagnoses.length}
              largeText={largeText}
              onToggleLargeText={handleToggleLargeText}
              onUpdateName={handleUpdateName}
              onDeleteAccount={handleDeleteAccount}
              onLogout={handleLogout}
            />
          )}

          {activeView === 'admin' && userIsAdmin && (
            <AdminView
              currentAdminUid={profile.uid}
              allUsers={allUsers}
              allDiagnoses={allDiagnosesAdmin}
              admins={admins}
              adminInvites={adminInvites}
              loading={adminLoading}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
