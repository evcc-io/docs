import type { ImageMetadata } from "astro";
import type { StarlightBlogData } from "starlight-blog/data";

export type BlogPost = StarlightBlogData["posts"][number];

export const KINDS = ["release", "community", "news"] as const;
export type Kind = (typeof KINDS)[number];

/** Post category: every post carries exactly one of these as its tag. */
export function postKind(post: BlogPost): Kind {
  const tag = post.entry.data.tags?.[0] as Kind;
  return KINDS.includes(tag) ? tag : "news";
}

// A `square.webp` next to an English post is its image on the overview, in every locale.
const squares = import.meta.glob<ImageMetadata>(
  "/src/content/docs/en/blog/**/square.webp",
  { eager: true, import: "default" },
);

function cover(post: BlogPost): ImageMetadata | undefined {
  const c = post.cover;
  const image = c && ("image" in c ? c.image : c.light);
  return typeof image === "string" ? undefined : image;
}

/** Image for a post card: the square, else the cover. The wide card prefers the cover. */
export function postImage(
  post: BlogPost,
  wide = false,
): ImageMetadata | undefined {
  // entry ids look like "<lang>/blog/2026/09/25/<slug>"
  const dir = post.entry.id.split("/").slice(1, -1).join("/");
  const square = squares[`/src/content/docs/en/${dir}/square.webp`];
  return wide ? (cover(post) ?? square) : (square ?? cover(post));
}

/** Text for the tile of a post without an image: the version from the title, else month and year. */
export function postTile(post: BlogPost): string {
  const version = post.title.match(/\d+\.\d+/)?.[0];
  if (version) return version;
  const d = post.createdAt;
  return `${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`;
}
