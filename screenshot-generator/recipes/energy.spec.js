import { loop } from "./utils/loop";
const { test, expect } = require("@playwright/test");
const { start, stop } = require("./utils/evcc");

const BASE_PATH = "features/screenshots";
const TAB_BAR = '[data-testid="bottom-tab-bar"]';
const HIDE_TAB_BAR = `${TAB_BAR} { display: none !important }`;
const SOURCES_MODAL = "[data-testid=energy-sources-modal] .modal-content";

// cards in page order
const SUMMARY = 0;
const OVERVIEW = 1;
const PRODUCTION = 3;
const BATTERY = 4;
const HEATING = 6;
const CONSUMPTION = 7;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The demo history covers the last twelve months and its weather depends on the date,
// so the days below look different in another year.
const now = new Date();

// the most recent complete day with this date
function day(month, date) {
  const year =
    now > new Date(now.getFullYear(), month - 1, date + 1)
      ? now.getFullYear()
      : now.getFullYear() - 1;
  return `period=day&year=${year}&month=${month}&day=${date}`;
}

// a year with data on both sides of the summer
const YEAR = `period=year&year=${new Date(now.getTime() - 183 * 86400e3).getFullYear()}`;
// night charge from the grid, battery charge before noon, export in the afternoon
const SPRING_DAY = day(4, 16);
// battery charged from the grid at night and empty by the evening
const WINTER_DAY = day(11, 21);

test.beforeAll(async () => {
  // config is ignored in demo mode but required by the start helper
  await start("basics.evcc.yaml", null, ["--demo"]);
});

test.afterAll(async () => {
  await stop();
});

// chart modes are stored in the browser, set them before the page loads
async function open(page, query, modes = {}) {
  await page.evaluate((modes) => {
    for (const [key, value] of Object.entries(modes)) {
      localStorage.setItem(`energy_${key}`, value);
    }
  }, modes);
  // a hash navigation during app start gets overwritten, so load the route from a blank page
  await page.goto("about:blank");
  await page.goto(`/#/energy?${query}`);
  await expect(page.locator("[data-anchor]").nth(OVERVIEW)).toBeVisible();
  await expect(page.locator("[aria-busy=true]")).toHaveCount(0);
  await wait(1500); // chart animations
}

// screenshot() takes a css selector, so mark the card
async function card(page, index) {
  const id = `card-${index}`;
  await page
    .locator("[data-anchor]")
    .nth(index)
    .evaluate((el, id) => el.setAttribute("data-shot", id), id);
  return `[data-shot="${id}"]`;
}

loop((screenshot) => {
  test("year", async ({ page }) => {
    await open(page, YEAR);

    // page header, summary and overview with the tab bar right below
    await page
      .locator("[data-anchor]")
      .nth(OVERVIEW)
      .evaluate((el) => {
        for (; el && el.tagName !== "MAIN"; el = el.parentElement) {
          let next = el.nextElementSibling;
          for (; next; next = next.nextElementSibling) {
            next.style.setProperty("display", "none", "important");
          }
        }
      });
    const bottom = await page
      .locator("[data-anchor]")
      .nth(OVERVIEW)
      .evaluate((el) => el.getBoundingClientRect().bottom);
    const tabBar = await page
      .locator(TAB_BAR)
      .evaluate((el) => el.getBoundingClientRect().height);
    await page.setViewportSize({
      width: 1280,
      height: Math.round(bottom + tabBar + 32),
    });
    await wait(1500); // charts redraw after the resize
    await screenshot(page, `${BASE_PATH}/energy-year`);
  });

  test("year cards", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 4000 });
    await open(page, YEAR, { overview: "flow", entity_chart: "pattern" });
    await page.addStyleTag({ content: HIDE_TAB_BAR });

    await screenshot(
      page,
      `${BASE_PATH}/energy-summary`,
      await card(page, SUMMARY),
    );
    await screenshot(
      page,
      `${BASE_PATH}/energy-flow`,
      await card(page, OVERVIEW),
    );
    await screenshot(
      page,
      `${BASE_PATH}/energy-pattern`,
      await card(page, HEATING),
    );
    await screenshot(
      page,
      `${BASE_PATH}/energy-consumption`,
      await card(page, CONSUMPTION),
    );

    // the dialog over the card it belongs to
    await page.setViewportSize({ width: 1280, height: 900 });
    const consumption = page.locator("[data-anchor]").nth(CONSUMPTION);
    await consumption.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await consumption.locator("button.sources").click();
    await expect(page.locator(SOURCES_MODAL)).toBeVisible();
    await wait(800);
    await screenshot(page, `${BASE_PATH}/energy-sources`, SOURCES_MODAL, {
      all: 60, // room for the backdrop
    });
  });

  test("day cards", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 4000 });
    await open(page, SPRING_DAY);
    await page.addStyleTag({ content: HIDE_TAB_BAR });

    // the forecast figure switches the deviation on
    await page.getByTestId("energy-stat-forecast").click();
    await wait(1500);
    await page.mouse.move(0, 0);
    await screenshot(
      page,
      `${BASE_PATH}/energy-production`,
      await card(page, PRODUCTION),
    );

    await open(page, SPRING_DAY, { overview: "usage" });
    await page.addStyleTag({ content: HIDE_TAB_BAR });
    await screenshot(
      page,
      `${BASE_PATH}/energy-usage`,
      await card(page, OVERVIEW),
    );

    await open(page, WINTER_DAY);
    await page.addStyleTag({ content: HIDE_TAB_BAR });
    await screenshot(
      page,
      `${BASE_PATH}/energy-battery`,
      await card(page, BATTERY),
    );
  });

  test("battery page", async ({ page }) => {
    await page.goto("about:blank");
    await page.goto("/#/battery");
    const status = page.locator("main section").first();
    await expect(status).toBeVisible();
    await wait(1500);
    await status.evaluate((el) => el.setAttribute("data-shot", "status"));
    await screenshot(page, `${BASE_PATH}/battery-status`, "[data-shot=status]");
  });
});
