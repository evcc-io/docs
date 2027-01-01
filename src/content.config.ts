import { defineCollection } from "astro:content";
import { z } from "zod";
import { glob } from "astro/loaders";
import { docsLoader, i18nLoader } from "@astrojs/starlight/loaders";
import { docsSchema, i18nSchema } from "@astrojs/starlight/schema";
import { blogSchema } from "starlight-blog/schema";

const renderSchema = z.object({
  usage: z.string().optional(),
  default: z.string(),
  advanced: z.string().optional(),
});

const productSchema = z.object({
  brand: z
    .union([z.string(), z.number()])
    .optional()
    .transform((v) => (v == null ? undefined : String(v))),
  identifier: z
    .union([z.string(), z.number()])
    .optional()
    .transform((v) => (v == null ? undefined : String(v))),
  description: z
    .union([z.string(), z.number()])
    .optional()
    .transform((v) => (v == null ? "" : String(v))),
  group: z
    .union([z.string(), z.number()])
    .optional()
    .transform((v) => (v == null ? "" : String(v))),
});

const paramSchema = z
  .object({
    name: z.string().optional(),
    description: z
      .union([z.string(), z.record(z.string(), z.string())])
      .optional(),
    help: z
      .union([z.string(), z.record(z.string(), z.string())])
      .optional()
      .nullable(),
    default: z
      .union([z.string(), z.number(), z.boolean()])
      .optional()
      .nullable(),
    example: z
      .union([z.string(), z.number(), z.boolean()])
      .optional()
      .nullable(),
    unit: z.string().optional().nullable(),
    choice: z.array(z.union([z.string(), z.number()])).optional(),
    required: z.boolean().optional(),
    optional: z.boolean().optional(),
    advanced: z.boolean().optional(),
    deprecated: z.boolean().optional(),
    type: z.string().optional(),
    valuetype: z.string().optional(),
    usages: z.array(z.string()).optional(),
  })
  .loose();

const caveatSchema = z.object({
  description: z.string().optional(),
  link: z.string().optional(),
});

const deviceSchema = z.object({
  template: z.string().optional(),
  product: productSchema,
  description: z.string().optional(),
  render: z.array(renderSchema),
  protocols: z.array(z.string()).optional(),
  cloud: z.boolean().optional(),
  modbus: z
    .object({
      rs485serial: z.boolean().optional(),
      rs485tcpip: z.boolean().optional(),
      tcpip: z.boolean().optional(),
      udp: z.boolean().optional(),
    })
    .loose()
    .optional(),
  capabilities: z.array(z.string()).optional(),
  requirements: z.array(z.string()).optional(),
  caveats: z.array(caveatSchema).optional(),
  link: z.string().optional(),
  countries: z.array(z.string()).optional(),
  params: z.array(paramSchema).nullish(),
});

function deviceCollection(
  locale: "de" | "en",
  type: string,
  channel: "release" | "nightly" = "release",
) {
  return defineCollection({
    loader: glob({
      pattern: "**/*.yaml",
      base: `./templates/${channel}/${locale}/${type}`,
    }),
    schema: deviceSchema,
  });
}

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: (context) =>
        blogSchema(context).extend({
          // first 12 hex of the git blob sha of the English source a translation was made from
          translatedFrom: z.string().optional(),
        }),
    }),
  }),
  // custom UI strings; i18nSchema is a loose object, so our keys pass through
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
  "chargers-de": deviceCollection("de", "charger"),
  "chargers-en": deviceCollection("en", "charger"),
  "meters-de": deviceCollection("de", "meter"),
  "meters-en": deviceCollection("en", "meter"),
  "vehicles-de": deviceCollection("de", "vehicle"),
  "vehicles-en": deviceCollection("en", "vehicle"),
  "tariffs-de": deviceCollection("de", "tariff"),
  "tariffs-en": deviceCollection("en", "tariff"),
  "hems-de": deviceCollection("de", "hems"),
  "hems-en": deviceCollection("en", "hems"),
  "messengers-de": deviceCollection("de", "messenger"),
  "messengers-en": deviceCollection("en", "messenger"),
  "curtailers-de": deviceCollection("de", "curtailer"),
  "curtailers-en": deviceCollection("en", "curtailer"),
  "tempsensors-de": deviceCollection("de", "tempsensor"),
  "tempsensors-en": deviceCollection("en", "tempsensor"),
  "chargers-nightly-de": deviceCollection("de", "charger", "nightly"),
  "chargers-nightly-en": deviceCollection("en", "charger", "nightly"),
  "meters-nightly-de": deviceCollection("de", "meter", "nightly"),
  "meters-nightly-en": deviceCollection("en", "meter", "nightly"),
  "vehicles-nightly-de": deviceCollection("de", "vehicle", "nightly"),
  "vehicles-nightly-en": deviceCollection("en", "vehicle", "nightly"),
  "tariffs-nightly-de": deviceCollection("de", "tariff", "nightly"),
  "tariffs-nightly-en": deviceCollection("en", "tariff", "nightly"),
  "hems-nightly-de": deviceCollection("de", "hems", "nightly"),
  "hems-nightly-en": deviceCollection("en", "hems", "nightly"),
  "messengers-nightly-de": deviceCollection("de", "messenger", "nightly"),
  "messengers-nightly-en": deviceCollection("en", "messenger", "nightly"),
  "curtailers-nightly-de": deviceCollection("de", "curtailer", "nightly"),
  "curtailers-nightly-en": deviceCollection("en", "curtailer", "nightly"),
  "tempsensors-nightly-de": deviceCollection("de", "tempsensor", "nightly"),
  "tempsensors-nightly-en": deviceCollection("en", "tempsensor", "nightly"),
};
