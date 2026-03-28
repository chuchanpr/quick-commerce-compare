import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";
import { promisify } from "node:util";
import { execFile } from "node:child_process";
import { chromium } from "playwright";

const port = 3100;
const execFileAsync = promisify(execFile);

async function startServer() {
  const child =
    process.platform === "win32"
      ? spawn(process.env.ComSpec ?? "cmd.exe", ["/d", "/s", "/c", `npm run dev -- --port ${port}`], {
          cwd: process.cwd(),
          env: {
            ...process.env,
            NODE_ENV: "production"
          },
          stdio: ["ignore", "pipe", "pipe"]
        })
      : spawn("npm", ["run", "dev", "--", "--port", String(port)], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: "production"
    },
    stdio: ["ignore", "pipe", "pipe"]
  });

  const out = [] as string[];
  const err = [] as string[];
  child.stdout.on("data", (chunk) => out.push(String(chunk)));
  child.stderr.on("data", (chunk) => err.push(String(chunk)));

  for (let i = 0; i < 60; i += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/`);
      if (response.ok) {
        return {
          child,
          stop: async () => {
            if (process.platform === "win32") {
              await execFileAsync("taskkill", ["/PID", String(child.pid), "/T", "/F"]);
              return;
            }

            child.kill("SIGTERM");
          },
          logs: () => ({ out: out.join(""), err: err.join("") })
        };
      }
    } catch {
      // retry until the server is ready
    }
    await wait(1000);
  }

  child.kill();
  throw new Error(`Server did not start on port ${port}`);
}

test("browser smoke covers compare product, add to cart, compare cart, and job CRUD", async () => {
  const server = await startServer();
  const browser = await chromium.launch({ headless: true, channel: "msedge" });
  const page = await browser.newPage();

  try {
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });

    await page.getByPlaceholder("Search milk, rice, atta, detergent").fill("chili");
    await page.getByRole("button", { name: "Compare product" }).click();
    await page.getByText(/Loaded 5 results per platform for chili\./i).waitFor();
    assert.ok(await page.getByText("Best exact matches").isVisible());
    assert.ok(await page.getByText("All fetched results from each platform.").isVisible());
    assert.ok(await page.getByText(/Loaded 5 results per platform for chili\./i).isVisible());

    await page.getByRole("button", { name: "Add to cart" }).first().click();
    assert.ok(await page.getByText(/added to cart/i).isVisible());

    await page.getByRole("button", { name: "Compare cart" }).click();
    await page.waitForTimeout(500);
    assert.ok(await page.getByRole("heading", { name: "Cart totals" }).isVisible());

    const jobTarget = `e2e job ${Date.now()}`;
    await page.getByPlaceholder("Target or query").fill(jobTarget);
    await page.getByRole("button", { name: "Add job" }).click();
    await page.waitForTimeout(500);
    assert.ok(await page.locator(`input[value="${jobTarget}"]`).first().isVisible());

    const updatedTarget = `${jobTarget} updated`;
    await page.locator(`input[value="${jobTarget}"]`).first().fill(updatedTarget);
    await page.getByRole("button", { name: "Save" }).last().click();
    await page.waitForTimeout(500);
    assert.ok(await page.locator(`input[value="${updatedTarget}"]`).first().isVisible());

    await page.getByRole("button", { name: "Remove" }).last().click();
    await page.waitForTimeout(500);
    assert.equal(await page.locator(`input[value="${updatedTarget}"]`).count(), 0);
  } finally {
    await browser.close();
    await server.stop();
  }
});
