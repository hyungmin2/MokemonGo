import { spawn } from "node:child_process";

const mode = process.argv[2] ?? "dev";
const child = spawn(
  process.execPath,
  ["node_modules/vinext/dist/cli.js", mode],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      WRANGLER_LOG_PATH: ".wrangler/wrangler.log",
    },
  },
);

child.on("exit", (code) => process.exit(code ?? 1));
