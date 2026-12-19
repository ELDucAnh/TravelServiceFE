import { once } from "node:events";
import { spawn } from "node:child_process";
import { createServer } from "node:net";

export async function startServer(t, overrides = {}) {
  const socket = createServer().listen(0, "127.0.0.1");
  await once(socket, "listening");
  const port = socket.address().port;
  await new Promise((resolve) => socket.close(resolve));
  const child = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)],
    {
      env: {
        ...process.env,
        APP_URL: "http://127.0.0.1:" + port,
        ...overrides,
      },
      windowsHide: true,
    },
  );
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      const done = once(child, "exit");
      child.kill();
      await done;
    }
  });
  child.stderr.pipe(process.stderr);
  for await (const chunk of child.stdout) {
    if (chunk.toString().includes("Ready in")) {
      return { baseUrl: "http://127.0.0.1:" + port };
    }
  }
  throw new Error("Could not start Next.js. Run npm run build first.");
}
