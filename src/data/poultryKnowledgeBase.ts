export type AgeGroupId = 'chick' | 'young' | 'adult';

export type SymptomCategoryId =
  | 'general_sign'
  | 'respiratory_sign'
  | 'head_eye_sign'
  | 'comb_skin_sign'
  | 'droppings_sign'
  | 'nervous_sign'
  | 'posture_behaviour'
  | 'egg_sign';

export interface AgeGroupOption {
  id: AgeGroupId;
  label: string;
  range: string;
  helper: string;
}

export interface SymptomCategory {
  id: SymptomCategoryId;
  label: string;
  shortLabel: string;
  helper: string;
}

export interface SymptomItem {
  id: string;
  category: SymptomCategoryId;
  label: string;
  plainDescription: string;
  visualHint: string;
  image?: string;
}

export interface DiseaseInfo {
  id: string;
  name: string;
  causeType: 'Viral' | 'Bacterial' | 'Parasitic';
  summary: string;
  image: string;
  affectedAges: string;
  actions: string[];
  symptoms?: string[];
  symptomImages?: Record<string, string>;
}

export interface ExpertRule {
  id: string;
  ageGroup?: AgeGroupId;
  symptoms: string[];
  diseaseId: string;
  /** Published rule CF combining covered symptoms from S2/S6, or null if none published */
  baseCF: number | null;
}

export interface RuleSymptomWeight {
  id: string;
  label: string;
  cf: number | null;
}

export interface RuleEvaluation {
  ruleId: string;
  diseaseId: string;
  diseaseName: string;
  ageRequired?: AgeGroupId;
  ageMatched: boolean;
  matchedSymptoms: string[];
  missingSymptoms: string[];
  symptomWeights: RuleSymptomWeight[];
  totalConditions: number;
  matchedConditions: number;
  isFullMatch: boolean;
  isQualifyingMatch: boolean;
  contributionCF: number | null;
}

export interface DiseaseScore {
  disease: DiseaseInfo;
  hasPublishedCF: boolean;
  certaintyPercent: number;
  certaintyDecimal: number | null;
  matchPercent: number;
  fullRuleCount: number;
  partialRuleCount: number;
  matchedSymptomCount: number;
  totalDiseaseSymptoms: number;
  firedRules: RuleEvaluation[];
  cfSteps: string[];
}

export interface DiagnosisOutput {
  topMatch: DiseaseScore | null;
  alternatives: DiseaseScore[];
  allEvaluatedRules: RuleEvaluation[];
  isExactRuleMatch: boolean;
}

export const AGE_GROUPS: AgeGroupOption[] = [
  {
    id: 'chick',
    label: 'Chick',
    range: '0–2 weeks old',
    helper: 'Very young baby chicks in a brooder or with a mother hen',
  },
  {
    id: 'young',
    label: 'Young Chicken',
    range: '3–7 weeks old',
    helper: 'Growing young birds getting their full feathers',
  },
  {
    id: 'adult',
    label: 'Adult Chicken',
    range: 'Over 7 weeks old',
    helper: 'Mature hens, roosters, or full-grown meat birds',
  },
];

export const SYMPTOM_CATEGORIES: SymptomCategory[] = [
  {
    id: 'general_sign',
    label: 'General Health',
    shortLabel: 'General',
    helper: 'Appetite, energy, feathers, weight, diarrhea, and sudden loss',
  },
  {
    id: 'respiratory_sign',
    label: 'Breathing & Sounds',
    shortLabel: 'Breathing',
    helper: 'Gasping, rattling sounds, coughing, or sneezing',
  },
  {
    id: 'head_eye_sign',
    label: 'Face, Eyes & Nose',
    shortLabel: 'Face & Eyes',
    helper: 'Swelling around face/eyes/nostrils, red eyelids, or discharge',
  },
  {
    id: 'comb_skin_sign',
    label: 'Comb, Wattle & Skin',
    shortLabel: 'Comb & Skin',
    helper: 'Color changes on comb/face, swollen wattle, or spots on skin',
  },
  {
    id: 'droppings_sign',
    label: 'Droppings (Poop)',
    shortLabel: 'Droppings',
    helper: 'White, green, yellow, slimy, or bloody droppings',
  },
  {
    id: 'nervous_sign',
    label: 'Walking & Neck',
    shortLabel: 'Walking & Neck',
    helper: 'Twisted head, limping, stumbling, or crop paralysis',
  },
  {
    id: 'posture_behaviour',
    label: 'Posture & Behavior',
    shortLabel: 'Posture',
    helper: 'Hunched sitting, drooping wings, huddling, or feeling cold',
  },
  {
    id: 'egg_sign',
    label: 'Eggs & Laying',
    shortLabel: 'Eggs',
    helper: 'Fewer eggs, rough/pale shells, smaller eggs, or watery egg white',
  },
];

export const SYMPTOMS: SymptomItem[] = [
  // general_sign (7)
  {
    id: 'decreased_appetite',
    category: 'general_sign',
    label: 'Decreased appetite',
    plainDescription: 'The chicken is eating very little or ignoring its feed.',
    visualHint: 'Feed bowl stays full while bird walks away.',
  },
  {
    id: 'lethargy_weakness',
    category: 'general_sign',
    label: 'Lethargy / weakness',
    plainDescription: 'The chicken looks very weak, tired, and does not move much.',
    visualHint: 'Low energy, slow to stand when you approach.',
  },
  {
    id: 'drowsy_sleepy',
    category: 'general_sign',
    label: 'Drowsy / sleepy appearance',
    plainDescription: 'Eyes stay half-closed or shut even during daytime.',
    visualHint: 'Looks sleepy and slow to react.',
  },
  {
    id: 'dull_ruffled_feathers',
    category: 'general_sign',
    label: 'Dull / ruffled / rough feathers',
    plainDescription: 'Feathers look messy, dull, or puffed outward instead of smooth.',
    visualHint: 'Coat is untidy and lacks natural shine.',
  },
  {
    id: 'thin_body_weight_loss',
    category: 'general_sign',
    label: 'Thin body / weight loss',
    plainDescription: 'The chicken feels very light and thin when picked up.',
    visualHint: 'Sharp breastbone with little muscle.',
  },
  {
    id: 'diarrhea_unspecified',
    category: 'general_sign',
    label: 'Diarrhea (unspecified)',
    plainDescription: 'Loose or watery droppings of any general type.',
    visualHint: 'Wet, runny droppings on floor or bedding.',
  },
  {
    id: 'sudden_death',
    category: 'general_sign',
    label: 'Sudden death',
    plainDescription: 'A chicken died suddenly without showing long prior illness.',
    visualHint: 'Found dead unexpectedly in the coop.',
  },

  // respiratory_sign (4)
  {
    id: 'shortness_of_breath',
    category: 'respiratory_sign',
    label: 'Shortness of breath / gasping',
    plainDescription: 'Bird stretches its neck and opens its beak wide to catch breath.',
    visualHint: 'Heavy open-mouth breathing.',
  },
  {
    id: 'snoring_rattling_breath',
    category: 'respiratory_sign',
    label: 'Snoring / wet rattling breath',
    plainDescription: 'A wet bubbling, snoring, or gurgling sound when breathing.',
    visualHint: 'Rattling sound heard near the throat or chest.',
  },
  {
    id: 'coughing',
    category: 'respiratory_sign',
    label: 'Coughing',
    plainDescription: 'Sharp repeated coughing sounds from the bird.',
    visualHint: 'Sudden head jerks with coughing noise.',
  },
  {
    id: 'sneezing',
    category: 'respiratory_sign',
    label: 'Sneezing',
    plainDescription: 'Frequent sneezing bursts, sometimes shaking the head.',
    visualHint: 'Quick sneeze with fine mist from beak/nostrils.',
  },

  // head_eye_sign (5)
  {
    id: 'swollen_face_sinuses',
    category: 'head_eye_sign',
    label: 'Swollen face / sinuses / around eyes',
    plainDescription: 'Puffy swelling on the cheeks or right around the eyes.',
    visualHint: 'Face looks puffy or bulging under the eyes.',
  },
  {
    id: 'swollen_head',
    category: 'head_eye_sign',
    label: 'Swollen head',
    plainDescription: 'The whole head looks swollen and larger than normal.',
    visualHint: 'Overall enlarged head and upper neck.',
  },
  {
    id: 'swollen_nostrils',
    category: 'head_eye_sign',
    label: 'Swollen nostrils',
    plainDescription: 'The nostril area above the beak looks raised and puffy.',
    visualHint: 'Nostrils look blocked or swollen shut.',
  },
  {
    id: 'red_eyelids',
    category: 'head_eye_sign',
    label: 'Red eyelids',
    plainDescription: 'The skin rim around the eyes is bright red and irritated.',
    visualHint: 'Inflamed red rings around one or both eyes.',
  },
  {
    id: 'eye_nose_discharge',
    category: 'head_eye_sign',
    label: 'Discharge (watery / foamy / pus) from eyes and/or nose',
    plainDescription: 'Wet fluid, foam, or thick pus leaking from eyes or nostrils.',
    visualHint: 'Wetness, bubbles, or crusting around eye and beak.',
  },

  // comb_skin_sign (7)
  {
    id: 'bluish_purple_comb',
    category: 'comb_skin_sign',
    label: 'Bluish or purple comb / head',
    plainDescription: 'The comb or head turns dark blue or purplish instead of red.',
    visualHint: 'Noticeable dark purple-blue color on comb.',
  },
  {
    id: 'pale_comb',
    category: 'comb_skin_sign',
    label: 'Pale comb',
    plainDescription: 'The comb looks washed out, pale pink, or almost white.',
    visualHint: 'Lost healthy bright red color.',
  },
  {
    id: 'red_swollen_comb',
    category: 'comb_skin_sign',
    label: 'Red swollen comb',
    plainDescription: 'The comb is bright red and noticeably thick or swollen.',
    visualHint: 'Puffy, enlarged red comb.',
  },
  {
    id: 'swollen_wattle',
    category: 'comb_skin_sign',
    label: 'Swollen wattle',
    plainDescription: 'The fleshy flaps hanging under the beak are swollen.',
    visualHint: 'Puffy, oversized wattles under the chin.',
  },
  {
    id: 'pale_face',
    category: 'comb_skin_sign',
    label: 'Pale face',
    plainDescription: 'The skin on the chicken’s face looks pale or whitish.',
    visualHint: 'Cheeks and eye area look pale instead of rosy.',
  },
  {
    id: 'bleeding_under_skin',
    category: 'comb_skin_sign',
    label: 'Bleeding under the skin',
    plainDescription: 'Dark red or bruised patches visible under the skin.',
    visualHint: 'Purplish-red blotches on featherless skin.',
  },
  {
    id: 'pinpoint_hemorrhages',
    category: 'comb_skin_sign',
    label: 'Pinpoint hemorrhages on chest, legs and soles',
    plainDescription: 'Tiny red dots (like pinpricks) on the chest, shanks, or foot pads.',
    visualHint: 'Small red spots on legs, feet, or breast skin.',
  },

  // droppings_sign (7)
  {
    id: 'whitish_diarrhea',
    category: 'droppings_sign',
    label: 'Whitish diarrhea',
    plainDescription: 'Runny, chalky white droppings.',
    visualHint: 'Watery white puddles on coop litter.',
  },
  {
    id: 'mucoid_slimy_diarrhea',
    category: 'droppings_sign',
    label: 'Mucoid / slimy diarrhea',
    plainDescription: 'Droppings that look thick, jelly-like, or slimy.',
    visualHint: 'Glossy mucus-like strands in poop.',
  },
  {
    id: 'white_feces_anus',
    category: 'droppings_sign',
    label: 'White feces stuck around anus',
    plainDescription: 'Dry or pasty white poop caked onto the rear opening.',
    visualHint: 'White paste crusted around the chick’s vent.',
  },
  {
    id: 'soiled_feathers_vent',
    category: 'droppings_sign',
    label: 'Soiled feathers around the vent',
    plainDescription: 'Feathers below the tail are wet, messy, and stained with poop.',
    visualHint: 'Dirty, matted feathers under the tail.',
  },
  {
    id: 'greenish_diarrhea',
    category: 'droppings_sign',
    label: 'Greenish diarrhea',
    plainDescription: 'Loose, watery bright-green or dark-green droppings.',
    visualHint: 'Watery green stains on the floor.',
  },
  {
    id: 'greenish_yellow_droppings',
    category: 'droppings_sign',
    label: 'Greenish-yellow droppings',
    plainDescription: 'Soft droppings mixed with greenish and mustard-yellow color.',
    visualHint: 'Yellow-green watery droppings.',
  },
  {
    id: 'bloody_droppings',
    category: 'droppings_sign',
    label: 'Bloody droppings',
    plainDescription: 'Droppings containing bright or dark red blood.',
    visualHint: 'Red streaks or bloody pools in litter.',
  },

  // nervous_sign (5)
  {
    id: 'paralysis_legs_wings',
    category: 'nervous_sign',
    label: 'Paralysis of legs and wings',
    plainDescription: 'Chicken cannot move its legs or wings and lies flat on the ground.',
    visualHint: 'One or both legs/wings stretched out helplessly.',
  },
  {
    id: 'twisted_head',
    category: 'nervous_sign',
    label: 'Twisted / turning / unsteady head',
    plainDescription: 'Neck twists to the side, backward, or the head shakes unsteadily.',
    visualHint: 'Star-gazing or twisted neck posture.',
  },
  {
    id: 'staggering_stumbling',
    category: 'nervous_sign',
    label: 'Staggering / stumbling',
    plainDescription: 'Chicken loses balance, sways, or stumbles when trying to walk.',
    visualHint: 'Wobbly, unsteady walking.',
  },
  {
    id: 'lame_legs',
    category: 'nervous_sign',
    label: 'Lame legs',
    plainDescription: 'Limping or avoiding putting weight on one or both legs.',
    visualHint: 'Difficulty standing or walking properly.',
  },
  {
    id: 'paralysis_crop',
    category: 'nervous_sign',
    label: 'Paralysis of the crop',
    plainDescription: 'The front neck pouch (crop) stays full, swollen, and soft without emptying.',
    visualHint: 'Sagging enlarged pouch on the upper chest.',
  },

  // posture_behaviour (7)
  {
    id: 'sits_hunched',
    category: 'posture_behaviour',
    label: 'Sits hunched over',
    plainDescription: 'Bird sits curled up with its back rounded and head pulled in.',
    visualHint: 'Rounded posture, sitting quietly.',
  },
  {
    id: 'sleeping_beak_floor',
    category: 'posture_behaviour',
    label: 'Sleeping with beak on the floor',
    plainDescription: 'Bird rests its head all the way down so the beak touches the bedding.',
    visualHint: 'Head drooped forward onto the floor.',
  },
  {
    id: 'huddles_corner',
    category: 'posture_behaviour',
    label: 'Huddles in a corner / warm place',
    plainDescription: 'Birds crowd tightly together in a corner or near a heat lamp.',
    visualHint: 'Piling up together away from open space.',
  },
  {
    id: 'drooping_wings',
    category: 'posture_behaviour',
    label: 'Drooping wings',
    plainDescription: 'Wings hang down loosely toward the ground instead of tucked tight.',
    visualHint: 'Wing tips drag close to the floor.',
  },
  {
    id: 'sleepy_feathers_standing',
    category: 'posture_behaviour',
    label: 'Looks sleepy with feathers standing up',
    plainDescription: 'Puffed-up sleeping bird with feathers standing outward.',
    visualHint: 'Puffy ball shape with closed eyes.',
  },
  {
    id: 'chills_feels_cold',
    category: 'posture_behaviour',
    label: 'Chills / feels cold',
    plainDescription: 'Chicken shivers, trembles, or seeks warmth constantly.',
    visualHint: 'Visible shivering or trembling body.',
  },
  {
    id: 'pecking_cloaca_vent',
    category: 'posture_behaviour',
    label: 'Pecking at the cloaca / vent',
    plainDescription: 'Bird keeps turning back to peck or pick at its own rear vent.',
    visualHint: 'Repeated pecking around the tail area.',
  },

  // egg_sign (6)
  {
    id: 'decreased_egg_production',
    category: 'egg_sign',
    label: 'Decreased egg production',
    plainDescription: 'Noticeably fewer eggs collected per day than normal.',
    visualHint: 'Nesting boxes have far fewer eggs.',
  },
  {
    id: 'rough_eggshell',
    category: 'egg_sign',
    label: 'Rough eggshell',
    plainDescription: 'Eggshells feel bumpy, sandy, or wrinkled instead of smooth.',
    visualHint: 'Bumps and ridges on the outer shell.',
  },
  {
    id: 'pale_eggshell',
    category: 'egg_sign',
    label: 'Pale eggshell',
    plainDescription: 'Brown or tinted eggs come out much lighter or chalky pale.',
    visualHint: 'Washed-out shell color compared to usual.',
  },
  {
    id: 'watery_egg_white',
    category: 'egg_sign',
    label: 'Watery egg white',
    plainDescription: 'When cracked open, the egg white spreads thin like water.',
    visualHint: 'Runny, thin egg white without firm gel.',
  },
  {
    id: 'smaller_eggs',
    category: 'egg_sign',
    label: 'Smaller eggs',
    plainDescription: 'Eggs laid are noticeably smaller than the hen’s normal size.',
    visualHint: 'Undersized eggs compared to regular flock eggs.',
  },
  {
    id: 'poor_egg_quality',
    category: 'egg_sign',
    label: 'Poor egg quality',
    plainDescription: 'Soft-shelled, thin, misshapen, or easily cracked eggs.',
    visualHint: 'Weak, odd-shaped, or fragile shells.',
  },
];

export const SYMPTOM_BY_ID: Record<string, SymptomItem> = Object.fromEntries(
  SYMPTOMS.map((s) => [s.id, s])
);

export const DISEASES: DiseaseInfo[] = [
  {
    id: 'newcastle_disease',
    name: 'Newcastle Disease',
    causeType: 'Viral',
    summary:
      'A fast-spreading viral illness affecting breathing, digestion (greenish diarrhea), and nerves (twisted head).',
    image: '/src/assets/images/disease_flock_coop_1795249935595.jpg',
    affectedAges: 'All ages (chicks, young, and adult birds)',
    actions: [
      'Vaccinate on schedule (live vaccine by eye drop for chicks, injection for adults).',
      'Cull sick birds to protect the remaining healthy flock.',
    ],
  },
  {
    id: 'avian_influenza',
    name: 'Avian Influenza',
    causeType: 'Viral',
    summary:
      'A severe viral disease causing bluish/purple combs, swollen heads, bleeding under skin, and sudden death.',
    image: '/src/assets/images/disease_flock_coop_1795249935595.jpg',
    affectedAges: 'All ages — requires immediate strict biosecurity',
    actions: [
      'Strict biosecurity (disinfect equipment, feed, water, clothing, vehicles).',
      'Selective culling of affected birds.',
      'Bury dead birds about 1 m deep with lime or burn them.',
      'Keep birds penned and away from wild birds.',
      'Vaccinate healthy birds.',
      'Handlers must wear mask, goggles, and gloves.',
    ],
  },
  {
    id: 'fowl_cholera',
    name: 'Fowl Cholera',
    causeType: 'Bacterial',
    summary:
      'A bacterial infection mostly seen in adult chickens causing swollen faces/wattles, greenish diarrhea, and comb color changes.',
    image: '/src/assets/images/disease_respiratory_hen_1795249935136.jpg',
    affectedAges: 'Adult chickens (over 7 weeks)',
    actions: [
      'Vaccinate at 6–8 weeks and repeat at 8–10 weeks.',
      'Keep litter dry, ventilation good, and stocking density low.',
      'Wash feeders and change water routinely.',
    ],
  },
  {
    id: 'pullorum_disease',
    name: 'Pullorum Disease',
    causeType: 'Bacterial',
    summary:
      'A bacterial infection in young chicks causing chalky white or slimy diarrhea, pasted vents, chills, and huddling.',
    image: '/src/assets/images/disease_chicks_brooder_1795249935526.jpg',
    affectedAges: 'Chicks (0–2 weeks)',
    actions: [
      'No treatment (treatment does not clear carriers).',
      'Test breeding stock and cull positive birds.',
      'Confirm suspect results by isolating the organism.',
      'Buy chicks only from Pullorum-free sources.',
      'Keep feed, water, wild birds, rodents, insects, and visitors from bringing it in.',
    ],
  },
  {
    id: 'fowl_typhoid',
    name: 'Fowl Typhoid',
    causeType: 'Bacterial',
    summary:
      'A bacterial infection causing pale comb, ruffled feathers, drooping wings, and greenish-yellow droppings.',
    image: '/src/assets/images/disease_flock_coop_1795249935595.jpg',
    affectedAges: 'Growing and adult chickens',
    actions: [
      'No treatment; the aim is to eliminate the germ.',
      'Use the same test-and-cull approach as Pullorum and confirm by isolation.',
      'Vaccines exist in some countries (killed or live 9R strain), though results vary.',
    ],
  },
  {
    id: 'coccidiosis',
    name: 'Coccidiosis',
    causeType: 'Parasitic',
    summary:
      'A gut parasite common in young birds (3–7 weeks) causing bloody droppings, weakness, ruffled feathers, and weight loss.',
    image: '/src/assets/images/disease_chicks_brooder_1795249935526.jpg',
    affectedAges: 'Young chickens (3–7 weeks)',
    actions: [
      'Clean and disinfect cages thoroughly.',
      'Keep litter dry at all times.',
      'Give a coccidiostat in water or feed.',
    ],
  },
  {
    id: 'infectious_bursal_disease',
    name: 'Infectious Bursal Disease',
    causeType: 'Viral',
    summary:
      'Also called Gumboro disease; young birds sit hunched, sleep with beaks on the floor, peck at their vent, and have white diarrhea.',
    image: '/src/assets/images/disease_chicks_brooder_1795249935526.jpg',
    affectedAges: 'Young chickens (3–7 weeks)',
    actions: [
      'No cure once infected (provide clean water and warmth).',
      'Prevent future outbreaks with Gumboro vaccines.',
    ],
  },
  {
    id: 'infectious_coryza',
    name: 'Infectious Coryza',
    causeType: 'Bacterial',
    summary:
      'A respiratory bacterial infection causing swollen face and sinuses, red eyelids, sneezing, and watery or pus discharge.',
    image: '/src/assets/images/disease_respiratory_hen_1795249935136.jpg',
    affectedAges: 'All ages (common in growers and layers)',
    actions: [
      'Isolate affected birds from the healthy flock immediately.',
      'Consult a veterinarian for appropriate antibiotic treatment.',
      'Ensure good ventilation and strict hygiene in the coop.',
      'Monitor nearby birds closely for facial swelling or nasal discharge.',
    ],
  },
  {
    id: 'infectious_bronchitis',
    name: 'Infectious Bronchitis',
    causeType: 'Viral',
    summary:
      'A contagious respiratory viral disease causing coughing, sneezing, rattling breath, chills, and drop in egg production.',
    image: '/src/assets/images/disease_respiratory_hen_1795249935136.jpg',
    affectedAges: 'All ages (chicks and laying hens)',
    actions: [
      'No specific treatment; antibiotics only for secondary bacterial infection.',
      'Vaccinate chicks at one day old.',
      'Keep good ventilation without draughts, low ammonia, and correct brooding temperature.',
      'Isolate infected flocks.',
      'Practice all-in/all-out management with full disinfection.',
      'Do not mix different age groups together.',
      'Keep poultry houses rat-free.',
    ],
  },
  {
    id: 'chronic_respiratory_disease',
    name: 'Chronic Respiratory Disease',
    causeType: 'Bacterial',
    summary:
      'A persistent breathing illness marked by wet rattling breath, swollen nostrils, coughing, gasping, and weak appetite.',
    image: '/src/assets/images/disease_respiratory_hen_1795249935136.jpg',
    affectedAges: 'All ages',
    actions: [
      'Streptomycin treatment (consult a veterinarian for dosage).',
      'Do not let chickens eat offal or carcasses.',
    ],
  },
  {
    id: 'mareks_disease',
    name: "Marek's Disease",
    causeType: 'Viral',
    summary:
      'A viral nerve disease causing paralysis of legs and wings, lameness, stumbling, crop paralysis, and pale face.',
    image: '/src/assets/images/disease_flock_coop_1795249935595.jpg',
    affectedAges: 'Young growers and young adults',
    actions: [
      'No proven treatment; vaccinate day-old chicks (protection takes 10–14 days).',
      'Keep rearing houses clean and keep adult birds away from young chicks.',
      'Control diseases and stress that weaken immunity, such as Gumboro.',
    ],
  },
  {
    id: 'egg_drop_syndrome_1976',
    name: 'Egg Drop Syndrome 1976',
    causeType: 'Viral',
    summary:
      'A laying-hen viral syndrome causing sudden fewer eggs, rough or pale eggshells, smaller eggs, and watery egg whites.',
    image: '/src/assets/images/disease_farm_eggs_1795249935687.jpg',
    affectedAges: 'Laying adult hens',
    actions: [
      'No specific treatment (use multivitamins only as support).',
      'Vaccinate with an inactivated vaccine before laying starts.',
      'Control the disease at breeder and hatching-egg level.',
      'Keep egg trays clean and disinfected.',
      'Limit contact with wild birds, ducks, geese, and insects.',
      'Divide houses with netting to slow spread.',
    ],
  },
];

export const DISEASE_BY_ID: Record<string, DiseaseInfo> = Object.fromEntries(
  DISEASES.map((d) => [d.id, d])
);

/**
 * Expert CF weights per (diseaseId, symptomId) strictly from S2 and S6
 * (Pages 3–5 of "Certainty Factors for the Poultry Disease Rules and Symptoms").
 * Missing entries have no published CF weight for that diagnosis.
 */
export const SYMPTOM_EXPERT_CF: Record<string, Record<string, number>> = {
  newcastle_disease: {
    decreased_appetite: 0.2,
    shortness_of_breath: 0.2,
    sneezing: 0.6,
    lethargy_weakness: 0.2,
    greenish_diarrhea: 0.8,
    twisted_head: 0.6,
  },
  avian_influenza: {
    pale_face: 0.4,
    bluish_purple_comb: 1.0,
    swollen_head: 0.4,
    sudden_death: 1.0,
    shortness_of_breath: 1.0,
    diarrhea_unspecified: 1.0,
    eye_nose_discharge: 0.8,
    tracheal_disturbance: 0.8,
    greenish_diarrhea: 0.8,
    paralysis_legs_wings: 0.6,
    foaming_at_mouth: 0.6,
    thin_body_weight_loss: 0.6,
    dull_ruffled_feathers: 0.4,
    vomiting: 0.4,
    convulsions: 0.2,
    stiff_legs_wings: 0.2,
    drowsy_sleepy: 0.2,
    twisted_head: 0.2,
  },
  fowl_cholera: {
    decreased_appetite: 0.2,
    snoring_rattling_breath: 0.8,
    swollen_wattle: 1.0,
    swollen_face_sinuses: 1.0,
  },
  pullorum_disease: {
    decreased_appetite: 0.2,
    whitish_diarrhea: 0.6,
    drooping_wings: 0.4,
    white_feces_anus: 1.0,
  },
  fowl_typhoid: {
    decreased_appetite: 0.4,
    pale_comb: 0.8,
    drooping_wings: 0.6,
    greenish_yellow_droppings: 1.0,
  },
  coccidiosis: {
    dull_ruffled_feathers: 0.8,
    chills_feels_cold: 0.6,
    lethargy_weakness: 0.4,
    bloody_droppings: 1.0,
    huddles_corner: 0.6,
  },
  infectious_bursal_disease: {
    decreased_appetite: 0.2,
    pecking_cloaca_vent: 1.0,
    sleeping_beak_floor: 1.0,
    sits_hunched: 0.8,
  },
  infectious_coryza: {
    shortness_of_breath: 0.6,
    eye_nose_discharge: 0.6,
    swollen_face_sinuses: 1.0,
  },
  infectious_bronchitis: {
    decreased_appetite: 0.2,
    coughing: 1.0,
    chills_feels_cold: 0.6,
    sleepy_feathers_standing: 1.0,
  },
  chronic_respiratory_disease: {},
  mareks_disease: {
    decreased_appetite: 0.2,
    paralysis_legs_wings: 0.6,
    paralysis_crop: 0.8,
    lame_legs: 1.0,
  },
  egg_drop_syndrome_1976: {
    diarrhea_unspecified: 0.6,
    decreased_egg_production: 1.0,
    rough_eggshell: 0.6,
    watery_egg_white: 0.6,
    pale_eggshell: 0.2,
    smaller_eggs: 0.4,
  },
};

export interface SyndromeRule {
  id: string;
  syndrome: string;
  symptoms: string[];
}

// All 9 Syndrome Rules (I1–I9) from Phase 2 PDF Section 6 (Pages 12–13)
export const SYNDROME_RULES: SyndromeRule[] = [
  {
    id: 'I1',
    syndrome: 'Respiratory',
    symptoms: ['shortness_of_breath', 'snoring_rattling_breath', 'coughing', 'sneezing'],
  },
  {
    id: 'I2',
    syndrome: 'Head and eye',
    symptoms: ['swollen_face_sinuses', 'swollen_head', 'swollen_nostrils', 'red_eyelids', 'eye_nose_discharge'],
  },
  {
    id: 'I3',
    syndrome: 'Comb and skin',
    symptoms: [
      'bluish_purple_comb',
      'pale_comb',
      'red_swollen_comb',
      'swollen_wattle',
      'pale_face',
      'bleeding_under_skin',
      'pinpoint_hemorrhages',
    ],
  },
  {
    id: 'I4',
    syndrome: 'Whitish droppings',
    symptoms: ['whitish_diarrhea', 'mucoid_slimy_diarrhea', 'white_feces_anus', 'soiled_feathers_vent'],
  },
  {
    id: 'I5',
    syndrome: 'Green droppings',
    symptoms: ['greenish_diarrhea', 'greenish_yellow_droppings'],
  },
  {
    id: 'I6',
    syndrome: 'Bloody droppings',
    symptoms: ['bloody_droppings'],
  },
  {
    id: 'I7',
    syndrome: 'Nervous',
    symptoms: ['paralysis_legs_wings', 'twisted_head', 'staggering_stumbling', 'lame_legs', 'paralysis_crop'],
  },
  {
    id: 'I8',
    syndrome: 'Posture',
    symptoms: [
      'sits_hunched',
      'sleeping_beak_floor',
      'huddles_corner',
      'drooping_wings',
      'sleepy_feathers_standing',
      'chills_feels_cold',
      'pecking_cloaca_vent',
    ],
  },
  {
    id: 'I9',
    syndrome: 'Egg problem',
    symptoms: [
      'decreased_egg_production',
      'rough_eggshell',
      'pale_eggshell',
      'watery_egg_white',
      'smaller_eggs',
      'poor_egg_quality',
    ],
  },
];

// All 36 Rules (R01–R36) with exact Rule CFs from Pages 6–8 of the CF PDF and age constraints from Phase 2
export const EXPERT_RULES: ExpertRule[] = [
  // Newcastle Disease (R01-R04)
  {
    id: 'R01',
    symptoms: ['twisted_head', 'snoring_rattling_breath'],
    diseaseId: 'newcastle_disease',
    baseCF: 0.60,
  },
  {
    id: 'R02',
    symptoms: ['twisted_head', 'greenish_diarrhea'],
    diseaseId: 'newcastle_disease',
    baseCF: 0.92,
  },
  {
    id: 'R03',
    symptoms: ['sneezing', 'shortness_of_breath', 'greenish_diarrhea', 'decreased_appetite'],
    diseaseId: 'newcastle_disease',
    baseCF: 0.95,
  },
  {
    id: 'R04',
    symptoms: ['lethargy_weakness', 'decreased_appetite', 'drowsy_sleepy', 'snoring_rattling_breath'],
    diseaseId: 'newcastle_disease',
    baseCF: 0.36,
  },

  // Avian Influenza (R05-R08)
  {
    id: 'R05',
    symptoms: ['pale_face', 'bluish_purple_comb', 'swollen_head', 'sudden_death'],
    diseaseId: 'avian_influenza',
    baseCF: 1.00,
  },
  {
    id: 'R06',
    symptoms: ['bluish_purple_comb', 'swollen_head', 'eye_nose_discharge'],
    diseaseId: 'avian_influenza',
    baseCF: 1.00,
  },
  {
    id: 'R07',
    symptoms: ['bleeding_under_skin', 'pinpoint_hemorrhages', 'bluish_purple_comb'],
    diseaseId: 'avian_influenza',
    baseCF: 1.00,
  },
  {
    id: 'R08',
    symptoms: ['sudden_death', 'shortness_of_breath', 'eye_nose_discharge'],
    diseaseId: 'avian_influenza',
    baseCF: 1.00,
  },

  // Fowl Cholera (R09-R12)
  {
    id: 'R09',
    ageGroup: 'adult',
    symptoms: ['decreased_appetite', 'snoring_rattling_breath', 'swollen_wattle', 'swollen_face_sinuses'],
    diseaseId: 'fowl_cholera',
    baseCF: 1.00,
  },
  {
    id: 'R10',
    ageGroup: 'adult',
    symptoms: ['greenish_diarrhea', 'bluish_purple_comb'],
    diseaseId: 'fowl_cholera',
    baseCF: null,
  },
  {
    id: 'R11',
    ageGroup: 'adult',
    symptoms: ['lethargy_weakness', 'greenish_diarrhea', 'red_swollen_comb'],
    diseaseId: 'fowl_cholera',
    baseCF: null,
  },
  {
    id: 'R12',
    ageGroup: 'adult',
    symptoms: ['coughing', 'swollen_face_sinuses'],
    diseaseId: 'fowl_cholera',
    baseCF: 1.00,
  },

  // Pullorum Disease (R13-R16)
  {
    id: 'R13',
    ageGroup: 'chick',
    symptoms: ['whitish_diarrhea', 'white_feces_anus', 'decreased_appetite'],
    diseaseId: 'pullorum_disease',
    baseCF: 1.00,
  },
  {
    id: 'R14',
    ageGroup: 'chick',
    symptoms: ['whitish_diarrhea', 'drooping_wings', 'decreased_appetite'],
    diseaseId: 'pullorum_disease',
    baseCF: 0.81,
  },
  {
    id: 'R15',
    ageGroup: 'chick',
    symptoms: ['whitish_diarrhea', 'huddles_corner', 'chills_feels_cold'],
    diseaseId: 'pullorum_disease',
    baseCF: 0.60,
  },
  {
    id: 'R16',
    ageGroup: 'chick',
    symptoms: ['mucoid_slimy_diarrhea', 'soiled_feathers_vent', 'decreased_appetite'],
    diseaseId: 'pullorum_disease',
    baseCF: 0.20,
  },

  // Fowl Typhoid (R17-R18)
  {
    id: 'R17',
    symptoms: ['decreased_appetite', 'pale_comb', 'drooping_wings', 'greenish_yellow_droppings'],
    diseaseId: 'fowl_typhoid',
    baseCF: 1.00,
  },
  {
    id: 'R18',
    symptoms: ['dull_ruffled_feathers', 'diarrhea_unspecified', 'sleepy_feathers_standing'],
    diseaseId: 'fowl_typhoid',
    baseCF: null,
  },

  // Coccidiosis (R19-R21)
  {
    id: 'R19',
    ageGroup: 'young',
    symptoms: ['bloody_droppings', 'dull_ruffled_feathers', 'lethargy_weakness', 'huddles_corner'],
    diseaseId: 'coccidiosis',
    baseCF: 1.00,
  },
  {
    id: 'R20',
    ageGroup: 'young',
    symptoms: ['bloody_droppings', 'lethargy_weakness', 'decreased_appetite'],
    diseaseId: 'coccidiosis',
    baseCF: 1.00,
  },
  {
    id: 'R21',
    ageGroup: 'young',
    symptoms: ['bloody_droppings', 'thin_body_weight_loss'],
    diseaseId: 'coccidiosis',
    baseCF: 1.00,
  },

  // Infectious Bursal Disease (R22-R24)
  {
    id: 'R22',
    ageGroup: 'young',
    symptoms: ['sits_hunched', 'sleeping_beak_floor', 'pecking_cloaca_vent', 'decreased_appetite'],
    diseaseId: 'infectious_bursal_disease',
    baseCF: 1.00,
  },
  {
    id: 'R23',
    ageGroup: 'young',
    symptoms: ['sits_hunched', 'sleeping_beak_floor', 'whitish_diarrhea'],
    diseaseId: 'infectious_bursal_disease',
    baseCF: 1.00,
  },
  {
    id: 'R24',
    ageGroup: 'young',
    symptoms: [
      'lethargy_weakness',
      'decreased_appetite',
      'whitish_diarrhea',
      'sleeping_beak_floor',
      'sits_hunched',
    ],
    diseaseId: 'infectious_bursal_disease',
    baseCF: 1.00,
  },

  // Infectious Coryza (R25-R27)
  {
    id: 'R25',
    symptoms: ['swollen_face_sinuses', 'eye_nose_discharge', 'shortness_of_breath'],
    diseaseId: 'infectious_coryza',
    baseCF: 1.00,
  },
  {
    id: 'R26',
    symptoms: ['sneezing', 'red_eyelids', 'eye_nose_discharge', 'swollen_face_sinuses'],
    diseaseId: 'infectious_coryza',
    baseCF: 1.00,
  },
  {
    id: 'R27',
    symptoms: ['red_eyelids', 'swollen_face_sinuses', 'eye_nose_discharge'],
    diseaseId: 'infectious_coryza',
    baseCF: 1.00,
  },

  // Infectious Bronchitis (R28-R29)
  {
    id: 'R28',
    ageGroup: 'young',
    symptoms: ['coughing', 'chills_feels_cold', 'sleepy_feathers_standing', 'decreased_appetite'],
    diseaseId: 'infectious_bronchitis',
    baseCF: 1.00,
  },
  {
    id: 'R29',
    symptoms: ['sneezing', 'coughing', 'snoring_rattling_breath', 'decreased_egg_production'],
    diseaseId: 'infectious_bronchitis',
    baseCF: 1.00,
  },

  // Chronic Respiratory Disease (R30-R32) — no published CF in S2/S6
  {
    id: 'R30',
    symptoms: ['snoring_rattling_breath', 'shortness_of_breath', 'lethargy_weakness', 'decreased_appetite'],
    diseaseId: 'chronic_respiratory_disease',
    baseCF: null,
  },
  {
    id: 'R31',
    symptoms: ['snoring_rattling_breath', 'swollen_nostrils', 'decreased_appetite'],
    diseaseId: 'chronic_respiratory_disease',
    baseCF: null,
  },
  {
    id: 'R32',
    symptoms: ['coughing', 'lethargy_weakness'],
    diseaseId: 'chronic_respiratory_disease',
    baseCF: null,
  },

  // Marek's Disease (R33-R34)
  {
    id: 'R33',
    symptoms: ['paralysis_legs_wings', 'lame_legs', 'paralysis_crop', 'decreased_appetite'],
    diseaseId: 'mareks_disease',
    baseCF: 1.00,
  },
  {
    id: 'R34',
    symptoms: ['shortness_of_breath', 'pale_face', 'staggering_stumbling', 'lame_legs', 'drooping_wings'],
    diseaseId: 'mareks_disease',
    baseCF: 1.00,
  },

  // Egg Drop Syndrome 1976 (R35-R36) — adult laying hens only
  {
    id: 'R35',
    ageGroup: 'adult',
    symptoms: [
      'decreased_egg_production',
      'rough_eggshell',
      'watery_egg_white',
      'smaller_eggs',
      'pale_eggshell',
      'diarrhea_unspecified',
    ],
    diseaseId: 'egg_drop_syndrome_1976',
    baseCF: 1.00,
  },
  {
    id: 'R36',
    ageGroup: 'adult',
    symptoms: ['decreased_egg_production', 'poor_egg_quality', 'greenish_diarrhea'],
    diseaseId: 'egg_drop_syndrome_1976',
    baseCF: 1.00,
  },
];

export function combineCertaintyFactors(
  items: { label: string; cf: number }[]
): { combined: number | null; steps: string[] } {
  if (items.length === 0) {
    return {
      combined: null,
      steps: ['No published CF weights for these symptoms in the source articles (S2/S6).'],
    };
  }
  const sorted = [...items].sort((a, b) => b.cf - a.cf);
  let current = sorted[0].cf;
  const steps: string[] = [
    `Start with ${sorted[0].label}: CF = ${current.toFixed(2)} (${Math.round(current * 100)}%)`,
  ];

  for (let i = 1; i < sorted.length; i++) {
    const next = sorted[i];
    const combined = current + next.cf * (1 - current);
    steps.push(
      `Add ${next.label} (${next.cf.toFixed(2)}): ${current.toFixed(2)} + ${next.cf.toFixed(2)} × (1 − ${current.toFixed(2)}) = ${combined.toFixed(3)} (${Math.round(combined * 100)}%)`
    );
    current = combined;
  }
  return { combined: current, steps };
}

export const SUPPORTING_SYMPTOM_LINKS: Record<
  string,
  { ruleId: string; ageGroup?: AgeGroupId; symptoms: string[] }
> = {};

export function runDiagnosis(
  ageGroup: AgeGroupId,
  selectedSymptomIds: string[]
): DiagnosisOutput {
  const selectedSet = new Set(selectedSymptomIds);
  const allEvaluatedRules: RuleEvaluation[] = [];

  for (const rule of EXPERT_RULES) {
    const ageMatched = !rule.ageGroup || rule.ageGroup === ageGroup;
    const matchedSymptoms = rule.symptoms.filter((s) => selectedSet.has(s));
    const missingSymptoms = rule.symptoms.filter((s) => !selectedSet.has(s));

    const totalConditions = rule.symptoms.length + (rule.ageGroup ? 1 : 0);
    const matchedConditions = matchedSymptoms.length + (rule.ageGroup && ageMatched ? 1 : 0);
    const isFullMatch = ageMatched && missingSymptoms.length === 0;

    const ratio = matchedSymptoms.length / rule.symptoms.length;
    const isQualifyingMatch =
      ageMatched &&
      matchedSymptoms.length > 0 &&
      (isFullMatch || ratio >= 0.4 || matchedSymptoms.length >= 2);

    const diseaseWeights = SYMPTOM_EXPERT_CF[rule.diseaseId] || {};
    const symptomWeights: RuleSymptomWeight[] = rule.symptoms.map((sId) => ({
      id: sId,
      label: SYMPTOM_BY_ID[sId]?.label || sId,
      cf: typeof diseaseWeights[sId] === 'number' ? diseaseWeights[sId] : null,
    }));

    let contributionCF: number | null = null;
    if (isQualifyingMatch) {
      const matchedWithCF = matchedSymptoms
        .map((sId) => ({
          label: SYMPTOM_BY_ID[sId]?.label || sId,
          cf: diseaseWeights[sId],
        }))
        .filter((x): x is { label: string; cf: number } => typeof x.cf === 'number');

      if (matchedWithCF.length > 0) {
        const { combined } = combineCertaintyFactors(matchedWithCF);
        contributionCF = combined !== null ? Number(combined.toFixed(2)) : null;
      }
    }

    const disease = DISEASE_BY_ID[rule.diseaseId];
    allEvaluatedRules.push({
      ruleId: rule.id,
      diseaseId: rule.diseaseId,
      diseaseName: disease ? disease.name : rule.diseaseId,
      ageRequired: rule.ageGroup,
      ageMatched,
      matchedSymptoms,
      missingSymptoms,
      symptomWeights,
      totalConditions,
      matchedConditions,
      isFullMatch,
      isQualifyingMatch,
      contributionCF,
    });
  }

  // Evaluate additional published S2/S6 supporting symptoms listed in CF PDF Pages 3–5
  for (const [diseaseId, link] of Object.entries(SUPPORTING_SYMPTOM_LINKS)) {
    const ageMatched = !link.ageGroup || link.ageGroup === ageGroup;
    const matchedSymptoms = link.symptoms.filter((s) => selectedSet.has(s));
    if (!ageMatched || matchedSymptoms.length === 0) continue;

    const missingSymptoms = link.symptoms.filter((s) => !selectedSet.has(s));
    const diseaseWeights = SYMPTOM_EXPERT_CF[diseaseId] || {};
    const symptomWeights: RuleSymptomWeight[] = link.symptoms.map((sId) => ({
      id: sId,
      label: SYMPTOM_BY_ID[sId]?.label || sId,
      cf: typeof diseaseWeights[sId] === 'number' ? diseaseWeights[sId] : null,
    }));

    const matchedWithCF = matchedSymptoms
      .map((sId) => ({
        label: SYMPTOM_BY_ID[sId]?.label || sId,
        cf: diseaseWeights[sId],
      }))
      .filter((x): x is { label: string; cf: number } => typeof x.cf === 'number');

    const { combined } = combineCertaintyFactors(matchedWithCF);
    const disease = DISEASE_BY_ID[diseaseId];

    allEvaluatedRules.push({
      ruleId: link.ruleId,
      diseaseId,
      diseaseName: disease ? disease.name : diseaseId,
      ageRequired: link.ageGroup,
      ageMatched,
      matchedSymptoms,
      missingSymptoms,
      symptomWeights,
      totalConditions: link.symptoms.length,
      matchedConditions: matchedSymptoms.length,
      isFullMatch: false,
      isQualifyingMatch: true,
      contributionCF: combined !== null ? Number(combined.toFixed(2)) : null,
    });
  }

  // Group qualifying rules by disease
  const byDisease = new Map<string, RuleEvaluation[]>();
  for (const evaluation of allEvaluatedRules) {
    if (evaluation.isQualifyingMatch) {
      const arr = byDisease.get(evaluation.diseaseId) || [];
      arr.push(evaluation);
      byDisease.set(evaluation.diseaseId, arr);
    }
  }

  const hasAnyFullMatch = Array.from(byDisease.values()).some((rules) =>
    rules.some((r) => r.isFullMatch)
  );

  const scores: DiseaseScore[] = [];
  for (const [diseaseId, rules] of byDisease.entries()) {
    const disease = DISEASE_BY_ID[diseaseId];
    if (!disease) continue;

    const fullRules = rules.filter((r) => r.isFullMatch);
    const partialRules = rules.filter((r) => !r.isFullMatch);
    const diseaseWeights = SYMPTOM_EXPERT_CF[diseaseId] || {};

    // Collect all unique symptoms for this disease across its age-valid rules
    const ruleSymptomIds = new Set<string>();
    const ruleMatchedIds = new Set<string>();
    const extraLink = SUPPORTING_SYMPTOM_LINKS[diseaseId];
    if (extraLink) {
      for (const sId of extraLink.symptoms) {
        ruleSymptomIds.add(sId);
      }
    }
    for (const ev of allEvaluatedRules) {
      if (ev.diseaseId === diseaseId && ev.ageMatched) {
        for (const w of ev.symptomWeights) {
          ruleSymptomIds.add(w.id);
        }
        for (const sId of ev.matchedSymptoms) {
          ruleMatchedIds.add(sId);
        }
      }
    }

    const totalSymptoms = ruleSymptomIds.size;
    const matchedCount = ruleMatchedIds.size;

    const evidenceItems: { label: string; cf: number }[] = [];
    for (const sId of ruleMatchedIds) {
      const weight = diseaseWeights[sId];
      if (typeof weight === 'number') {
        evidenceItems.push({
          label: SYMPTOM_BY_ID[sId]?.label || sId,
          cf: weight,
        });
      }
    }

    const { combined, steps } = combineCertaintyFactors(evidenceItems);
    const hasPublishedCF = combined !== null;

    const matchPercent =
      totalSymptoms > 0 ? Math.min(100, Math.round((matchedCount / totalSymptoms) * 100)) : 0;

    scores.push({
      disease,
      hasPublishedCF,
      certaintyPercent: hasPublishedCF ? Math.min(100, Math.round(combined * 100)) : 0,
      certaintyDecimal: hasPublishedCF ? Number(combined.toFixed(2)) : null,
      matchPercent,
      fullRuleCount: fullRules.length,
      partialRuleCount: partialRules.length,
      matchedSymptomCount: matchedCount,
      totalDiseaseSymptoms: totalSymptoms,
      firedRules: rules.sort(
        (a, b) =>
          Number(b.isFullMatch) - Number(a.isFullMatch) ||
          b.matchedSymptoms.length / Math.max(1, b.symptomWeights.length) -
            a.matchedSymptoms.length / Math.max(1, a.symptomWeights.length) ||
          b.matchedConditions - a.matchedConditions
      ),
      cfSteps: steps,
    });
  }

  scores.sort((a, b) => {
    if (b.fullRuleCount !== a.fullRuleCount) {
      return b.fullRuleCount - a.fullRuleCount;
    }
    if (b.matchPercent !== a.matchPercent) {
      return b.matchPercent - a.matchPercent;
    }
    if (b.matchedSymptomCount !== a.matchedSymptomCount) {
      return b.matchedSymptomCount - a.matchedSymptomCount;
    }
    return b.certaintyPercent - a.certaintyPercent;
  });

  return {
    topMatch: scores[0] || null,
    alternatives: scores.slice(1),
    allEvaluatedRules,
    isExactRuleMatch: hasAnyFullMatch,
  };
}

export function getRecordMatchPercent(
  ageGroup: AgeGroupId,
  selectedSymptomIds: string[],
  primaryDiseaseName: string,
  fallbackPercent = 0
): number {
  const output = runDiagnosis(ageGroup, selectedSymptomIds);
  const all = [
    ...(output.topMatch ? [output.topMatch] : []),
    ...output.alternatives,
  ];
  const matched = all.find((item) => item.disease.name === primaryDiseaseName);
  if (matched) return matched.matchPercent;
  if (output.topMatch) return output.topMatch.matchPercent;
  return fallbackPercent;
}

export function getDiseaseSymptoms(diseaseId: string): SymptomItem[] {
  const ids = new Set<string>();
  for (const rule of EXPERT_RULES) {
    if (rule.diseaseId === diseaseId) {
      for (const s of rule.symptoms) {
        ids.add(s);
      }
    }
  }
  const extra = SUPPORTING_SYMPTOM_LINKS[diseaseId];
  if (extra) {
    for (const s of extra.symptoms) {
      ids.add(s);
    }
  }
  return Array.from(ids)
    .map((id) => SYMPTOM_BY_ID[id])
    .filter((item): item is SymptomItem => Boolean(item));
}

export function mergeDiseasesWithCustom(customItems: DiseaseInfo[]): DiseaseInfo[] {
  const map = new Map<string, DiseaseInfo>();
  for (const d of DISEASES) map.set(d.id, d);
  for (const d of customItems) map.set(d.id, d);
  return Array.from(map.values());
}

export function resolveDiseaseSymptoms(disease: DiseaseInfo): SymptomItem[] {
  if (!Array.isArray(disease.symptoms)) {
    return getDiseaseSymptoms(disease.id);
  }
  const customImages = disease.symptomImages || {};
  return disease.symptoms
    .map((entry) => {
      const uploadedImage =
        typeof customImages[entry] === 'string' && customImages[entry].trim()
          ? customImages[entry].trim()
          : undefined;
      if (SYMPTOM_BY_ID[entry]) {
        return uploadedImage
          ? { ...SYMPTOM_BY_ID[entry], image: uploadedImage }
          : SYMPTOM_BY_ID[entry];
      }
      const [rawLabel, ...rest] = entry.split(' — ');
      const label = rawLabel.trim();
      if (!label) return null;
      return {
        id: entry,
        category: 'general_sign' as SymptomCategoryId,
        label,
        plainDescription: rest.join(' — ').trim() || 'Added in Disease Management.',
        visualHint: '',
        ...(uploadedImage ? { image: uploadedImage } : {}),
      };
    })
    .filter((item): item is SymptomItem => Boolean(item));
}

export interface BackwardChainingResult {
  diseaseId: string;
  diseaseName: string;
  supportedByRules: {
    ruleId: string;
    ageRequired?: AgeGroupId;
    ageMatched: boolean;
    requiredSymptoms: string[];
    missingSymptoms: string[];
    isSatisfied: boolean;
  }[];
  isGoalAchieved: boolean;
}

export function runBackwardChaining(
  targetDiseaseId: string,
  ageGroup: AgeGroupId,
  selectedSymptomIds: string[]
): BackwardChainingResult {
  const selectedSet = new Set(selectedSymptomIds);
  const disease = DISEASE_BY_ID[targetDiseaseId];
  const diseaseRules = EXPERT_RULES.filter((r) => r.diseaseId === targetDiseaseId);

  const supportedByRules = diseaseRules.map((rule) => {
    const ageMatched = !rule.ageGroup || rule.ageGroup === ageGroup;
    const missingSymptoms = rule.symptoms.filter((s) => !selectedSet.has(s));
    const requiredSymptoms = rule.symptoms;
    const isSatisfied = ageMatched && missingSymptoms.length === 0;

    return {
      ruleId: rule.id,
      ageRequired: rule.ageGroup,
      ageMatched,
      requiredSymptoms,
      missingSymptoms,
      isSatisfied,
    };
  });

  const isGoalAchieved = supportedByRules.some((r) => r.isSatisfied);

  return {
    diseaseId: targetDiseaseId,
    diseaseName: disease ? disease.name : targetDiseaseId,
    supportedByRules,
    isGoalAchieved,
  };
}
