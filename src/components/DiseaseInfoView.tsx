import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Search } from 'lucide-react';
import { APP_BRANDING } from '../config/branding';
import {
  DISEASES,
  mergeDiseasesWithCustom,
  resolveDiseaseSymptoms,
  type DiseaseInfo,
} from '../data/poultryKnowledgeBase';
import { subscribeCustomDiseases } from '../lib/backend';
import { SymptomIllustration } from './SymptomIllustration';

export const DiseaseInfoView: React.FC = () => {
  const [diseasesList, setDiseasesList] = useState<DiseaseInfo[]>(DISEASES);
  const [searchTerm, setSearchTerm] = useState('');
  const [causeFilter, setCauseFilter] = useState<'all' | 'Viral' | 'Bacterial' | 'Parasitic'>('all');
  const [selectedDiseaseId, setSelectedDiseaseId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeCustomDiseases(
      (items) => {
        setDiseasesList(mergeDiseasesWithCustom(items));
      },
      () => {}
    );
    return () => unsub();
  }, []);

  const selectedDisease = useMemo(
    () => (selectedDiseaseId ? diseasesList.find((d) => d.id === selectedDiseaseId) || null : null),
    [diseasesList, selectedDiseaseId]
  );

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return diseasesList.filter((d) => {
      if (causeFilter !== 'all' && d.causeType !== causeFilter) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q)
      );
    });
  }, [causeFilter, diseasesList, searchTerm]);

  if (selectedDisease) {
    const signs = resolveDiseaseSymptoms(selectedDisease);
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setSelectedDiseaseId(null)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#CBD6CE] text-base font-semibold text-[#14231B] hover:bg-[#F3F7F4] cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to All Diseases</span>
        </button>

        <div className="bg-white border border-[#DCE4DE] rounded-2xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch border-b border-[#E6ECE7]">
            <div className="lg:col-span-5 min-h-[220px] bg-[#E9EFEA]">
              <img
                src={selectedDisease.image || APP_BRANDING.diseaseImages[selectedDisease.id]}
                alt={selectedDisease.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
              <p className="text-sm font-semibold text-[#195E3B]">
                {selectedDisease.causeType} Illness · {selectedDisease.affectedAges}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#14231B]">
                {selectedDisease.name}
              </h1>
              <p className="text-base sm:text-lg text-[#43564B] leading-relaxed">
                {selectedDisease.summary}
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-8">
            <div>
              <h2 className="text-xl font-bold text-[#14231B] mb-3">
                Recommended Care &amp; Prevention Steps
              </h2>
              <div className="p-5 rounded-2xl bg-[#EEF6F0] border border-[#C5DEC9]">
                <ul className="space-y-3">
                  {selectedDisease.actions.map((act, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-base text-[#1E3327]"
                    >
                      <span className="w-6 h-6 rounded-full bg-[#195E3B] text-white text-xs font-bold font-mono-num flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#14231B] mb-1">
                Common Warning Signs (With Pictures)
              </h2>
              <p className="text-sm sm:text-base text-[#4A5D52] mb-4">
                Look for these visual clues when checking your chickens for {selectedDisease.name}.
              </p>
              {signs.length === 0 ? (
                <p className="text-sm text-[#56695E] p-4 rounded-xl bg-[#FAFBF9] border border-[#DCE4DE]">
                  No specific warning signs listed yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {signs.map((sym) => (
                    <div
                      key={sym.id}
                      className="p-4 rounded-xl border border-[#DCE4DE] bg-[#FAFBF9] flex items-start gap-4"
                    >
                      <SymptomIllustration id={sym.id} imageSrc={sym.image} className="w-16 h-16" />
                      <div>
                        <p className="text-base font-bold text-[#14231B]">{sym.label}</p>
                        <p className="text-sm text-[#4A5D52] mt-1">
                          {sym.plainDescription}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#DCE4DE] rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BookOpen className="w-6 h-6 text-[#195E3B] shrink-0" />
          <div>
            <h1 className="text-2xl font-bold text-[#14231B]">
              Disease Information
            </h1>
            <p className="text-sm sm:text-base text-[#4A5D52]">
              Browse all {diseasesList.length} poultry diseases covered by our expert diagnosis guide.
            </p>
          </div>
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-[#56695E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search disease..."
            aria-label="Search disease"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#CBD6CE] text-base text-[#14231B] focus:outline-none focus:border-[#195E3B]"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'Viral', 'Bacterial', 'Parasitic'] as const).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setCauseFilter(type)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              causeFilter === type
                ? 'bg-[#195E3B] text-white'
                : 'bg-[#F2F6F3] text-[#23372C] hover:bg-[#E2EBE4]'
            }`}
          >
            {type === 'all' ? `All Diseases (${diseasesList.length})` : type}
          </button>
        ))}
      </div>

      {/* 2-Column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((disease) => (
          <div
            key={disease.id}
            className="p-5 rounded-2xl border border-[#DCE4DE] hover:border-[#195E3B] transition-colors bg-white flex flex-col sm:flex-row gap-4 items-start"
          >
            <img
              src={disease.image || APP_BRANDING.diseaseImages[disease.id]}
              alt={disease.name}
              referrerPolicy="no-referrer"
              className="w-full sm:w-32 h-36 sm:h-28 rounded-xl object-cover shrink-0 bg-[#E9EFEA]"
            />
            <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
              <div>
                <p className="text-xs font-semibold text-[#56695E] mb-1">
                  {disease.causeType} · {disease.affectedAges}
                </p>
                <h2 className="text-lg font-bold text-[#14231B] mb-1">
                  {disease.name}
                </h2>
                <p className="text-sm sm:text-base text-[#4A5D52] line-clamp-2 mb-3">
                  {disease.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDiseaseId(disease.id)}
                className="inline-flex items-center gap-1.5 text-sm sm:text-base font-semibold text-[#195E3B] hover:underline cursor-pointer self-start"
              >
                <span>View Details</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
