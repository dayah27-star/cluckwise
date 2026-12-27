import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  History,
  Stethoscope,
} from 'lucide-react';
import { APP_BRANDING } from '../config/branding';
import { SYMPTOM_BY_ID, getRecordMatchPercent } from '../data/poultryKnowledgeBase';
import type { SavedDiagnosisRecord } from '../lib/backend';
import { BrandMark } from './BrandMark';

interface DashboardViewProps {
  userName: string;
  recentDiagnoses: SavedDiagnosisRecord[];
  loadingHistory: boolean;
  onStartDiagnosis: () => void;
  onOpenDiseases: () => void;
  onOpenHistory: () => void;
  onSelectRecord: (record: SavedDiagnosisRecord) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  userName,
  recentDiagnoses,
  loadingHistory,
  onStartDiagnosis,
  onOpenDiseases,
  onOpenHistory,
  onSelectRecord,
}) => {
  const [heroImgError, setHeroImgError] = useState(false);

  const formatDate = (date: Date) =>
    date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  return (
    <div className="space-y-8">
      {/* Hero Banner matching PoultryDiag screenshot */}
      <section className="bg-white border border-[#DCE4DE] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center bg-gradient-to-br from-[#F4F8F5] via-white to-white">
          <p className="text-sm font-semibold text-[#195E3B] mb-2">
            Welcome back, {userName}
          </p>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#14231B] tracking-tight leading-tight mb-4 [text-wrap:balance]">
            Welcome to Chicken Disease Diagnosis Expert System
          </h1>
          <p className="text-base sm:text-lg text-[#43564B] leading-relaxed mb-7 max-w-xl">
            Identify possible chicken diseases by picking easy-to-understand symptom pictures, using veterinary expert rules and symptom matching.
          </p>
          <div>
            <button
              type="button"
              onClick={onStartDiagnosis}
              className="inline-flex items-center gap-2.5 px-7 py-4 bg-[#195E3B] hover:bg-[#134A2E] text-white text-base sm:text-lg font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Start New Diagnosis</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full bg-[#E9EFEA]">
          {!heroImgError ? (
            <img
              src={APP_BRANDING.heroImage}
              alt="Healthy farm hen in sunlit coop"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#133F29] text-white p-8">
              <BrandMark className="w-16 h-16" />
            </div>
          )}
        </div>
      </section>

      {/* 3 Quick Action Cards matching screenshot */}
      <section aria-label="Quick actions" className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <button
          type="button"
          onClick={onStartDiagnosis}
          className="text-left bg-white border border-[#DCE4DE] hover:border-[#195E3B] rounded-2xl p-6 transition-colors cursor-pointer flex items-start gap-4 group"
        >
          <div className="w-12 h-12 rounded-xl bg-[#EAF3ED] text-[#195E3B] flex items-center justify-center shrink-0 group-hover:bg-[#195E3B] group-hover:text-white transition-colors">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#14231B] mb-1">
              Diagnose Disease
            </h2>
            <p className="text-sm sm:text-base text-[#4A5D52] leading-snug">
              Select symptoms with pictures and get the most likely disease.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenDiseases}
          className="text-left bg-white border border-[#DCE4DE] hover:border-[#195E3B] rounded-2xl p-6 transition-colors cursor-pointer flex items-start gap-4 group"
        >
          <div className="w-12 h-12 rounded-xl bg-[#EAF3ED] text-[#195E3B] flex items-center justify-center shrink-0 group-hover:bg-[#195E3B] group-hover:text-white transition-colors">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#14231B] mb-1">
              Disease Information
            </h2>
            <p className="text-sm sm:text-base text-[#4A5D52] leading-snug">
              Learn about 12 common chicken diseases and how to care for birds.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenHistory}
          className="text-left bg-white border border-[#DCE4DE] hover:border-[#195E3B] rounded-2xl p-6 transition-colors cursor-pointer flex items-start gap-4 group"
        >
          <div className="w-12 h-12 rounded-xl bg-[#EAF3ED] text-[#195E3B] flex items-center justify-center shrink-0 group-hover:bg-[#195E3B] group-hover:text-white transition-colors">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#14231B] mb-1">
              Diagnosis History
            </h2>
            <p className="text-sm sm:text-base text-[#4A5D52] leading-snug">
              View your past saved diagnosis results and notes anytime.
            </p>
          </div>
        </button>
      </section>

      {/* Recent Checks Summary */}
      <section className="bg-white border border-[#DCE4DE] rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl font-bold text-[#14231B]">
              Recent Saved Checks
            </h2>
            <p className="text-sm sm:text-base text-[#4A5D52]">
              Your latest flock checks saved to your account.
            </p>
          </div>
          {recentDiagnoses.length > 0 && (
            <button
              type="button"
              onClick={onOpenHistory}
              className="text-sm sm:text-base font-semibold text-[#195E3B] hover:underline cursor-pointer whitespace-nowrap"
            >
              See all history →
            </button>
          )}
        </div>

        {loadingHistory ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-14 rounded-xl bg-[#F2F5F3] animate-pulse" />
            ))}
          </div>
        ) : recentDiagnoses.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-[#CBD6CE] rounded-xl px-4">
            <p className="text-base font-medium text-[#23372C] mb-1">
              You have no saved diagnoses yet.
            </p>
            <p className="text-sm sm:text-base text-[#4A5D52] mb-5">
              Start your first check using clear symptom pictures, and it will appear here automatically.
            </p>
            <button
              type="button"
              onClick={onStartDiagnosis}
              className="px-5 py-3 bg-[#195E3B] hover:bg-[#134A2E] text-white font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              Start First Diagnosis
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#E6ECE7]">
            {recentDiagnoses.slice(0, 3).map((rec) => {
              const firstSymptoms = rec.selectedSymptoms
                .slice(0, 2)
                .map((id) => SYMPTOM_BY_ID[id]?.label || id)
                .join(', ');
              const extraCount = Math.max(0, rec.selectedSymptoms.length - 2);
              return (
                <div
                  key={rec.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-sm text-[#4A5D52] mb-1">
                      <span className="font-mono-num">{formatDate(rec.createdAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{rec.ageGroup}</span>
                    </div>
                    <p className="text-base sm:text-lg font-bold text-[#14231B]">
                      {rec.primaryDisease}
                    </p>
                    <p className="text-sm sm:text-base text-[#4A5D52] truncate">
                      Signs: {firstSymptoms}
                      {extraCount > 0 ? ` (+${extraCount} more)` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-base font-bold font-mono-num text-[#195E3B]">
                      {getRecordMatchPercent(
                        rec.ageGroup,
                        rec.selectedSymptoms,
                        rec.primaryDisease,
                        rec.certaintyFactor
                      )}
                      % match
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectRecord(rec)}
                      className="px-4 py-2.5 rounded-xl border border-[#CBD6CE] text-sm font-semibold text-[#14231B] hover:border-[#195E3B] hover:bg-[#F3F7F4] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      View
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
