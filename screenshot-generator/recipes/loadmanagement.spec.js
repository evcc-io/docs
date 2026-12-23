const { test, expect } = require("@playwright/test");
import { execSync } from "child_process";
import { loop } from "./utils/loop";
import { t } from "./utils/i18n";
const { start, stop, restart } = require("./utils/evcc");

const BASE_PATH = "features/screenshots";
const CONFIG = "loadmanagement.evcc.yaml";
const LIMITED = [CONFIG, "loadmanagement-limited.evcc.yaml"];
const FLAGS = ["--disable-auth"];
const CARD = "[data-testid=circuits]";
const HEMS_CARD = "[data-testid=hems]";
const CIRCUITS_MODAL = "[data-testid=circuits-modal]";
const CIRCUIT_MODAL = "[data-testid=circuit-modal]";
const HEMS_MODAL = "[data-testid=hems-modal]";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// strings that are new in the UI fall back to English until they are translated
const tt = async (lang, key) => (await t(lang, key)) ?? (await t("en", key));

const sql = (...dumps) => ["loadmanagement.sql", ...dumps, "password.sql"];

// a hash navigation during app start gets overwritten, so load the route from a blank page
async function openConfig(page) {
  await page.setViewportSize({ width: 1280, height: 2200 });
  await page.goto("about:blank");
  await page.goto("/#/config");
  await expect(page.locator(CARD)).toBeVisible();
}

async function blurFocus(page) {
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  });
}

async function modalScreenshot(page, screenshot, modalSelector, name) {
  await blurFocus(page);
  await wait(400);
  await screenshot(
    page,
    `${BASE_PATH}/${name}`,
    `${modalSelector} .modal-content`,
    { all: 50 },
  );
}

async function openCircuitsModal(page, lang) {
  await openConfig(page);
  await page
    .locator(CARD)
    .getByRole("button", { name: await t(lang, "config.main.edit") })
    .click();
  const modal = page.locator(CIRCUITS_MODAL);
  await expect(modal).toBeVisible();
  await wait(400);
  return modal;
}

// live values need a few update cycles before both wallboxes share the garage limit
async function settledCard(page, text) {
  await openConfig(page);
  const card = page.locator(CARD);
  await expect(card).toContainText(text, { timeout: 30000 });
  await card.scrollIntoViewIfNeeded();
  await wait(500);
  return card;
}

// highest 15-minute grid import for each past day of the current month, one day above the 8 kW limit.
// ponytail: empty on the first day of a month, generate later in the month
function seedGridPeaks() {
  const statement = `
    WITH RECURSIVE d(n) AS (
      SELECT 0 UNION ALL
      SELECT n + 1 FROM d WHERE n < CAST(strftime('%d', 'now') AS INTEGER) - 2
    )
    INSERT OR REPLACE INTO meters(meter, ts, energy, return_energy, recovered)
    SELECT
      (SELECT id FROM entities WHERE "group" = 'grid'),
      CAST(strftime('%s', 'now', 'start of month') AS INTEGER) + n * 86400 + 18 * 3600,
      CASE WHEN n = 11 THEN 2.3 ELSE 1.1 + ((n * 37) % 9) * 0.1 END,
      0,
      0
    FROM d;`;
  execSync(`sqlite3 ./evcc.db "${statement.replace(/"/g, '\\"')}"`);
}

test.describe("first circuit", () => {
  test.beforeAll(async () => {
    await start(CONFIG, sql("loadmanagement-empty.sql"), FLAGS);
  });
  test.afterAll(async () => {
    await stop();
  });

  loop((screenshot, { lang }) => {
    test("root circuit dialog", async ({ page }) => {
      const circuitsModal = await openCircuitsModal(page, lang);
      await circuitsModal
        .getByRole("button", {
          name: await t(lang, "config.circuits.addMainCircuit"),
        })
        .click();
      const modal = page.locator(CIRCUIT_MODAL);
      await expect(modal).toBeVisible();
      await wait(400);
      await modal.locator("#circuitParamDeviceTitle").fill("Grid connection");
      await modal.locator("#circuitParammaxcurrent").fill("63");
      await modal.locator("#circuitParammaxpower").fill("30000");
      await modalScreenshot(
        page,
        screenshot,
        CIRCUIT_MODAL,
        "loadmanagement-circuit",
      );
    });
  });
});

test.describe("assignment", () => {
  test.beforeAll(async () => {
    await start(CONFIG, sql("loadmanagement-unassigned.sql"), FLAGS);
  });
  test.afterAll(async () => {
    await stop();
  });

  loop((screenshot, { lang }) => {
    test("select a charging point", async ({ page }) => {
      const modal = await openCircuitsModal(page, lang);
      await modal
        .locator("[data-loadpoint]", { hasText: "Wallbox guest" })
        .click();
      await expect(modal).toContainText(
        await t(lang, "config.circuits.assignHere"),
      );
      await modalScreenshot(
        page,
        screenshot,
        CIRCUITS_MODAL,
        "loadmanagement-assign",
      );
    });
  });
});

test.describe("circuit tree", () => {
  test.beforeAll(async () => {
    await start(CONFIG, sql(), FLAGS);
  });
  test.afterAll(async () => {
    await stop();
  });

  loop((screenshot, { lang }) => {
    test("tree", async ({ page }) => {
      await openCircuitsModal(page, lang);
      await modalScreenshot(
        page,
        screenshot,
        CIRCUITS_MODAL,
        "loadmanagement-tree",
      );
    });

    test("card", async ({ page }) => {
      await settledCard(page, /25[.,]0 \/ 25[.,]0/);
      await screenshot(page, `${BASE_PATH}/loadmanagement-card`, CARD);
    });
  });
});

test.describe("external limit", () => {
  test.beforeAll(async () => {
    await start(LIMITED, sql("loadmanagement-limited.sql"), FLAGS);
  });
  test.afterAll(async () => {
    await stop();
  });

  loop((screenshot, { lang }) => {
    test("consumption limited", async ({ page }) => {
      const card = await settledCard(
        page,
        await t(lang, "config.deviceValue.dimmed"),
      );
      const hems = page.locator(HEMS_CARD);
      await expect(hems).toBeVisible();
      // both cards in one picture
      const a = await card.boundingBox();
      const b = await hems.boundingBox();
      await screenshot(page, `${BASE_PATH}/loadmanagement-limited`, CARD, {
        left: 20 + Math.max(0, a.x - b.x),
        right: 20 + Math.max(0, b.x + b.width - a.x - a.width),
        top: 20 + Math.max(0, a.y - b.y),
        bottom: 20 + Math.max(0, b.y + b.height - a.y - a.height),
      });
    });
  });
});

test.describe("grid import peak", () => {
  test.beforeAll(async () => {
    const dumps = sql("loadmanagement-peak.sql");
    await start(CONFIG, dumps, FLAGS);
    // the metrics tables only exist after the first start
    seedGridPeaks();
    await restart(CONFIG, FLAGS);
  });
  test.afterAll(async () => {
    await stop();
  });

  loop((screenshot, { lang }) => {
    test("static limit", async ({ page }) => {
      await openConfig(page);
      await page
        .locator(HEMS_CARD)
        .getByRole("button", { name: await t(lang, "config.main.edit") })
        .click();
      const modal = page.locator(HEMS_MODAL);
      await expect(modal).toBeVisible();
      await modal
        .getByRole("link", {
          name: await tt(lang, "config.hems.staticLimits"),
        })
        .click();
      await expect(modal.getByTestId("grid-peak-limit")).toContainText(
        await tt(lang, "config.hems.peakLimitExceeded"),
      );
      await modalScreenshot(
        page,
        screenshot,
        HEMS_MODAL,
        "loadmanagement-peak",
      );
    });

    test("card", async ({ page }) => {
      await settledCard(page, await tt(lang, "config.circuits.peakLimit"));
      await screenshot(page, `${BASE_PATH}/loadmanagement-peak-card`, CARD);
    });
  });
});
