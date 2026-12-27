Drop any custom logo, icon, or symptom images (.png, .jpg, .webp, .svg) in this folder.

Files placed here are served at `/custom-icons/<filename>`.
For example, if you place `farm-logo.png` here, set it in `src/config/branding.ts`:

  logo: {
    type: 'image',
    src: '/custom-icons/farm-logo.png',
    alt: 'My Farm Logo',
  }

You can also replace any symptom, age group, or flock picture in `CUSTOM_SYMPTOM_IMAGES`:

  export const CUSTOM_SYMPTOM_IMAGES: Record<string, string> = {
    loss_of_appetite: '/custom-icons/no-appetite.png',
    swollen_head_face: '/custom-icons/swollen-face.jpg',
  };
