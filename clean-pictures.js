#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const colors = {
  reset: "\x1b[0m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
};

console.log(
  `\n${colors.blue}🔧 Alle picture-Elemente entfernen${colors.reset}\n`,
);

const dir = "/home/magicdb/Work/Programming/Chäli Ofendesign";
const htmlFiles = fs.readdirSync(dir).filter((f) => f.endsWith(".html"));

let filesModified = 0;

htmlFiles.forEach((file) => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, "utf8");
  const originalContent = content;

  // Entferne alle <picture>...<img>...</picture> Strukturen
  // Behalte nur den <img> Tag
  content = content.replace(
    /<picture>\s*<source\s+srcset="[^"]*\.webp"[^>]*>\s*<img([^>]*?)\/?\s*>\s*<\/picture>/gi,
    (match) => {
      const imgMatch = match.match(/<img([^>]*?)\/?\s*>/);
      if (imgMatch) {
        return `<img${imgMatch[1]} />`;
      }
      return match;
    },
  );

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, "utf8");
    console.log(`${colors.green}✅ ${file}${colors.reset}`);
    filesModified++;
  }
});

console.log(
  `\n${colors.green}✨ ${filesModified} Dateien repariert!${colors.reset}\n`,
);
