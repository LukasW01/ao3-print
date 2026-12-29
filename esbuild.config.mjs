import esbuild from "esbuild";
import { copy } from "esbuild-plugin-copy";
import process from "node:process";

esbuild
  .build({
    entryPoints: { work: "./src/work/work.tsx" },
    bundle: true,
    outdir: "dist",
    minify: true,
    sourcemap: true,
    metafile: true,
    target: ["es2025"],
    tsconfig: "tsconfig.json",
    plugins: [
      copy({ assets: { from: ["./src/img/*"], to: ["./img"] } }),
      copy({
        assets: { from: [`./src/manifest.json`], to: ["./manifest.json"] },
      }),
      copy({
        assets: { from: ["./src/rules.json"], to: ["./"] },
      }),
    ],
  })
  .catch(() => process.exit(1));
