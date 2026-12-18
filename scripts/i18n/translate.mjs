#!/usr/bin/env node
// Usage: node --env-file-if-exists=.env scripts/i18n/translate.mjs [lang… | all] [--only a.mdx,b.md]
// Brings the locales up to date with the English source through an OpenAI-compatible Responses API.
// CI runs it after every English change on main (.github/workflows/translate.yml).
//
// Outdated pages get only the changed English lines translated and spliced in, so every other line
// stays byte-identical. New and reworked pages are translated as a whole. Every change is reviewed by
// a second model call and has to pass check-page.mjs; a page that fails keeps its previous content.
// env: AZURE_FOUNDRY_KEY (required), I18N_ENDPOINT, I18N_MODEL, I18N_REVIEW_MODEL
import { execFileSync } from "node:child_process";
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { checkPage, localiseAssets } from "./check-page.mjs";
import {
  DOCS,
  I18N,
  REPO,
  SCRIPTS,
  langName,
  listPages,
  pageStatus,
  readJson,
  splitFrontmatter,
} from "./lib.mjs";

const ENDPOINT =
  process.env.I18N_ENDPOINT ??
  "https://evcc-ai-resource.services.ai.azure.com/openai/v1/responses";
const MODEL = process.env.I18N_MODEL ?? "gpt-6.2-sol";
const REVIEW_MODEL = process.env.I18N_REVIEW_MODEL ?? MODEL;
const ATTEMPTS = 3;
const PARALLEL = 6;

const read = (p) => readFileSync(p, "utf8");
const git = (...args) =>
  execFileSync("git", args, {
    cwd: REPO,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });

// ---------- line alignment and hunks (pure, see translate.test.mjs) ----------

// "x" per text line, "_" per blank line: two files with the same shape are line-aligned
export const shape = (lines) =>
  lines.map((l) => (l.trim() ? "x" : "_")).join("");
// the stamp is the only line a translation has on top of its English page
export const dropStamp = (text) =>
  text.split("\n").filter((l) => !/^translatedFrom:/.test(l));
const unfence = (t) => t.replace(/^\s*```[\w-]*\n([\s\S]*?)\n```\s*$/, "$1");

// hunks of a `git diff -U0`: a,b = first line and length in the old file, c,d in the new one
export const parseHunks = (diff) =>
  [...diff.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)].map(
    (m) => ({ a: +m[1], b: +(m[2] ?? 1), c: +m[3], d: +(m[4] ?? 1) }),
  );
const after = (h, enNew) => enNew.slice(h.c - 1, h.c - 1 + h.d);
// deletions and blank lines need no model
const needsModel = (h, enNew) => after(h, enNew).some((l) => l.trim());

// model answer "=== 1\n…\n=== 2\n…" -> the replacement lines of every hunk, as many as the English has
export function parseAnswer(answer, hunks, enNew) {
  const parts = unfence(answer)
    .split(/^=== *\d+.*\n?/m)
    .slice(1);
  const todo = hunks.filter((h) => needsModel(h, enNew));
  if (parts.length !== todo.length)
    throw new Error(
      `expected ${todo.length} hunks ("=== 1" …), got ${parts.length}`,
    );
  let i = 0;
  return hunks.map((h) => {
    const en = after(h, enNew);
    if (!needsModel(h, enNew)) return en;
    // blank lines at the edges come from the English, whatever the model put around its answer
    const lead = en.findIndex((l) => l.trim());
    const trail = en.length - 1 - en.findLastIndex((l) => l.trim());
    const out = [
      ...Array(lead).fill(""),
      ...parts[i++].replace(/^\n+|\s+$/g, "").split("\n"),
      ...Array(trail).fill(""),
    ];
    if (shape(out) !== shape(en))
      throw new Error(
        `hunk ${i}: expected ${en.length} lines with blank lines where "English after" has them, got ${out.length}`,
      );
    return out;
  });
}

// replace the old lines of every hunk in a stamp-free, line-aligned translation
export function splice(tr, hunks, replacements) {
  const out = [...tr];
  for (let i = hunks.length - 1; i >= 0; i--) {
    const { a, b } = hunks[i];
    out.splice(b ? a - 1 : a, b, ...replacements[i]); // b = 0: insert after line a
  }
  return out;
}

// ---------- model ----------

async function llm(model, instructions, input) {
  if (!process.env.AZURE_FOUNDRY_KEY)
    throw new Error("AZURE_FOUNDRY_KEY is not set (locally: put it into .env)");
  for (let i = 0; ; i++) {
    let res, err;
    try {
      res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "api-key": process.env.AZURE_FOUNDRY_KEY,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model,
          instructions,
          input,
          max_output_tokens: 32000,
        }),
        signal: AbortSignal.timeout(240_000),
      });
    } catch (e) {
      err = e.name;
    }
    if (res?.ok) {
      const j = await res.json();
      if (j.status !== "completed")
        throw new Error(
          `model answer ${j.status} (${j.incomplete_details?.reason ?? "?"})`,
        );
      return j.output
        .filter((o) => o.type === "message")
        .flatMap((o) => o.content)
        .filter((c) => c.type === "output_text")
        .map((c) => c.text)
        .join("");
    }
    if ((res && res.status !== 429 && res.status < 500) || i === 3)
      throw new Error(
        `API ${res?.status ?? err}${res ? `: ${(await res.text()).slice(0, 200)}` : ""}`,
      );
    await new Promise((r) => setTimeout(r, 2 ** i * 5000));
  }
}

const TASK = {
  full: (name) =>
    `You translate evcc documentation from English into ${name} as a native technical writer would. You receive one English page and return the complete translated file. Keep the exact line structure of the source: the same number of lines, blank lines at the same positions, each English line translated on its own line.`,
  update: (name) =>
    `You update an existing ${name} translation of evcc documentation after a change to the English source. You receive the current English page, the existing translation and, when known, the diff of the English change. Return the complete updated translation file. Change only the lines whose English changed; every other line stays byte-identical, even where you would phrase it differently. If an English change does not affect the translation (e.g. an English typo fix) or the translation already contains it, leave the translated lines as they are.`,
  hunks: (name) =>
    `You update an existing ${name} translation of evcc documentation after a change to the English source. The translation is line-aligned with the English. For each hunk return the replacement for the translated lines, with exactly as many lines as "English after" has. If the English change does not affect the translation (e.g. an English typo fix), return the translated lines unchanged. Code lines without comments stay as in the English. Answer format, nothing else:
=== 1
<replacement lines of hunk 1>
=== 2
<replacement lines of hunk 2>`,
  review: (name) =>
    `You are an independent reviewer of a ${name} translation of evcc documentation. You did not write it. Compare the translation with the English sentence by sentence and report only real errors: missing or added content, changed meaning (conditions, negations, who does what), wrong numbers or units, a glossary term or bold UI string that differs from the terms below, wrong form of address, English left untranslated, a sentence a native reader would stumble over. Do not report style preferences, markup, links or code. Answer with exactly OK when there is nothing to report. Otherwise write one line per finding: the quoted translated text, what is wrong, and the corrected wording in ${name}.`,
};
const sys = (lang, task) => `${TASK[task](langName(lang))}
A harness runs every check and command the rules mention (check-page, prettier, terms lookup); you cannot run commands. Return only what the task asks for: no explanations, no code fence around the answer.

# Translation rules
${read(join(SCRIPTS, "RULES.md"))}

# Style sheet
${read(join(SCRIPTS, "style", `${lang}.md`))}

# Terms
${read(join(SCRIPTS, "terms", `${lang}.md`))}

# Page titles
A link text or mention that names a page uses its title from this table.

| link | title |
| --- | --- |
${pageTitles(lang)}`;

// link and title of every page of a locale as it is before this run, device lists included
export function pageTitles(lang) {
  const dict = readJson(join(I18N, `${lang}.json`)) ?? {};
  const rows = Object.keys(dict)
    .map((k) => k.match(/^list\.(.+)\.title$/))
    .filter(Boolean)
    .map((m) => [m[1], dict[m[0]]]);
  for (const rel of listPages(lang)) {
    if (/(^|\/)_|^blog\//.test(rel)) continue;
    const { title } = splitFrontmatter(read(join(DOCS, lang, rel))).data;
    if (title) rows.push([rel.replace(/(\/?index)?\.mdx?$/, ""), title]);
  }
  return rows.map(([slug, t]) => `| /${lang}/${slug} | ${t} |`).join("\n");
}

// ---------- pages ----------

// lines of b that a does not have
const newLines = (a, b) => {
  const left = new Map();
  for (const l of a) left.set(l, (left.get(l) ?? 0) + 1);
  return b.filter((l) => {
    const n = left.get(l) ?? 0;
    if (n) left.set(l, n - 1);
    return !n;
  }).length;
};

// English change since the translation's stamp; null without a usable stamp
function enChange(rel, old) {
  const stamp = String(splitFrontmatter(old).data.translatedFrom ?? "");
  if (!/^[0-9a-f]{12,40}$/.test(stamp)) return null;
  try {
    const enOld = git("cat-file", "blob", stamp).split("\n");
    const cur = git("hash-object", "-w", join(DOCS, "en", rel)).trim();
    const diff = git("diff", "-U0", "--no-color", stamp, cur);
    return { enOld, diff, hunks: parseHunks(diff) };
  } catch {
    return null; // stamp is not a blob of this checkout (shallow clone, rewritten history)
  }
}

// whole page. An existing translation is updated, not rewritten: the reviewer only sees what
// changed, and the number of changed lines is capped by the size of the English change.
function fullJob(lang, rel, en, old, change) {
  const name = langName(lang);
  const prev = old && dropStamp(old);
  const budget = change
    ? 3 * change.hunks.reduce((n, h) => n + h.b + h.d, 0) + 10
    : Infinity;
  return {
    mode: old ? "update" : "full",
    task: old ? "update" : "full",
    align: !old,
    input:
      `File: src/content/docs/${lang}/${rel}\n\n` +
      (change ? `## English diff (old -> new)\n${change.diff}\n\n` : "") +
      `## English page\n${en}` +
      (old ? `\n\n## Existing ${name} translation\n${prev.join("\n")}` : ""),
    build: (answer) => {
      const text = unfence(answer).trimEnd() + "\n";
      const n = old ? newLines(prev, text.split("\n")) : 0;
      if (n > budget)
        throw new Error(
          `${n} lines differ from the existing translation although the English change is small: keep every line whose English did not change byte-identical`,
        );
      return text;
    },
    review: (answer) =>
      old
        ? `Report only errors in lines that differ between the existing and the updated translation; all other lines were reviewed earlier.\n\n## English page\n${en}\n\n## Existing ${name} translation\n${prev.join("\n")}\n\n## Updated ${name} translation\n${answer}`
        : `## English page\n${en}\n\n## ${name} translation\n${answer}`,
  };
}

// only the changed lines; null when the page is not line-aligned or was reworked
function hunkJob(lang, rel, en, old, { enOld, hunks }) {
  const enNew = en.split("\n");
  const tr = dropStamp(old);
  const added = hunks.reduce((n, h) => n + h.d, 0);
  // ponytail: more than 40% new lines counts as a reworked page and is translated as a whole
  if (!hunks.length || shape(enOld) !== shape(tr) || added > enNew.length * 0.4)
    return null;
  const cut = (arr, at, n) =>
    arr.slice(at - 1, at - 1 + n).join("\n") || "(none)";
  const todo = hunks.filter((h) => needsModel(h, enNew));
  const hunkText = todo
    .map(
      (h, i) =>
        `### Hunk ${i + 1}\nEnglish before:\n${cut(enOld, h.a, h.b)}\nEnglish after (${h.d} lines):\n${cut(enNew, h.c, h.d)}\nTranslated lines before:\n${cut(tr, h.a, h.b)}`,
    )
    .join("\n\n");
  const name = langName(lang);
  return {
    mode: "hunks",
    task: "hunks",
    input: todo.length
      ? `File: src/content/docs/${lang}/${rel}\n\n## Current English page (context)\n${en}\n\n## Existing ${name} translation (context)\n${tr.join("\n")}\n\n## Hunks to translate\n${hunkText}`
      : null,
    build: (answer) =>
      splice(tr, hunks, parseAnswer(answer, hunks, enNew)).join("\n"),
    review: (answer) =>
      `Lines that are unchanged from "Translated lines before" were reviewed earlier; report them only if the English change makes them wrong.\n\n${hunkText}\n\n## Replacement lines\n${answer}`,
  };
}

// [English name, name in the UI of the locale] of the "Device templates" table in the terms file
const templateNames = (lang) => {
  const file = join(SCRIPTS, "terms", `${lang}.md`);
  const table = existsSync(file)
    ? (read(file).split("## Device templates")[1] ?? "")
    : "";
  return [...table.matchAll(/^\| (.+?) \| (.+?) \|$/gm)]
    .map((m) => [m[1], m[2]])
    .filter(([en]) => en !== "en" && en !== "---");
};

// A template name in bold, in a label or as link text has to be the name from the table.
// Only lines that are new compared to the previous translation count, so an old line never blocks an update.
export function nameErrors(names, en, tr, old = []) {
  const off = tr.length - en.length; // a partial has frontmatter only in the translation
  if (off < 0 || shape(tr.slice(off)) !== shape(en)) return [];
  const known = new Set(old);
  const errors = [];
  en.forEach((line, i) => {
    const t = tr[i + off];
    if (known.has(t)) return;
    for (const [name, want] of names)
      if (
        [`**${name}**`, `"${name}"`, `[${name}](`].some((w) =>
          line.includes(w),
        ) &&
        !t.includes(want)
      )
        errors.push(
          `the template "${name}" is called "${want}" in the UI, use exactly that name in: ${t}`,
        );
  });
  return errors;
}

// write, check, stamp; the line structure is required on all but the last attempt
async function gate(lang, rel, text, strict, old) {
  const file = join(DOCS, lang, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, localiseAssets(lang, rel, text));
  const { errors } = await checkPage(lang, rel, { stamp: true });
  const en = read(join(DOCS, "en", rel)).split("\n");
  const tr = dropStamp(text);
  errors.push(
    ...nameErrors(templateNames(lang), en, tr, old ? dropStamp(old) : []),
  );
  if (strict && !errors.length && shape(en) !== shape(tr))
    errors.push(
      `line structure differs from the English (${en.length} lines in en, ${tr.length} in the translation): keep every English line on its own line and blank lines at the same positions`,
    );
  return errors;
}

// model -> file -> gate, with the errors fed back
async function produce(lang, rel, job, extra = "") {
  let errors = [];
  let answer = "";
  for (let i = 0; i < ATTEMPTS; i++) {
    const feedback = errors.length
      ? `\n\n---\nYour previous answer:\n${answer}\n---\nThe checker rejected it. Fix these errors and return the complete answer in the same format:\n${errors.map((e) => `- ${e}`).join("\n")}`
      : "";
    if (job.input)
      answer = await llm(
        MODEL,
        sys(lang, job.task),
        job.input + extra + feedback,
      );
    try {
      const text = job.build(answer);
      errors = await gate(
        lang,
        rel,
        text,
        job.align && i < ATTEMPTS - 1,
        job.old,
      );
      if (!errors.length) return { text, answer };
    } catch (e) {
      errors = [e.message];
    }
    if (!job.input) break; // nothing a model could fix
  }
  return { errors };
}

async function translatePage(lang, rel) {
  const file = join(DOCS, lang, rel);
  const en = read(join(DOCS, "en", rel));
  const old = existsSync(file) ? read(file) : null;
  const change = old && enChange(rel, old);
  const job =
    (change && hunkJob(lang, rel, en, old, change)) ||
    fullJob(lang, rel, en, old, change);
  job.old = old;
  const out = { lang, rel, file, old, mode: job.mode, findings: 0 };
  try {
    const first = await produce(lang, rel, job);
    if (first.errors) return restore({ ...out, errors: first.errors });
    if (!job.input) return out;
    const findings = (
      await llm(REVIEW_MODEL, sys(lang, "review"), job.review(first.answer))
    ).trim();
    if (/^OK\b/.test(findings)) return out;
    out.findings = findings.split("\n").filter((l) => l.trim()).length;
    const fixed = await produce(
      lang,
      rel,
      job,
      `\n\n---\nYour translation:\n${first.answer}\n---\nAn independent reviewer reported the findings below. Apply those that are valid under the rules, leave everything else as it is, and return the complete answer in the same format:\n${findings}`,
    );
    // a fix that breaks the page loses against the version that passed
    if (fixed.errors) await gate(lang, rel, first.text, false, old);
    return out;
  } catch (e) {
    return restore({ ...out, errors: [e.message] });
  }
}
function restore(res) {
  if (res.old === null) rmSync(res.file, { force: true });
  else writeFileSync(res.file, res.old);
  return res;
}

// ---------- UI dictionary (src/content/i18n/<lang>.json, flat) ----------

const placeholders = (s) =>
  (String(s).match(/\{\{[^}]*\}\}|<[^>]+>/g) ?? []).sort().join(" ");

async function translateChrome(lang) {
  const file = join(I18N, `${lang}.json`);
  const en = readJson(join(I18N, "en.json"));
  const cur = readJson(file) ?? {};
  // English values as they were when the locale file was last committed
  let base = {};
  try {
    const sha = git("log", "-1", "--format=%H", "--", file).trim();
    base = JSON.parse(
      git("show", `${sha}:${relative(REPO, join(I18N, "en.json"))}`),
    );
  } catch {
    /* not committed yet: only missing keys count */
  }
  const stale = (k) => !(k in cur) || (k in base && base[k] !== en[k]);
  // same English, same translation: a string that is already translated under another key is reused
  // ponytail: assumes one English string never needs two translations; give it its own English wording if it does
  const known = new Map(
    Object.keys(en)
      .filter((k) => !stale(k))
      .map((k) => [en[k], cur[k]]),
  );
  const reused = Object.keys(en).filter((k) => stale(k) && known.has(en[k]));
  for (const k of reused) cur[k] = known.get(en[k]);
  const todo = Object.keys(en).filter((k) => stale(k) && !known.has(en[k]));
  const extra = Object.keys(cur).filter((k) => !(k in en));
  if (!todo.length && !extra.length && !reused.length) return null;
  const out = {
    lang,
    rel: relative(REPO, file),
    file,
    mode: "chrome",
    findings: 0,
  };
  const name = langName(lang);
  const task = `You translate UI strings of the evcc documentation site from English into ${name}. You receive a JSON object and return a JSON object with the same keys and translated values, nothing else. Keep placeholders such as {{count}} or {{href}}, i18next plural suffixes in keys, inline HTML tags and markdown syntax exactly. Rewrite internal links /en/… to /${lang}/… (/integrations/rest-api stays). Sidebar and other short labels are navigation text: short, cased per the style sheet, consistent with the UI strings in the terms below and with the existing dictionary: a term that is already translated there keeps that translation. Values of keys ending in ".description" are one sentence of at most 170 characters.

# Style sheet
${read(join(SCRIPTS, "style", `${lang}.md`))}

# Terms
${read(join(SCRIPTS, "terms", `${lang}.md`))}

# Existing dictionary (English => ${name})
${Object.keys(en)
  .filter((k) => !todo.includes(k) && k in cur)
  .map((k) => `${k}: ${en[k]} => ${cur[k]}`)
  .join("\n")}`;
  const input = JSON.stringify(
    Object.fromEntries(todo.map((k) => [k, en[k]])),
    null,
    2,
  );
  let answer = "";
  // valid values go to cur, the rest comes back as errors
  const check = () => {
    const errors = [];
    let tr = {};
    try {
      tr = JSON.parse(unfence(answer));
    } catch (e) {
      errors.push(`not valid JSON: ${e.message}`);
    }
    for (const k of todo) {
      if (typeof tr[k] !== "string" || !tr[k].trim())
        errors.push(`${k}: missing`);
      else if (placeholders(tr[k]) !== placeholders(en[k]))
        errors.push(`${k}: placeholders or HTML tags differ from the English`);
      else if (/(^|["'(\s])\/en\//.test(tr[k]))
        errors.push(`${k}: /en/ link left, use /${lang}/`);
      else if (k.endsWith(".description") && tr[k].length > 170)
        errors.push(
          `${k}: ${tr[k].length} characters, at most 170 are allowed`,
        );
      else cur[k] = tr[k];
    }
    return errors;
  };
  // model -> check, with the errors fed back
  const produce = async (note) => {
    let errors = [];
    for (let i = 0; i < ATTEMPTS; i++) {
      const feedback = errors.length
        ? `Fix these errors and return the complete JSON object:\n${errors.map((e) => `- ${e}`).join("\n")}`
        : note;
      answer = await llm(
        MODEL,
        task,
        feedback
          ? `${input}\n\n---\nYour previous answer:\n${answer}\n---\n${feedback}`
          : input,
      );
      errors = check();
      if (!errors.length) break;
    }
    return errors;
  };
  let errors = [];
  try {
    if (todo.length) errors = await produce("");
    if (todo.length && !errors.length) {
      const findings = (
        await llm(
          REVIEW_MODEL,
          `You are an independent reviewer of ${name} UI strings of the evcc documentation site. Report only real errors: changed meaning, a term that differs from the terms or from the existing dictionary below, wrong form of address, English left untranslated, wording a native reader would stumble over. Answer with exactly OK when there is nothing to report. Otherwise write one line per finding: the key, what is wrong, and the corrected value.\n\n${task.slice(task.indexOf("# Style sheet"))}`,
          `## English\n${input}\n\n## ${name}\n${answer}`,
        )
      ).trim();
      if (!/^OK\b/.test(findings)) {
        out.findings = findings.split("\n").filter((l) => l.trim()).length;
        const passed = { ...cur };
        const fixed = await produce(
          `An independent reviewer reported the findings below. Apply those that are valid, leave everything else as it is, and return the complete JSON object:\n${findings}`,
        );
        // a fix that breaks a value loses against the version that passed
        if (fixed.length) Object.assign(cur, passed);
      }
    }
  } catch (e) {
    errors = [e.message];
  }
  if (errors.length) return { ...out, errors };
  // English key order, extra keys dropped
  writeFileSync(
    file,
    JSON.stringify(
      Object.fromEntries(
        Object.keys(en)
          .filter((k) => k in cur)
          .map((k) => [k, cur[k]]),
      ),
      null,
      2,
    ) + "\n",
  );
  return out;
}

// ---------- main ----------

async function main() {
  const argv = process.argv.slice(2);
  const oi = argv.indexOf("--only");
  const only = oi >= 0 ? argv[oi + 1]?.split(",").map((s) => s.trim()) : null;
  const all = Object.keys(readJson(join(REPO, "src/locales.json"))).filter(
    (l) => l !== "en",
  );
  const named = argv.filter(
    (a, i) => !a.startsWith("--") && (oi < 0 || i !== oi + 1) && a !== "all",
  );
  const langs = named.length ? named : all;
  const unknown = langs.filter((l) => !all.includes(l));
  if (unknown.length || (oi >= 0 && !only)) {
    console.error(
      `usage: translate.mjs [${all.join("|")}… | all] [--only a.mdx,b.md]`,
    );
    process.exit(2);
  }

  const jobs = [];
  const results = [];
  let removed = 0;
  let assets = 0;
  for (const lang of langs) {
    const st = pageStatus(lang);
    for (const rel of [...st.missing, ...st.outdated])
      if (!only || only.includes(rel))
        jobs.push(() => translatePage(lang, rel));
    if (only) continue;
    // pages that are up to date still get the locale's own assets, without a model
    for (const rel of st.current) {
      const file = join(DOCS, lang, rel);
      const text = read(file);
      const fixed = localiseAssets(lang, rel, text);
      if (fixed === text) continue;
      writeFileSync(file, fixed);
      assets++;
    }
    jobs.push(() => translateChrome(lang));
    for (const rel of st.orphaned) {
      rmSync(join(DOCS, lang, rel)); // English page is gone
      removed++;
    }
  }
  const queue = jobs.values();
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      for (const job of queue) {
        const res = await job();
        if (!res) continue;
        results.push(res);
        console.log(
          `${res.errors ? "FAIL" : "ok  "} ${res.lang} ${res.rel} (${res.mode}${res.findings ? `, ${res.findings} review findings` : ""})`,
        );
      }
    }),
  );

  // format, then make sure the formatted pages still pass
  const ok = results.filter((r) => !r.errors);
  if (ok.length)
    execFileSync("npx", ["prettier", "--write", ...ok.map((r) => r.file)], {
      cwd: REPO,
      stdio: "ignore",
    });
  for (const r of ok.filter((r) => r.mode !== "chrome")) {
    const { errors } = await checkPage(r.lang, r.rel);
    if (errors.length) restore(Object.assign(r, { errors }));
  }

  const failed = results.filter((r) => r.errors);
  const count = (mode) =>
    results.filter((r) => !r.errors && r.mode === mode).length;
  const summary = [
    `Translations (${MODEL}): ${count("hunks")} pages updated, ${count("update")} updated as a whole page, ${count("full")} newly translated, ${count("chrome")} UI dictionaries, ${removed} orphaned pages removed, ${assets} pages switched to localised assets, ${failed.length} failed.`,
    ...failed.map(
      (r) => `- FAILED ${r.lang} ${r.rel}: ${r.errors.slice(0, 3).join("; ")}`,
    ),
  ].join("\n");
  console.log(`\n${summary}`);
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
  process.exit(failed.length ? 1 : 0);
}

if (import.meta.main) await main();
