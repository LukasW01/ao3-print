/**
 * @jest-environment jsdom
 */
import { removeBrokenImages } from "@/print/images";

type Behaviour = "load" | "error" | "empty" | "hang";
const behaviours: Record<string, Behaviour> = {};

class MockImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  naturalWidth = 0;

  set src(value: string) {
    const behaviour = behaviours[value] ?? "load";
    if (behaviour === "hang") return;
    setTimeout(() => {
      if (behaviour === "load") {
        this.naturalWidth = 100;
        this.onload?.();
      } else if (behaviour === "empty") {
        this.onload?.();
      } else {
        this.onerror?.();
      }
    }, 0);
  }
}

describe("removeBrokenImages", () => {
  const OriginalImage = globalThis.Image;

  beforeEach(() => {
    Object.keys(behaviours).forEach((key) => delete behaviours[key]);
    globalThis.Image = MockImage as unknown as typeof Image;
  });

  afterEach(() => {
    globalThis.Image = OriginalImage;
    jest.useRealTimers();
  });

  it("should return HTML without images unchanged", async () => {
    await expect(removeBrokenImages("<p>text</p>")).resolves.toBe(
      "<p>text</p>",
    );
  });

  it("should keep images that load", async () => {
    const html = '<p><img src="https://x/ok.png"></p>';
    await expect(removeBrokenImages(html)).resolves.toBe(html);
  });

  it("should remove images that fail or have no size", async () => {
    behaviours["https://x/bad.png"] = "error";
    behaviours["https://x/empty.png"] = "empty";
    const result = await removeBrokenImages(
      '<img src="https://x/ok.png"><img src="https://x/bad.png"><img src="https://x/empty.png">',
    );
    expect(result).toBe('<img src="https://x/ok.png">');
  });

  it("should remove images that time out", async () => {
    jest.useFakeTimers();
    behaviours["https://x/slow.png"] = "hang";
    const promise = removeBrokenImages(
      '<p>a</p><img src="https://x/slow.png">',
    );
    await jest.advanceTimersByTimeAsync(15_000);
    await expect(promise).resolves.toBe("<p>a</p>");
  });
});
