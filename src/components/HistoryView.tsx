import React, { useEffect, useMemo, useState } from 'react';
import { History, Info, Search, Trash2, X } from 'lucide-react';
import {
  DISEASES,
  SYMPTOM_BY_ID,
  getRecordMatchPercent,
  mergeDiseasesWithCustom,
  runDiagnosis,
  type DiseaseInfo,
} from '../data/poultryKnowledgeBase';
import {
  deleteDiagnosisRecord,
  subscribeCustomDiseases,
  updateDiagnosisNotes,
  type SavedDiagnosisRecord,
} from '../lib/backend';
import { ExplanationModal } from './ExplanationModal';
import { SymptomIllustration } from './SymptomIllustration';

interface HistoryViewProps {
  userId: string;
  records: SavedDiagnosisRecord[];
  loading: boolean;
  selectedRecord: SavedDiagnosisRecord | null;
  onSelectRecord: (record: SavedDiagnosisRecord | null) => void;
  onStartNew: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  userId,
  records,
  loading,
  selectedRecord,
  onSelectRecord,
  onStartNew,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [noteSavedMsg, setNoteSavedMsg] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [explanationOpen, setExplanationOpen] = useState(false);
  const [diseasesList, setDiseasesList] = useState<DiseaseInfo[]>(DISEASES);

  useEffect(() => {
    const unsub = subscribeCustomDiseases(
      (items) => setDiseasesList(mergeDiseasesWithCustom(items)),
      () => {}
    );
    return () => unsub();
  }, []);

  const openRecord = (rec: SavedDiagnosisRecord) => {
    onSelectRecord(rec);
    setNoteDraft(rec.notes);
    setNoteSavedMsg(false);
    setConfirmDeleteId(null);
    setExplanationOpen(false);
  };

  const filteredRecords = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return records;
    return records.filter((rec) => {
      const symText = rec.selectedSymptoms
        .map((s) => SYMPTOM_BY_ID[s]?.label || s)
        .join(' ')
        .toLowerCase();
      return (
        rec.primaryDisease.toLowerCase().includes(q) ||
        symText.includes(q) ||
        rec.notes.toLowerCase().includes(q) ||
        rec.ageGroup.toLowerCase().includes(q)
      );
    });
  }, [records, searchTerm]);

  const handleSaveNote = async () => {
    if (!selectedRecord) return;
    setSavingNote(true);
    setNoteSavedMsg(false);
    try {
      await updateDiagnosisNotes(userId, selectedRecord.id, noteDraft);
      onSelectRecord({ ...selectedRecord, notes: noteDraft.trim().slice(0, 500) });
      setNoteSavedMsg(true);
    } finally {
      setSavingNote(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    setDeleting(true);
    try {
      await deleteDiagnosisRecord(userId, confirmDeleteId);
      setConfirmDeleteId(null);
      onSelectRecord(null);
    } finally {
      setDeleting(false);
    }
  };

  const formatDateTime = (date: Date) =>
    date.toLocaleString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const matchedDiseaseInfo = selectedRecord
    ? diseasesList.find((d) => d.name === selectedRecord.primaryDisease)
    : undefined;

  const selectedDiagnosisOutput = useMemo(() => {
    if (!selectedRecord) return null;
    const output = runDiagnosis(selectedRecord.ageGroup, selectedRecord.selectedSymptoms);
    const allScores = [
      ...(output.topMatch ? [output.topMatch] : []),
      ...output.alternatives,
    ];
    const primaryScore =
      allScores.find((item) => item.disease.name === selectedRecord.primaryDisease) ||
      output.topMatch ||
      null;
    const otherPossible = allScores.filter(
      (item) => item.disease.name !== selectedRecord.primaryDisease
    );
    return { ...output, primaryScore, alternatives: otherPossible };
  }, [selectedRecord]);

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-white border border-[#DCE4DE] rounded-2xl p-5 sm:p-8 space-y-6 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <History className="w-6 h-6 text-[#195E3B] shrink-0" />
            <div>
              <h1 className="text-2xl font-bold text-[#14231B]">
                Diagnosis History
              </h1>
              <p className="text-sm sm:text-base text-[#4A5D52]">
                All your past chicken health checks saved securely to your account.
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#56695E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search disease or sign..."
              aria-label="Search diagnosis history"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#CBD6CE] text-base text-[#14231B] focus:outline-none focus:border-[#195E3B]"
            />
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-14 rounded-xl bg-[#F2F5F3] animate-pulse" />
            ))}
          </div>
        ) : records.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-[#CBD6CE] rounded-xl px-4">
            <p className="text-lg font-bold text-[#14231B] mb-2">
              No past diagnoses saved yet
            </p>
            <p className="text-base text-[#4A5D52] mb-6 max-w-md mx-auto">
              Whenever you complete a symptom check, the result will be stored here so you can look back at any time.
            </p>
            <button
              type="button"
              onClick={onStartNew}
              className="px-6 py-3.5 bg-[#195E3B] hover:bg-[#134A2E] text-white font-semibold rounded-xl cursor-pointer whitespace-nowrap"
            >
              Start First Diagnosis
            </button>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="py-10 text-center text-base text-[#4A5D52]">
            No history records match "{searchTerm}".
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#56695E] sm:hidden">
              ← Swipe left or right on the table to see all details →
            </p>
            <div className="w-full overflow-x-auto touch-pan-x pb-2">
              <table className="w-full min-w-[680px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#DCE4DE] text-sm font-bold text-[#4A5D52] whitespace-nowrap">
                    <th className="py-3 pr-4">No.</th>
                    <th className="py-3 pr-4">Date &amp; Time</th>
                    <th className="py-3 pr-4">Symptoms (Summary)</th>
                    <th className="py-3 pr-4">Diagnosis Result</th>
                    <th className="py-3 pr-4 text-right">Match</th>
                    <th className="py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6ECE7] text-sm sm:text-base">
                  {filteredRecords.map((rec, index) => {
                    const summary = rec.selectedSymptoms
                      .slice(0, 2)
                      .map((s) => SYMPTOM_BY_ID[s]?.label || s)
                      .join(', ');
                    const extra = Math.max(0, rec.selectedSymptoms.length - 2);
                    return (
                      <tr key={rec.id} className="hover:bg-[#F7FAF8] transition-colors">
                        <td className="py-4 pr-4 font-mono-num text-[#4A5D52] whitespace-nowrap">
                          {index + 1}
                        </td>
                        <td className="py-4 pr-4 font-mono-num text-[#23372C] whitespace-nowrap">
                          {formatDateTime(rec.createdAt)}
                        </td>
                        <td className="py-4 pr-4 text-[#23372C] min-w-[180px] max-w-xs">
                          <span className="line-clamp-1">
                            {summary}
                            {extra > 0 ? ` (+${extra})` : ''}
                          </span>
                        </td>
                        <td className="py-4 pr-4 font-bold text-[#14231B] whitespace-nowrap">
                          {rec.primaryDisease}
                        </td>
                        <td className="py-4 pr-4 text-right font-bold font-mono-num text-[#195E3B] whitespace-nowrap">
                          {getRecordMatchPercent(
                            rec.ageGroup,
                            rec.selectedSymptoms,
                            rec.primaryDisease,
                            rec.certaintyFactor
                          )}
                          %
                        </td>
                        <td className="py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openRecord(rec)}
                            className="px-4 py-2 rounded-xl border border-[#195E3B] text-[#195E3B] font-semibold hover:bg-[#195E3B] hover:text-white transition-colors cursor-pointer"
                          >
                            View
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

      {/* Record Detail Modal */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="history-detail-title"
        >
          <div className="bg-white border border-[#DCE4DE] rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-5 border-b border-[#E6ECE7] flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-mono-num text-[#4A5D52]">
                  {formatDateTime(selectedRecord.createdAt)} ·{' '}
                  <span className="capitalize">{selectedRecord.ageGroup}</span>
                </p>
                <h2
                  id="history-detail-title"
                  className="text-xl sm:text-2xl font-bold text-[#14231B]"
                >
                  {selectedRecord.primaryDisease}{' '}
                  <span className="font-mono-num text-[#195E3B]">
                    (
                    {getRecordMatchPercent(
                      selectedRecord.ageGroup,
                      selectedRecord.selectedSymptoms,
                      selectedRecord.primaryDisease,
                      selectedRecord.certaintyFactor
                    )}
                    % match)
                  </span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setExplanationOpen(false);
                  onSelectRecord(null);
                }}
                className="p-2 rounded-xl border border-[#DCE4DE] text-[#4A5D52] hover:bg-[#F3F7F4] cursor-pointer"
                aria-label="Close record details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {selectedDiagnosisOutput && selectedDiagnosisOutput.alternatives.length > 0 && (
                <div className="p-4 rounded-xl border border-[#DCE4DE] bg-[#FAFBF9] space-y-2.5">
                  <h3 className="text-sm font-bold text-[#14231B]">
                    Other Possible Diseases ({selectedDiagnosisOutput.alternatives.length})
                  </h3>
                  <div className="space-y-2">
                    {selectedDiagnosisOutput.alternatives.map((alt, idx) => (
                      <div
                        key={alt.disease.id}
                        className="p-3 rounded-lg bg-white border border-[#DCE4DE] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm sm:text-base font-bold text-[#14231B]">
                            #{idx + 2} {alt.disease.name}
                          </span>
                          <span className="text-sm font-bold font-mono-num text-[#195E3B]">
                            {alt.matchPercent}% match
                          </span>
                        </div>
                        <div className="w-full h-2 bg-[#E6EFE9] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#3A845B] rounded-full"
                            style={{ width: `${alt.matchPercent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-base font-bold text-[#14231B] mb-3">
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

              {matchedDiseaseInfo && (
                <div className="p-5 rounded-xl bg-[#EEF6F0] border border-[#C5DEC9]">
                  <h3 className="text-base font-bold text-[#14231B] mb-2">
                    Recommended Actions
                  </h3>
                  <ul className="space-y-2 text-sm sm:text-base text-[#1E3327]">
                    {matchedDiseaseInfo.actions.map((act, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="font-bold font-mono-num text-[#195E3B]">
                          {i + 1}.
                        </span>
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedRecord.firedRules.length > 0 && (
                <p className="text-sm text-[#4A5D52]">
                  <strong>Rules triggered:</strong>{' '}
                  <span className="font-mono-num">
                    {selectedRecord.firedRules.join(', ')}
                  </span>
                </p>
              )}

              {/* Editable Farmer Notes */}
              <div className="space-y-2">
                <label
                  htmlFor="edit-history-note"
                  className="block text-base font-bold text-[#14231B]"
                >
                  Your Note for This Check
                </label>
                <textarea
                  id="edit-history-note"
                  rows={2}
                  maxLength={500}
                  value={noteDraft}
                  onChange={(e) => {
                    setNoteDraft(e.target.value);
                    setNoteSavedMsg(false);
                  }}
                  placeholder="Add notes on treatment given or bird recovery..."
                  className="w-full p-3 rounded-xl border border-[#CBD6CE] text-base text-[#14231B] focus:outline-none focus:border-[#195E3B]"
                />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-[#195E3B]">
                    {noteSavedMsg ? '✓ Note saved' : ''}
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveNote}
                    disabled={savingNote}
                    className="px-4 py-2.5 rounded-xl bg-[#195E3B] hover:bg-[#134A2E] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {savingNote ? 'Saving...' : 'Save Note'}
                  </button>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#E6ECE7] flex flex-wrap items-center justify-between gap-3">
              {confirmDeleteId === selectedRecord.id ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-[#991B1B]">
                    Delete this record?
                  </span>
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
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

              <div className="flex flex-wrap items-center gap-3">
                {selectedDiagnosisOutput?.primaryScore && (
                  <button
                    type="button"
                    onClick={() => setExplanationOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#CBD6CE] text-sm sm:text-base font-semibold text-[#14231B] hover:bg-[#F3F7F4] cursor-pointer whitespace-nowrap"
                  >
                    <Info className="w-4 h-4 text-[#195E3B]" />
                    <span>View Explanation</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setExplanationOpen(false);
                    onSelectRecord(null);
                  }}
                  className="px-5 py-2.5 rounded-xl border border-[#CBD6CE] text-base font-semibold text-[#14231B] hover:bg-[#F3F7F4] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedRecord && selectedDiagnosisOutput?.primaryScore && (
        <ExplanationModal
          open={explanationOpen}
          onClose={() => setExplanationOpen(false)}
          score={selectedDiagnosisOutput.primaryScore}
          allEvaluatedRules={selectedDiagnosisOutput.allEvaluatedRules}
          isExactRuleMatch={selectedDiagnosisOutput.isExactRuleMatch}
          ageGroup={selectedRecord.ageGroup}
          selectedSymptoms={selectedRecord.selectedSymptoms}
        />
      )}
    </div>
  );
};
