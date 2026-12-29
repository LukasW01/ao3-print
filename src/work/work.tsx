import ReactDOM from "react-dom/client";
import React from "react";
import useWorkStore from "@/work/workStore";
import { DOWNLOAD_REGEX } from "@/util/regex";
import { STATUS } from "@/util/status";

type Download = {
  url: string;
};

export const Download: React.FC<Download> = (props: Download) => {
  const { status, print } = useWorkStore();

  return (
    <a
      href={props.url}
      aria-busy={status === "loading"}
      onClick={(event: React.MouseEvent<HTMLAnchorElement>): void => {
        event.preventDefault();
        print(props.url);
      }}
    >
      {STATUS[status]}
    </a>
  );
};

((): void => {
  document
    .querySelectorAll<HTMLLIElement>("ul.work.navigation.actions > li.download")
    .forEach((download: HTMLLIElement): void => {
      const href = Array.from(
        download.querySelectorAll<HTMLAnchorElement>("ul a"),
      ).find((a: HTMLAnchorElement): boolean =>
        DOWNLOAD_REGEX.test(a.href),
      )?.href;
      if (!href) return;

      ReactDOM.createRoot(
        download.insertAdjacentElement(
          "afterend",
          document.createElement("li"),
        )!,
      ).render(<Download url={href} />);
    });
})();
