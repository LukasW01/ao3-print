import printJS from "print-js";
import { removeBrokenImages } from "@/print/images";
import { toPrintable } from "@/print/printable";

export const printHtml = async (html: string): Promise<void> => {
  const { html: content, title: title } = toPrintable(html);
  const printable = await removeBrokenImages(content);

  return new Promise((onLoadingEnd, onError) => {
    printJS({
      printable,
      documentTitle: title,
      type: "raw-html",
      frameId: "ao3-print",
      onLoadingEnd,
      onError,
    });
  });
};
