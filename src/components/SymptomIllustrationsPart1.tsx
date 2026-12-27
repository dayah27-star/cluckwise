import React from 'react';

export function renderPart1Illustration(id: string): React.ReactNode | null {
  switch (id) {
    // --- AGE GROUPS ---
    case 'chick':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FEF9E7" />
          <ellipse cx="48" cy="74" rx="22" ry="5" fill="#EAD7A4" />
          {/* Fluffy yellow chick body */}
          <circle cx="52" cy="56" r="18" fill="#FCD34D" stroke="#B45309" strokeWidth="2" />
          <circle cx="38" cy="40" r="13" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
          {/* Little wing */}
          <path d="M48 52c8 0 13 6 11 12-5 2-12-2-11-12z" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
          {/* Beak & eye */}
          <polygon points="26,40 19,43 27,46" fill="#EA580C" stroke="#9A3412" strokeWidth="1.2" />
          <circle cx="34" cy="38" r="2.4" fill="#1F2937" />
          <circle cx="33.2" cy="37.2" r="0.8" fill="#FFFFFF" />
          {/* Legs */}
          <path d="M46 72v7m0 0l-4 2m4-2l3 2M56 72v7m0 0l-4 2m4-2l3 2" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'young':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#EFF6EE" />
          <ellipse cx="48" cy="77" rx="24" ry="5" fill="#D2E2D0" />
          {/* Growing grower bird */}
          <path d="M36 52c0-10 10-16 22-14l14-6-3 14c3 7-1 18-11 20-12 2-22-4-22-14z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="33" cy="38" r="10" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
          {/* Small growing comb */}
          <path d="M30 28c2-4 5-4 6 0 2-3 5-2 4 2" fill="#EF4444" stroke="#991B1B" strokeWidth="1.3" />
          <polygon points="23,37 16,40 24,42" fill="#F59E0B" stroke="#78350F" strokeWidth="1.2" />
          <circle cx="30" cy="36.5" r="2.2" fill="#1F2937" />
          <path d="M44 65v10m0 0l-4 2m4-2l4 2M56 64v11m0 0l-4 2m4-2l4 2" stroke="#B45309" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'adult':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#EEF4EF" />
          <ellipse cx="48" cy="79" rx="27" ry="5" fill="#CBDAC9" />
          {/* Tail */}
          <path d="M62 42l16-14-3 14 7-4-6 13-14-1z" fill="#9A3412" stroke="#451A03" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Adult hen body */}
          <path d="M28 50c0-11 10-16 22-14 10 2 18 9 17 19-1 9-10 14-21 14-11 0-18-8-18-19z" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          <path d="M38 50c8-2 15 2 16 9-6 4-15 2-16-9z" fill="#D97706" stroke="#78350F" strokeWidth="1.5" />
          {/* Neck & head */}
          <circle cx="29" cy="33" r="9.5" fill="#C2410C" stroke="#451A03" strokeWidth="2" />
          {/* Full red comb & wattle */}
          <path d="M24 24c1-5 5-5 6-1 2-4 5-4 6 0 2-3 5-2 4 3l-14-1z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.3" />
          <path d="M24 41c-2 4 1 7 4 6 2-1 2-5 0-6z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.2" />
          <polygon points="20,32 13,35 20,37" fill="#F59E0B" stroke="#78350F" strokeWidth="1.2" />
          <circle cx="26.5" cy="31.5" r="2" fill="#1F2937" />
          <path d="M42 69v8m0 0l-4 2m4-2l4 2M54 68v9m0 0l-4 2m4-2l4 2" stroke="#D97706" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );

    // --- FLOCK TYPES ---
    case 'layer':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F3F7F4" />
          {/* Egg basket & hen silhouette */}
          <path d="M22 46c0-10 8-16 17-15l7 2c7 3 11 10 9 18-2 7-9 11-17 11-9 0-16-7-16-16z" fill="#92400E" stroke="#451A03" strokeWidth="2" />
          <circle cx="25" cy="31" r="7.5" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          <path d="M21 24c1-4 4-4 5 0 2-3 4-2 4 1" fill="#DC2626" />
          <polygon points="18,30 12,32.5 18,34.5" fill="#F59E0B" />
          <circle cx="23" cy="30" r="1.6" fill="#111827" />
          {/* Two eggs in nest */}
          <path d="M46 66h34l-4 12H50z" fill="#D97706" stroke="#78350F" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="57" cy="61" rx="7" ry="9" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.8" />
          <ellipse cx="70" cy="62" rx="7" ry="9" fill="#FDE68A" stroke="#B45309" strokeWidth="1.8" />
        </svg>
      );
    case 'broiler':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F3F7F4" />
          <ellipse cx="48" cy="77" rx="28" ry="5" fill="#CBDAC9" />
          {/* Broad-breasted white meat chicken */}
          <path d="M24 52c0-13 12-20 28-18 12 1 21 9 20 20-1 10-11 16-24 16-14 0-24-7-24-18z" fill="#FFFFFF" stroke="#475569" strokeWidth="2.2" />
          <circle cx="29" cy="34" r="9.5" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
          <path d="M25 25c1-4 4-4 5-1 2-3 5-2 4 2" fill="#EF4444" stroke="#991B1B" strokeWidth="1.2" />
          <polygon points="20,33 14,36 20,38" fill="#F59E0B" stroke="#92400E" strokeWidth="1.2" />
          <circle cx="27" cy="32.5" r="2" fill="#1E293B" />
          <path d="M42 70v6m0 0l-4 2m4-2l4 2M56 69v7m0 0l-4 2m4-2l4 2" stroke="#D97706" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'native':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F3F7F4" />
          {/* Grass */}
          <path d="M16 76h64" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
          <path d="M22 76l-3-7M26 76l2-8M70 76l3-7M66 76l-2-8" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" />
          {/* Colorful free-range rooster/hen */}
          <path d="M60 40c8-10 18-12 20-4-4 5-8 8-13 11l11 3c-4 6-10 7-18 5z" fill="#065F46" stroke="#064E3B" strokeWidth="1.6" />
          <path d="M30 50c0-10 9-15 20-13 9 2 15 8 14 17-1 8-9 13-18 13-9 0-16-7-16-17z" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          <circle cx="31" cy="32" r="8.5" fill="#D97706" stroke="#451A03" strokeWidth="2" />
          <path d="M26 23c1-5 5-5 6 0 2-4 5-3 5 1" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.2" />
          <polygon points="22,31 16,33.5 23,35.5" fill="#F59E0B" />
          <circle cx="29" cy="30.5" r="1.8" fill="#111827" />
          <path d="M43 67v8m10-9v9" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    // --- GENERAL SIGNS (7) ---
    case 'decreased_appetite':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F8FAF8" />
          {/* Untouched full feed bowl */}
          <path d="M16 68h32l-4 11H20z" fill="#64748B" stroke="#334155" strokeWidth="1.8" />
          <path d="M19 68c4-9 22-9 26 0z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.5" />
          {/* Chicken turning away from bowl */}
          <path d="M48 54c0-9 8-14 18-13 8 1 14 6 14 15 0 8-7 13-16 13-9 0-16-6-16-15z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="67" cy="34" r="8.5" fill="#EA580C" stroke="#78350F" strokeWidth="2" />
          <polygon points="75,33 82,35.5 75,38" fill="#F59E0B" stroke="#78350F" strokeWidth="1.2" />
          <circle cx="69" cy="32.5" r="1.8" fill="#1F2937" />
          {/* Red X over bowl */}
          <circle cx="32" cy="48" r="9" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
          <path d="M28.5 44.5l7 7m0-7l-7 7" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'lethargy_weakness':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F8FAF8" />
          <ellipse cx="48" cy="76" rx="30" ry="5" fill="#DCE5DF" />
          {/* Low slumped chicken */}
          <path d="M24 62c0-10 11-16 26-16 14 0 24 6 24 16 0 7-8 11-24 11-16 0-26-4-26-11z" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          <circle cx="29" cy="52" r="9" fill="#C2410C" stroke="#451A03" strokeWidth="2" />
          <path d="M25 43c2-3 5-3 6 0" fill="#DC2626" />
          <polygon points="20,52 14,55 21,57" fill="#F59E0B" />
          {/* Half-closed tired eye */}
          <path d="M25 50.5h5" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          {/* Downward energy arrows */}
          <path d="M68 24v14m0 0l-4-4m4 4l4-4" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M56 28v10m0 0l-3.5-3.5m3.5 3.5l3.5-3.5" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'drowsy_sleepy':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F4F6FA" />
          {/* Sleeping chicken head close-up */}
          <path d="M24 78c4-18 14-28 28-28 14 0 22 10 24 28z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="48" cy="46" r="17" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
          <path d="M40 29c2-6 7-6 9-1 2-5 7-4 7 2" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.4" />
          <polygon points="31,46 22,49 32,52" fill="#EA580C" stroke="#7C2D12" strokeWidth="1.4" />
          {/* Closed sleepy curved eye */}
          <path d="M39 45c2.5 3 6.5 3 9 0" fill="none" stroke="#1F2937" strokeWidth="2.4" strokeLinecap="round" />
          {/* Zzz */}
          <text x="61" y="30" fill="#2563EB" fontSize="13" fontWeight="700" fontFamily="sans-serif">Z</text>
          <text x="70" y="22" fill="#3B82F6" fontSize="10" fontWeight="700" fontFamily="sans-serif">z</text>
        </svg>
      );
    case 'dull_ruffled_feathers':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F8FAF8" />
          {/* Jagged spiky ruffled chicken body */}
          <path
            d="M26 52l-4-6 7-3-3-7 8-1 4-6 6 3 6-5 5 5 8-3 2 7 8 2-4 7 6 5-7 5 3 6-8 2-6 5-7-2-7 3-6-5-8-1 3-7z"
            fill="#A16207"
            stroke="#422006"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="36" r="8.5" fill="#CA8A04" stroke="#422006" strokeWidth="2" />
          <polygon points="23,36 16,38.5 24,41" fill="#F59E0B" />
          <circle cx="29.5" cy="34.5" r="1.8" fill="#1F2937" />
          <path d="M44 68v9M54 68v9" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'thin_body_weight_loss':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F8FAF8" />
          {/* Dashed normal silhouette vs thin body */}
          <ellipse cx="48" cy="54" rx="22" ry="16" fill="none" stroke="#94A3B8" strokeWidth="1.8" strokeDasharray="4 3" />
          <path d="M34 52c3-8 14-10 24-6 6 2 10 8 7 13-4 5-16 6-24 2-6-3-8-6-7-9z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="31" cy="36" r="8" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <polygon points="23,35 17,37.5 23,39.5" fill="#F59E0B" />
          <circle cx="29" cy="34.5" r="1.6" fill="#111827" />
          <path d="M44 64v13M54 63v14" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
          {/* Inward thin arrows */}
          <path d="M48 22v11m0 0l-4-4m4 4l4-4" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'diarrhea_unspecified':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F7F5EE" />
          {/* Clean coop floor disc */}
          <ellipse cx="48" cy="64" rx="34" ry="14" fill="#E7E0CE" stroke="#CBD5C0" strokeWidth="1.5" />
          {/* Watery loose puddle */}
          <path
            d="M27 61c4-7 15-9 24-6 8 2 18 1 20 7 2 6-8 10-18 9-10-1-29-3-26-10z"
            fill="#84754E"
            stroke="#574D32"
            strokeWidth="1.8"
          />
          <circle cx="36" cy="58" r="3" fill="#A3946B" />
          <circle cx="66" cy="66" r="2.5" fill="#84754E" />
          {/* Drip lines */}
          <path d="M46 28c0 6-4 10-4 14a4 4 0 008 0c0-4-4-8-4-14z" fill="#84754E" stroke="#574D32" strokeWidth="1.5" />
        </svg>
      );
    case 'sudden_death':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FEF2F2" />
          {/* Straw floor */}
          <path d="M16 72h64" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
          {/* Bird lying sideways motionless */}
          <ellipse cx="52" cy="60" rx="22" ry="11" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="26" cy="62" r="8" fill="#B45309" stroke="#78350F" strokeWidth="2" />
          <polygon points="18,63 13,65 18,67" fill="#F59E0B" />
          {/* X eye */}
          <path d="M23 59l4 4m0-4l-4 4" stroke="#1F2937" strokeWidth="1.8" strokeLinecap="round" />
          {/* Alert triangle */}
          <polygon points="66,22 79,44 53,44" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M66 30v7m0 4v1" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'vomiting':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FEFCE8" />
          <ellipse cx="48" cy="76" rx="28" ry="6" fill="#E5E7EB" />
          {/* Chicken leaning forward with open beak */}
          <path d="M48 72c0-15 6-26 14-34l14 4c-3 10-2 20-1 30z" fill="#B45309" stroke="#78350F" strokeWidth="2" />
          <circle cx="54" cy="34" r="12" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <polygon points="42,32 29,34 42,37" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
          <polygon points="42,38 30,43 43,41" fill="#D97706" stroke="#78350F" strokeWidth="1.5" />
          <circle cx="50" cy="31" r="2" fill="#111827" />
          {/* Liquid & feed stream dripping onto ground */}
          <path d="M31 41c-5 8-6 18-5 29" fill="none" stroke="#84CC16" strokeWidth="4" strokeLinecap="round" />
          <path d="M27 45c-4 6-6 12-6 19" fill="none" stroke="#EAB308" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="3 3" />
          <ellipse cx="26" cy="74" rx="13" ry="4.5" fill="#A3E635" stroke="#4D7C0F" strokeWidth="1.6" />
        </svg>
      );

    // --- RESPIRATORY SIGNS (4) ---
    case 'shortness_of_breath':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#EFF6FF" />
          {/* Stretched neck & head gasping */}
          <path d="M38 80c2-16 4-28 10-38l16 4c-4 12-4 22-3 34z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="52" cy="36" r="12" fill="#EA580C" stroke="#78350F" strokeWidth="2" />
          <path d="M48 24c2-4 5-4 6 0 2-3 5-2 4 2" fill="#DC2626" />
          {/* Wide open gasping beak */}
          <polygon points="41,31 24,25 40,36" fill="#F59E0B" stroke="#78350F" strokeWidth="1.6" />
          <polygon points="40,37 25,43 42,42" fill="#D97706" stroke="#78350F" strokeWidth="1.6" />
          <circle cx="48" cy="33" r="2" fill="#111827" />
          {/* Air gasp arcs */}
          <path d="M18 28c-3 4-3 9 0 13M12 25c-4 6-4 13 0 19" fill="none" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'snoring_rattling_breath':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#EFF6FF" />
          {/* Hen head & throat */}
          <path d="M36 80c0-14 4-26 12-34l16 2c-2 10-1 22 0 32z" fill="#B45309" stroke="#78350F" strokeWidth="2" />
          <circle cx="50" cy="38" r="13" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <polygon points="37,37 26,40 38,43" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
          <circle cx="46" cy="35" r="2" fill="#111827" />
          {/* Rattling throat wave & wet bubbles */}
          <path d="M39 54c4 2 4 6 0 8s-4 6 0 8" fill="none" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M32 56c3 2 3 5 0 7" fill="none" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
          <circle cx="24" cy="48" r="2.8" fill="#93C5FD" stroke="#2563EB" strokeWidth="1.2" />
          <circle cx="19" cy="42" r="2" fill="#BFDBFE" stroke="#2563EB" strokeWidth="1.2" />
        </svg>
      );
    case 'coughing':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FEF3C7" />
          <path d="M40 80c0-15 6-26 14-35l14 4c-3 10-2 21-1 31z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="52" cy="39" r="12" fill="#EA580C" stroke="#78350F" strokeWidth="2" />
          <polygon points="40,36 27,34 40,40" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
          <polygon points="40,41 28,45 41,44" fill="#D97706" stroke="#78350F" strokeWidth="1.5" />
          <circle cx="48" cy="36" r="2" fill="#111827" />
          {/* Sharp cough burst lines */}
          <path d="M23 36l-9-5M22 40h-10M24 44l-8 6" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'sneezing':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#EFF6FF" />
          <path d="M44 80c0-14 4-24 12-34l14 4c-3 10-2 20-1 30z" fill="#B45309" stroke="#78350F" strokeWidth="2" />
          <circle cx="54" cy="40" r="12" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <polygon points="42,38 30,40 42,43" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
          <circle cx="50" cy="37" r="2" fill="#111827" />
          {/* Fine spray droplets from nostrils */}
          <path d="M28 38l-11-6M27 40l-13 0M28 43l-11 6" stroke="#2563EB" strokeWidth="1.8" strokeDasharray="2 3" strokeLinecap="round" />
          <circle cx="18" cy="33" r="1.8" fill="#3B82F6" />
          <circle cx="15" cy="40" r="2.2" fill="#3B82F6" />
          <circle cx="20" cy="47" r="1.8" fill="#3B82F6" />
        </svg>
      );
    case 'tracheal_disturbance':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FFF1F2" />
          {/* Neck and head showing irritated windpipe / trachea */}
          <path d="M40 82c1-16 4-28 11-37l16 3c-4 11-3 22-2 34z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="53" cy="36" r="12" fill="#EA580C" stroke="#78350F" strokeWidth="2" />
          <polygon points="41,34 28,32 41,38" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
          <polygon points="41,39 29,43 42,42" fill="#D97706" stroke="#78350F" strokeWidth="1.5" />
          <circle cx="49" cy="33" r="2" fill="#111827" />
          {/* Highlighted windpipe/trachea in neck with sound/irritation rings */}
          <path d="M51 47v28" stroke="#FCA5A5" strokeWidth="6" strokeLinecap="round" />
          <path d="M51 47v28" stroke="#DC2626" strokeWidth="2.4" strokeDasharray="3 3" strokeLinecap="round" />
          <path d="M35 54c-4 3-4 8 0 11M28 51c-5 5-5 12 0 17" fill="none" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    // --- HEAD & EYE SIGNS (5) ---
    case 'swollen_face_sinuses':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FFF1F2" />
          {/* Front/3-4 chicken face with puffy swollen cheeks/sinus */}
          <path d="M26 80c2-16 8-28 22-28s20 12 22 28z" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
          <circle cx="48" cy="44" r="19" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
          <path d="M41 25c2-6 6-6 7 0 2-5 6-4 6 1" fill="#DC2626" />
          {/* Puffy swollen cheek/sinus highlights */}
          <ellipse cx="36" cy="49" rx="8" ry="6.5" fill="#FCA5A5" stroke="#DC2626" strokeWidth="2" />
          <ellipse cx="60" cy="49" rx="8" ry="6.5" fill="#FCA5A5" stroke="#DC2626" strokeWidth="2" />
          {/* Narrowed eyes */}
          <path d="M33 42h6M57 42h6" stroke="#1F2937" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="44,48 52,48 48,57" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
        </svg>
      );
    case 'swollen_head':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FFF1F2" />
          {/* Enlarged swollen head relative to neck */}
          <path d="M38 80l2-20h16l2 20z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="48" cy="40" r="24" fill="#FCA5A5" stroke="#B91C1C" strokeWidth="2.4" />
          <path d="M41 16c2-5 6-5 7-1 2-4 6-3 6 2" fill="#DC2626" />
          <circle cx="38" cy="36" r="2.2" fill="#1F2937" />
          <circle cx="58" cy="36" r="2.2" fill="#1F2937" />
          <polygon points="44,44 52,44 48,52" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
          {/* Outward expansion arrows */}
          <path d="M18 40h-6m0 0l3-3m-3 3l3 3M78 40h6m0 0l-3-3m3 3l-3 3" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'swollen_nostrils':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FFF7ED" />
          {/* Zoomed side head + beak focusing on swollen nostrils */}
          <path d="M42 78c0-18 8-34 24-38 8-2 14 2 14 14v24z" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
          <polygon points="44,44 16,54 44,58" fill="#F59E0B" stroke="#78350F" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="58" cy="44" r="3" fill="#1F2937" />
          {/* Swollen raised red-pink nostril cere */}
          <ellipse cx="38" cy="44" rx="7" ry="5" fill="#FCA5A5" stroke="#DC2626" strokeWidth="2.2" />
          <circle cx="37" cy="44" r="1.5" fill="#7F1D1D" />
          <circle cx="38" cy="44" r="13" fill="none" stroke="#DC2626" strokeWidth="1.5" strokeDasharray="3 3" />
        </svg>
      );
    case 'red_eyelids':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FFF1F2" />
          {/* Zoomed eye with bright red inflamed eyelid ring */}
          <circle cx="48" cy="48" r="28" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
          <circle cx="48" cy="48" r="17" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
          <circle cx="48" cy="48" r="10.5" fill="#FBBF24" stroke="#78350F" strokeWidth="1.5" />
          <circle cx="48" cy="48" r="5" fill="#111827" />
          <circle cx="45.5" cy="45.5" r="1.8" fill="#FFFFFF" />
        </svg>
      );
    case 'eye_nose_discharge':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#EFF6FF" />
          <path d="M40 78c0-18 8-32 22-36 9-3 16 4 16 16v20z" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
          <polygon points="42,46 18,54 42,58" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
          <circle cx="56" cy="44" r="3.5" fill="#1F2937" />
          {/* Watery/foamy droplets from eye & nostril */}
          <path d="M56 50c0 5-3 8-3 11a3 3 0 006 0c0-3-3-6-3-11z" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="1.4" />
          <path d="M31 53c0 5-3 8-3 11a3 3 0 006 0c0-3-3-6-3-11z" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="1.4" />
          <circle cx="51" cy="47" r="2.2" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1" />
          <circle cx="49" cy="51" r="1.8" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1" />
        </svg>
      );
    case 'foaming_at_mouth':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#EFF6FF" />
          {/* Side head & open beak */}
          <path d="M44 78c0-18 8-32 22-36 9-3 16 4 16 16v20z" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
          <polygon points="46,44 21,50 46,53" fill="#F59E0B" stroke="#78350F" strokeWidth="1.8" />
          <polygon points="46,54 22,59 46,60" fill="#D97706" stroke="#78350F" strokeWidth="1.8" />
          <circle cx="58" cy="42" r="3" fill="#1F2937" />
          {/* Frothy white bubbles & foam around beak */}
          <circle cx="25" cy="55" r="5" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="1.5" />
          <circle cx="31" cy="58" r="4.2" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="1.4" />
          <circle cx="20" cy="60" r="3.8" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="1.4" />
          <circle cx="27" cy="63" r="3.2" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="1.3" />
          <circle cx="15" cy="55" r="2.6" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="1.2" />
          <circle cx="35" cy="53" r="3" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="1.3" />
        </svg>
      );

    // --- COMB, WATTLE & SKIN SIGNS (7) ---
    case 'bluish_purple_comb':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F5F3FF" />
          <path d="M36 78c0-14 6-26 16-30l14 4c-2 10-2 18-1 26z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="50" cy="44" r="14" fill="#A855F7" fillOpacity="0.35" stroke="#581C87" strokeWidth="2" />
          {/* Distinct dark bluish-purple comb */}
          <path d="M40 31c1-9 7-9 9-2 3-7 8-6 9 1 3-5 8-3 7 5l-25-2z" fill="#5B21B6" stroke="#3B0764" strokeWidth="2" />
          <polygon points="36,42 25,46 37,49" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
          <circle cx="46" cy="41" r="2.2" fill="#1F2937" />
        </svg>
      );
    case 'pale_comb':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F8FAFC" />
          <path d="M36 78c0-14 6-26 16-30l14 4c-2 10-2 18-1 26z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="50" cy="44" r="14" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
          {/* Very pale washed-out whitish-pink comb */}
          <path d="M40 31c1-9 7-9 9-2 3-7 8-6 9 1 3-5 8-3 7 5l-25-2z" fill="#FECDD3" stroke="#9F1239" strokeWidth="1.8" strokeDasharray="3 2" />
          <polygon points="36,42 25,46 37,49" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
          <circle cx="46" cy="41" r="2.2" fill="#1F2937" />
        </svg>
      );
    case 'red_swollen_comb':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FFF1F2" />
          <path d="M36 78c0-14 6-26 16-30l14 4c-2 10-2 18-1 26z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="50" cy="47" r="13.5" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
          {/* Oversized bright red swollen comb */}
          <path d="M36 35c0-14 9-15 12-4 3-11 11-10 12 0 4-8 11-5 9 6l-33-2z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.2" />
          <polygon points="37,45 26,49 38,52" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
          <circle cx="46" cy="44" r="2.2" fill="#1F2937" />
        </svg>
      );
    case 'swollen_wattle':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FFF1F2" />
          <path d="M38 78c0-14 6-24 14-28l14 4c-2 10-2 16-1 24z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="50" cy="39" r="13" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
          <path d="M43 26c2-5 6-5 7 0 2-4 5-3 5 1" fill="#EF4444" />
          <polygon points="37,38 26,41 38,44" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
          <circle cx="46" cy="36" r="2.2" fill="#1F2937" />
          {/* Enlarged swollen wattles highlighted */}
          <ellipse cx="42" cy="56" rx="7" ry="10" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.2" />
          <circle cx="42" cy="56" r="13" fill="none" stroke="#DC2626" strokeWidth="1.5" strokeDasharray="3 3" />
        </svg>
      );
    case 'pale_face':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F8FAFC" />
          <path d="M36 78c0-14 6-26 16-30l14 4c-2 10-2 18-1 26z" fill="#B45309" stroke="#78350F" strokeWidth="2" />
          {/* Very pale whitish face skin */}
          <circle cx="50" cy="43" r="14.5" fill="#F8FAFC" stroke="#64748B" strokeWidth="2" />
          <path d="M42 29c2-5 5-5 6 0 2-4 5-3 5 1" fill="#FCA5A5" stroke="#BE123C" strokeWidth="1.3" />
          <polygon points="36,42 25,45 37,48" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
          <circle cx="46" cy="40" r="2.2" fill="#1F2937" />
        </svg>
      );
    case 'bleeding_under_skin':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FFF1F2" />
          {/* Skin/wing area showing dark bruised hemorrhages */}
          <path d="M18 52c8-20 34-26 56-14 6 12-4 32-24 36-18 4-36-6-32-22z" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
          <ellipse cx="42" cy="48" rx="9" ry="6" fill="#991B1B" fillOpacity="0.75" />
          <ellipse cx="57" cy="56" rx="7" ry="5" fill="#7F1D1D" fillOpacity="0.8" />
          <circle cx="34" cy="59" r="4" fill="#DC2626" fillOpacity="0.7" />
        </svg>
      );
    case 'pinpoint_hemorrhages':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FFF1F2" />
          {/* Chicken leg & foot pad with pinpoint red spots */}
          <path d="M42 18h12l-2 40 16 14-4 4-15-10-2 14h-6l1-14-14 10-4-4 16-14z" fill="#FCD34D" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
          {/* Tiny pinpoint red hemorrhages */}
          <circle cx="46" cy="28" r="2" fill="#DC2626" />
          <circle cx="50" cy="35" r="1.8" fill="#DC2626" />
          <circle cx="45" cy="44" r="2" fill="#DC2626" />
          <circle cx="49" cy="52" r="1.8" fill="#DC2626" />
          <circle cx="36" cy="66" r="1.8" fill="#DC2626" />
          <circle cx="58" cy="67" r="1.8" fill="#DC2626" />
        </svg>
      );

    default:
      return null;
  }
}
