import { existsSync, readFileSync, statSync } from "node:fs";

const failures = [];
const html = readFileSync("index.html", "utf8");
const resumeHref = 'href="./media/Srinivas_Vijayakumar_resume.pdf"';
const resumeCount = html.split(resumeHref).length - 1;

if (resumeCount < 2) {
  failures.push(
    `expected both resume links to point at media/Srinivas_Vijayakumar_resume.pdf, found ${resumeCount}`,
  );
}
if (html.includes('href="./media/Srinivas_Vijayakumar_CV.pdf"')) {
  failures.push("an old CV link is still present in index.html");
}

const size = statSync("index.html").size;
if (size < 50_000) {
  failures.push(`index.html looks truncated (${size} bytes, expected ~72 KB)`);
}
for (const marker of ["Television Dust", "Broadway Addicts", "atvdru@gmail.com"]) {
  if (!html.includes(marker)) {
    failures.push(`index.html lost original content: "${marker}"`);
  }
}

const pdf = "media/Srinivas_Vijayakumar_resume.pdf";
if (!existsSync(pdf)) {
  failures.push(`${pdf} is missing`);
} else {
  if (statSync(pdf).size === 0) failures.push(`${pdf} is empty`);
  const magic = readFileSync(pdf).subarray(0, 5).toString("latin1");
  if (magic !== "%PDF-") failures.push(`${pdf} is not a PDF`);
}

if (failures.length > 0) {
  for (const failure of failures) console.error(`FAIL: ${failure}`);
  process.exit(1);
}
console.log("verify: ok");
