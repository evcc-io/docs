import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { select } from "hast-util-select";
import rehypeParse from "rehype-parse";
import { unified } from "unified";

class Element {
  constructor(dataset = {}) {
    this.dataset = dataset;
    this.listeners = {};
    this.classes = new Set();
    this.classList = {
      toggle: (name, enabled) =>
        enabled ? this.classes.add(name) : this.classes.delete(name),
      contains: (name) => this.classes.has(name),
      add: (name) => this.classes.add(name),
      remove: (name) => this.classes.delete(name),
    };
  }

  addEventListener(type, handler) {
    this.listeners[type] = handler;
  }

  dispatch(type) {
    this.listeners[type]({ target: this });
  }

  setAttribute(name, value) {
    this[name] = value;
  }
}

function filterPage(url) {
  const search = new Element();
  const clear = new Element();
  const reset = new Element();
  const feature = new Element({ deviceFilterFeature: "dim" });
  const selection = Object.assign(new Element(), { textContent: "Protocol" });
  const prefix = new Element();
  const inputs = ["http", "modbus", "ocpp"].map((value) =>
    Object.assign(new Element(), {
      value,
      checked: false,
      nextElementSibling: { textContent: value },
    }),
  );
  const rows = [
    new Element({
      deviceName: "http device",
      deviceFeatures: "dim",
      deviceProtocols: "http",
    }),
    new Element({
      deviceName: "modbus device",
      deviceFeatures: "",
      deviceProtocols: "modbus",
    }),
    new Element({
      deviceName: "hybrid device",
      deviceFeatures: "dim",
      deviceProtocols: "http modbus",
    }),
    new Element({
      deviceName: "ocpp device",
      deviceFeatures: "",
      deviceProtocols: "ocpp",
    }),
  ];
  const list = new Element();
  list.querySelectorAll = (selector) =>
    selector === "[data-device-row]" ? rows : [];
  const filter = new Element();
  const single = {
    "[data-device-filter-search]": search,
    "[data-device-filter-clear]": clear,
    "[data-device-filter-reset]": reset,
    "[data-device-filter-protocol-selection]": selection,
    "[data-device-filter-protocol-prefix]": prefix,
  };
  const multiple = {
    "[data-device-filter-feature]": [feature],
    "[data-device-filter-usage]": [],
    "[data-device-filter-protocol]": inputs,
  };
  filter.querySelector = (selector) => single[selector] ?? null;
  filter.querySelectorAll = (selector) => multiple[selector] ?? [];
  const location = new URL(url, "https://docs.example");
  const window = {
    location,
    history: {
      replaceState: (_state, _title, value) => {
        location.href = new URL(value, location).href;
      },
    },
    addEventListener() {},
  };
  const document = {
    readyState: "complete",
    querySelector: (selector) =>
      selector === "[data-device-filter]" ? filter : null,
    querySelectorAll: (selector) =>
      selector === "[data-device-list]" ? [list] : [],
    addEventListener() {},
  };
  const component = readFileSync(
    new URL("../src/components/DeviceFilter.astro", import.meta.url),
    "utf8",
  );
  const script = component.match(/<script is:inline>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script, "Device filter script exists");
  runInNewContext(script, { document, window, URLSearchParams });
  return { inputs, rows, feature, reset, location };
}

test("protocol selections match either protocol and survive a reload", () => {
  const page = filterPage("/en/chargers/?country=DE");
  for (const input of page.inputs.slice(0, 2)) {
    input.checked = true;
    input.dispatch("change");
  }
  const visible = (row) => !row.classList.contains("hidden-by-feature-filter");
  assert.deepEqual(page.rows.map(visible), [true, true, true, false]);
  assert.equal(page.location.searchParams.get("p"), "http,modbus");
  assert.equal(page.location.searchParams.get("country"), "DE");

  const reloaded = filterPage(page.location.href);
  assert.deepEqual(
    reloaded.inputs.map((input) => input.checked),
    [true, true, false],
  );
  assert.deepEqual(reloaded.rows.map(visible), [true, true, true, false]);
  reloaded.feature.dispatch("click");
  assert.deepEqual(reloaded.rows.map(visible), [true, false, true, false]);
  reloaded.reset.dispatch("click");
  assert.deepEqual(reloaded.rows.map(visible), [true, true, true, true]);
  assert.equal(reloaded.location.searchParams.has("p"), false);
});

test("offline vehicles are not marked as local", () => {
  const html = readFileSync(
    new URL("../dist/en/vehicles/index.html", import.meta.url),
    "utf8",
  );
  const tree = unified().use(rehypeParse).parse(html);
  const row = (slug) => {
    const result = select(`a[href="/en/vehicles/${slug}"]`, tree);
    assert.ok(result, `${slug} is present`);
    return result;
  };
  assert.equal(
    select('[aria-label="Local"]', row("generic-vehicle-without-api")),
    undefined,
  );
  assert.ok(select('[aria-label="Local"]', row("iso15118")));
  assert.ok(select('[aria-label="Local"]', row("tesla-ble")));
});
