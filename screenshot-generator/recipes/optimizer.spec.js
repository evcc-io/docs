const { test, expect } = require("@playwright/test");
const fs = require("fs");
const axios = require("axios");
import { loop } from "./utils/loop";
import playwrightConfig from "../playwright.config";
const { start, stop } = require("./utils/evcc");

const BASE_PATH = "features/screenshots";
const BASE_URL = playwrightConfig.use.baseURL;
const MODAL = "[data-testid=optimizer-modal]";
const PLAN_MODAL = "[data-testid=charging-plan-modal]";
const HIDE_TAB_BAR =
  '[data-testid="bottom-tab-bar"] { display: none !important }';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const api = (path) => axios.post(`${BASE_URL}/api/${path}`);
const state = async () => (await axios.get(`${BASE_URL}/api/state`)).data;

// a hash navigation during app start gets overwritten, so load the route from a blank page
async function open(page, route) {
  await page.goto("about:blank");
  await page.goto(`/#/${route}`);
}

// modals focus their first control once the open animation ends
const blur = (page) => page.evaluate(() => document.activeElement?.blur());

// 07:00 local time on the next day
function tomorrowMorning() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(7, 0, 0, 0);
  return d.toISOString().replace(".000", "");
}

// The hosted optimizer needs a sponsor token, the docs trial token does the job.
// Stock demo mode locks all settings, so this recipe needs an evcc binary whose
// demo mode leaves the API open (auth.Disabled instead of auth.Locked in cmd/root.go).
test.beforeAll(async () => {
  const [token] = fs
    .readFileSync("../src/components/SponsorToken.md", "utf-8")
    .match(/eyJ[\w.-]+/);
  process.env.EVCC_SPONSORTOKEN = token;
  // config is ignored in demo mode but required by the start helper
  await start("basics.evcc.yaml", null, ["--demo"]);

  await api("config/experimental/true");
  await api("config/optimizer/true");
  // both vehicles in smart mode, one with a charging plan
  await api("loadpoints/2/mode/smart");
  const { loadpoints } = await state();
  await api(
    `vehicles/${loadpoints[0].vehicleName}/plan/soc/80/${tomorrowMorning()}`,
  );
  await api("config/optimizerautomatic/full");

  // first plan that covers both vehicles and the home battery
  await expect
    .poll(async () => (await state()).evopt?.details?.batteryDetails?.length, {
      timeout: 60000,
    })
    .toBe(3);
});

test.afterAll(async () => {
  delete process.env.EVCC_SPONSORTOKEN;
  await stop();
});

loop((screenshot, { lang }) => {
  test("optimize page", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 3400 });
    await open(page, "optimize");
    await page.addStyleTag({ content: HIDE_TAB_BAR });
    const sections = page.locator("main > div > *");
    await expect(sections.nth(1)).toBeVisible();
    await wait(1500);

    // plan explanation in the ui language: the page shows the published one,
    // whatever its language, so it is requested here instead of with the button
    await api(`optimizer/explain?lang=${lang}`);
    const explanation = sections.nth(2);
    await expect(explanation.getByText("Helpful?")).toBeVisible();
    await explanation.evaluate((el) => el.setAttribute("data-shot", "explain"));
    await screenshot(
      page,
      `${BASE_PATH}/optimizer-explanation`,
      "[data-shot=explain]",
      { x: 44, y: 20 },
    );

    // battery inputs and timeline
    await sections.nth(3).evaluate((el) => {
      const timeline = el.nextElementSibling;
      const box = document.createElement("div");
      box.setAttribute("data-shot", "inputs");
      el.before(box);
      box.append(el, timeline);
    });
    await screenshot(
      page,
      `${BASE_PATH}/optimizer-timeline`,
      "[data-shot=inputs]",
      { x: 44, y: 20 },
    );

    // summary and plan card: hide everything below
    await page.addStyleTag({
      content:
        "[data-shot], [data-shot] ~ *, .safe-area-inset { padding-bottom: 0 !important } [data-shot], [data-shot] ~ * { display: none !important }",
    });
    await wait(500);
    await screenshot(page, `${BASE_PATH}/optimizer-plan`, "#app .container", {
      x: 20,
      top: 0,
      bottom: 20,
    });
  });

  test("settings", async ({ page }) => {
    await open(page, "optimize");
    await page.locator(".strip a").click();
    const modal = page.locator(`${MODAL} .modal-content`);
    await expect(modal).toBeVisible();
    await wait(500);
    await blur(page);
    await screenshot(
      page,
      `${BASE_PATH}/optimizer-settings`,
      `${MODAL} .modal-content`,
      { all: 60 },
    );
  });

  test("battery", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 1500 });
    await open(page, "battery");
    await page.addStyleTag({ content: HIDE_TAB_BAR });
    await expect(page.locator("main section").first()).toBeVisible();
    await wait(1500);
    await screenshot(page, `${BASE_PATH}/optimizer-battery`);
  });

  test("charging points", async ({ page }) => {
    await page.goto("/");
    const loadpoints = page.getByTestId("loadpoint");
    await expect(loadpoints.first()).toBeVisible();
    await wait(1000);
    await screenshot(page, `${BASE_PATH}/optimizer-charging-points`);

    // charging plan created by the optimizer
    await page.locator("[data-testid=charging-plan] button").first().click();
    await expect(page.locator(`${PLAN_MODAL} .modal-content`)).toBeVisible();
    await wait(800);
    await blur(page);
    await screenshot(
      page,
      `${BASE_PATH}/optimizer-charging-plan`,
      `${PLAN_MODAL} .modal-content`,
      { all: 60 },
    );
  });
});
