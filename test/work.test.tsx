/**
 * @jest-environment jsdom
 */
export {};

const print = jest.fn();
const state = { status: "idle", print };

jest.mock("@/work/workStore", () => ({
  __esModule: true,
  default: () => state,
}));

const VALID = "https://archiveofourown.org/downloads/1/Work.html";

const actions = (links: string[]) => `
  <ul class="work navigation actions">
    <li class="download">
      <ul>${links.map((href) => `<li><a href="${href}">x</a></li>`).join("")}</ul>
    </li>
  </ul>`;

type Act = (callback: () => Promise<void>) => Promise<void>;

const load = async (): Promise<Act> => {
  jest.resetModules();
  const { act } = await import("react");
  await act(async () => {
    await import("@/work/work");
  });
  return act;
};

describe("work content script", () => {
  beforeAll(() => {
    (
      globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
  });

  beforeEach(() => {
    jest.clearAllMocks();
    state.status = "idle";
  });

  it("should insert a print button after the download menu", async () => {
    document.body.innerHTML = actions([
      "https://archiveofourown.org/downloads/1/Work.epub",
      VALID,
    ]);
    await load();

    const download = document.querySelector("li.download")!;
    const button = download.nextElementSibling!.querySelector("a")!;
    expect(button.getAttribute("href")).toBe(VALID);
    expect(button.textContent).toBe("Print");
    expect(button.getAttribute("aria-busy")).toBe("false");
  });

  it("should not insert anything without an HTML download", async () => {
    document.body.innerHTML = actions([
      "https://archiveofourown.org/downloads/1/Work.pdf",
    ]);
    await load();
    expect(
      document.querySelector("li.download")!.nextElementSibling,
    ).toBeNull();
  });

  it("should print on click instead of navigating", async () => {
    document.body.innerHTML = actions([VALID]);
    const act = await load();

    const button = document
      .querySelector("li.download")!
      .nextElementSibling!.querySelector("a")!;
    const event = new MouseEvent("click", { bubbles: true, cancelable: true });
    await act(async () => {
      button.dispatchEvent(event);
    });

    expect(event.defaultPrevented).toBe(true);
    expect(print).toHaveBeenCalledWith(VALID);
  });

  it("should reflect the loading status", async () => {
    state.status = "loading";
    document.body.innerHTML = actions([VALID]);
    await load();

    const button = document
      .querySelector("li.download")!
      .nextElementSibling!.querySelector("a")!;
    expect(button.textContent).toBe("Preparing to print…");
    expect(button.getAttribute("aria-busy")).toBe("true");
  });
});
