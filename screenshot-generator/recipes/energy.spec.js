import { loop } from "./utils/loop";
import { t } from "./utils/i18n";
const { test, expect } = require("@playwright/test");
const { start, stop } = require("./utils/evcc");

const BASE_PATH = "features/screenshots";

test.beforeAll(async () => {
  await start("energy.evcc.yaml", null, ["--demo"]);
});
test.afterAll(async () => {
  await stop();
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// the demo history covers the last twelve months, these periods are always inside it
const now = new Date();
const lastJuly =
  now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1;
const yesterday = new Date(now.getTime() - 24 * 3600 * 1000);
const YEAR = `period=year&year=${lastJuly}`;
const SUMMER = `period=month&year=${lastJuly}&month=6`;
const DAY = `period=day&year=${yesterday.getFullYear()}&month=${yesterday.getMonth() + 1}&day=${yesterday.getDate()}`;

async function open(page, query) {
  // a hash change alone does not reload the page that loop() opened
  await page.goto(`/#/energy?${query}`);
  await page.reload();
  await expect(page.locator("[data-anchor]").first()).toBeVisible();
  await expect(page.locator("[aria-busy=true]")).toHaveCount(0);
  await wait(1000); // chart animations
}

loop((screenshot, { lang }) => {
  test("energy year", async ({ page }) => {
    await open(page, YEAR);
    const cards = page.locator("[data-anchor]");
    await screenshot(
      page,
      `${BASE_PATH}/energy-summary`,
      await sel(cards.nth(0)),
    );

    await page.getByTitle(await t(lang, "energy.flow.title")).click();
    await wait(1000);
    await screenshot(page, `${BASE_PATH}/energy-flow`, await sel(cards.nth(1)));

    const consumers = page.locator('[data-anchor="consumers"]');
    await consumers
      .getByTitle(await t(lang, "energy.consumers.chart.treemap"))
      .click();
    await wait(1000);
    await screenshot(
      page,
      `${BASE_PATH}/energy-consumers`,
      await sel(consumers),
    );

    await consumers.locator("button.sources").click();
    const modal = page.getByTestId("energy-sources-modal");
    await expect(modal).toBeVisible();
    await wait(500);
    await screenshot(
      page,
      `${BASE_PATH}/energy-sources`,
      "#energySourcesModal .modal-content",
      { all: 0 },
    );
  });

  test("energy summer month", async ({ page }) => {
    await open(page, SUMMER);
    const cards = page.locator("[data-anchor]");
    await screenshot(
      page,
      `${BASE_PATH}/energy-overview`,
      await sel(cards.nth(1)),
    );
    await screenshot(page, `${BASE_PATH}/energy-grid`, await sel(cards.nth(2)));
    await screenshot(
      page,
      `${BASE_PATH}/energy-production`,
      await sel(cards.nth(3)),
    );
  });

  test("energy day", async ({ page }) => {
    await open(page, DAY);
    const cards = page.locator("[data-anchor]");
    await screenshot(
      page,
      `${BASE_PATH}/energy-battery`,
      await sel(cards.nth(4)),
    );
  });
});

// screenshot() takes a css selector of an element in the viewport:
// mark the element and scroll it into the middle, clear of the tab bar
let marks = 0;
async function sel(locator) {
  const id = `shot-${++marks}`;
  await locator.evaluate((el, id) => {
    el.setAttribute("data-shot", id);
    el.scrollIntoView({ block: "center" });
  }, id);
  await wait(300);
  return `[data-shot="${id}"]`;
}
