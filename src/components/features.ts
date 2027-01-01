import { useTranslations } from "@astrojs/starlight/internal";
import en from "../content/i18n/en.json";

// Feature labels, short labels and descriptions live in the UI dictionary
// (src/content/i18n) as feature.<key>.label / .short / .description;
// the order of the keys there is the display order.
export const FEATURE_KEYS = [
  ...new Set(
    Object.keys(en)
      .filter((k) => k.startsWith("feature.") && k !== "feature.heading")
      .map((k) => k.split(".")[1]),
  ),
];

export function isIsoFeature(feature: string): boolean {
  return feature === "iso151182" || feature === "iso15118-2";
}

// 24x24 SVG content per feature, using currentColor.
// Some shapes adapt Material Symbols, Apache-2.0: https://github.com/google/material-design-icons
// 1p3p is modelled on withicons "network", MIT: https://github.com/withevergrow/withicons
export const FEATURE_ICONS: Record<string, string> = {
  "1p3p":
    '<g transform="rotate(-90 12 12)" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="9.5" y="2.5" width="5" height="5" rx="1"/><rect x="1.5" y="16.5" width="5" height="5" rx="1"/><rect x="9.5" y="16.5" width="5" height="5" rx="1"/><rect x="17.5" y="16.5" width="5" height="5" rx="1"/><path d="M12 7.5v9m-8 0v-4h16v4"/></g>',
  mA: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M3 18h6v-6h6V6h6"/>',
  meter:
    '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="11" r="8"/><path d="M9 18.5V21m6-2.5V21M9 7.5h6m-2.2 3-2.1 2.7h2.5l-2 2.8"/></g>',
  rfid: '<g transform="rotate(90 12 12)" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><path d="M7.5 10a7.5 7.5 0 0 1 9 0m-7 3a4.2 4.2 0 0 1 5 0"/><circle cx="12" cy="16" r=".8" fill="currentColor" stroke="none"/></g>',
  "battery-control":
    '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 21H7V4h10v5M10 4V2.5h4V4"/><path d="m16 11-.4 1.5-1 .6-1.5-.4-1 1.7 1.1 1.1v1.1l-1.1 1.1 1 1.7 1.5-.4 1 .6L16 21h2l.4-1.4 1-.6 1.5.4 1-1.7-1.1-1.1v-1.1l1.1-1.1-1-1.7-1.5.4-1-.6L18 11z"/><circle cx="17" cy="16" r="1.5"/></g>',
  dim: '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M11 2.5 4 12h5l-1 9.5 7-10h-5zM19 5v13m-3.5-3.5L19 18l3.5-3.5"/>',
  curtail:
    '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5v11a5.5 5.5 0 0 1 0-11zM12 2.2v1.3m0 17v1.3M5.1 5.1l.9.9M2.2 12h1.3m1.6 6.9.9-.9M19 5v13m-3.5-3.5L19 18l3.5-3.5"/></g>',
  network:
    '<path fill="currentColor" d="M13 22h8v-7h-3v-4h-5V9h3V2H8v7h3v2H6v4H3v7h8v-7H8v-2h8v2h-3v7zM10 4h4v3h-4V4zM9 20H5v-3h4v3zm10 0h-4v-3h4v3z"/>',
  serial:
    '<path fill="currentColor" d="M15 7v4h1v2h-3V5h2l-3-4-3 4h2v8H8v-2.07c.7-.37 1.2-1.08 1.2-1.93 0-1.21-.99-2.2-2.2-2.2S4.8 7.79 4.8 9c0 .85.5 1.56 1.2 1.93V13c0 1.11.89 2 2 2h3v3.05c-.71.37-1.2 1.1-1.2 1.95 0 1.22.99 2.2 2.2 2.2s2.2-.98 2.2-2.2c0-.85-.49-1.58-1.2-1.95V15h3c1.11 0 2-.89 2-2v-2h1V7h-4z"/>',
};

export function hasFeatureIcon(feature: string): boolean {
  return isIsoFeature(feature) || Object.hasOwn(FEATURE_ICONS, feature);
}

function lookup(feature: string, field: string, lang: string | undefined) {
  const t = useTranslations(lang);
  const key = `feature.${feature}.${field}` as any;
  return t.exists(key) ? t(key) : null;
}

export function featureLabel(
  feature: string,
  lang: string | undefined,
): string {
  return lookup(feature, "label", lang) ?? feature;
}

export function featureShortLabel(
  feature: string,
  lang: string | undefined,
): string {
  return lookup(feature, "short", lang) ?? featureLabel(feature, lang);
}

export function featureDescription(
  feature: string,
  lang: string | undefined,
): string | null {
  return lookup(feature, "description", lang);
}
