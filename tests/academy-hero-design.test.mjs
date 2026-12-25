import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (path) => fs.readFileSync(path, "utf8");

test("academy hero reuses the portfolio's gilt-plate split, with its own course and learning details", () => {
  const page = read("src/components/pages/AcademyPageView.tsx") + read("src/lib/academy/page-model.ts");
  assert.match(page, /hero-managed-height relative isolate flex flex-col px-3/);
  assert.match(page, /--hero-min-height-mobile.*100svh/);
  assert.match(page, /portfolio-hero-plate/);
  assert.match(page, /portfolio-hero-grid/);
  assert.match(page, /portfolio-hero-video-column/);
  assert.match(page, /AcademyHeroPreview src=\{heroVideo\} poster=\{heroVideoPoster\}/);
  assert.match(page, /heroStats\.map/);
  assert.match(page, /perks\.map/);
  assert.match(page, /text-\[#e4cba4\]/);
  assert.doesNotMatch(page, /grid scale-\[0\.97\]/);
});

test("academy headline keeps its existing default copy and supports an editable highlighted second line", () => {
  const page = read("src/components/pages/AcademyPageView.tsx") + read("src/lib/academy/page-model.ts");
  const editor = read("src/components/admin/PageHeroManager.tsx");
  assert.match(page, /آکادمی آتلیه رزی/);
  assert.match(page, /یاد بگیر، بساز، بفروش\./);
  assert.match(page, /heroTitleLine2Override/);
  assert.match(page, /hero\.titleLine2Fa/);
  assert.match(editor, /تیتر اصلی/);
});
