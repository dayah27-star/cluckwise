/**
 * Central Branding, Icons & Image Configuration
 * ---------------------------------------------
 * Edit this file to customize the app name, main logo icon/image,
 * hero banner photo, disease photos, or any symptom illustration.
 *
 * Tip: Place your own .png, .jpg, .webp, or .svg files inside
 * `public/custom-icons/` and reference them as `/custom-icons/your-file.png`.
 */

export type AppLogoConfig =
  | {
      type: 'default';
    }
  | {
      /** Use any image file (PNG, JPG, SVG, WebP) or external image URL */
      type: 'image';
      src: string;
      alt?: string;
    }
  | {
      /** Use a built-in icon from lucide-react */
      type: 'lucide';
      iconName:
        | 'Bird'
        | 'Feather'
        | 'Stethoscope'
        | 'ShieldCheck'
        | 'HeartPulse'
        | 'Activity'
        | 'Egg'
        | 'Leaf'
        | 'Sparkles';
      color?: string;
    };

export const APP_BRANDING: {
  appName: string;
  tagline: string;
  logo: {
  type: 'image',
  src: '/custom-icons/CluckWise Logo.jpeg',
  alt: 'CluckWise Logo',
},
  heroImage: string;
  diseaseImages: Partial<Record<string, string>>;
} = {
  appName: 'CluckWise',
  tagline: 'Chicken Health Helper',

  /**
   * Change `logo` to customize the main app icon in the sidebar and login page.
   *
   * Example 1 (Custom image in public/custom-icons/my-logo.png):
   *   logo: { type: 'image', src: '/custom-icons/my-logo.png', alt: 'My Farm Logo' },
   *
   * Example 2 (Lucide icon):
   *   logo: { type: 'lucide', iconName: 'Stethoscope', color: '#FFFFFF' },
   */
  logo: {
    type: 'default',
  },

  /** Main hero photo on the Dashboard and Login screen */
  heroImage: '/src/assets/images/hero_farm_hen_1795249936774.jpg',

  /**
   * Optional per-disease photo overrides (use disease IDs from poultryKnowledgeBase.ts):
   * e.g. newcastle_disease: '/custom-icons/newcastle.jpg',
   */
  diseaseImages: {},
};

/**
 * Optional Custom Symptom & Age Pictures
 * --------------------------------------
 * Map any symptom ID or age ID ('chick' | 'young' | 'adult')
 * to your own image path or URL.
 *
 * Example:
 *   export const CUSTOM_SYMPTOM_IMAGES: Record<string, string> = {
 *     loss_of_appetite: '/custom-icons/no-appetite.png',
 *     sneezing: '/custom-icons/sneezing.jpg',
 *     chick: '/custom-icons/baby-chick.png',
 *   };
 */
export const CUSTOM_SYMPTOM_IMAGES: Record<string, string> = {};
