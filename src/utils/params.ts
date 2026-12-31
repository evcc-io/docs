/**
 * Rules for the configuration table on device pages and in their markdown
 * twins. Kept free of Astro imports so `node --test` can load it.
 */
export type Scalar = string | number | boolean;

export interface Param {
  name?: string;
  description?: string | Record<string, string>;
  help?: string | Record<string, string> | null;
  default?: Scalar | null;
  example?: Scalar | null;
  unit?: string | null;
  choice?: (string | number)[];
  required?: boolean;
  optional?: boolean;
  advanced?: boolean;
  deprecated?: boolean;
}

export type ParamLevel = "required" | "optional" | "advanced";

const isEmpty = (v: unknown) => v == null || v === "";

/** Templates mark mandatory fields with `optional: false`; some callers use `required`. */
function paramIsRequired(p: Param): boolean {
  return Boolean(p.required) || p.optional === false;
}

/**
 * "required" means the user has to enter something. A mandatory field with a
 * default can be left out, except for a zero, which evcc rejects as empty.
 */
export function paramLevel(p: Param): ParamLevel {
  const zero = typeof p.default !== "boolean" && Number(p.default) === 0;
  if (paramIsRequired(p) && (isEmpty(p.default) || zero)) return "required";
  return p.advanced ? "advanced" : "optional";
}

/** What to show as value: the default, the other choices and an example. */
export function paramValue(p: Param) {
  const def = isEmpty(p.default) ? undefined : String(p.default);
  const options = (p.choice ?? [])
    .map(String)
    .filter((c) => c !== "" && c !== def);
  // Shorten examples that are just a long token, the full one helps nobody.
  const example = isEmpty(p.example)
    ? undefined
    : String(p.example).replace(/^([\w-]{16})[\w-]{24,}$/, "$1…");
  // Next to a default only an example that lists alternatives adds something,
  // e.g. "HMIP-PSM=6, HM=2".
  const showExample =
    def === undefined
      ? options.length === 0
      : example !== def && /[=,|;]/.test(example ?? "");
  return { def, options, example: showExample ? example : undefined };
}

export function withUnit(value: string, unit?: string | null): string {
  if (!unit) return value;
  return unit === "%" ? `${value}%` : `${value} ${unit}`;
}

interface Render {
  usage?: string;
  default: string;
  advanced?: string;
}

/**
 * Usages a param applies to, undefined when it applies to all of them.
 * Templates don't list this per param, but only render it where it applies.
 */
export function paramUsages(
  name: string,
  renders: Render[],
): string[] | undefined {
  const key = new RegExp(`^${name.replace(/\W/g, "\\$&")}:`, "m");
  const usages = renders
    .filter((r) => key.test(r.advanced ?? r.default))
    .map((r) => r.usage ?? "");
  return usages.length === 0 || usages.length === renders.length
    ? undefined
    : usages;
}

const MODBUS_DEFAULTS = { id: 1, port: 502, baudrate: 9600, comset: "8N1" };

/** Connection defaults of a device, from the `modbus` block of its template. */
export function modbusDefaults(
  modbus: Record<string, unknown> | undefined,
): Record<string, string | number> {
  const defaults: Record<string, string | number> = { ...MODBUS_DEFAULTS };
  for (const key of Object.keys(defaults)) {
    const value = modbus?.[key];
    if (!isEmpty(value)) defaults[key] = value as string | number;
  }
  // The templates write 8E1 without quotes, which YAML reads as 8 * 10^1.
  if (Number(defaults.comset) === 80) defaults.comset = "8E1";
  return defaults;
}
