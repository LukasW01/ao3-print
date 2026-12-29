import { tryCatch } from "@/util/throw";
import { DOWNLOAD_REGEX } from "@/util/regex";

export const fetchDownload = async (url: string): Promise<string> => {
  if (!DOWNLOAD_REGEX.test(url)) {
    throw new Error("Invalid download.");
  }

  const [error, response] = (await tryCatch(
    fetch(
      Object.assign(new URL(url), { hostname: "download.archiveofourown.org" }),
      {
        credentials: "include",
      },
    ),
  )) as [Error, Response];
  if (error) {
    throw error;
  }

  if (!response.ok) {
    throw new Error(`Download failed with status ${response.status}.`);
  }

  return response.text();
};
