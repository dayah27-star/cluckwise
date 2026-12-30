import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  HelpCircle,
  Info,
  Printer,
  RotateCcw,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import {
  AGE_GROUPS,
  SYMPTOM_BY_ID,
  SYMPTOM_CATEGORIES,
  SYMPTOMS,
  runDiagnosis,
  type AgeGroupId,
  type DiagnosisOutput,
  type SymptomCategoryId,
} from '../data/poultryKnowledgeBase';
import { saveDiagnosisRecord } from '../lib/backend';
import {
  buildPlainTextDiagnosisReport,
  downloadDiagnosisReportHtml,
  triggerPrintWithFallback,
  type PrintableReportData,
} from '../lib/printReport';
import { ExplanationModal } from './ExplanationModal';
import { SymptomIllustration } from './SymptomIllustration';

interface DiagnosisWizardProps {
  userId: string;
  onCancelToDashboard: () => void;
}

export const DiagnosisWizard: React.FC<DiagnosisWizardProps> = ({
  userId,
  onCancelToDashboard,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [ageGroup, setAgeGroup] = useState<AgeGroupId>('adult');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<'all' | SymptomCategoryId>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [openHintId, setOpenHintId] = useState<string | null>(null);
  const [notes, setNotes] = useState('');

  const [result, setResult] = useState<DiagnosisOutput | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [explanationOpen, setExplanationOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [printFallbackOpen, setPrintFallbackOpen] = useState(false);
  const [reportCopied, setReportCopied] = useState(false);

  const topRef = useRef<HTMLDivElement>(null);

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const isEggDisabled = ageGroup !== 'adult';

  const EGG_SYMPTOM_IDS = useMemo(
    () => new Set(SYMPTOMS.filter((s) => s.category === 'egg_sign').map((s) => s.id)),
    []
  );

  const filteredSymptoms = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return SYMPTOMS.filter((s) => {
      const catOk = activeCategory === 'all' || s.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        s.label.toLowerCase().includes(q) ||
        s.plainDescription.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, searchTerm]);

  const handleSelectAgeGroup = (nextAge: AgeGroupId) => {
    setAgeGroup(nextAge);
    if (nextAge !== 'adult') {
      setSelectedSymptoms((prev) => prev.filter((id) => !EGG_SYMPTOM_IDS.has(id)));
      if (activeCategory === 'egg_sign') {
        setActiveCategory('all');
      }
    }
  };

  const toggleSymptom = (id: string) => {
    if (isEggDisabled && EGG_SYMPTOM_IDS.has(id)) return;
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleGoConfirm = () => {
    if (selectedSymptoms.length === 0) return;
    setStep(2);
    scrollToTop();
  };

  const handleRunDiagnosis = async () => {
    const output = runDiagnosis(ageGroup, selectedSymptoms);
    setResult(output);
    setStep(3);
    scrollToTop();

    if (output.topMatch) {
      setSaving(true);
      setSaveError(null);
      setSavedNotice(false);
      try {
        await saveDiagnosisRecord({
          userId,
          ageGroup,
          selectedSymptoms,
          primaryDisease: output.topMatch.disease.name,
          certaintyFactor: output.topMatch.matchPercent,
          firedRules: output.topMatch.firedRules.map((r) => r.ruleId),
          notes,
        });
        setSavedNotice(true);
      } catch {
        setSaveError('Diagnosis finished, but we could not save it to your online history.');
      } finally {
        setSaving(false);
      }
    }
  };

  const handleStartOver = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
    setStep(1);
    setSelectedSymptoms([]);
    setNotes('');
    setResult(null);
    setSavedNotice(false);
    setSaveError(null);
    scrollToTop();
  };

  const handleReadAloud = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    if (!result?.topMatch) return;
    const d = result.topMatch.disease;
    const matchSpeech = `with ${result.topMatch.matchPercent} percent of known symptoms matched`;
    const text = `Most likely disease is ${d.name}, ${matchSpeech}. ${d.summary} Recommended actions: ${d.actions.join(' ')}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.92;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const selectedAgeObj = AGE_GROUPS.find((a) => a.id === ageGroup);

  const printableReportData: PrintableReportData | null =
    result?.topMatch
      ? {
          ageLabel: selectedAgeObj
            ? `${selectedAgeObj.label} (${selectedAgeObj.range})`
            : ageGroup,
          ageGroup,
          notes,
          symptomLabels: selectedSymptoms.map((id) => SYMPTOM_BY_ID[id]?.label || id),
          result,
          generatedAt: new Date(),
        }
      : null;

  const handlePrintResult = () => {
    setReportCopied(false);
    triggerPrintWithFallback(() => {
      setPrintFallbackOpen(true);
    });
  };

  const handleCopyReport = async () => {
    if (!printableReportData || !navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(buildPlainTextDiagnosisReport(printableReportData));
      setReportCopied(true);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div ref={topRef} className="space-y-6">
      {/* Header + 3-Step Indicator matching screenshot */}
      <div className="bg-white border border-[#DCE4DE] rounded-2xl p-5 sm:p-6 no-print">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-[#14231B]">New Diagnosis</h1>
          <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto">
            {[
              { num: 1, label: 'Select Symptoms' },
              { num: 2, label: 'Confirm' },
              { num: 3, label: 'Result' },
            ].map((s, idx) => {
              const active = step === s.num;
              const done = step > s.num;
              return (
                <React.Fragment key={s.num}>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold font-mono-num ${
                        active || done
                          ? 'bg-[#195E3B] text-white'
                          : 'bg-[#E9EFEA] text-[#56695E]'
                      }`}
                    >
                      {done ? <Check className="w-4 h-4" /> : s.num}
                    </span>
                    <span
                      className={`text-sm sm:text-base font-semibold whitespace-nowrap ${
                        active ? 'text-[#195E3B]' : 'text-[#56695E]'
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                  {idx < 2 && (
                    <div className="w-6 sm:w-10 h-px bg-[#CBD6CE] shrink-0" aria-hidden="true" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* STEP 1: Age, Flock & Picture-Based Symptoms */}
      {step === 1 && (
        <div className="space-y-6 pb-24">
          {/* Instruction Banner */}
          <div className="bg-[#EEF6F0] border border-[#C3DCCB] rounded-2xl p-4 sm:p-5 flex items-start gap-3">
            <Info className="w-6 h-6 text-[#195E3B] shrink-0 mt-0.5" />
            <p className="text-base text-[#1B3A29]">
              <strong>Step 1:</strong> First pick your chicken’s age, then tap every symptom picture you can see on the bird. You can pick as many as you notice.
            </p>
          </div>

          {/* 1A: Age Group */}
          <section className="bg-white border border-[#DCE4DE] rounded-2xl p-5 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#14231B] mb-1">
              1. How old is the chicken?
            </h2>
            <p className="text-sm sm:text-base text-[#4A5D52] mb-4">
              Age helps narrow down chick-only or adult-only illnesses.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {AGE_GROUPS.map((age) => {
                const selected = ageGroup === age.id;
                return (
                  <button
                    key={age.id}
                    type="button"
                    onClick={() => handleSelectAgeGroup(age.id)}
                    className={`p-4 rounded-xl border-2 text-left flex items-center gap-4 transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#195E3B] bg-[#F2F8F4]'
                        : 'border-[#DCE4DE] bg-white hover:border-[#9AB5A4]'
                    }`}
                    aria-pressed={selected}
                  >
                    <SymptomIllustration id={age.id} className="w-16 h-16" />
                    <div className="min-w-0">
                      <p className="text-base sm:text-lg font-bold text-[#14231B]">
                        {age.label}
                      </p>
                      <p className="text-sm font-semibold text-[#195E3B]">{age.range}</p>
                      <p className="text-xs sm:text-sm text-[#4A5D52] mt-0.5 leading-snug">
                        {age.helper}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 1B: Picture-Accompanied Symptoms */}
          <section className="bg-white border border-[#DCE4DE] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#14231B]">
                  2. Select the signs you see ({selectedSymptoms.length} selected)
                </h2>
                <p className="text-sm sm:text-base text-[#4A5D52]">
                  Every sign has a picture to help you match what you observe in the coop.
                </p>
              </div>
              <div className="relative w-full md:w-72 shrink-0">
                <Search className="w-4 h-4 text-[#56695E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search signs (e.g. sneezing)..."
                  aria-label="Search symptoms"
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-[#CBD6CE] text-base text-[#14231B] placeholder:text-[#6B7C72] focus:outline-none focus:border-[#195E3B]"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#56695E] hover:text-[#14231B] cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Symptom body areas">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeCategory === 'all'
                    ? 'bg-[#195E3B] text-white'
                    : 'bg-[#F2F6F3] text-[#23372C] hover:bg-[#E2EBE4]'
                }`}
              >
                All Signs ({SYMPTOMS.length})
              </button>
              {SYMPTOM_CATEGORIES.map((cat) => {
                const active = activeCategory === cat.id;
                const catDisabled = isEggDisabled && cat.id === 'egg_sign';
                const countInCat = SYMPTOMS.filter(
                  (s) => s.category === cat.id && selectedSymptoms.includes(s.id)
                ).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    disabled={catDisabled}
                    onClick={() => {
                      if (!catDisabled) setActiveCategory(cat.id);
                    }}
                    title={
                      catDisabled
                        ? 'Disabled for chicks and young chickens (cannot lay eggs yet)'
                        : undefined
                    }
                    className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                      catDisabled
                        ? 'bg-[#F2F6F3] text-[#83948A] opacity-60 cursor-not-allowed'
                        : active
                          ? 'bg-[#195E3B] text-white cursor-pointer'
                          : 'bg-[#F2F6F3] text-[#23372C] hover:bg-[#E2EBE4] cursor-pointer'
                    }`}
                  >
                    {cat.shortLabel}
                    {countInCat > 0 ? ` (${countInCat})` : ''}
                    {catDisabled ? ' (Adult only)' : ''}
                  </button>
                );
              })}
            </div>

            {isEggDisabled && (
              <div className="p-3.5 rounded-xl bg-[#FEF9E7] border border-[#F3E2A9] flex items-start gap-2.5 text-sm sm:text-base text-[#4B3B12]">
                <Info className="w-5 h-5 text-[#926C0A] shrink-0 mt-0.5" />
                <span>
                  <strong>Eggs &amp; Laying options are disabled</strong> because{' '}
                  {ageGroup === 'chick' ? 'chicks (0–2 weeks)' : 'young chickens (3–7 weeks)'}{' '}
                  cannot lay eggs yet. Choose <strong>Adult Chicken</strong> if checking a laying hen.
                </span>
              </div>
            )}

            {/* Symptom Grid with Pictures */}
            {filteredSymptoms.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-[#CBD6CE] rounded-xl">
                <p className="text-base font-medium text-[#23372C] mb-2">
                  No signs matched "{searchTerm}".
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setActiveCategory('all');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#EEF4EF] text-[#195E3B] font-semibold cursor-pointer"
                >
                  Show all signs
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredSymptoms.map((symptom) => {
                  const isSelected = selectedSymptoms.includes(symptom.id);
                  const isSymptomDisabled = isEggDisabled && symptom.category === 'egg_sign';
                  const hintOpen = openHintId === symptom.id;
                  return (
                    <div
                      key={symptom.id}
                      className={`rounded-2xl border-2 transition-colors p-4 flex flex-col justify-between ${
                        isSymptomDisabled
                          ? 'border-[#E4EAE5] bg-[#F7F9F8] opacity-65'
                          : isSelected
                            ? 'border-[#195E3B] bg-[#F1F8F3]'
                            : 'border-[#DCE4DE] bg-white hover:border-[#9AB5A4]'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        {/* Clickable selection region */}
                        <button
                          type="button"
                          disabled={isSymptomDisabled}
                          onClick={() => toggleSymptom(symptom.id)}
                          className={`flex-1 flex items-start gap-4 text-left ${
                            isSymptomDisabled ? 'cursor-not-allowed' : 'cursor-pointer'
                          }`}
                          aria-pressed={isSelected}
                        >
                          <SymptomIllustration
                            id={symptom.id}
                            className="w-20 h-20 sm:w-24 sm:h-24 border border-[#DCE4DE]"
                          />
                          <div className="min-w-0 flex-1 pt-0.5">
                            <div className="flex items-start gap-2.5">
                              <span
                                className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                                  isSymptomDisabled
                                    ? 'border-[#C5D1C9] bg-[#EDF2EE]'
                                    : isSelected
                                      ? 'bg-[#195E3B] border-[#195E3B] text-white'
                                      : 'border-[#9AB0A2] bg-white'
                                }`}
                                aria-hidden="true"
                              >
                                {isSelected && !isSymptomDisabled && (
                                  <Check className="w-4 h-4 stroke-[3]" />
                                )}
                              </span>
                              <span className="text-base sm:text-lg font-bold text-[#14231B] leading-snug">
                                {symptom.label}
                              </span>
                            </div>
                            <p className="text-sm sm:text-base text-[#43564B] mt-2 leading-snug">
                              {symptom.plainDescription}
                            </p>
                            {isSymptomDisabled && (
                              <p className="text-xs sm:text-sm font-semibold text-[#7A5B14] mt-1.5">
                                Disabled — {ageGroup === 'chick' ? 'chicks' : 'young chickens'} cannot lay eggs yet
                              </p>
                            )}
                          </div>
                        </button>

                        {/* Help icon button matching screenshot */}
                        <button
                          type="button"
                          onClick={() => setOpenHintId(hintOpen ? null : symptom.id)}
                          className={`p-2 rounded-lg shrink-0 transition-colors cursor-pointer ${
                            hintOpen
                              ? 'bg-[#195E3B] text-white'
                              : 'text-[#56695E] hover:bg-[#EAF1EC] hover:text-[#14231B]'
                          }`}
                          aria-label={`What to look for: ${symptom.label}`}
                          title="What to look for"
                        >
                          <HelpCircle className="w-5 h-5" />
                        </button>
                      </div>

                      {hintOpen && (
                        <div className="mt-3 pt-3 border-t border-[#DCE4DE] text-sm text-[#23372C]">
                          <strong>What to look for:</strong> {symptom.visualHint}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Bottom Action Bar */}
          <div className="sticky bottom-3 z-30 bg-white border border-[#BBD0C2] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onCancelToDashboard}
                className="px-5 py-3 rounded-xl border border-[#CBD6CE] text-base font-semibold text-[#23372C] hover:bg-[#F3F7F4] cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
              {selectedSymptoms.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedSymptoms([])}
                  className="px-4 py-3 rounded-xl text-sm sm:text-base font-semibold text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer whitespace-nowrap"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm sm:text-base font-semibold text-[#23372C] font-mono-num">
                {selectedSymptoms.length} {selectedSymptoms.length === 1 ? 'sign' : 'signs'} picked
              </span>
              <button
                type="button"
                onClick={handleGoConfirm}
                disabled={selectedSymptoms.length === 0}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#195E3B] hover:bg-[#134A2E] disabled:opacity-45 disabled:cursor-not-allowed text-white text-base font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Next: Review</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Confirm Selections */}
      {step === 2 && (
        <div className="bg-white border border-[#DCE4DE] rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-[#14231B] mb-1">
              Confirm What You Observed
            </h2>
            <p className="text-base text-[#4A5D52]">
              Please double-check your chicken’s details and selected signs before seeing the result.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F5F8F6] border border-[#DCE4DE] flex items-center gap-4">
            <SymptomIllustration id={ageGroup} className="w-14 h-14" />
            <div>
              <p className="text-xs font-semibold text-[#56695E]">Age Group</p>
              <p className="text-lg font-bold text-[#14231B]">
                {selectedAgeObj?.label} ({selectedAgeObj?.range})
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-[#14231B] mb-3">
              Selected Symptoms ({selectedSymptoms.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {selectedSymptoms.map((id) => {
                const sym = SYMPTOM_BY_ID[id];
                if (!sym) return null;
                return (
                  <div
                    key={id}
                    className="p-3.5 rounded-xl border border-[#DCE4DE] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <SymptomIllustration id={sym.id} className="w-14 h-14" />
                      <div className="min-w-0">
                        <p className="text-base font-bold text-[#14231B] leading-snug">
                          {sym.label}
                        </p>
                        <p className="text-sm text-[#4A5D52] truncate">
                          {sym.plainDescription}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = selectedSymptoms.filter((x) => x !== id);
                        setSelectedSymptoms(next);
                        if (next.length === 0) setStep(1);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-[#CBD6CE] text-sm font-semibold text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="farm-note"
              className="block text-base font-bold text-[#14231B] mb-2"
            >
              Optional Note for Your History (e.g., Coop number or bird tag)
            </label>
            <textarea
              id="farm-note"
              rows={2}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Example: Brown hen in Coop B, started this morning..."
              className="w-full p-3.5 rounded-xl border border-[#CBD6CE] text-base text-[#14231B] focus:outline-none focus:border-[#195E3B]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E6ECE7]">
            <button
              type="button"
              onClick={() => {
                setStep(1);
                scrollToTop();
              }}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[#CBD6CE] text-base font-semibold text-[#14231B] hover:bg-[#F3F7F4] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Go Back & Edit</span>
            </button>

            <button
              type="button"
              onClick={handleRunDiagnosis}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#195E3B] hover:bg-[#134A2E] text-white text-base sm:text-lg font-semibold cursor-pointer whitespace-nowrap"
            >
              <span>Check Diagnosis Result</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Diagnosis Result matching screenshot */}
      {step === 3 && result && (
        <div className="space-y-6">
          {!result.topMatch ? (
            <div className="bg-white border border-[#DCE4DE] rounded-2xl p-8 text-center space-y-4">
              <AlertCircle className="w-12 h-12 text-[#D97706] mx-auto" />
              <h2 className="text-2xl font-bold text-[#14231B]">
                No Clear Disease Match Found
              </h2>
              <p className="text-base text-[#4A5D52] max-w-xl mx-auto">
                The few signs you selected did not match any disease rule strongly enough. Try picking 2 or more signs you see, or check if the age group is right.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  scrollToTop();
                }}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#195E3B] text-white font-semibold rounded-xl cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Add More Symptoms</span>
              </button>
            </div>
          ) : (
            <div className="bg-white border border-[#DCE4DE] rounded-2xl p-6 sm:p-8 space-y-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-bold text-[#14231B]">
                  Diagnosis Result
                </h2>
                <div className="text-sm font-medium text-[#4A5D52] no-print">
                  {saving && 'Saving to your history...'}
                  {!saving && savedNotice && (
                    <span className="text-[#195E3B] font-semibold">
                      ✓ Saved to your History
                    </span>
                  )}
                  {saveError && <span className="text-[#991B1B]">{saveError}</span>}
                </div>
              </div>

              {/* Hero Match Card matching photo */}
              <div className="rounded-2xl bg-[#EEF6F0] border border-[#C5DEC9] p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-4 aspect-[4/3] rounded-xl overflow-hidden bg-white border border-[#DCE4DE]">
                  <img
                    src={result.topMatch.disease.image}
                    alt={result.topMatch.disease.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="md:col-span-8 space-y-3">
                  <p className="text-sm font-semibold text-[#195E3B]">
                    {result.isExactRuleMatch && result.topMatch.fullRuleCount > 0
                      ? 'Most Likely Disease (Full Rule Match)'
                      : 'Closest Possible Match (Partial Symptoms)'}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-[#14231B]">
                    {result.topMatch.disease.name}
                  </h3>
                  <p className="text-base text-[#2D4236]">
                    {result.topMatch.disease.summary}
                  </p>

                  {/* Symptom Match Progress Bar */}
                  <div className="pt-2">
                    <div className="flex items-center justify-between text-sm font-semibold text-[#14231B] mb-1.5">
                      <span>Symptom Match</span>
                      <span className="text-xl font-bold font-mono-num text-[#195E3B]">
                        {result.topMatch.matchPercent}%
                      </span>
                    </div>
                    <div className="w-full h-3.5 bg-[#D4E6DA] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#195E3B] rounded-full transition-all duration-300"
                        style={{ width: `${result.topMatch.matchPercent}%` }}
                      />
                    </div>
                    <p className="text-xs sm:text-sm text-[#4A5D52] mt-1.5">
                      <span className="font-mono-num font-semibold">
                        {result.topMatch.matchedSymptomCount} of {result.topMatch.totalDiseaseSymptoms}
                      </span>{' '}
                      known symptoms for {result.topMatch.disease.name} matched
                    </p>
                  </div>
                </div>
              </div>

              {/* All Other Possible Diseases — directly under the main diagnosis */}
              {result.alternatives.length > 0 && (
                <div className="rounded-2xl border border-[#DCE4DE] bg-[#FAFBF9] p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-base sm:text-lg font-bold text-[#14231B]">
                      Other Possible Diseases ({result.alternatives.length})
                    </h4>
                    <span className="text-xs sm:text-sm text-[#4A5D52]">
                      Ranked below the main diagnosis by symptom match percentage
                    </span>
                  </div>

                  <div className="space-y-3">
                    {result.alternatives.map((alt, idx) => (
                      <div
                        key={alt.disease.id}
                        className="p-4 rounded-xl border border-[#DCE4DE] bg-white space-y-2.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <span className="w-7 h-7 rounded-full bg-[#EAF3ED] text-[#195E3B] text-xs font-bold font-mono-num flex items-center justify-center shrink-0 mt-0.5">
                              #{idx + 2}
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-bold text-[#14231B] text-base sm:text-lg leading-snug">
                                  {alt.disease.name}
                                </p>
                                <span className="text-xs font-semibold text-[#56695E]">
                                  {alt.disease.causeType}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-[#4A5D52] mt-0.5">
                                {alt.fullRuleCount > 0 ? 'Full rule match' : 'Partial match'} ·{' '}
                                <span className="font-mono-num font-semibold">
                                  {alt.matchedSymptomCount}/{alt.totalDiseaseSymptoms} signs
                                </span>{' '}
                                · Rules:{' '}
                                <span className="font-mono-num font-semibold">
                                  {alt.firedRules.map((r) => r.ruleId).join(', ')}
                                </span>
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-lg font-bold font-mono-num text-[#195E3B]">
                              {alt.matchPercent}%
                            </span>
                            <p className="text-xs text-[#56695E]">Match</p>
                          </div>
                        </div>

                        <div className="w-full h-2.5 bg-[#E6EFE9] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#3A845B] rounded-full transition-all duration-300"
                            style={{ width: `${alt.matchPercent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Two-column Selected Symptoms + Recommended Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-3">
                  <h4 className="text-lg font-bold text-[#14231B]">
                    Selected Symptoms
                  </h4>
                  <div className="space-y-2.5">
                    {selectedSymptoms.map((id) => {
                      const sym = SYMPTOM_BY_ID[id];
                      if (!sym) return null;
                      return (
                        <div
                          key={id}
                          className="p-3 rounded-xl bg-[#F7FAF8] border border-[#DCE4DE] flex items-center gap-3"
                        >
                          <SymptomIllustration id={sym.id} className="w-12 h-12" />
                          <span className="text-sm sm:text-base font-semibold text-[#14231B]">
                            {sym.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <div className="p-5 sm:p-6 rounded-2xl bg-[#F7FAF8] border border-[#DCE4DE] h-full">
                    <h4 className="text-lg font-bold text-[#14231B] mb-3">
                      Recommended Actions
                    </h4>
                    <ul className="space-y-3">
                      {result.topMatch.disease.actions.map((action, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-base text-[#1E3327] leading-relaxed"
                        >
                          <span className="w-6 h-6 rounded-full bg-[#195E3B] text-white text-xs font-bold font-mono-num flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Action Buttons matching photo + Read Aloud for older adults */}
              <div className="pt-4 border-t border-[#E6ECE7] flex flex-wrap items-center justify-between gap-3 no-print">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setExplanationOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[#CBD6CE] text-sm sm:text-base font-semibold text-[#14231B] hover:bg-[#F3F7F4] cursor-pointer whitespace-nowrap"
                  >
                    <Info className="w-4 h-4 text-[#195E3B]" />
                    <span>View Explanation</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReadAloud}
                    className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl border text-sm sm:text-base font-semibold cursor-pointer whitespace-nowrap ${
                      speaking
                        ? 'bg-[#195E3B] text-white border-[#195E3B]'
                        : 'border-[#CBD6CE] text-[#14231B] hover:bg-[#F3F7F4]'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{speaking ? 'Stop Reading' : 'Read Aloud'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePrintResult}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[#CBD6CE] text-sm sm:text-base font-semibold text-[#14231B] hover:bg-[#F3F7F4] cursor-pointer whitespace-nowrap"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Result</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleStartOver}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#195E3B] hover:bg-[#134A2E] text-white text-base font-semibold cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>New Diagnosis</span>
                </button>
              </div>

              <ExplanationModal
                open={explanationOpen}
                onClose={() => setExplanationOpen(false)}
                score={result.topMatch}
                allEvaluatedRules={result.allEvaluatedRules}
                isExactRuleMatch={result.isExactRuleMatch}
                ageGroup={ageGroup}
                selectedSymptoms={selectedSymptoms}
              />

              {printFallbackOpen && printableReportData && result.topMatch && (
                <div
                  className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 sm:p-6 no-print"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="print-fallback-title"
                >
                  <div className="bg-white border border-[#DCE4DE] rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
                    <div className="px-6 py-5 border-b border-[#E6ECE7] flex items-center justify-between gap-4">
                      <div>
                        <h3 id="print-fallback-title" className="text-xl font-bold text-[#14231B]">
                          Print / Save Diagnosis Report
                        </h3>
                        <p className="text-sm text-[#4A5D52] mt-0.5">
                          Direct printing was blocked by this preview frame. Download the printable report or copy the summary below.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPrintFallbackOpen(false)}
                        className="p-2 rounded-xl border border-[#DCE4DE] text-[#4A5D52] hover:bg-[#F3F7F4] cursor-pointer"
                        aria-label="Close print report options"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="p-6 overflow-y-auto space-y-5">
                      <div className="p-4 rounded-xl bg-[#EEF6F0] border border-[#C5DEC9] space-y-1.5">
                        <p className="text-xs font-semibold text-[#195E3B]">
                          {printableReportData.ageLabel} · {result.topMatch.disease.causeType}
                        </p>
                        <p className="text-xl font-bold text-[#14231B]">
                          {result.topMatch.disease.name} ({result.topMatch.matchPercent}% match)
                        </p>
                        <p className="text-sm text-[#2D4236]">{result.topMatch.disease.summary}</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-[#FAFBF9] border border-[#DCE4DE]">
                          <p className="text-sm font-bold text-[#14231B] mb-2">
                            Selected Symptoms ({printableReportData.symptomLabels.length})
                          </p>
                          <ul className="list-disc pl-5 space-y-1 text-sm text-[#23372C]">
                            {printableReportData.symptomLabels.map((lbl, idx) => (
                              <li key={idx}>{lbl}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="p-4 rounded-xl bg-[#FAFBF9] border border-[#DCE4DE]">
                          <p className="text-sm font-bold text-[#14231B] mb-2">
                            Recommended Actions
                          </p>
                          <ol className="list-decimal pl-5 space-y-1 text-sm text-[#23372C]">
                            {result.topMatch.disease.actions.map((act, idx) => (
                              <li key={idx}>{act}</li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 py-4 border-t border-[#E6ECE7] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => downloadDiagnosisReportHtml(printableReportData)}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#195E3B] hover:bg-[#134A2E] text-white text-sm font-semibold cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                          <span>Download Printable Report (.html)</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleCopyReport}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#CBD6CE] text-sm font-semibold text-[#14231B] hover:bg-[#F3F7F4] cursor-pointer"
                        >
                          {reportCopied ? (
                            <>
                              <Check className="w-4 h-4 text-[#195E3B]" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              <span>Copy Summary</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            try {
                              window.print();
                            } catch {
                              // Ignore if blocked
                            }
                          }}
                          className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-[#CBD6CE] text-sm font-semibold text-[#4A5D52] hover:bg-[#F3F7F4] cursor-pointer"
                        >
                          <Printer className="w-4 h-4" />
                          <span>Try Browser Print</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setPrintFallbackOpen(false)}
                        className="px-4 py-2.5 rounded-xl border border-[#CBD6CE] text-sm font-semibold text-[#14231B] hover:bg-[#F3F7F4] cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
