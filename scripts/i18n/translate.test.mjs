// Run: node --test scripts/i18n/translate.test.mjs
// The hunk splice has to keep a translation line-aligned with its English page.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  dropStamp,
  nameErrors,
  parseAnswer,
  parseHunks,
  shape,
  splice,
} from "./translate.mjs";

const enNew = [
  "---",
  'title: "New Title"',
  "---",
  "",
  "First sentence.",
  "Added sentence.",
  "",
  "Added paragraph.",
  "",
  "```yaml",
  "key: value",
  "```",
  "",
];
// old English: other title, no added sentence, no added paragraph, one sentence that is gone now
const diff = `@@ -2 +2 @@
-title: "Old Title"
+title: "New Title"
@@ -5,0 +6 @@
+Added sentence.
@@ -6,2 +7,2 @@
-
-Removed sentence.
+
+Added paragraph.
@@ -11 +11,0 @@
-Dropped line.
`;
const translation = `---
title: "Alter Titel"
translatedFrom: "abc"
---

Erster Satz.

Entfernter Satz.

\`\`\`yaml
key: value
Gestrichene Zeile.
\`\`\`
`;

test("replace, insert and delete keep the translation aligned", () => {
  const hunks = parseHunks(diff);
  assert.deepEqual(hunks, [
    { a: 2, b: 1, c: 2, d: 1 },
    { a: 5, b: 0, c: 6, d: 1 },
    { a: 6, b: 2, c: 7, d: 2 },
    { a: 11, b: 1, c: 11, d: 0 },
  ]);
  // the model wraps its answer in blank lines; the deletion needs no answer
  const answer = `=== 1\ntitle: "Neuer Titel"\n\n=== 2\nNeuer Satz.\n=== 3\n\nNeuer Absatz.\n`;
  const out = splice(
    dropStamp(translation),
    hunks,
    parseAnswer(answer, hunks, enNew),
  );
  assert.equal(shape(out), shape(enNew));
  assert.deepEqual(out, [
    "---",
    'title: "Neuer Titel"',
    "---",
    "",
    "Erster Satz.",
    "Neuer Satz.",
    "",
    "Neuer Absatz.",
    "",
    "```yaml",
    "key: value",
    "```",
    "",
  ]);
});

test("a wrong number of lines or hunks is rejected", () => {
  const hunks = parseHunks(diff);
  assert.throws(
    () => parseAnswer("=== 1\na\nb\n=== 2\nc\n=== 3\nd", hunks, enNew),
    /hunk 1: expected 1 lines/,
  );
  assert.throws(
    () => parseAnswer("=== 1\na", hunks, enNew),
    /expected 3 hunks/,
  );
});

test("template names on new lines have to match the terms table", () => {
  const names = [["Staged heating rod", "Mehrstufiger Heizstab"]];
  const en = [
    "Use **Staged heating rod**.",
    "",
    "Staged heating rods are fine.",
  ];
  const bad = [
    "---",
    "---",
    "Nimm **Stufenheizstab**.",
    "",
    "Stufenheizstäbe gehen.",
  ];
  assert.equal(nameErrors(names, en, bad).length, 1);
  // the same line was already there before: not this update's business
  assert.deepEqual(nameErrors(names, en, bad, bad), []);
  const good = [
    "Nimm **Mehrstufiger Heizstab**.",
    "",
    "Stufenheizstäbe gehen.",
  ];
  assert.deepEqual(nameErrors(names, en, good), []);
  // not line-aligned: no verdict
  assert.deepEqual(nameErrors(names, en, ["Nimm **Stufenheizstab**."]), []);
});
