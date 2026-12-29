import { fetchDownload } from "@/util/fetch";
import { printHtml } from "@/print/print";
import { tryCatch } from "@/util/throw";
import { create } from "zustand";
import { Status } from "@/util/status";

interface WorkStore {
  status: Status;
  setStatus: (status: Status) => void;
  print: (url: string) => Promise<void>;
}

const useWorkStore = create<WorkStore>((set, get) => ({
  status: "idle",

  setStatus: (status: Status) => set(() => ({ status })),

  print: async (url: string): Promise<void> => {
    if (get().status === "loading") {
      return;
    } else {
      set({ status: "loading" });
    }

    const [error, html] = (await tryCatch(fetchDownload(url))) as [
      Error,
      string,
    ];
    if (error) {
      console.error(error);
      set({ status: "error" });
      return;
    }

    const [printError] = await tryCatch(printHtml(html));
    if (printError) {
      console.error(printError);
      set({ status: "error" });
      return;
    }

    set({ status: "idle" });
  },
}));

export default useWorkStore;
