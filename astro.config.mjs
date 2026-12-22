// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import starlightBlog from "starlight-blog";
import starlightLlmActions from "starlight-llm-actions";
import starlightOpenAPI, { openAPISidebarGroups } from "starlight-openapi";
import starlightLinksValidator from "starlight-links-validator";
import mermaid from "astro-mermaid";
import { unified } from "@astrojs/markdown-remark";
import remarkHeadingId from "remark-heading-id";
import { readdirSync, readFileSync } from "node:fs";
import { matchesGlob } from "node:path";
import locales from "./src/locales.json" with { type: "json" };

const LANGS = Object.keys(locales);
// a one-item brace like {en} is not expanded, so a single locale stays plain
const LANG_GLOB = LANGS.length > 1 ? `{${LANGS.join(",")}}` : LANGS[0];

const DEVICE_ROUTES = [
  "chargers",
  "meters",
  "vehicles",
  "smartswitches",
  "heating",
  "tariffs",
  "external-limit",
  "notifications",
];
// device templates exist in en and de only
const LANGS_WITHOUT_TEMPLATES = LANGS.filter((l) => l !== "en" && l !== "de");
// noindex pages, see DeviceDetailLayout
const NOINDEX_GLOBS = [
  `/${LANG_GLOB}/nightly{,/**}`,
  `/{${LANGS_WITHOUT_TEMPLATES}}/{${DEVICE_ROUTES}}/*`,
];

// UI dictionaries (src/content/i18n/<lang>.json) also feed the site title and
// sidebar labels, so new locales only add their own JSON file.
const dicts = Object.fromEntries(
  readdirSync("src/content/i18n").map((f) => [
    f.replace(".json", ""),
    JSON.parse(readFileSync(`src/content/i18n/${f}`, "utf8")),
  ]),
);
/** @param {string} key */
const tr = (key) =>
  Object.fromEntries(
    Object.entries(dicts)
      .filter(([, d]) => d[key])
      .map(([lang, d]) => [lang, d[key]]),
  );
// Sidebar entry label: English text plus all translations of `sidebar.<id>`.
/** @param {string} id @param {string} [key] */
const label = (id, key = `sidebar.${id}`) => {
  const { en, ...translations } = tr(key);
  return { label: en, translations };
};
// Device list pages have one string for menu entry, page title and breadcrumb: `list.<id>.title`.
/** @param {string} id */
const listLabel = (id) => label(id, `list.${id}.title`);

export default defineConfig({
  site: "https://docs.evcc.io",
  trailingSlash: "never",
  build: {
    format: "directory",
  },
  experimental: {
    // renders the ~15,000 pages on all cores instead of one
    parallelPrerender: true,
  },
  vite: {
    server: {
      watch: {
        // Locale worktrees and scratch folders hold hundreds of thousands of
        // files (full dist builds); watching them makes dev startup take minutes.
        ignored: ["**/.worktrees/**", "**/.tmp-*/**"],
      },
    },
    build: {
      rolldownOptions: {
        // Astro injects "use astro:head-inject" into every MDX module; rolldown
        // warns about non-"use strict" directives once per page. Pure noise.
        checks: { moduleLevelDirective: false },
      },
    },
  },
  markdown: {
    processor: unified({
      remarkPlugins: [remarkHeadingId],
    }),
  },
  redirects: {
    "/": "/en",
    "/docs": "/de",
    "/docs/Home": "/de",
    "/en/docs": "/en",
    "/en/docs/Home": "/en",
    "/docs/reference/api": "/en/integrations/rest-api",
    "/en/docs/reference/api": "/en/integrations/rest-api",
    "/en/features/external-control": "/en/external-limit",
    "/de/features/external-control": "/de/external-limit",
    "/en/integrations/home-assistant": "/en/smarthome/home-assistant",
    "/de/integrations/home-assistant": "/de/smarthome/home-assistant",
    ...Object.fromEntries(
      LANGS.flatMap((l) => [
        [`/${l}/installation/considerations`, `/${l}/buyers-guide`],
        [
          `/${l}/features/co2`,
          `/${l}/features/dynamic-prices#clean-grid-charging`,
        ],
        [
          `/${l}/features/dynamic-feedin`,
          `/${l}/features/dynamic-prices#feed-in-priority`,
        ],
      ]),
    ),
  },
  integrations: [
    mermaid({
      theme: "neutral",
      autoTheme: false,
    }),
    starlight({
      title: tr("site.title"),
      description:
        "Documentation for evcc, the open-source charge controller for solar surplus and dynamic-tariff EV charging.",
      components: {
        Head: "./src/components/Head.astro",
        // wraps the PageTitle of starlight-llm-actions, which then skips its own override
        PageTitle: "./src/components/PageTitle.astro",
        SiteTitle: "./src/components/SiteTitle.astro",
        Search: "./src/components/Search.astro",
        SocialIcons: "./src/components/SocialIcons.astro",
        LanguageSelect: "./src/components/LanguageSelect.astro",
        ThemeSelect: "./src/components/ThemeSelect.astro",
        EditLink: "./src/components/EditLink.astro",
        MarkdownContent: "./src/components/MarkdownContent.astro",
        MobileTableOfContents: "./src/components/MobileTableOfContents.astro",
        MobileMenuToggle: "./src/components/MobileMenuToggle.astro",
        Header: "./src/components/Header.astro",
        MobileMenuFooter: "./src/components/MobileMenuFooter.astro",
      },
      logo: {
        light: "./src/assets/logo-light.svg",
        dark: "./src/assets/logo-dark.svg",
        replacesTitle: true,
      },
      favicon: "/favicon.ico",
      customCss: [
        "./src/styles/custom.css",
        "./src/styles/evcc-tokens.css",
        "./src/styles/evcc-admonitions.css",
        "./src/styles/evcc-chrome.css",
      ],
      defaultLocale: "en",
      locales,
      routeMiddleware: "./src/routeData.ts",
      editLink: {
        baseUrl: "https://github.com/evcc-io/docs/edit/main/",
      },
      plugins: [
        starlightBlog({
          title: "Blog",
          navigation: "none",
          postCount: 100,
          recentPostCount: 100,
          authors: {
            naltatis: {
              name: "naltatis",
              url: "https://github.com/naltatis",
            },
            derandereandi: {
              name: "derandereandi",
              url: "https://github.com/derandereandi",
            },
            detlef: {
              name: "detlef",
              url: "https://hee.se",
            },
          },
        }),
        starlightOpenAPI([
          {
            base: "integrations/rest-api",
            label: "REST API",
            schema: "./public/openapi.yaml",
          },
        ]),
        starlightLlmActions({
          // Every docs page gets a markdown twin at /{slug}.md, advertised via
          // <link rel="alternate" type="text/markdown">. "simple" flattens
          // MDX components (Tabs, Steps, asides) to plain markdown.
          markdownUrl: "/{slug}.md",
          renderMarkdown: "simple",
          linkAlternate: true,
          llmsTxt: {
            title: "evcc",
            description:
              "Documentation for evcc, the open-source charge controller for solar surplus and dynamic-tariff EV charging. " +
              "English pages live under /en and are the source for the translations under " +
              LANGS.filter((l) => l !== "en")
                .map((l) => `/${l}`)
                .join(", ") +
              ". Append .md to any page URL for markdown. " +
              "Supported devices (chargers, meters, vehicles, tariffs) are listed in https://docs.evcc.io/llms-devices.txt.",
            // Bundles and index stay English; other locales keep their .md routes.
            exclude: LANGS.filter((l) => l !== "en").map((l) => `${l}/**`),
            promote: [
              "en",
              "en/installation/**",
              "en/buyers-guide",
              "en/features/**",
            ],
            demote: ["en/reference/cli/**", "en/media", "en/blog/**"],
            subsets: [
              {
                label: "Installation",
                description:
                  "choosing hardware and devices, installing and initial setup on Linux, Raspberry Pi, Docker, Home Assistant, macOS, Windows",
                paths: ["en/installation/**", "en/buyers-guide"],
              },
              {
                label: "Features",
                description:
                  "solar surplus charging, dynamic tariffs, charge planner, home battery, load management, vehicles",
                paths: ["en/features/**"],
              },
              {
                label: "Configuration reference",
                description: "evcc.yaml options, plugins, Modbus, CLI commands",
                paths: ["en/reference/**"],
              },
              {
                label: "Integrations",
                description:
                  "MQTT and REST APIs, MCP server, Home Assistant, openHAB, ioBroker and other smart home systems",
                paths: ["en/integrations/**", "en/smarthome/**"],
              },
              {
                label: "Blog",
                description:
                  "release notes and community posts, oldest first; older posts may describe outdated behaviour",
                paths: ["en/blog/**"],
              },
            ],
          },
          // Page dropdown: copy / view markdown only.
          actions: { printPdf: false, openIn: false },
        }),
        starlightLinksValidator({
          // Translated pages fall back to English, links to them are valid
          errorOnFallbackPages: false,
          // installation guides intentionally link to http://localhost:7070
          errorOnLocalLinks: false,
          // device and integration pages are custom routes (src/pages) the validator cannot see;
          // intro partials (_intros) are checked standalone, their same-page anchors live on the list page
          exclude: ({ file, link }) =>
            (file.includes("/_intros/") && link.startsWith("#")) ||
            [
              `/${LANG_GLOB}/{${DEVICE_ROUTES},nightly}{,/**,#*}`,
              `/${LANG_GLOB}/reference/state{,#*}`,
              // starlight-openapi and starlight-blog routes are not visible to the validator
              "/integrations/rest-api{,/**}",
              `/${LANG_GLOB}/blog`,
              // redirects to the merged page, translated pages link here until they are retranslated
              `/${LANG_GLOB}/features/{co2,dynamic-feedin}{,#*}`,
            ].some((glob) => matchesGlob(link.split("?")[0], glob)),
        }),
      ],
      sidebar: [
        {
          ...label("introduction"),
          items: [
            {
              ...label("overview"),
              slug: "",
            },
            {
              ...label("media"),
              slug: "media",
            },
          ],
        },
        {
          ...label("installation"),
          items: [
            { slug: "installation" },
            {
              ...label("hardware"),
              collapsed: true,
              items: [
                { ...label("overview"), slug: "installation/hardware" },
                { autogenerate: { directory: "installation/hardware" } },
              ],
            },
            ...[
              "linux-image",
              "docker",
              "home-assistant",
              "proxmox",
              "linux",
              "macos",
              "freebsd",
              "windows",
              "configuration",
            ].map((page) => ({ slug: `installation/${page}` })),
          ],
        },
        {
          ...label("devices"),
          items: [
            { ...label("buyersGuide"), slug: "buyers-guide" },
            {
              ...listLabel("chargers"),
              link: "/chargers",
            },
            {
              ...listLabel("meters"),
              link: "/meters",
            },
            {
              ...listLabel("vehicles"),
              link: "/vehicles",
            },
            {
              ...listLabel("smartswitches"),
              link: "/smartswitches",
            },
            {
              ...listLabel("heating"),
              link: "/heating",
            },
            {
              ...label("userDefined"),
              link: "/user-defined-devices",
            },
          ],
        },
        {
          ...listLabel("tariffs"),
          link: "/tariffs",
        },
        {
          ...label("features"),
          items: [
            // grouped and ordered like the tab bar of the UI: Charge, Battery, Energy, Sessions
            {
              ...label("chargingHeating"),
              items: [
                { slug: "features/modes" },
                { slug: "features/solar-charging" },
                { slug: "features/dynamic-prices" },
                { slug: "features/plans" },
                { slug: "features/vehicle" },
                { slug: "features/limits" },
              ],
            },
            ...[
              "battery",
              "energy",
              "sessions",
              "app",
              "remote-access",
              "loadmanagement",
              "optimizer",
            ].map((page) => ({ slug: `features/${page}` })),
            {
              ...listLabel("external-limit"),
              link: "/external-limit",
            },
          ],
        },
        {
          ...label("integrations"),
          items: [
            ...openAPISidebarGroups,
            { ...label("mqttApi"), slug: "integrations/mqtt-api" },
            { ...label("mcp"), slug: "integrations/mcp" },
            {
              label: "Sunny Home Manager",
              slug: "integrations/sma-sunny-home-manager",
            },
            {
              ...label("ocppForwarding"),
              slug: "integrations/ocpp-forwarding",
            },
            {
              ...listLabel("notifications"),
              link: "/notifications",
            },
          ],
        },
        {
          ...label("smartHome"),
          items: [
            { label: "Home Assistant", slug: "smarthome/home-assistant" },
            { label: "openHAB", slug: "smarthome/openhab" },
            { label: "ioBroker", slug: "smarthome/iobroker" },
            { label: "Homey", slug: "smarthome/homey" },
            { label: "Garmin", slug: "smarthome/garmin" },
            {
              ...label("more"),
              slug: "smarthome/awesome",
            },
          ],
        },
        {
          ...label("reference"),
          items: [
            {
              label: "evcc.yaml",
              collapsed: true,
              items: [
                {
                  autogenerate: {
                    directory: "reference/configuration",
                    collapsed: true,
                  },
                },
              ],
            },
            { ...label("plugins"), slug: "reference/plugins" },
            { ...label("modbus"), slug: "reference/modbus" },
            { ...label("webUi"), slug: "reference/web-ui" },
            { ...label("whiteLabel"), slug: "reference/white-label" },
            { ...label("apiState"), link: "/reference/state" },
            { ...label("app"), slug: "reference/app" },
            {
              ...label("cli"),
              collapsed: true,
              items: [
                {
                  autogenerate: { directory: "reference/cli", collapsed: true },
                },
              ],
            },
          ],
        },
        { ...label("faq"), slug: "faq" },
        {
          ...label("reportProblem"),
          slug: "report-a-problem",
        },
        {
          ...label("contribute"),
          slug: "contribute",
        },
        { slug: "sponsorship" },
      ],
    }),
    // Starlight bundles its own (older) @astrojs/mdx that ignores `markdown.processor`,
    // which breaks GFM tables and remark plugins in .mdx files.
    // Registering our own copy makes Starlight skip its bundled one.
    mdx({ optimize: true }),
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname.replace(/\/$/, "");
        return !NOINDEX_GLOBS.some((glob) => matchesGlob(path, glob));
      },
    }),
  ],
});
