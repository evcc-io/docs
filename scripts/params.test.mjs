import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";
import {
  modbusDefaults,
  paramLevel,
  paramUsages,
  paramValue,
} from "../src/utils/params.ts";

const template = (path) =>
  parse(readFileSync(`templates/release/en/${path}.yaml`, "utf8"));

test("required means the user has to enter something", () => {
  assert.equal(paramLevel({ optional: false }), "required");
  assert.equal(paramLevel({ optional: false, default: 4200 }), "optional");
  assert.equal(paramLevel({ optional: false, default: 0 }), "required");
  assert.equal(paramLevel({ optional: false, default: false }), "optional");
  assert.equal(paramLevel({ optional: true, advanced: true }), "advanced");
});

test("value shows choices and only examples that add something", () => {
  assert.deepEqual(paramValue({ default: 10, example: 25 }), {
    def: "10",
    options: [],
    example: undefined,
  });
  assert.equal(
    paramValue({ default: 6, example: "HMIP-PSM=6, HM=2" }).example,
    "HMIP-PSM=6, HM=2",
  );
  assert.deepEqual(paramValue({ default: "lv", choice: ["", "lv", "hv"] }), {
    def: "lv",
    options: ["hv"],
    example: undefined,
  });
});

test("token-like examples are shortened, other long ones are not", () => {
  const example = (e) => paramValue({ example: e }).example;
  assert.equal(example("a1".repeat(40)), "a1a1a1a1a1a1a1a1…");
  const uri = "gotify://gotify.example.com:443/Aexample1234567/?priority=1";
  assert.equal(example(uri), uri);
});

test("modbus defaults come from the template", () => {
  const sma = template("meter/sma-sunny-boy-storage-1-5-2-0-2-5-modbus");
  assert.equal(modbusDefaults(sma.modbus).id, 3);
  assert.equal(modbusDefaults({ id: 0 }).id, 0);
  assert.equal(modbusDefaults(parse("comset: 8E1")).comset, "8E1");
  assert.equal(modbusDefaults(undefined).port, 502);
});

test("usages are derived from the rendered examples", () => {
  const { render } = template(
    "meter/foxess-h3-pro-smart-series-hybrid-inverter",
  );
  assert.deepEqual(paramUsages("minsoc", render), ["battery"]);
  assert.equal(paramUsages("maxdischargecurrent", render), undefined);
});

test("every param of every template appears in its rendered examples", () => {
  for (const type of readdirSync("templates/nightly/en")) {
    for (const file of readdirSync(`templates/nightly/en/${type}`)) {
      const d = parse(
        readFileSync(`templates/nightly/en/${type}/${file}`, "utf8"),
      );
      const yaml = d.render.map((r) => r.advanced ?? r.default).join("\n");
      for (const { name } of d.params ?? []) {
        assert.ok(yaml.includes(`${name}:`), `${type}/${file}: ${name}`);
      }
    }
  }
});
