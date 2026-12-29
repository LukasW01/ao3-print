export const STATUS = {
  idle: "Print",
  loading: "Preparing to print…",
  error: "Couldn't print, retry",
};

export type Status = keyof typeof STATUS;
