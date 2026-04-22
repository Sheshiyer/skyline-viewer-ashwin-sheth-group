// TimeKey maps to viewer-friendly labels while aligning to bucket folders:
// sunrise -> morning, noon -> afternoon, sunset -> evening, night -> night
export type TimeKey = "sunrise" | "noon" | "sunset" | "night";

// View configuration supports a primary remote (R2) URL with a local fallback.
// The `image` field is the primary source used by the viewer.
// If unavailable, the viewer will attempt `fallbackLocal` (handled in PanoramaViewer).
export type ViewConfig = {
  // Primary URL (exact R2 dev-url as provided; no transformation)
  image: string;
  // Optional alternates for the same floor/time with different extensions (e.g., .png/.jpeg)
  alternates?: string[];
  // Local repo asset fallback (kept unchanged)
  fallbackLocal?: string;
  defaultYaw?: number;
  defaultPitch?: number;
  hfov?: number;
};

export type FloorConfig = {
  id: number;
  label: string;
  views: Record<TimeKey, ViewConfig>;
};

// Mapping format and rules:
// - Each floor maps to four time keys (sunrise/noon/sunset/night) which correspond to folder names
//   (morning/afternoon/evening/night) in the R2 bucket.
// - All URLs must be preserved exactly as provided (no string builders or base concatenation).
// - The original file extensions (.jpg/.png/.jpeg) are maintained for each image.
// - `alternates` can list additional provided URLs for the same floor/time.
// - `fallbackLocal` keeps the local asset path for resilience.

export const floors: FloorConfig[] = [
  {
    id: 6,
    label: "6th Floor",
    views: {
      sunrise: {
        // morning
        image: "https://pub-c320f5c1a30049d0abb361411f0cd2e3.r2.dev/panoramas/morning/floor-06.jpg",
        fallbackLocal: "/assets/panoramas/morning/floor-06.jpg",
      },
      noon: {
        // afternoon
        image: "https://pub-c320f5c1a30049d0abb361411f0cd2e3.r2.dev/panoramas/afternoon/floor-06.jpg",
        fallbackLocal: "/assets/panoramas/afternoon/floor-06.jpg",
      },
      sunset: {
        // evening
        image: "https://pub-c320f5c1a30049d0abb361411f0cd2e3.r2.dev/panoramas/evening/floor-06.jpg",
        fallbackLocal: "/assets/panoramas/evening/floor-06.jpg",
      },
      night: {
        image: "https://pub-c320f5c1a30049d0abb361411f0cd2e3.r2.dev/panoramas/night/floor-06.jpg",
        fallbackLocal: "/assets/panoramas/night/floor-06.jpg",
      },
    },
  },
  {
    id: 11,
    label: "11th Floor",
    views: {
      sunrise: {
        // morning (multiple provided URLs preserved via alternates)
        image: "https://pub-c320f5c1a30049d0abb361411f0cd2e3.r2.dev/panoramas/morning/floor-11.jpg",
        fallbackLocal: "/assets/panoramas/morning/floor-11.jpg",
      },
      noon: {
        // afternoon
        image: "https://pub-c320f5c1a30049d0abb361411f0cd2e3.r2.dev/panoramas/afternoon/floor-11.jpg",
        fallbackLocal: "/assets/panoramas/afternoon/floor-11.jpg",
      },
      sunset: {
        // evening
        image: "https://pub-c320f5c1a30049d0abb361411f0cd2e3.r2.dev/panoramas/evening/floor-11.jpg",
        fallbackLocal: "/assets/panoramas/evening/floor-11.jpg",
      },
      night: {
        image: "https://pub-c320f5c1a30049d0abb361411f0cd2e3.r2.dev/panoramas/night/floor-11.jpg",
        fallbackLocal: "/assets/panoramas/night/floor-11.jpg",
      },
    },
  },
  {
    id: 16,
    label: "16th Floor",
    views: {
      sunrise: {
        // morning
        image: "https://pub-c320f5c1a30049d0abb361411f0cd2e3.r2.dev/panoramas/morning/floor-16.jpg",
        fallbackLocal: "/assets/panoramas/morning/floor-16.jpg",
      },
      noon: {
        // afternoon (.png)
        image: "https://pub-c320f5c1a30049d0abb361411f0cd2e3.r2.dev/panoramas/afternoon/floor-16.png",
        fallbackLocal: "/assets/panoramas/afternoon/floor-16.png",
      },
      sunset: {
        // evening
        image: "https://pub-c320f5c1a30049d0abb361411f0cd2e3.r2.dev/panoramas/evening/floor-16.jpg",
        fallbackLocal: "/assets/panoramas/evening/floor-16.jpg",
      },
      night: {
        image: "https://pub-c320f5c1a30049d0abb361411f0cd2e3.r2.dev/panoramas/night/floor-16.jpg",
        fallbackLocal: "/assets/panoramas/night/floor-16.jpg",
      },
    },
  },
  {
    id: 21,
    label: "21st Floor",
    views: {
      sunrise: {
        // morning
        image: "https://pub-c320f5c1a30049d0abb361411f0cd2e3.r2.dev/panoramas/morning/floor-21.jpg",
        fallbackLocal: "/assets/panoramas/morning/floor-21.jpg",
      },
      noon: {
        // afternoon
        image: "https://pub-c320f5c1a30049d0abb361411f0cd2e3.r2.dev/panoramas/afternoon/floor-21.jpg",
        fallbackLocal: "/assets/panoramas/afternoon/floor-21.jpg",
      },
      sunset: {
        // evening
        image: "https://pub-c320f5c1a30049d0abb361411f0cd2e3.r2.dev/panoramas/evening/floor-21.jpg",
        fallbackLocal: "/assets/panoramas/evening/floor-21.jpg",
      },
      night: {
        image: "https://pub-c320f5c1a30049d0abb361411f0cd2e3.r2.dev/panoramas/night/floor-21.jpg",
        fallbackLocal: "/assets/panoramas/night/floor-21.jpg",
      },
    },
  },
];

export const viewerDefaults = {
  autoLoad: true,
  minHfov: 50,
  maxHfov: 120,
  defaultHfov: 90,
  // Manual toggle speed (deg/sec); 0 disables default autorotation
  autoRotate: 0,
  // Inactivity-driven autorotation config
  inactivityTimeoutMs: 8000,
  autoRotateSpeed: -2,
  autoRotateYaw: 0,
  autoRotatePitch: 0,
  autoRotateHfov: 95,
  compass: false,
};

export const branding = {
  logo: "/next.svg",
  appTitle: "Skyline Panorama Viewer",
};

/**
 * Verification helper (optional): build list of all primary and fallback URLs.
 * Use for diagnostics or preloading strategies.
 */
export const allAssetUrls = () => {
  const urls: { floor: number; time: TimeKey; primary: string; fallback?: string }[] = [];
  for (const f of floors) {
    for (const time of Object.keys(f.views) as TimeKey[]) {
      const v = f.views[time];
      urls.push({ floor: f.id, time, primary: v.image, fallback: v.fallbackLocal });
    }
  }
  return urls;
};

// --- Validation helpers ---
type FolderName = "morning" | "afternoon" | "evening" | "night";
const timeFolder: Record<TimeKey, FolderName> = {
  sunrise: "morning",
  noon: "afternoon",
  sunset: "evening",
  night: "night",
};

const R2_DEV_BASE = "https://pub-c320f5c1a30049d0abb361411f0cd2e3.r2.dev/panoramas/";

function validatePanoramaConfig(items: FloorConfig[]) {
  const errors: string[] = [];
  const times: TimeKey[] = ["sunrise", "noon", "sunset", "night"];
  for (const f of items) {
    const floorStr = String(f.id).padStart(2, "0");
    for (const t of times) {
      const v = f.views[t];
      if (!v || !v.image) {
        errors.push(`Missing URL for floor ${floorStr} ${t}`);
        continue;
      }
      const folder = timeFolder[t];
      const re = new RegExp(`^${R2_DEV_BASE}${folder}/floor-${floorStr}\.(jpg|png|jpeg)$`);
      if (!re.test(v.image)) {
        errors.push(`Incorrect mapping: floor ${floorStr} ${t} -> ${v.image}`);
      }
      if (v.alternates) {
        for (const alt of v.alternates) {
          if (!re.test(alt)) {
            errors.push(`Alternate mismatch: floor ${floorStr} ${t} -> ${alt}`);
          }
        }
      }
    }
  }
  if (errors.length) {
    // Non-fatal: surface misconfigurations during development without crashing the app.
    // Consumers can hook into this if stricter behavior is desired.
    // eslint-disable-next-line no-console
    console.error(`[panoramaConfig] Validation errors (count=${errors.length})`);
    // eslint-disable-next-line no-console
    console.error(errors.join("\n"));
  }
  return errors.length === 0;
}

// Execute validation immediately to ensure no URLs are missing or incorrectly mapped.
// This preserves exact URLs and provides clear diagnostics.
export const __panoramaConfigIsValid = validatePanoramaConfig(floors);