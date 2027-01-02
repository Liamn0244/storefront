import type { Media } from "@spree/sdk";
import { describe, expect, it } from "vitest";
import {
  getGalleryImageUrl,
  getThumbnailImageUrl,
} from "@/components/products/MediaGallery";

function media(overrides: Partial<Media>): Media {
  return {
    id: "media_1",
    product_id: "prod_1",
    variant_ids: [],
    position: 1,
    alt: null,
    media_type: "image",
    external_video_url: null,
    focal_point_x: null,
    focal_point_y: null,
    video_provider: null,
    video_embed_url: null,
    video_url: null,
    poster_url: null,
    original_url: null,
    mini_url: null,
    small_url: null,
    medium_url: null,
    large_url: null,
    xlarge_url: null,
    og_image_url: null,
    ...overrides,
  };
}

describe("getGalleryImageUrl", () => {
  it("uses the original source before fill-sized variants", () => {
    const image = media({
      original_url: "https://cdn.example/live-trading-original.png",
      xlarge_url: "https://cdn.example/live-trading-square.png",
      large_url: "https://cdn.example/live-trading-large.png",
    });

    expect(getGalleryImageUrl(image)).toBe(
      "https://cdn.example/live-trading-original.png",
    );
  });

  it("falls back to pre-sized variants without an original source", () => {
    const image = media({
      xlarge_url: "https://cdn.example/live-trading-xlarge.png",
      large_url: "https://cdn.example/live-trading-large.png",
    });

    expect(getGalleryImageUrl(image)).toBe(
      "https://cdn.example/live-trading-xlarge.png",
    );
  });

  it("returns null when no image URL is available", () => {
    expect(getGalleryImageUrl(media({}))).toBeNull();
  });
});

describe("getThumbnailImageUrl", () => {
  it("uses a sized thumbnail before the original source", () => {
    const image = media({
      original_url: "https://cdn.example/live-trading-original.png",
      medium_url: "https://cdn.example/live-trading-medium.png",
      small_url: "https://cdn.example/live-trading-small.png",
    });

    expect(getThumbnailImageUrl(image)).toBe(
      "https://cdn.example/live-trading-small.png",
    );
  });

  it("falls back through medium, xlarge, and large variants", () => {
    expect(
      getThumbnailImageUrl(
        media({
          original_url: "https://cdn.example/live-trading-original.png",
          medium_url: "https://cdn.example/live-trading-medium.png",
        }),
      ),
    ).toBe("https://cdn.example/live-trading-medium.png");

    expect(
      getThumbnailImageUrl(
        media({
          original_url: "https://cdn.example/live-trading-original.png",
          xlarge_url: "https://cdn.example/live-trading-xlarge.png",
          large_url: "https://cdn.example/live-trading-large.png",
        }),
      ),
    ).toBe("https://cdn.example/live-trading-xlarge.png");

    expect(
      getThumbnailImageUrl(
        media({
          original_url: "https://cdn.example/live-trading-original.png",
          large_url: "https://cdn.example/live-trading-large.png",
        }),
      ),
    ).toBe("https://cdn.example/live-trading-large.png");
  });
});
