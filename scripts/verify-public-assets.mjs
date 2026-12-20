import { readdir, readFile, stat } from "node:fs/promises"
import path from "node:path"

const root = path.resolve("public")
const failures = []

async function verify(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name)
    if (entry.isDirectory()) await verify(file)
    else if (entry.isFile()) {
      const bytes = await readFile(file)
      if (
        bytes
          .subarray(0, 100)
          .toString()
          .startsWith("version https://git-lfs.github.com/spec")
      ) {
        failures.push(
          `${path.relative(root, file)} contains a Git LFS pointer instead of the actual asset.`,
        )
      }
    }
  }
}

await verify(root)

for (const file of [
  "adrian-cardona-resume.pdf",
  "favicon.png",
  "og.png",
  "robots.txt",
  "sitemap.xml",
  "assets/wallpaper-dark.webp",
  "assets/wallpaper-dark-1280.webp",
  "assets/adrian-resume-page.webp",
  "assets/apple-logo.svg",
  "assets/rust-logo.svg",
  "assets/gitex-favicon.ico",
  "assets/gitex-preview.webp",
  "assets/guppty-preview.webp",
  "assets/adrian-portrait.webp",
]) {
  try {
    if (!(await stat(path.join(root, file))).size) {
      failures.push(`${file} is empty.`)
    }
  } catch {
    failures.push(`${file} is missing.`)
  }
}

if (failures.length) {
  console.error(`Public asset verification failed:\n${failures.join("\n")}`)
  process.exit(1)
}

console.log(
  "Public assets verified: PortfolioOS WebP wallpaper, app icons, SEO metadata, and résumé PDF are present; no LFS stubs.",
)
