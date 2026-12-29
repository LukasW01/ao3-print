import printJS from "print-js";
import { printHtml } from "@/print/print";
import { removeBrokenImages } from "@/print/images";
import { toPrintable } from "@/print/printable";

jest.mock("print-js", () => jest.fn());
jest.mock("@/print/images", () => ({ removeBrokenImages: jest.fn() }));
jest.mock("@/print/printable", () => ({ toPrintable: jest.fn() }));

const printMock = printJS as unknown as jest.Mock;

describe("printHtml", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (toPrintable as jest.Mock).mockReturnValue({
      html: "<p>raw</p>",
      title: "Title",
    });
    (removeBrokenImages as jest.Mock).mockResolvedValue("<p>clean</p>");
  });

  it("should print the cleaned HTML and resolve when loading ends", async () => {
    printMock.mockImplementation((options) => options.onLoadingEnd());

    await expect(printHtml("<html></html>")).resolves.toBeUndefined();

    expect(toPrintable).toHaveBeenCalledWith("<html></html>");
    expect(removeBrokenImages).toHaveBeenCalledWith("<p>raw</p>");
    expect(printMock).toHaveBeenCalledWith(
      expect.objectContaining({
        printable: "<p>clean</p>",
        documentTitle: "Title",
        type: "raw-html",
        frameId: "ao3-print",
      }),
    );
  });

  it("should reject when print-js reports an error", async () => {
    printMock.mockImplementation((options) =>
      options.onError(new Error("boom")),
    );
    await expect(printHtml("<html></html>")).rejects.toThrow("boom");
  });
});
