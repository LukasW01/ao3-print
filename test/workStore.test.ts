import useWorkStore from "@/work/workStore";
import { download } from "@/util/fetch";
import { printHtml } from "@/print/print";

jest.mock("@/util/fetch", () => ({ download: jest.fn() }));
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
    (download as jest.Mock).mockResolvedValue("<html></html>");
    (printHtml as jest.Mock).mockResolvedValue(undefined);

    const promise = useWorkStore.getState().print(URL);
    expect(useWorkStore.getState().status).toBe("loading");
    await promise;

    expect(download).toHaveBeenCalledWith(URL);
    expect(printHtml).toHaveBeenCalledWith("<html></html>");
    expect(useWorkStore.getState().status).toBe("idle");
  });

  it("should ignore print requests while loading", async () => {
    useWorkStore.getState().setStatus("loading");
    await useWorkStore.getState().print(URL);
    expect(download).not.toHaveBeenCalled();
    expect(useWorkStore.getState().status).toBe("loading");
  });

  it("should set error when the download fails", async () => {
    (download as jest.Mock).mockRejectedValue(new Error("fetch failed"));
    await useWorkStore.getState().print(URL);
    expect(printHtml).not.toHaveBeenCalled();
    expect(consoleError).toHaveBeenCalled();
    expect(useWorkStore.getState().status).toBe("error");
  });

  it("should set error when printing fails", async () => {
    (download as jest.Mock).mockResolvedValue("<html></html>");
    (printHtml as jest.Mock).mockRejectedValue(new Error("print failed"));
    await useWorkStore.getState().print(URL);
    expect(consoleError).toHaveBeenCalled();
    expect(useWorkStore.getState().status).toBe("error");
  });

  it("should allow retrying after an error", async () => {
    useWorkStore.getState().setStatus("error");
    (download as jest.Mock).mockResolvedValue("<html></html>");
    (printHtml as jest.Mock).mockResolvedValue(undefined);
    await useWorkStore.getState().print(URL);
    expect(useWorkStore.getState().status).toBe("idle");
  });
});
