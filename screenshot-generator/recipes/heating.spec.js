const { test, expect } = require("@playwright/test");
import { loop } from "./utils/loop";
import { t } from "./utils/i18n";
const { start, stop } = require("./utils/evcc");

const BASE_PATH = "features/screenshots";
const LP_MODAL = "[data-testid=loadpoint-modal]";
const CHARGER_MODAL = "[data-testid=charger-modal]";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// a hash navigation during app start gets overwritten, so load the route from a blank page
async function open(page, route) {
  await page.goto("about:blank");
  await page.goto(`/#/${route}`);
}

async function tallViewport(page) {
  await page.setViewportSize({ width: 1280, height: 2200 });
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
  await wait(300);
  await screenshot(
    page,
    `${BASE_PATH}/${name}`,
    `${modalSelector} .modal-content`,
    { all: 50 },
  );
}

// part of a dialog, framed by its edges and the backdrop so it still reads as one
async function excerptScreenshot(
  page,
  screenshot,
  modalSelector,
  name,
  top,
  bottom,
) {
  await blurFocus(page);
  await wait(300);
  const content = `${modalSelector} .modal-content`;
  const box = await page.locator(content).boundingBox();
  await screenshot(page, `${BASE_PATH}/${name}`, content, {
    x: 50,
    top: box.y - top,
    bottom: bottom - box.y - box.height,
  });
}

async function openHeaterModal(page, lang) {
  await tallViewport(page);
  await open(page, "config");
  const entry = page.getByTestId("loadpoint").filter({ hasText: "Heat pump" });
  await entry
    .getByRole("button", { name: await t(lang, "config.main.edit") })
    .click();
  const modal = page.locator(LP_MODAL);
  await expect(modal).toBeVisible();
  await wait(400);
  const titleExample = await t(lang, "config.loadpoint.titleExample.heating");
  const title = titleExample.split(",")[0].trim();
  await modal.locator("#loadpointParamTitle").fill(title);
  return modal;
}

test.describe("heating config", () => {
  test.beforeAll(async () => {
    await start(
      "basics.evcc.yaml",
      ["password.sql", "heating.sql"],
      ["--disable-auth"],
    );
  });
  test.afterAll(async () => {
    await stop();
  });

  loop((screenshot, { lang }) => {
    test("sgready relays", async ({ page }) => {
      const lpModal = await openHeaterModal(page, lang);
      await lpModal.getByText("SG Ready via relays").click();
      const chargerModal = page.locator(CHARGER_MODAL);
      await expect(chargerModal).toBeVisible();
      await expect(chargerModal.getByTestId("device-ref-boost")).toContainText(
        "Shelly Plus 1",
      );
      await modalScreenshot(
        page,
        screenshot,
        CHARGER_MODAL,
        "heating-sgready-relays",
      );
    });

    test("heater devices and temperature sensor", async ({ page }) => {
      const modal = await openHeaterModal(page, lang);
      const content = await modal.locator(".modal-content").boundingBox();
      const modeRow = await modal
        .locator(".form-row:has(#loadpointMode)")
        .boundingBox();
      await excerptScreenshot(
        page,
        screenshot,
        LP_MODAL,
        "heating-tempsensor",
        content.y - 40,
        modeRow.y - 12,
      );
    });

    test("enable and disable delays", async ({ page }) => {
      const modal = await openHeaterModal(page, lang);
      await modal.locator("#loadpointEnableDelay").fill("5");
      await modal.locator("#loadpointDisableDelay").fill("15");
      const solarHeading = await modal
        .locator("h6", {
          hasText: await t(lang, "config.loadpoint.solarTitle"),
        })
        .boundingBox();
      const advancedBtn = await modal
        .getByRole("button", {
          name: await t(lang, "config.general.showAdvancedSettings"),
        })
        .boundingBox();
      await excerptScreenshot(
        page,
        screenshot,
        LP_MODAL,
        "heating-delays",
        solarHeading.y - 14,
        advancedBtn.y + advancedBtn.height + 24,
      );
    });

    test("temperature range", async ({ page }) => {
      const modal = await openHeaterModal(page, lang);
      await modal.locator("#loadpointMinTemp").fill("20");
      await modal.locator("#loadpointMaxTemp").fill("65");
      const rangeHeading = await modal
        .locator("h6", {
          hasText: await t(lang, "config.loadpoint.temperatureRangeTitle"),
        })
        .boundingBox();
      const content = await modal.locator(".modal-content").boundingBox();
      await excerptScreenshot(
        page,
        screenshot,
        LP_MODAL,
        "heating-temp-range",
        rangeHeading.y - 14,
        content.y + content.height + 40,
      );
    });
  });
});
