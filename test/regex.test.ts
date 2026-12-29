import { DOWNLOAD_REGEX } from "@/util/regex";

describe("DOWNLOAD_REGEX", () => {
  it.each([
    "https://archiveofourown.org/downloads/123/Work.html",
    "https://download.archiveofourown.org/downloads/123/Work.html",
    "https://archiveofourown.org/downloads/123/Work.html?updated_at=1700000000",
    "https://archiveofourown.org/downloads/42/Some%20Title.html",
  ])("should accept %s", (url) => {
    expect(DOWNLOAD_REGEX.test(url)).toBe(true);
  });

  it.each([
    ["http", "http://archiveofourown.org/downloads/123/Work.html"],
    ["other host", "https://example.org/downloads/123/Work.html"],
    [
      "lookalike host",
      "https://archiveofourown.org.evil.com/downloads/123/Work.html",
    ],
    [
      "other subdomain",
      "https://evil.archiveofourown.org/downloads/123/Work.html",
    ],
    ["non-numeric id", "https://archiveofourown.org/downloads/abc/Work.html"],
    ["other format", "https://archiveofourown.org/downloads/123/Work.epub"],
    ["pdf format", "https://archiveofourown.org/downloads/123/Work.pdf"],
    ["nested path", "https://archiveofourown.org/downloads/123/a/Work.html"],
    ["fragment", "https://archiveofourown.org/downloads/123/Work.html#x"],
    ["whitespace", "https://archiveofourown.org/downloads/123/Wo rk.html"],
    ["work page", "https://archiveofourown.org/works/123"],
  ])("should reject %s", (_, url) => {
    expect(DOWNLOAD_REGEX.test(url)).toBe(false);
  });
});
