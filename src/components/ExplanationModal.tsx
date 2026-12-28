import React, { useState } from 'react';
import { CheckCircle2, GitMerge, Info, X, XCircle } from 'lucide-react';
import {
  AGE_GROUPS,
  SYMPTOM_BY_ID,
  runBackwardChaining,
  type AgeGroupId,
  type DiseaseScore,
  type RuleEvaluation,
} from '../data/poultryKnowledgeBase';

interface ExplanationModalProps {
  open: boolean;
  onClose: () => void;
  score: DiseaseScore;
  allEvaluatedRules: RuleEvaluation[];
  isExactRuleMatch: boolean;
  ageGroup: AgeGroupId;
  selectedSymptoms: string[];
}

export const ExplanationModal: React.FC<ExplanationModalProps> = ({
  open,
  onClose,
  score,
  allEvaluatedRules,
  isExactRuleMatch,
  ageGroup,
  selectedSymptoms,
}) => {
  const [tab, setTab] = useState<'reasoning' | 'rules' | 'backward'>('reasoning');

  if (!open) return null;

  const getAgeLabel = (ageId?: string) =>
    AGE_GROUPS.find((a) => a.id === ageId)?.label || ageId;

  const relevantEvaluations = allEvaluatedRules.filter(
    (r) => r.diseaseId === score.disease.id || r.isQualifyingMatch
  );

  const backwardResult = runBackwardChaining(
    score.disease.id,
    ageGroup,
    selectedSymptoms
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="explanation-title"
    >
      <div className="bg-white border border-[#DCE4DE] rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E6ECE7] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Info className="w-6 h-6 text-[#195E3B] shrink-0" />
            <div>
              <h3 id="explanation-title" className="text-xl font-bold text-[#14231B]">
                Diagnostic Reasoning Audit
              </h3>
              <p className="text-xs text-[#4A5D52]">
                Forward &amp; backward chaining inference breakdown for evaluators.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border border-[#DCE4DE] text-[#4A5D52] hover:bg-[#F3F7F4] hover:text-[#14231B] cursor-pointer"
            aria-label="Close explanation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Tabs */}
        <div className="px-6 pt-4 border-b border-[#E6ECE7] flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('reasoning')}
            className={`px-4 py-2 text-sm font-semibold rounded-t-xl border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'reasoning'
                ? 'bg-[#195E3B] text-white border-[#195E3B]'
                : 'bg-[#F3F7F4] text-[#4A5D52] border-transparent hover:text-[#14231B]'
            }`}
          >
            Forward Reasoning
          </button>
          <button
            type="button"
            onClick={() => setTab('rules')}
            className={`px-4 py-2 text-sm font-semibold rounded-t-xl border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'rules'
                ? 'bg-[#195E3B] text-white border-[#195E3B]'
                : 'bg-[#F3F7F4] text-[#4A5D52] border-transparent hover:text-[#14231B]'
            }`}
          >
            Fired Rules ({score.firedRules.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('backward')}
            className={`px-4 py-2 text-sm font-semibold rounded-t-xl border-b-2 transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
              tab === 'backward'
                ? 'bg-[#195E3B] text-white border-[#195E3B]'
                : 'bg-[#F3F7F4] text-[#4A5D52] border-transparent hover:text-[#14231B]'
            }`}
          >
            <GitMerge className="w-4 h-4" />
            <span>Goal Hypothesis (Backward Chaining)</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {tab === 'reasoning' ? (
            <>
              <p className="text-base sm:text-lg text-[#14231B] leading-relaxed">
                The system concludes{' '}
                <strong className="text-[#195E3B]">{score.disease.name}</strong>{' '}
                with a{' '}
                <strong className="font-mono-num">{score.matchPercent}%</strong>{' '}
                symptom match (
                <strong className="font-mono-num">
                  {score.matchedSymptomCount} of {score.totalDiseaseSymptoms}
                </strong>{' '}
                known symptoms observed){' '}
                {isExactRuleMatch && score.fullRuleCount > 0
                  ? 'because all conditions of the matching expert rule(s) were observed:'
                  : 'based on the closest matching symptom rules below:'}
              </p>

              <div className="space-y-3">
                {score.firedRules.map((rule) => {
                  const condParts: string[] = [];
                  if (rule.ageRequired) {
                    condParts.push(`Age is ${getAgeLabel(rule.ageRequired)}`);
                  }
                  for (const sId of rule.matchedSymptoms) {
                    condParts.push(SYMPTOM_BY_ID[sId]?.label || sId);
                  }
                  const ruleTotal = Math.max(1, rule.symptomWeights.length);
                  const rulePct = Math.round((rule.matchedSymptoms.length / ruleTotal) * 100);
                  return (
                    <div
                      key={rule.ruleId}
                      className="flex items-start gap-3 p-4 rounded-xl bg-[#F6F9F7] border border-[#DCE4DE]"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#195E3B] shrink-0 mt-0.5" />
                      <div className="text-sm sm:text-base text-[#23372C]">
                        <p>
                          <strong className="font-mono-num text-[#14231B]">
                            Rule {rule.ruleId}:
                          </strong>{' '}
                          IF {condParts.join(' AND ')} THEN{' '}
                          <strong>{rule.diseaseName}</strong>{' '}
                          <span className="font-mono-num text-[#195E3B] font-semibold">
                            ({rule.matchedSymptoms.length}/{ruleTotal} · {rulePct}%)
                          </span>
                        </p>
                        {rule.missingSymptoms.length > 0 && (
                          <p className="text-sm text-[#607368] mt-1">
                            Unchecked signs in this rule:{' '}
                            {rule.missingSymptoms
                              .map((m) => SYMPTOM_BY_ID[m]?.label || m)
                              .join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-5 rounded-xl bg-[#FEF9E7] border border-[#F3E2A9]">
                <h4 className="text-base font-bold text-[#14231B] mb-2">
                  Symptom Match Calculation
                </h4>
                <div className="space-y-1 text-sm sm:text-base font-mono-num text-[#3D3111]">
                  <p>Matched symptoms: {score.matchedSymptomCount}</p>
                  <p>
                    Total known symptoms for {score.disease.name}:{' '}
                    {score.totalDiseaseSymptoms}
                  </p>
                  <p>
                    Percentage: ({score.matchedSymptomCount} ÷{' '}
                    {score.totalDiseaseSymptoms}) × 100 = {score.matchPercent}%
                  </p>
                </div>
              </div>

              {(() => {
                const missingCFLabels = Array.from(
                  new Set(
                    score.firedRules.flatMap((rule) =>
                      rule.symptomWeights
                        .filter((w) => rule.matchedSymptoms.includes(w.id) && w.cf === null)
                        .map((w) => w.label)
                    )
                  )
                );

                return (
                  <div className="p-5 rounded-xl bg-[#EEF6F0] border border-[#C5DEC9] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-base font-bold text-[#14231B]">
                        Certainty Factor (CF) Calculation
                      </h4>
                      <span className="font-mono-num text-sm sm:text-base font-bold text-[#195E3B]">
                        {score.hasPublishedCF && score.certaintyDecimal !== null
                          ? `Combined CF = ${score.certaintyDecimal.toFixed(2)} (${score.certaintyPercent}%)`
                          : 'No published CF (—)'}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-[#34463C] leading-relaxed">
                      Symptom Match % measures how many known signs were observed, while CF combines expert weights from S2/S6 using{' '}
                      <span className="font-mono-num font-semibold">
                        CF_combined = CF₁ + CF₂ × (1 − CF₁)
                      </span>{' '}
                      to weight key signs and break ties.
                    </p>

                    <div className="space-y-1 text-sm font-mono-num text-[#1F3A2B] bg-white/80 border border-[#D4E6DA] rounded-xl p-3.5">
                      {score.cfSteps.map((stepText, idx) => (
                        <p key={idx}>
                          {idx + 1}. {stepText}
                        </p>
                      ))}
                    </div>

                    {missingCFLabels.length > 0 && (
                      <p className="text-xs text-[#4A5D52]">
                        Observed signs without published CF weight in S2/S6 (excluded from CF math):{' '}
                        <span className="font-medium text-[#23372C]">
                          {missingCFLabels.join(', ')}
                        </span>
                        .
                      </p>
                    )}
                  </div>
                );
              })()}
            </>
          ) : tab === 'backward' ? (
            <div className="space-y-6">
              <div className="bg-[#EEF6F0] border border-[#C5DEC9] rounded-xl p-4">
                <h4 className="text-sm font-bold text-[#14231B] mb-1">
                  Backward Chaining Goal Verification Audit
                </h4>
                <p className="text-sm text-[#34463C] leading-relaxed">
                  Testing goal hypothesis: <strong>{backwardResult.diseaseName}</strong> against your observations for {getAgeLabel(ageGroup)}. The engine works backward from this disease to verify if expert rules are satisfied.
                </p>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl border bg-[#FAFBF9]">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#56695E]">Goal Status</p>
                  <p className="text-lg font-bold text-[#14231B]">{backwardResult.diseaseName}</p>
                </div>
                <div>
                  {backwardResult.isGoalAchieved ? (
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#D1FAE5] text-[#065F46] font-bold text-sm">
                      <CheckCircle2 className="w-4 h-4" /> Goal Achieved (Proven)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FEE2E2] text-[#991B1B] font-bold text-sm">
                      <XCircle className="w-4 h-4" /> Goal Not Achieved
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-bold text-[#14231B]">
                  Backward Rule Trace
                </h4>
                {backwardResult.supportedByRules.map((ruleEval, idx) => (
                  <div
                    key={ruleEval.ruleId}
                    className={`p-4 rounded-xl border ${
                      ruleEval.isSatisfied
                        ? 'bg-[#D1FAE5]/30 border-[#A7F3D0]'
                        : 'bg-white border-[#E2EBE4]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono-num font-bold text-[#56695E]">
                        Rule #{idx + 1} ({ruleEval.ruleId})
                      </span>
                      {ruleEval.isSatisfied ? (
                        <span className="text-xs font-bold text-[#065F46] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Satisfied
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-[#991B1B]">
                          Unsatisfied (
                          {!ruleEval.ageMatched && ruleEval.ageRequired
                            ? `requires ${getAgeLabel(ruleEval.ageRequired)} age`
                            : ''}
                          {!ruleEval.ageMatched && ruleEval.missingSymptoms.length > 0 ? ', ' : ''}
                          {ruleEval.missingSymptoms.length > 0 || ruleEval.ageMatched
                            ? `${ruleEval.missingSymptoms.length} missing`
                            : ''}
                          )
                        </span>
                      )}
                    </div>
                    <div className="space-y-1 text-xs text-[#34463C]">
                      <p>
                        <span className="font-semibold">Required Symptoms:</span>{' '}
                        {ruleEval.requiredSymptoms
                          .map((sId) => SYMPTOM_BY_ID[sId]?.label || sId)
                          .join(', ')}
                      </p>
                      {ruleEval.missingSymptoms.length > 0 && (
                        <p className="text-[#991B1B]">
                          <span className="font-semibold">Missing:</span>{' '}
                          {ruleEval.missingSymptoms
                            .map((sId) => SYMPTOM_BY_ID[sId]?.label || sId)
                            .join(', ')}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm sm:text-base text-[#4A5D52]">
                Expert system rules that matched conditions for your flock:
              </p>
              {relevantEvaluations.map((ev) => (
                <div
                  key={ev.ruleId}
                  className={`p-4 rounded-xl border ${
                    ev.isFullMatch
                      ? 'bg-[#F0F7F2] border-[#96C7A8]'
                      : 'bg-white border-[#DCE4DE]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span className="font-bold font-mono-num text-sm sm:text-base text-[#14231B]">
                      {ev.ruleId} → {ev.diseaseName}
                    </span>
                    <span className="text-sm font-mono-num font-semibold text-[#195E3B]">
                      {ev.matchedConditions}/{ev.totalConditions} conditions ·{' '}
                      {Math.round(
                        (ev.matchedSymptoms.length / Math.max(1, ev.symptomWeights.length)) * 100
                      )}
                      %
                    </span>
                  </div>
                  <p className="text-sm text-[#4A5D52]">
                    Matched:{' '}
                    {ev.ageRequired && ev.ageMatched ? `Age (${getAgeLabel(ev.ageRequired)}), ` : ''}
                    {ev.matchedSymptoms.map((s) => SYMPTOM_BY_ID[s]?.label || s).join(', ')}
                  </p>
                  {ev.missingSymptoms.length > 0 && (
                    <p className="text-sm text-[#6B7C72] mt-0.5">
                      Not selected:{' '}
                      {ev.missingSymptoms.map((s) => SYMPTOM_BY_ID[s]?.label || s).join(', ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#E6ECE7] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 bg-[#195E3B] hover:bg-[#134A2E] text-white font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
