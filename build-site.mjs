import { cp, mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { renderSitePage, robots, sitemap, sitePaths } from "./site-pages.mjs";

await mkdir("dist", { recursive: true });
await Promise.all(["assets", "apps", "data", "desktop.js", "style.css", "LICENSE-HEROICONS"].map(file =>
  cp(file, "dist/" + file, { recursive: true })
));
for (const path of sitePaths) {
  const file = path === "/" ? "dist/index.html" : "dist" + path + ".html";
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, await renderSitePage(path));
}
await Promise.all([
  writeFile("dist/robots.txt", robots),
  writeFile("dist/sitemap.xml", sitemap)
]);
