import { STATUS } from "@/util/status";

describe("STATUS", () => {
  it("should have a label for every status", () => {
    expect(Object.keys(STATUS).sort()).toEqual(["error", "idle", "loading"]);
    Object.values(STATUS).forEach((label) => expect(label).not.toBe(""));
  });
});
