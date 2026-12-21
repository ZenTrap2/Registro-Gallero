import { chromium } from "playwright-core";
import assets from "../desktop/assets.cjs";
import path from "node:path";
import assert from "node:assert/strict";

const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || "/usr/bin/chromium"});
try {
  for (const expected of ["rust", "typescript"]) {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", async route => {
      const url = new URL(route.request().url());
      if (url.origin !== "https://registro.test" ||
          (expected === "typescript" && url.pathname.endsWith(".wasm"))) {
        return route.abort();
      }
      const response = await assets.serveAppAsset("registro://app" + url.pathname, path.resolve("dist"));
      await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
    });
    await page.goto("https://registro.test");
    await page.waitForFunction(() => document.documentElement.dataset.engine);
    await page.getByRole("button",{name:"Registrar gallo",exact:true}).waitFor();
    await page.locator(".global-search input").fill("María");
    await page.waitForTimeout(300);
    assert.equal(await page.locator("html").getAttribute("data-engine"),expected);
    assert.deepEqual(errors,[]);
    console.log("OK",expected);
    await page.close();
  }
} finally {
  await browser.close();
}
