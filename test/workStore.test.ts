import useWorkStore from "@/work/workStore";
import { fetchDownload } from "@/util/fetch";
import { printHtml } from "@/print/print";

jest.mock("@/util/fetch", () => ({ fetchDownload: jest.fn() }));
jest.mock("@/print/print", () => ({ printHtml: jest.fn() }));

const URL = "https://archiveofourown.org/downloads/1/Work.html";

describe("WorkStore", () => {
  let consoleError: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    consoleError = jest.spyOn(console, "error").mockImplementation();
    useWorkStore.getState().setStatus("idle");
  });

  afterEach(() => consoleError.mockRestore());

  it("should start idle", () => {
    expect(useWorkStore.getState().status).toBe("idle");
  });

  it("should set the status", () => {
    useWorkStore.getState().setStatus("error");
    expect(useWorkStore.getState().status).toBe("error");
  });

  it("should fetch, print and return to idle", async () => {
    (fetchDownload as jest.Mock).mockResolvedValue("<html></html>");
    (printHtml as jest.Mock).mockResolvedValue(undefined);

    const promise = useWorkStore.getState().print(URL);
    expect(useWorkStore.getState().status).toBe("loading");
    await promise;

    expect(fetchDownload).toHaveBeenCalledWith(URL);
    expect(printHtml).toHaveBeenCalledWith("<html></html>");
    expect(useWorkStore.getState().status).toBe("idle");
  });

  it("should ignore print requests while loading", async () => {
    useWorkStore.getState().setStatus("loading");
    await useWorkStore.getState().print(URL);
    expect(fetchDownload).not.toHaveBeenCalled();
    expect(useWorkStore.getState().status).toBe("loading");
  });

  it("should set error when the download fails", async () => {
    (fetchDownload as jest.Mock).mockRejectedValue(new Error("fetch failed"));
    await useWorkStore.getState().print(URL);
    expect(printHtml).not.toHaveBeenCalled();
    expect(consoleError).toHaveBeenCalled();
    expect(useWorkStore.getState().status).toBe("error");
  });

  it("should set error when printing fails", async () => {
    (fetchDownload as jest.Mock).mockResolvedValue("<html></html>");
    (printHtml as jest.Mock).mockRejectedValue(new Error("print failed"));
    await useWorkStore.getState().print(URL);
    expect(consoleError).toHaveBeenCalled();
    expect(useWorkStore.getState().status).toBe("error");
  });

  it("should allow retrying after an error", async () => {
    useWorkStore.getState().setStatus("error");
    (fetchDownload as jest.Mock).mockResolvedValue("<html></html>");
    (printHtml as jest.Mock).mockResolvedValue(undefined);
    await useWorkStore.getState().print(URL);
    expect(useWorkStore.getState().status).toBe("idle");
  });
});
