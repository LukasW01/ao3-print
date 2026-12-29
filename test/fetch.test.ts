import { fetchDownload } from "@/util/fetch";

describe("fetchDownload", () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock;
  });

  it("should reject invalid URLs without fetching", async () => {
    await expect(fetchDownload("https://example.com/x.html")).rejects.toThrow(
      "Invalid download.",
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("should fetch from the download host with credentials", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      text: () => Promise.resolve("<p>hi</p>"),
    });

    await expect(
      fetchDownload(
        "https://archiveofourown.org/downloads/1/Work.html?updated_at=5",
      ),
    ).resolves.toBe("<p>hi</p>");

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe(
      "https://download.archiveofourown.org/downloads/1/Work.html?updated_at=5",
    );
    expect(init).toEqual({ credentials: "include" });
  });

  it("should throw on non-ok responses", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 404 });
    await expect(
      fetchDownload("https://archiveofourown.org/downloads/1/Work.html"),
    ).rejects.toThrow("Download failed with status 404.");
  });

  it("should rethrow network errors", async () => {
    fetchMock.mockRejectedValue(new TypeError("Network down"));
    await expect(
      fetchDownload("https://archiveofourown.org/downloads/1/Work.html"),
    ).rejects.toThrow("Network down");
  });
});
