import React from 'react';

export function renderPart2Illustration(id: string): React.ReactNode | null {
  switch (id) {
    // --- DROPPINGS SIGNS (7) ---
    case 'whitish_diarrhea':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F1F5F2" />
          <ellipse cx="48" cy="56" rx="34" ry="20" fill="#CBD5C0" stroke="#94A3B8" strokeWidth="1.5" />
          {/* Chalky white diarrhea puddle */}
          <path d="M26 55c5-10 20-12 31-8 9 3 16 2 15 11-1 8-13 11-24 9-11-2-26-4-22-12z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.8" />
          <circle cx="37" cy="54" r="3" fill="#E2E8F0" />
          <circle cx="62" cy="58" r="2.5" fill="#E2E8F0" />
          <circle cx="68" cy="44" r="2.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />
        </svg>
      );
    case 'mucoid_slimy_diarrhea':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F1F5F2" />
          <ellipse cx="48" cy="58" rx="34" ry="18" fill="#D5DEC9" />
          {/* Glossy slimy mucoid puddle */}
          <path d="M25 56c4-9 17-12 29-7 10 4 19 3 17 11-2 7-14 9-25 8-12-1-24-4-21-12z" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.8" />
          {/* Shiny mucus highlights */}
          <path d="M35 53c5-3 12-2 17 1M44 61c6 1 12 0 17-3" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M50 30c0 6-3 11-3 15a3 3 0 006 0c0-4-3-9-3-15z" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.4" />
        </svg>
      );
    case 'white_feces_anus':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FEF9E7" />
          {/* Rear view of chick/bird showing tail feathers & white paste stuck around vent */}
          <ellipse cx="48" cy="52" rx="22" ry="20" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
          <path d="M34 35l14-14 14 14z" fill="#F59E0B" stroke="#92400E" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Vent + chalky white crust */}
          <circle cx="48" cy="56" r="8" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.8" />
          <circle cx="48" cy="55" r="2.2" fill="#94A3B8" />
          <path d="M43 62c2 5 8 5 10 0" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.4" />
          <path d="M37 72v8M59 72v8" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'soiled_feathers_vent':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F7F5EE" />
          {/* Rear feather view with stained/dirty feathers below tail */}
          <ellipse cx="48" cy="50" rx="23" ry="21" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <path d="M32 32l16-14 16 14z" fill="#92400E" stroke="#451A03" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Soiled messy patch */}
          <path d="M37 52c4-3 18-3 22 0 4 7-1 17-11 17s-15-10-11-17z" fill="#78716C" stroke="#44403C" strokeWidth="1.6" />
          <path d="M42 58v9M48 59v11M54 58v9" stroke="#292524" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M38 71v9M58 71v9" stroke="#B45309" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'greenish_diarrhea':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#ECFDF5" />
          <ellipse cx="48" cy="56" rx="34" ry="20" fill="#D1FAE5" />
          {/* Bright/dark green watery droppings */}
          <path d="M24 55c5-10 19-12 31-8 9 3 18 2 17 11-1 8-14 11-26 9-12-2-26-4-22-12z" fill="#15803D" stroke="#14532D" strokeWidth="1.8" />
          <circle cx="38" cy="55" r="3" fill="#22C55E" />
          <circle cx="66" cy="43" r="2.8" fill="#16A34A" />
          <circle cx="28" cy="68" r="2.2" fill="#16A34A" />
        </svg>
      );
    case 'greenish_yellow_droppings':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FEFCE8" />
          <ellipse cx="48" cy="56" rx="34" ry="20" fill="#ECFCCB" />
          {/* Green outer + mustard yellow center */}
          <path d="M25 56c4-9 18-12 30-8 9 3 18 2 17 11-1 7-14 10-26 8-11-1-24-3-21-11z" fill="#65A30D" stroke="#3F6212" strokeWidth="1.8" />
          <ellipse cx="46" cy="56" rx="11" ry="6" fill="#EAB308" />
          <circle cx="62" cy="55" r="4" fill="#FACC15" />
        </svg>
      );
    case 'bloody_droppings':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FFF1F2" />
          <ellipse cx="48" cy="56" rx="34" ry="20" fill="#F3E8E2" />
          {/* Droppings streaked/pooled dark red blood */}
          <path d="M25 56c4-9 18-12 30-8 9 3 18 2 17 11-1 7-14 10-26 8-11-1-24-3-21-11z" fill="#78350F" stroke="#451A03" strokeWidth="1.6" />
          <path d="M32 54c6-4 14-3 19 2s-6 8-14 6c-6-2-8-6-5-8z" fill="#DC2626" />
          <circle cx="60" cy="57" r="4.5" fill="#B91C1C" />
          <circle cx="67" cy="45" r="2.5" fill="#DC2626" />
        </svg>
      );

    // --- NERVOUS SIGNS (5) ---
    case 'paralysis_legs_wings':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FEF2F2" />
          <path d="M14 70h68" stroke="#CBD5E1" strokeWidth="2" />
          {/* Splayed wings & stretched out legs */}
          <path d="M28 55l-16 8 10 5z" fill="#B45309" stroke="#451A03" strokeWidth="1.8" />
          <path d="M64 55l18 7-12 6z" fill="#B45309" stroke="#451A03" strokeWidth="1.8" />
          <ellipse cx="46" cy="56" rx="17" ry="12" fill="#D97706" stroke="#451A03" strokeWidth="2" />
          <circle cx="32" cy="43" r="8" fill="#EA580C" stroke="#451A03" strokeWidth="2" />
          <polygon points="24,42 18,45 25,47" fill="#F59E0B" />
          <circle cx="30" cy="41.5" r="1.6" fill="#111827" />
          {/* Legs stretched out helplessly sideways */}
          <path d="M52 66l20 8M44 67l-16 8" stroke="#D97706" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 'twisted_head':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FEF3C7" />
          <ellipse cx="50" cy="76" rx="24" ry="5" fill="#E5D5B5" />
          {/* Body */}
          <ellipse cx="52" cy="58" rx="18" ry="13" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          {/* S-curved twisted neck looking backward/upside-down */}
          <path d="M38 54c-10-4-14-18-6-26 6-6 18-4 17 4" fill="none" stroke="#C2410C" strokeWidth="8" strokeLinecap="round" />
          <circle cx="46" cy="30" r="8.5" fill="#EA580C" stroke="#451A03" strokeWidth="2" />
          <polygon points="54,28 61,24 54,32" fill="#F59E0B" stroke="#78350F" strokeWidth="1.2" />
          <circle cx="48" cy="31" r="1.8" fill="#111827" />
          {/* Spiral dizziness arc */}
          <path d="M22 24c4-5 11-5 14 0" fill="none" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 3" />
          <path d="M46 70v6M58 70v6" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'staggering_stumbling':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FFF7ED" />
          {/* Tilted off-balance chicken */}
          <g transform="rotate(-14 48 52)">
            <ellipse cx="50" cy="54" rx="18" ry="13" fill="#D97706" stroke="#451A03" strokeWidth="2" />
            <circle cx="34" cy="36" r="8.5" fill="#EA580C" stroke="#451A03" strokeWidth="2" />
            <polygon points="26,35 19,38 26,40" fill="#F59E0B" />
            <circle cx="32" cy="34.5" r="1.8" fill="#111827" />
            <path d="M44 66l-5 10M56 66l6 9" stroke="#B45309" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          {/* Wobble motion arcs */}
          <path d="M18 46c-3 6-3 12 0 18M76 42c3 6 3 12 0 18" fill="none" stroke="#EA580C" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="3 3" />
        </svg>
      );
    case 'lame_legs':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FFF7ED" />
          <ellipse cx="48" cy="78" rx="22" ry="4" fill="#E2E8F0" />
          {/* Bird standing on one leg with the other leg pulled up injured */}
          <ellipse cx="50" cy="48" rx="18" ry="13" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          <circle cx="34" cy="32" r="8.5" fill="#D97706" stroke="#451A03" strokeWidth="2" />
          <polygon points="26,31 19,34 26,36" fill="#F59E0B" />
          <circle cx="32" cy="30.5" r="1.8" fill="#111827" />
          {/* Good standing leg */}
          <path d="M54 60v16m0 0l-4 2m4-2l4 2" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
          {/* Raised bent lame leg with red highlight */}
          <path d="M44 60l-6 6 5 4" fill="none" stroke="#DC2626" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="41" cy="67" r="9" fill="none" stroke="#DC2626" strokeWidth="1.6" strokeDasharray="3 2" />
        </svg>
      );
    case 'paralysis_crop':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FFF1F2" />
          {/* Chicken profile showing bulging sagging crop pouch on chest */}
          <path d="M38 56c4-14 14-20 26-16 8 3 12 10 10 19-3 9-14 13-25 11-9-2-13-7-11-14z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="42" cy="28" r="9" fill="#EA580C" stroke="#78350F" strokeWidth="2" />
          <polygon points="33,27 25,30 33,32" fill="#F59E0B" />
          <circle cx="39" cy="26.5" r="1.8" fill="#111827" />
          {/* Swollen sagging crop pouch */}
          <circle cx="33" cy="51" r="11" fill="#FCA5A5" stroke="#DC2626" strokeWidth="2.4" />
          <path d="M29 51h8m-4-4v8" stroke="#991B1B" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M50 69v9M60 68v10" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'convulsions':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FEF2F2" />
          <path d="M14 74h68" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
          {/* Shaking bird with flapping wings & tremor lines */}
          <ellipse cx="48" cy="56" rx="17" ry="12" fill="#D97706" stroke="#451A03" strokeWidth="2" />
          <path d="M35 48l-16-8 8 12zM61 48l16-8-8 12z" fill="#B45309" stroke="#451A03" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="48" cy="36" r="8.5" fill="#EA580C" stroke="#451A03" strokeWidth="2" />
          <polygon points="44,35 37,33 44,39" fill="#F59E0B" />
          <circle cx="47" cy="33.5" r="1.8" fill="#111827" />
          {/* Tremor / spasm motion arcs */}
          <path d="M16 28c-3 5-3 11 0 16M80 28c3 5 3 11 0 16M25 22l4 5-4 4M71 22l-4 5 4 4" fill="none" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M40 67l-8 7M56 67l8 7" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'stiff_legs_wings':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FFF1F2" />
          <path d="M14 76h68" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
          {/* Rigidly locked straight wings and legs */}
          <path d="M32 45L14 38l14 14z" fill="#B45309" stroke="#451A03" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M64 45l18-7-14 14z" fill="#B45309" stroke="#451A03" strokeWidth="1.8" strokeLinejoin="round" />
          <ellipse cx="48" cy="48" rx="16" ry="12" fill="#D97706" stroke="#451A03" strokeWidth="2" />
          <circle cx="48" cy="29" r="8" fill="#EA580C" stroke="#451A03" strokeWidth="2" />
          <polygon points="40,28 33,30 40,33" fill="#F59E0B" />
          <circle cx="45" cy="27.5" r="1.7" fill="#111827" />
          {/* Straight rigid legs + lock brackets */}
          <path d="M41 59v17M55 59v17" stroke="#78350F" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M35 65h-4v8h4M61 65h4v8h-4" fill="none" stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    // --- POSTURE & BEHAVIOUR SIGNS (7) ---
    case 'sits_hunched':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F3F7F4" />
          <ellipse cx="48" cy="76" rx="26" ry="5" fill="#D1DDD5" />
          {/* Rounded hunched sitting bird with head tucked down */}
          <path d="M24 62c0-18 12-28 28-26 14 2 22 12 21 26-1 9-10 13-25 13-15 0-24-4-24-13z" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          <circle cx="32" cy="52" r="9.5" fill="#D97706" stroke="#451A03" strokeWidth="2" />
          <polygon points="23,52 17,55 24,57" fill="#F59E0B" />
          <path d="M28 50.5h4" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'sleeping_beak_floor':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F3F7F4" />
          <path d="M14 73h68" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
          {/* Bird sitting low with beak resting directly on the floor */}
          <path d="M32 62c2-13 13-20 26-18 11 2 18 9 18 18 0 6-7 10-22 10-14 0-23-4-22-10z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="29" cy="60" r="9" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
          {/* Beak pointing straight down touching floor */}
          <polygon points="24,66 20,73 28,69" fill="#EA580C" stroke="#7C2D12" strokeWidth="1.4" />
          <path d="M25 58c2 2 4 2 6 0" fill="none" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'huddles_corner':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FEF9E7" />
          {/* Coop corner walls */}
          <path d="M16 18v52l32 10 32-10V18" fill="none" stroke="#94A3B8" strokeWidth="2" />
          <path d="M48 18v62" stroke="#CBD5E1" strokeWidth="1.5" />
          {/* Three chicks huddled tightly together */}
          <circle cx="38" cy="56" r="11" fill="#FCD34D" stroke="#92400E" strokeWidth="1.8" />
          <circle cx="58" cy="56" r="11" fill="#FDE68A" stroke="#92400E" strokeWidth="1.8" />
          <circle cx="48" cy="62" r="12" fill="#FBBF24" stroke="#92400E" strokeWidth="1.8" />
          <circle cx="44" cy="59" r="1.6" fill="#1F2937" />
          <circle cx="52" cy="59" r="1.6" fill="#1F2937" />
          <polygon points="46,62 50,62 48,66" fill="#EA580C" />
        </svg>
      );
    case 'drooping_wings':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F3F7F4" />
          <path d="M16 78h64" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="48" cy="49" rx="17" ry="13" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          <circle cx="33" cy="31" r="8.5" fill="#D97706" stroke="#451A03" strokeWidth="2" />
          <polygon points="25,30 18,33 25,35" fill="#F59E0B" />
          <circle cx="31" cy="29.5" r="1.8" fill="#111827" />
          {/* Wing hanging low near ground */}
          <path d="M42 48c12 2 18 14 14 26-7 1-14-7-14-26z" fill="#92400E" stroke="#451A03" strokeWidth="2" />
          <path d="M44 62v15M55 62v15" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M64 56v12m0 0l-3-3m3 3l3-3" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'sleepy_feathers_standing':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F4F6FA" />
          {/* Puffed spiky ball bird with closed sleepy eyes */}
          <path
            d="M24 54l-4-6 6-4-2-7 8-2 3-7 7 2 5-6 6 5 8-3 2 7 7 3-3 7 5 6-7 5 1 7-8 1-5 5-8-2-8 2-5-5-8-1 2-7z"
            fill="#F59E0B"
            stroke="#78350F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="42" cy="46" r="10" fill="#FBBF24" stroke="#78350F" strokeWidth="1.8" />
          <path d="M36 45c2 2 4 2 6 0M44 45c2 2 4 2 6 0" fill="none" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
          <polygon points="40,49 44,49 42,54" fill="#EA580C" />
        </svg>
      );
    case 'chills_feels_cold':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#EFF6FF" />
          {/* Shivering puffed chick */}
          <circle cx="48" cy="54" r="16" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
          <circle cx="40" cy="40" r="10" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
          <polygon points="30,40 24,43 31,45" fill="#F59E0B" />
          <circle cx="37" cy="38.5" r="1.8" fill="#1F2937" />
          {/* Shivering blue zig-zag cold lines */}
          <path d="M18 42l4 5-4 5 4 5M74 42l-4 5 4 5-4 5" fill="none" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Snowflake */}
          <path d="M72 22v10M67 27h10M69 24l6 6M75 24l-6 6" stroke="#3B82F6" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'pecking_cloaca_vent':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FFF7ED" />
          {/* Chicken curving neck backward to peck near tail/vent */}
          <ellipse cx="46" cy="54" rx="19" ry="13" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <path d="M63 48l12-8-4 14z" fill="#92400E" stroke="#451A03" strokeWidth="1.6" />
          <path d="M32 50c-6-12 2-24 16-22 10 1 15 9 14 17" fill="none" stroke="#EA580C" strokeWidth="7" strokeLinecap="round" />
          <circle cx="58" cy="42" r="7.5" fill="#F59E0B" stroke="#78350F" strokeWidth="1.8" />
          <polygon points="62,48 66,55 58,51" fill="#D97706" stroke="#78350F" strokeWidth="1.3" />
          <circle cx="66" cy="56" r="7" fill="none" stroke="#DC2626" strokeWidth="1.8" strokeDasharray="3 2" />
          <path d="M40 67v10M52 67v10" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    // --- EGG SIGNS (6) ---
    case 'decreased_egg_production':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FEFCE8" />
          {/* Egg carton with mostly empty slots + 1 egg + downward arrow */}
          <rect x="16" y="48" width="64" height="28" rx="6" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
          <ellipse cx="30" cy="58" rx="8" ry="11" fill="#FDE68A" stroke="#B45309" strokeWidth="1.8" />
          <ellipse cx="48" cy="61" rx="7" ry="6" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="3 2" />
          <ellipse cx="66" cy="61" rx="7" ry="6" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="3 2" />
          {/* Downward red arrow */}
          <path d="M58 18v20m0 0l-6-6m6 6l6-6" stroke="#DC2626" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'rough_eggshell':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FEFCE8" />
          {/* Bumpy wrinkled egg */}
          <path
            d="M48 18c13 0 22 18 22 36 0 14-9 24-22 24s-22-10-22-24c0-18 9-36 22-36z"
            fill="#FDE68A"
            stroke="#92400E"
            strokeWidth="2.2"
          />
          {/* Bumps, speckles & rough texture ridges */}
          <circle cx="40" cy="38" r="2.4" fill="#B45309" />
          <circle cx="56" cy="44" r="2.8" fill="#B45309" />
          <circle cx="45" cy="58" r="2.5" fill="#B45309" />
          <circle cx="55" cy="63" r="2" fill="#92400E" />
          <path d="M35 48c5 3 11 1 16 4s9 1 12-2" fill="none" stroke="#B45309" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'pale_eggshell':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#F8FAFC" />
          {/* Normal brown egg (faded behind) vs chalky pale white egg */}
          <ellipse cx="34" cy="48" rx="15" ry="21" fill="#D97706" stroke="#78350F" strokeWidth="1.8" opacity="0.55" />
          <path
            d="M58 24c10 0 18 15 18 30 0 12-8 20-18 20s-18-8-18-20c0-15 8-30 18-30z"
            fill="#FFFFFF"
            stroke="#64748B"
            strokeWidth="2.2"
          />
          <path d="M46 48l10-6" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="2 2" />
        </svg>
      );
    case 'watery_egg_white':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#EFF6FF" />
          {/* Plate */}
          <circle cx="48" cy="50" r="34" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
          {/* Thin watery spreading albumen */}
          <path
            d="M20 52c3-14 20-24 36-20 14 3 22 14 19 25-3 10-16 18-32 16-16-2-26-10-23-21z"
            fill="#DBEAFE"
            stroke="#3B82F6"
            strokeWidth="1.8"
            strokeDasharray="4 2"
          />
          {/* Egg yolk */}
          <circle cx="48" cy="50" r="11" fill="#F59E0B" stroke="#B45309" strokeWidth="1.8" />
          <circle cx="44.5" cy="46.5" r="2.5" fill="#FEF3C7" />
        </svg>
      );
    case 'smaller_eggs':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FEFCE8" />
          {/* Normal large egg */}
          <path
            d="M34 22c10 0 17 15 17 30 0 12-7 20-17 20s-17-8-17-20c0-15 7-30 17-30z"
            fill="#FDE68A"
            stroke="#92400E"
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />
          {/* Tiny small egg */}
          <path
            d="M66 44c6 0 10 9 10 17 0 7-4 11-10 11s-10-4-10-11c0-8 4-17 10-17z"
            fill="#F59E0B"
            stroke="#78350F"
            strokeWidth="2"
          />
          <path d="M66 26v12m0 0l-4-4m4 4l4-4" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'poor_egg_quality':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
          <rect width="96" height="96" rx="14" fill="#FFF1F2" />
          {/* Warped / cracked soft-shell egg */}
          <path
            d="M48 20c11 1 20 12 18 28-1 11 4 22-8 27-10 4-23 1-28-9-4-9 2-19 3-28 1-11 6-19 15-18z"
            fill="#FEF3C7"
            stroke="#92400E"
            strokeWidth="2"
          />
          {/* Crack zig-zag */}
          <path d="M40 34l8 9-6 7 10 8-5 8" fill="none" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    default:
      return null;
  }
}
