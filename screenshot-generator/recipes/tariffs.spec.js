const { test, expect } = require("@playwright/test");
import { loop } from "./utils/loop";
import { t } from "./utils/i18n";
const { start, stop } = require("./utils/evcc");

const BASE_PATH = "features/screenshots";
const MODAL = "[data-testid=tariff-modal]";
const SUB_MODAL = "[data-testid=subtariff-modal]";
const PRICE_CARD = ".box-pull-out:has(#priceZoom)";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// a hash navigation during app start gets overwritten, so load the route from a blank page
async function open(page, route) {
  await page.goto("about:blank");
  await page.goto(`/#/${route}`);
}

// dialogs with advanced settings and whole pages are taller than the default viewport
async function tallViewport(page) {
  await page.setViewportSize({ width: 1280, height: 1800 });
}

async function modalScreenshot(page, screenshot, name) {
  await page.locator(":focus").blur();
  await wait(300);
  await screenshot(page, `${BASE_PATH}/${name}`, `${MODAL} .modal-content`, {
    all: 50,
  });
}

// part of a dialog, framed by its edges and the backdrop so it still reads as one
async function excerptScreenshot(page, screenshot, name, top, bottom) {
  await page.locator(":focus").blur();
  await wait(300);
  const content = `${MODAL} .modal-content`;
  const box = await page.locator(content).boundingBox();
  await screenshot(page, `${BASE_PATH}/${name}`, content, {
    x: 50,
    top: box.y - top,
    bottom: bottom - box.y - box.height,
  });
}

const fieldBox = (page, param) =>
  page.locator(`${MODAL} .form-row:has(#tariffParam${param})`).boundingBox();

// the provider options carry objects as values, so pick by template name once they are loaded
async function selectTemplate(modal, idPrefix, template) {
  const select = modal.locator(`#${idPrefix}Template`);
  const index = () =>
    select.evaluate(
      (el, template) =>
        [...el.options].findIndex((o) => o._value?.template === template),
      template,
    );
  await expect.poll(index).toBeGreaterThanOrEqual(0);
  await select.evaluate(
    (el, i) => {
      el.selectedIndex = i;
      el.dispatchEvent(new Event("change"));
    },
    await index(),
  );
}

// opens the dialog for a new tariff of the given kind (grid, feedIn) and selects the provider
async function addTariff(page, lang, kind, template) {
  await tallViewport(page);
  await open(page, "config");
  await page
    .locator("#tariffs")
    .getByRole("button", { name: await t(lang, "config.tariff.addTariff") })
    .click();
  const modal = page.locator(MODAL);
  await modal
    .getByRole("button", {
      name: await t(lang, `config.tariff.option.${kind}`),
    })
    .click();
  await selectTemplate(modal, "tariff", template);
  return modal;
}

async function showAdvanced(modal, lang) {
  await modal
    .getByRole("button", {
      name: await t(lang, "config.general.showAdvancedSettings"),
    })
    .click();
}

async function addChargesZone(modal, lang, { charge, from, to }) {
  await modal
    .getByRole("button", { name: await t(lang, "config.tariff.zones.add") })
    .click();
  const form = modal.getByTestId("property-zone").last();
  await form.locator("[id^=zone-price-]").fill(charge);
  await form.locator("[id^=zone-time-from-]").fill(from);
  await form.locator("[id^=zone-time-to-]").fill(to);
  await form
    .getByRole("button", {
      name: await t(lang, "config.tariff.zones.save"),
      exact: true,
    })
    .click();
}

async function addSubTariff(page, lang, modal, property, template) {
  await modal
    .getByTestId(`device-ref-${property}`)
    .locator("input, button")
    .first()
    .click();
  const subModal = page.locator(SUB_MODAL);
  await selectTemplate(subModal, "subtariff", template);
  await subModal
    .getByRole("button", { name: await t(lang, "config.general.validateSave") })
    .click();
  await expect(subModal).toBeHidden();
}

test.describe("add tariff", () => {
  test.beforeAll(async () => {
    await start("basics.evcc.yaml", "password.sql", ["--disable-auth"]);
  });
  test.afterAll(async () => {
    await stop();
  });

  loop((screenshot, { lang }) => {
    test("formula", async ({ page }) => {
      const modal = await addTariff(page, lang, "feedIn", "energy-charts-api");
      await showAdvanced(modal, lang);
      await modal
        .locator("#tariffParamformula")
        .fill("rate := 0.07\nif price < 0 {\n  rate = 0\n}\nrate");
      const tax = await fieldBox(page, "tax");
      const formula = await fieldBox(page, "formula");
      await excerptScreenshot(
        page,
        screenshot,
        "tariffs-formula",
        tax.y - 40,
        formula.y + formula.height + 130,
      );
    });

    test("charges zones", async ({ page }) => {
      const modal = await addTariff(page, lang, "grid", "energy-charts-api");
      await showAdvanced(modal, lang);
      await modal.locator("#tariffParamcharges").fill("15");
      await addChargesZone(modal, lang, {
        charge: "9",
        from: "00:00",
        to: "06:00",
      });
      await addChargesZone(modal, lang, {
        charge: "20",
        from: "17:00",
        to: "20:00",
      });
      await modal.locator("#tariffParamtax").fill("0.19");
      const bzn = await fieldBox(page, "bzn");
      const tax = await fieldBox(page, "tax");
      await excerptScreenshot(
        page,
        screenshot,
        "tariffs-charges-zones",
        bzn.y - 15,
        tax.y - 5,
      );
    });

    test("merged", async ({ page }) => {
      const modal = await addTariff(page, lang, "grid", "merged");
      await addSubTariff(page, lang, modal, "primary", "demo-dynamic-grid");
      await addSubTariff(page, lang, modal, "secondary", "demo-dynamic-grid");
      await modalScreenshot(page, screenshot, "tariffs-merged");
    });
  });
});

test.describe("configured tariffs", () => {
  test.beforeAll(async () => {
    await start(
      "basics.evcc.yaml",
      ["password.sql", "tariffs.sql"],
      ["--disable-auth"],
    );
  });
  test.afterAll(async () => {
    await stop();
  });

  loop((screenshot, { lang }) => {
    test("estimated prices", async ({ page }) => {
      await open(page, "forecast");
      const card = page.locator(PRICE_CARD);
      await card.getByText(await t(lang, "forecast.hideLine")).click();
      await wait(500);
      await screenshot(
        page,
        `${BASE_PATH}/tariffs-forecast-estimate`,
        PRICE_CARD,
        { all: 30 },
      );
    });

    test("grid export at negative prices", async ({ page }) => {
      await open(page, "forecast");
      await expect(page.locator(PRICE_CARD)).toBeVisible();
      await wait(500);
      await screenshot(
        page,
        `${BASE_PATH}/tariffs-feedin-negative`,
        PRICE_CARD,
        { all: 30 },
      );
    });
  });
});

test.describe("demo", () => {
  test.beforeAll(async () => {
    // config is ignored in demo mode but required by the start helper
    await start("basics.evcc.yaml", null, ["--demo"]);
  });
  test.afterAll(async () => {
    await stop();
  });

  loop((screenshot, { lang }) => {
    test("forecast", async ({ page }) => {
      await tallViewport(page);
      await open(page, "forecast");
      await expect(page.locator(PRICE_CARD)).toBeVisible();
      await wait(1000);
      await screenshot(page, `${BASE_PATH}/tariffs-forecast`);
    });

    test("market price", async ({ page }) => {
      await open(page, "forecast");
      const card = page.locator(PRICE_CARD);
      await page.locator("#priceZoom").check();
      await card.getByText(await t(lang, "forecast.hideLine")).click();
      await wait(1000);
      await screenshot(page, `${BASE_PATH}/tariffs-market`, PRICE_CARD, {
        all: 30,
      });
    });
  });
});
