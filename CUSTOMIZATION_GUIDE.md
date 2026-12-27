# CluckWise — Customization, Icons & Local Running Guide

## 1. How to Run Locally (Step-by-Step)
Since CluckWise uses **Firebase** for cloud data and Google authentication, you do **not** need XAMPP or a local database server installed!

### What to Download:
1. **Node.js** (LTS version) from **[nodejs.org](https://nodejs.org/)** and install it on your computer.
2. Download this project as a `.zip` file from Google AI Studio and extract it into a folder on your computer.

### How to Run:
1. Open your project folder in **PowerShell** (Windows) or **Terminal** (Mac/Linux).
2. Install the required project packages by running:
   ```bash
   npm install
   ```
3. Start the local development server by running:
   ```bash
   npm run dev
   ```
4. Open your web browser and go to **`http://localhost:3000`**!

---

## 2. How to Change All Icons & Logos
All branding, app names, logos, and custom picture overrides are centralized in **`src/config/branding.ts`**:

1. Drop your custom `.png`, `.jpg`, `.webp`, or `.svg` image files into **`public/custom-icons/`**.
2. Open **`src/config/branding.ts`**:
   - **App Name / Tagline**: Edit `APP_BRANDING.appName` and `APP_BRANDING.tagline`.
   - **App Logo / Icon**:
     - Use your custom image: `logo: { type: 'image', src: '/custom-icons/my-logo.png', alt: 'My Logo' }`
     - Or switch to a Lucide icon: `logo: { type: 'lucide', iconName: 'Stethoscope', color: '#FFFFFF' }`
   - **Hero Image**: Edit `APP_BRANDING.heroImage`.
   - **Disease Photos**: Add entries inside `APP_BRANDING.diseaseImages` (e.g. `newcastle_disease: '/custom-icons/newcastle.jpg'`).
   - **Symptom / Age Pictures**: Add entries inside `CUSTOM_SYMPTOM_IMAGES`. Any ID not listed automatically falls back to its built-in SVG illustration.
