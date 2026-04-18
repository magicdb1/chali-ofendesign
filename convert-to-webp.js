#!/usr/bin/env node
/**
 * HTML-Bilder zu WebP + <picture> Element konvertieren
 * Sucht alle <img>-Tags und konvertiert sie zu <picture>-Tags
 * Behält loading="lazy" und andere Attribute bei
 */

const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Nur für NPM-Script nutzbar - alternativ: npm install glob

const HTML_FILES = [
  'index.html',
  'speicheröfenKachelöfen.html',
  'cheminée.html',
  'kleinspeicherofen.html',
  'backofen-feuerstelle.html',
  'kochherd-speicherherd.html',
];

function getWebpPath(jpgPath) {
  // Konvertiere .jpg/.jpeg/.png zu .webp
  return jpgPath.replace(/\.(jpg|jpeg|png|JPG|JPEG|PNG)$/i, '.webp');
}

function createPictureTag(imgTag) {
  // Parse img-Attributs
  const srcMatch = imgTag.match(/src=["']([^"']+)["']/);
  const altMatch = imgTag.match(/alt=["']([^"']*?)["']/);
  const classMatch = imgTag.match(/class=["']([^"']*)["']/);
  const loadingMatch = imgTag.match(/loading=["']([^"']+)["']/);
  const otherMatch = imgTag.match(/([^]*?)(?:src=|\s+$)/);
  
  if (!srcMatch) return imgTag; // Kein src, überspringen

  const src = srcMatch[1];
  const alt = altMatch ? altMatch[1] : 'Bild';
  const cls = classMatch ? `class="${classMatch[1]}"` : '';
  const loading = loadingMatch ? `loading="${loadingMatch[1]}"` : '';
  
  // Überspringe externe URLs (http://, https://)
  if (src.startsWith('http://') || src.startsWith('https://')) {
    return imgTag;
  }

  const webpSrc = getWebpPath(src);
  
  // Erstelle neues picture-Tag
  const pictureTag = `<picture${cls ? '' : ''}>
            <source srcset="${webpSrc}" type="image/webp" />
            <img src="${src}" alt="${alt}" ${loading}/>
          </picture>`;

  return pictureTag;
}

function processFile(filePath) {
  console.log(`📄 Verarbeite: ${filePath}`);
  
  try {
    let content = fs.readFileSync(filePath, 'utf-8');
    let originalContent = content;
    let count = 0;

    // Finde alle <img>-Tags (die nicht bereits in <picture> sind)
    // Regex für einzelne img-Tags, die nicht in picture-Tags sind
    const imgRegex = /<(?!picture)(?!source)(?!\/picture>)(?!\/source>)img\s+(?:[^>]*?)src=["']([^"']+)["'][^>]*>/gi;
    
    content = content.replace(/<img\s+(?![^>]*srcset)[^>]*src=["']([^"']+)["'][^>]*>/gi, (match) => {
      // Überspringe wenn bereits in picture-Tag
      if (match.includes('srcset')) return match;
      
      count++;
      return createPictureTag(match);
    });

    if (count > 0) {
      fs.writeFileSync(filePath, content, 'utf-8');
      console.log(`   ✅ ${count} Bilder konvertiert\n`);
      return true;
    } else {
      console.log(`   ℹ️  Keine Bilder zum Konvertieren\n`);
      return false;
    }
  } catch (err) {
    console.error(`❌ Fehler bei ${filePath}: ${err.message}`);
    return false;
  }
}

function main() {
  console.log('🖼️  Starte HTML-zu-WebP Konvertierung\n');
  
  let processed = 0;
  let modified = 0;

  for (const file of HTML_FILES) {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
      if (processFile(filePath)) {
        modified++;
      }
      processed++;
    } else {
      console.log(`⏭️  Übersprungen: ${file} (nicht gefunden)\n`);
    }
  }

  console.log('─'.repeat(50));
  console.log(`✅ Abgeschlossen!`);
  console.log(`   Verarbeitet: ${processed} Dateien`);
  console.log(`   Modifiziert: ${modified} Dateien`);
  console.log('─'.repeat(50));
}

main();
