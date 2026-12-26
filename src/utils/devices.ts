import { getCollection } from "astro:content";
import { marked } from "marked";
import countries from "i18n-iso-countries";
import { useTranslations } from "@astrojs/starlight/internal";
import { LOCALES, templateLocale } from "@utils/locales";

// Country names for every locale (tariff country chips).
const countryLangs = import.meta.glob<any>(
  "/node_modules/i18n-iso-countries/langs/*.json",
  { eager: true, import: "default" },
);
Object.values(countryLangs).forEach((d) => countries.registerLocale(d));

export const TARIFF_GROUPS: Record<
  string,
  "price" | "co2" | "solar" | "temperature"
> = {
  "Dynamic electricity price": "price",
  "Dynamischer Strompreis": "price",
  "CO₂ Vorhersage": "co2",
  "CO₂ forecast": "co2",
  "PV Vorhersage": "solar",
  "PV forecast": "solar",
  Temperaturvorhersage: "temperature",
  "Temperature forecast": "temperature",
};

export const GROUP_SORT_ORDER: Record<string, number> = {
  "Dynamic electricity price": 1,
  "Dynamischer Strompreis": 1,
  "CO₂ Vorhersage": 2,
  "CO₂ forecast": 2,
  "PV Vorhersage": 3,
  "PV forecast": 3,
  Temperaturvorhersage: 4,
  "Temperature forecast": 4,
};

export const CHARGER_GROUPS: Record<string, "smartswitch"> = {
  "Switchable sockets": "smartswitch",
  "Schaltbare Steckdosen": "smartswitch",
};

export const HEATING_GROUPS: Record<string, "heating"> = {
  Wärmeerzeuger: "heating",
  "Heating devices": "heating",
};

// Generic heating templates share the localized "Generic support" group with generic EV chargers.
const HEATING_GENERIC_TEMPLATES = new Set([
  "demo-heatpump",
  "eebus-ohpcf",
  "sgready-relays",
  "staged-heater",
]);

export const CODE_PREAMBLES: Record<string, string> = {
  vehicle: "vehicles:\n    - name: my_car",
  charger: "chargers:\n    - name: my_charger",
  smartswitch: "chargers:\n    - name: my_smartswitch",
  heating: "chargers:\n    - name: my_heating",
  tempsensor: "tempsensors:\n    - name: my_tempsensor",
  meter: "meters:\n    - name: my_meter",
  grid: "meters:\n    - name: my_grid",
  pv: "meters:\n    - name: my_pv",
  battery: "meters:\n    - name: my_battery",
  charge: "meters:\n    - name: my_charger",
  aux: "meters:\n    - name: my_aux",
  price: "tariffs:\n    grid:",
  co2: "tariffs:\n    co2:",
  solar: "tariffs:\n    solar:",
  temperature: "tariffs:\n    temperature:",
  hems: "hems:",
  messenger: "messaging:\n  services:",
  curtailer: "curtailers:\n    - name: my_curtailer",
};

export function translate(lang: string, key: string): string {
  if (!key) return key;
  if (key === "global") return useTranslations(lang)("country.global");
  // short alias names for translated locales ("Duitsland"), en/de keep the official names as before
  const select = lang === "en" || lang === "de" ? "official" : "alias";
  return countries.getName(key, lang, { select }) ?? key;
}

export function renderMarkdown(md: string | undefined | null): string {
  if (!md) return "";
  return marked.parse(md, { async: false }) as string;
}

export function renderMarkdownInline(md: string | undefined | null): string {
  if (!md) return "";
  return marked.parseInline(md, { async: false }) as string;
}

export function indent(code: string, list = false): string {
  if (list) {
    return code.replace(/^/, "      - ").replace(/\n/gm, "\n        ");
  }
  return code.replace(/^/gm, "      ");
}

export interface DeviceEntry {
  id: string;
  slug: string;
  data: {
    template?: string;
    product: {
      brand?: string;
      description?: string;
      group?: string;
      identifier?: string;
    };
    description?: string;
    render: Array<{
      usage?: string;
      default: string;
      advanced?: string;
    }>;
    capabilities?: string[];
    requirements?: string[];
    caveats?: Array<{ description?: string; link?: string }>;
    /** Provider / integration documentation link. */
    link?: string;
    countries?: string[];
    protocols?: string[];
    cloud?: boolean;
    modbus?: {
      rs485serial?: boolean;
      rs485tcpip?: boolean;
      tcpip?: boolean;
      udp?: boolean;
    };
    params?: Array<{
      name?: string;
      deprecated?: boolean;
      description?: string | Record<string, string>;
      help?: string | Record<string, string> | null;
    }> | null;
  };
}

function brandKey(d: DeviceEntry) {
  const { brand, description } = d.data.product;
  if (brand) {
    return `${brand} ${description ?? ""}`.toLowerCase();
  }
  return (description ?? "").toLowerCase();
}

function groupSortValue(d: DeviceEntry) {
  return GROUP_SORT_ORDER[d.data.product.group ?? ""] ?? 0;
}

export function sortDevices<T extends DeviceEntry>(devices: T[]): T[] {
  return [...devices].sort((a, b) => {
    const va = groupSortValue(a);
    const vb = groupSortValue(b);
    if (va !== vb) return va - vb;
    const ga = (a.data.product.group ?? "").toLowerCase();
    const gb = (b.data.product.group ?? "").toLowerCase();
    if (ga !== gb) return ga < gb ? -1 : 1;
    return brandKey(a) < brandKey(b) ? -1 : 1;
  });
}

export function groupBy<T extends DeviceEntry>(devices: T[]): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const d of devices) {
    const g = d.data.product.group ?? "";
    if (!out.has(g)) out.set(g, []);
    out.get(g)!.push(d);
  }
  return out;
}

export function filterMetersByUsage<
  T extends DeviceEntry & { data: { render: Array<{ usage?: string }> } },
>(meters: T[], usage: "grid" | "pv" | "battery" | "charge" | "aux"): T[] {
  return meters.filter((m) => m.data.render.some((r) => r.usage === usage));
}

function isHeating(d: DeviceEntry): boolean {
  return (
    HEATING_GROUPS[d.data.product.group ?? ""] === "heating" ||
    HEATING_GENERIC_TEMPLATES.has(d.data.template ?? "")
  );
}

export function filterByType<T extends DeviceEntry>(
  devices: T[],
  type: "charger" | "smartswitch" | "heating",
): T[] {
  if (type === "smartswitch") {
    return devices.filter(
      (d) => CHARGER_GROUPS[d.data.product.group ?? ""] === "smartswitch",
    );
  }
  if (type === "heating") {
    return devices.filter(isHeating);
  }
  // charger: exclude smartswitch + heating
  return devices.filter(
    (d) =>
      CHARGER_GROUPS[d.data.product.group ?? ""] !== "smartswitch" &&
      !isHeating(d),
  );
}

function stableStringify(value: any): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(",")}}`;
}

// Compare release and nightly entries on the fields the user actually sees:
// description, capabilities + requirements, connection metadata, params, and
// render (the YAML config block). Deprecated params are dropped from both
// sides — DeviceParams hides them anyway, so a nightly-only `deprecated: true`
// row shouldn't surface the toggle.
export function nightlyDiffersFromRelease(
  release: DeviceEntry,
  nightly: DeviceEntry | undefined,
): boolean {
  if (!nightly) return false;
  const stripParams = (params: any[] | undefined) =>
    (params ?? []).filter((p) => p && p.name && !p.deprecated);
  const snapshot = (e: DeviceEntry) => ({
    description: e.data.description ?? "",
    capabilities: [...(e.data.capabilities ?? [])].sort(),
    requirements: [...(e.data.requirements ?? [])].sort(),
    params: stripParams((e.data as any).params),
    render: (e.data as any).render ?? [],
    protocols: protocolsFor(e),
    cloud: e.data.cloud === true,
    modbus: e.data.modbus ?? null,
  });
  return (
    stableStringify(snapshot(release)) !== stableStringify(snapshot(nightly))
  );
}

/**
 * Features surfaced on a device-overview row (chargers/meters/etc.).
 * Mirrors the chip set rendered by `DeviceCardList`.
 */
const OVERVIEW_HIDDEN = new Set([
  "sponsorship",
  "sponsorfree",
  "skiptest",
  "eebus",
]);

export interface OverviewFeatureOptions {
  showSponsorFree?: boolean;
  showSponsorRequired?: boolean;
  hideRemoteAccess?: boolean;
  /** Chip only the devices on this side of the cloud/local split, the outlier of the category. */
  access?: Access;
}

export function overviewFeaturesFor(
  d: DeviceEntry,
  opts: OverviewFeatureOptions = {},
): string[] {
  const base = [
    ...(d.data.capabilities ?? []),
    ...(d.data.requirements ?? []),
  ].filter(
    (f) =>
      !OVERVIEW_HIDDEN.has(f) &&
      !(opts.hideRemoteAccess && f === "remoteaccess"),
  );
  const requiresSponsorship = (d.data.requirements ?? []).includes(
    "sponsorship",
  );
  if (
    opts.access &&
    accessFor(d) === opts.access &&
    !(opts.access === "local" && d.data.template === "offline")
  )
    base.push(opts.access);
  // The two sponsor chips are independent: enable the green "sponsorship" chip,
  // the grey "sponsorfree" inverse, or both.
  if (opts.showSponsorRequired && requiresSponsorship) base.push("sponsorship");
  if (opts.showSponsorFree && !requiresSponsorship) base.push("sponsorfree");
  return base;
}

import { FEATURE_KEYS } from "@components/features";

export function availableOverviewFeatures(
  devices: DeviceEntry[],
  opts: OverviewFeatureOptions = {},
): string[] {
  const seen = new Set<string>();
  for (const d of devices)
    for (const f of overviewFeaturesFor(d, opts)) seen.add(f);
  // "sponsorship" is surfaced as a coloured row badge, not a filter toggle.
  seen.delete("sponsorship");
  return [...seen].sort((a, b) => {
    const ia = FEATURE_KEYS.indexOf(a);
    const ib = FEATURE_KEYS.indexOf(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
}

import { USAGE_KEYS, usageLabel } from "@utils/usages";

export function availableUsages(
  devices: Array<DeviceEntry & { data: { render: Array<{ usage?: string }> } }>,
): string[] {
  const seen = new Set<string>();
  for (const d of devices)
    for (const r of d.data.render) if (r.usage) seen.add(r.usage);
  return [...seen].sort(
    (a, b) => USAGE_KEYS.indexOf(a) - USAGE_KEYS.indexOf(b),
  );
}

const PROTOCOL_NAMES: Record<string, string> = {
  eebus: "EEBUS",
  http: "HTTP",
  modbus: "Modbus",
  mqtt: "MQTT",
  ocpp: "OCPP",
  websocket: "WebSocket",
};

/** Template value for proprietary protocols, omitted from the UI. */
const OTHER_PROTOCOL = "other";

export function protocolLabel(protocol: string, lang: string): string {
  if (protocol === OTHER_PROTOCOL) return useTranslations(lang)("list.other");
  return PROTOCOL_NAMES[protocol] ?? protocol;
}

// Named protocols alphabetically, "other" last.
function compareProtocols(a: string, b: string): number {
  return (
    Number(a === OTHER_PROTOCOL) - Number(b === OTHER_PROTOCOL) ||
    a.localeCompare(b, "en")
  );
}

/** Protocol values of a device in display order. */
export function protocolsFor(d: DeviceEntry): string[] {
  return [...(d.data.protocols ?? [])].sort(compareProtocols);
}

/** Named protocol values used in a category, for its filter. */
export function availableProtocols(devices: DeviceEntry[]): string[] {
  return [...new Set(devices.flatMap(protocolsFor))]
    .filter((p) => p !== OTHER_PROTOCOL)
    .sort(compareProtocols);
}

/** Protocol names of a device as one label, e.g. "HTTP · Modbus". */
export function protocolSummary(d: DeviceEntry, lang: string): string {
  return protocolsFor(d)
    .filter((p) => p !== OTHER_PROTOCOL)
    .map((p) => protocolLabel(p, lang))
    .join(" · ");
}

export type ConnectionKind = "network" | "serial" | "cloud";

const CONNECTION_ORDER: ConnectionKind[] = ["network", "serial", "cloud"];
const NETWORK_PARAMS = new Set(["host", "uri", "ip", "stationid", "ski"]);

function paramText(
  value: string | Record<string, string> | null | undefined,
): string {
  if (value == null) return "";
  return typeof value === "string" ? value : Object.values(value).join(" ");
}

function activeParams(d: DeviceEntry) {
  return (d.data.params ?? []).filter((p) => p?.name && !p.deprecated);
}

function hasSerialConnection(d: DeviceEntry): boolean {
  if (d.data.modbus?.rs485serial) return true;
  return activeParams(d).some((p) => {
    if (p.name !== "device") return false;
    return /serial port|rs-?485|usb/i.test(
      `${paramText(p.description)} ${paramText(p.help)}`,
    );
  });
}

function hasNetworkConnection(d: DeviceEntry): boolean {
  const modbus = d.data.modbus;
  if (modbus?.rs485tcpip || modbus?.tcpip || modbus?.udp) return true;
  const params = activeParams(d);
  if (params.some((p) => NETWORK_PARAMS.has(p.name!))) return true;
  const protocols = d.data.protocols ?? [];
  if (protocols.includes("ocpp") || protocols.includes("eebus")) return true;
  // Local integrations reached on the LAN without an address field.
  return (
    d.data.cloud !== true && protocols.length > 0 && !hasSerialConnection(d)
  );
}

/** How evcc can reach the device: network, serial, cloud, or a combination. */
export function connectionsFor(d: DeviceEntry): ConnectionKind[] {
  const found = new Set<ConnectionKind>();
  if (hasNetworkConnection(d)) found.add("network");
  if (hasSerialConnection(d)) found.add("serial");
  if (d.data.cloud === true) found.add("cloud");
  return CONNECTION_ORDER.filter((kind) => found.has(kind));
}

/** Connection values used in a category, for its filter. */
export function availableConnections(devices: DeviceEntry[]): ConnectionKind[] {
  const seen = new Set(devices.flatMap(connectionsFor));
  return CONNECTION_ORDER.filter((kind) => seen.has(kind));
}

export function connectionKindLabel(
  kind: ConnectionKind,
  lang: string,
): string {
  const t = useTranslations(lang);
  if (kind === "network") return t("params.network");
  if (kind === "serial") return t("params.serial");
  return t("feature.cloud.label");
}

/** Network and serial labels of a device as one chip, e.g. "Network · Serial". */
export function connectionSummary(d: DeviceEntry, lang: string): string {
  return connectionsFor(d)
    .filter((kind) => kind !== "cloud")
    .map((kind) => connectionKindLabel(kind, lang))
    .join(" · ");
}

export type Access = "cloud" | "local";

/** Templates mark cloud services with `cloud: true`; everything else is local. */
export function accessFor(d: DeviceEntry): Access {
  return d.data.cloud === true ? "cloud" : "local";
}

export function modbusCategoriesFor(
  params: Array<{
    name?: string;
    deprecated?: boolean;
    choice?: (string | number)[];
  }>,
): string[] {
  const modbus = params.find((p) => p.name === "modbus" && !p.deprecated);
  const categories: Record<string, string[]> = {
    rs485: ["serial", "network"],
    tcpip: ["network"],
  };
  return [
    ...new Set(
      (modbus?.choice ?? []).flatMap(
        (choice) => categories[String(choice)] ?? [],
      ),
    ),
  ];
}

/**
 * Same interface labels as the parameter list: Serial / Network.
 * Dedicated Modbus templates omit the generated `modbus` block and only
 * expose `host`; those devices are reached over the network.
 */
function modbusInterfaceDetail(entry: DeviceEntry, lang: string): string {
  const t = useTranslations(lang);
  const modbus = entry.data.modbus;
  const labels = [
    modbus?.rs485serial && t("params.serial"),
    (modbus?.rs485tcpip || modbus?.tcpip || modbus?.udp) && t("params.network"),
  ].filter(Boolean) as string[];
  if (labels.length === 0) {
    const params = ((entry.data as any).params ?? []) as Array<{
      name?: string;
      deprecated?: boolean;
    }>;
    if (params.some((p) => p.name === "host" && !p.deprecated)) {
      labels.push(t("params.network"));
    }
  }
  return new Intl.ListFormat(lang, { type: "disjunction" }).format(labels);
}

/**
 * Connection facts for a detail page and its markdown twin: cloud or local,
 * the protocols and, for Modbus, whether the device is reached over the
 * network, via serial or both. Undefined when a local device names no protocol.
 */
export function connectionFor(entry: DeviceEntry, lang: string) {
  const access = accessFor(entry);
  const protocols = protocolsFor(entry)
    .filter((p) => p !== OTHER_PROTOCOL)
    .map((p) => ({
      label: protocolLabel(p, lang),
      href: p === "modbus" ? `/${lang}/reference/modbus` : undefined,
      detail: p === "modbus" ? modbusInterfaceDetail(entry, lang) : "",
    }));
  if (access === "local" && protocols.length === 0) return undefined;
  return {
    access,
    protocols,
    ocppHint: (entry.data.protocols ?? []).includes("ocpp"),
  };
}

export function connectionSentence(
  lang: string,
  access: Access,
  protocols: string,
): string {
  const t = useTranslations(lang);
  if (!protocols)
    return access === "local"
      ? t("connection.localSentence")
      : t("connection.cloudSentence");
  const options = { protocols, interpolation: { escapeValue: false } };
  return access === "local"
    ? t("connection.localProtocolSentence", options)
    : t("connection.cloudProtocolSentence", options);
}

export function featuresFor(
  type:
    | "charger"
    | "meter"
    | "tariff"
    | "vehicle"
    | "smartswitch"
    | "heating"
    | "hems"
    | "messenger"
    | "curtailer"
    | "tempsensor",
  entry: DeviceEntry,
  lang: string,
): string[] {
  const countryList =
    type === "tariff"
      ? (entry.data.countries ?? ["global"]).map((c) => translate(lang, c))
      : [];

  let features = [
    ...(entry.data.capabilities ?? []),
    ...(entry.data.requirements ?? []),
    ...countryList,
  ].filter(
    (f) => f !== "skiptest" && !(type === "vehicle" && f === "remoteaccess"),
  );

  // "sponsorship" is surfaced via the info box (and, for chargers, the grey
  // "sponsorfree" inverse badge) — never as a plain feature chip.
  const sponsorshipIdx = features.indexOf("sponsorship");
  if (sponsorshipIdx > -1) features.splice(sponsorshipIdx, 1);
  else if (type === "charger") features.push("sponsorfree");

  const eebusIdx = features.indexOf("eebus");
  if (eebusIdx > -1) features.splice(eebusIdx, 1);

  return features;
}

export type Channel = "release" | "nightly";

/**
 * Content-collection key for a device category, e.g.
 * `collectionName("chargers", "en", "nightly")` → `"chargers-nightly-en"`.
 * The prefix matches the collection keys in `content.config.ts` (plural).
 * Smart switches and heating use the `chargers` collection.
 */
export function collectionName(
  prefix:
    | "chargers"
    | "meters"
    | "vehicles"
    | "tariffs"
    | "hems"
    | "messengers"
    | "curtailers"
    | "tempsensors",
  lang: string,
  channel: Channel,
): string {
  return `${prefix}-${channel === "nightly" ? "nightly-" : ""}${templateLocale(lang)}`;
}

/**
 * StarlightPage frontmatter fragment that keeps a page out of search engines
 * (noindex meta) and the local Pagefind index (`pagefind: false` makes
 * Starlight drop the `data-pagefind-body` marker). Spread into nightly pages.
 */
export const nightlyPageHead = [
  { tag: "meta" as const, attrs: { name: "robots", content: "noindex" } },
];

/** Link to the device's source template in the evcc repo (undefined if none). */
export function templateEditUrl(
  entry: DeviceEntry,
  dir:
    | "charger"
    | "meter"
    | "vehicle"
    | "tariff"
    | "hems"
    | "messenger"
    | "curtailer"
    | "tempsensor",
): string | undefined {
  return entry.data.template
    ? `https://github.com/evcc-io/evcc/tree/master/templates/definition/${dir}/${entry.data.template}.yaml`
    : undefined;
}

/** YAML config blocks for a device detail page (non-meter categories). */
export function buildCodeBlocks(
  entry: DeviceEntry,
  type:
    | "charger"
    | "vehicle"
    | "smartswitch"
    | "heating"
    | "tariff"
    | "hems"
    | "messenger"
    | "curtailer"
    | "tempsensor",
): string[] {
  const render = (entry.data.render as any[]) ?? [];
  if (type === "hems") {
    // hems is a top-level single object, not a named list entry
    return render.map((r) => {
      const src = r.advanced ?? r.default;
      return `${CODE_PREAMBLES.hems}\n${src.replace(/^/gm, "  ").trimEnd()}`;
    });
  }
  if (type === "messenger") {
    // messengers are list entries under messaging.services (depth 2)
    return render.map((r) => {
      const src = r.advanced ?? r.default;
      const item = src.replace(/^/, "    - ").replace(/\n/gm, "\n      ");
      return `${CODE_PREAMBLES.messenger}\n${item.trimEnd()}`;
    });
  }
  if (type === "tariff") {
    const groupKey = TARIFF_GROUPS[entry.data.product.group ?? ""] ?? "price";
    const preamble = CODE_PREAMBLES[groupKey];
    const list = groupKey === "solar";
    return render.map((r) => {
      const src = r.advanced ?? r.default;
      return `${preamble}\n${indent(src, list).trimEnd()}`;
    });
  }
  return render.map((r) => {
    const preamble =
      type === "charger"
        ? (CODE_PREAMBLES[r.usage ?? "charger"] ?? CODE_PREAMBLES.charger)
        : CODE_PREAMBLES[type];
    const src = r.advanced ?? r.default;
    return `${preamble}\n${indent(src).trimEnd()}`;
  });
}

/**
 * Static paths for a device detail route. Loads the channel's collection plus
 * its counterpart, and resolves a cross-channel link: release pages link to
 * nightly only when it differs, nightly pages link back to release when a
 * same-id entry exists.
 */
export async function deviceDetailPaths(opts: {
  prefix:
    | "chargers"
    | "meters"
    | "vehicles"
    | "tariffs"
    | "hems"
    | "messengers"
    | "curtailers"
    | "tempsensors";
  /** URL segment, e.g. "smartswitches" (may differ from the collection prefix). */
  urlType: string;
  channel: Channel;
  filterType?: "charger" | "smartswitch" | "heating";
}) {
  const { prefix, urlType, channel, filterType } = opts;
  const other: Channel = channel === "nightly" ? "release" : "nightly";
  const paths: any[] = [];
  for (const lang of LOCALES) {
    const coll = await getCollection(
      collectionName(prefix, lang, channel) as any,
    );
    const otherColl = await getCollection(
      collectionName(prefix, lang, other) as any,
    );
    const otherById = new Map<string, any>(
      otherColl.map((e: any) => [e.id, e]),
    );
    const list = filterType
      ? filterByType(coll as any, filterType)
      : (coll as any[]);
    for (const entry of list) {
      const otherEntry = otherById.get(entry.id);
      const counterpartHref =
        channel === "release"
          ? nightlyDiffersFromRelease(entry, otherEntry)
            ? `/${lang}/nightly/${urlType}/${entry.id}`
            : undefined
          : otherEntry
            ? `/${lang}/${urlType}/${entry.id}`
            : undefined;
      paths.push({
        params: { lang, slug: entry.id },
        props: { entry, lang, counterpartHref },
      });
    }
  }
  return paths;
}

/** Usage-tab descriptors for a meter detail page. */
export function buildMeterTabs(entry: DeviceEntry, lang: string) {
  return ((entry.data.render as any[]) ?? []).map((render) => {
    const usage = render.usage ?? "meter";
    const preamble = CODE_PREAMBLES[usage] ?? CODE_PREAMBLES.meter;
    const src = render.advanced ?? render.default;
    return {
      usage,
      label: usageLabel(usage, lang),
      code: `${preamble}\n${indent(src).trimEnd()}`,
    };
  });
}

/* ---------------------------------------------------------------------------
 * Markdown twins for device pages (served at /{lang}/{type}/{slug}.md) so
 * LLM agents get the same content as the HTML page without the chrome.
 * ------------------------------------------------------------------------- */

export type DeviceKind =
  | "charger"
  | "meter"
  | "vehicle"
  | "smartswitch"
  | "heating"
  | "tariff"
  | "hems"
  | "messenger"
  | "curtailer"
  | "tempsensor";

/** Page title of a device: "Brand Model", falling back to the template id. */
export function deviceTitle(entry: DeviceEntry): string {
  const product = entry.data.product;
  return product.brand
    ? `${product.brand} ${product.description ?? ""}`.trim()
    : product.description || entry.id;
}

/** First line of a markdown snippet as plain text (for <meta description>). */
export function plainText(md: string | undefined | null): string | undefined {
  if (!md) return undefined;
  return (
    md
      .split("\n")
      .map((l) => l.trim())
      .find(Boolean)
      ?.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[`*_]/g, "") || undefined
  );
}

/** Escape a value for a markdown table cell: backslashes, pipes, newlines. */
function cell(v: unknown): string {
  return String(v ?? "")
    .replace(/[\\|]/g, "\\$&")
    .replace(/\s*\n\s*/g, " ");
}

function localized(
  v: string | Record<string, string> | null | undefined,
  lang: string,
): string {
  if (v == null) return "";
  return typeof v === "string"
    ? v
    : (v[templateLocale(lang)] ?? v.en ?? v.de ?? "");
}

export function deviceMarkdown(
  entry: DeviceEntry,
  lang: string,
  type: string,
  kind: DeviceKind,
): string {
  const t = useTranslations(lang);
  const url = `https://docs.evcc.io/${lang}/${type}/${entry.id}`;
  const features = featuresFor(kind, entry, lang).filter(
    (f) => f !== "sponsorfree",
  );
  const codeBlocks =
    kind === "meter"
      ? buildMeterTabs(entry, lang).map((tab) => tab.code)
      : buildCodeBlocks(entry, kind);
  // ponytail: modbus meta-param is listed as-is; the YAML block below shows
  // the concrete connection variants, which is what an agent needs anyway.
  const params = ((entry.data as any).params ?? []).filter(
    (p: any) => p.name && !p.deprecated,
  );

  const out: string[] = [`# ${deviceTitle(entry)}`, ""];
  out.push(`${t("md.source")}: ${url}`, "");
  if (entry.data.description) out.push(entry.data.description.trim(), "");
  if (kind === "vehicle" && entry.data.requirements?.includes("remoteaccess")) {
    out.push(
      t("detail.remoteAccess", {
        href: `https://docs.evcc.io/${lang}/features/remote-access`,
        interpolation: { escapeValue: false },
      }),
      "",
    );
  }
  if (entry.data.link)
    out.push(`${t("detail.moreInfo")}: ${entry.data.link}`, "");
  if (features.length) {
    out.push(`${t("feature.heading")}: ${features.join(", ")}`, "");
  }
  if (entry.data.caveats?.length) {
    out.push(`## ${t("detail.caveats")}`, "");
    for (const c of entry.data.caveats) {
      const prefix = entry.data.caveats.length > 1 ? "- " : "";
      out.push(
        `${prefix}${c.description?.trim() ?? ""}${c.link ? ` (${c.link})` : ""}`,
      );
    }
    out.push("");
  }
  if (entry.data.requirements?.includes("sponsorship")) {
    out.push(t("md.sponsor"), "");
  }
  const c = kind === "tariff" ? undefined : connectionFor(entry, lang);
  if (c) {
    const protocols = c.protocols.map(
      (p) =>
        (p.href ? `[${p.label}](https://docs.evcc.io${p.href})` : p.label) +
        (p.detail ? ` (${p.detail})` : ""),
    );
    out.push(
      `## ${t("connection.label")}`,
      "",
      connectionSentence(
        lang,
        c.access,
        new Intl.ListFormat(lang, { type: "conjunction" }).format(protocols),
      ) + (c.ocppHint ? ` ${t("connection.ocppHint")}` : ""),
      "",
    );
  }
  if (params.length) {
    out.push(`## ${t("detail.params")}`, "");
    out.push(
      `| ${t("params.name")} | ${t("params.description")} | ${t("md.defaultExample")} | |`,
      "| --- | --- | --- | --- |",
    );
    for (const p of params) {
      const value = p.default ?? p.example ?? "";
      const choices = p.choice?.length ? ` (${p.choice.join(", ")})` : "";
      const flag = p.required
        ? t("params.required")
        : p.advanced
          ? t("params.advanced")
          : "";
      const desc = `${localized(p.description, lang)}${localized(p.help, lang) ? ` ${localized(p.help, lang)}` : ""}${choices}`;
      out.push(
        `| ${cell(p.name)} | ${cell(desc)} | ${cell(value)}${p.unit ? ` ${cell(p.unit)}` : ""} | ${flag} |`,
      );
    }
    out.push("");
  }
  if (codeBlocks.length) {
    out.push(`## ${t("detail.config")}`, "");
    for (const code of codeBlocks) out.push("```yaml", code, "```", "");
  }
  return out.join("\n");
}

/** Astro endpoint handler serving `deviceMarkdown` for a detail route. */
export function deviceMarkdownEndpoint(
  type: string,
  kind: DeviceKind | ((entry: any) => DeviceKind),
) {
  return ({ props }: { props: any }) =>
    new Response(
      deviceMarkdown(
        props.entry,
        props.lang,
        type,
        typeof kind === "function" ? kind(props.entry) : kind,
      ),
      { headers: { "Content-Type": "text/markdown; charset=utf-8" } },
    );
}
