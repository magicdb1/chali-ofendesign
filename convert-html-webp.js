#!/usr/bin/env node
/**
 * Einfache HTML-Bilder zu WebP Konvertierung
 * Keine externen Dependencies nötig - reines Node.js
 */

const fs = require('fs');
const path = require('path');

const HTML_FILES = [
  'speicheröfenKachelöfen.html',
  'cheminée.html',
  'kleinspeicherofen.html',
  'backofen-feuerstelle.html',
  'kochherd-speicherherd.html',
];

function processFile(filePath) {
  console.log(`📄 ${filePath}`);
  
  try {
    let content = fs.readFileSync(filePath, 'utf-8');
    let count = 0;

    // Gleichmäßige Regex - findet einfache img-Tags mit src
    // Ersetzt: <img src="..." alt="..." /> 
    // Mit:     <picture><source srcset="...webp" type="image/webp" /><img src="..." alt="..." /></picture>
    
    content = content.replace(
      /<img\s+([^>]*?)src=["']([^"']+\.(?:jpg|jpeg|png|JPG|JPEG|PNG))["']([^>]*?)>/gi,
      (match, beforeSrc, imagePath, afterSrc) => {
        // Überspringe externe URLs
        if (imagePath.startsWith('http')) return match;
        
        // Overspringe wenn bereits picture-Tag vorhanden
        if (match.includes('srcset')) return match;

        const webpPath = imagePath.replace(/\.(jpg|jpeg|png|JPG|JPEG|PNG)$/i, '.webp');
        const altMatch = (beforeSrc + ' ' + afterSrc).match(/alt=["']([^"']*?)["']/);
        const alt = altMatch ? altMatch[1] : 'Produktbild';
        
        count++;
        
        return `<picture>
            <source srcset="${webpPath}" type="image/webp" />
            <img ${beforeSrc}src="${imagePath}"${afterSrc}/>
          </picture>`;
      }
    );

    if (count > 0) {
      fs.writeFileSync(filePath, content, 'utf-8');
      console.log(`   ✅ ${count} Bilder konvertiert\n`);
      return count;
    } else {
      console.log(`   ℹ️  Keine Bilder konvertiert\n`);
      return 0;
    }
  } catch (err) {
    console.error(`   ❌ Fehler: ${err.message}\n`);
    return 0;
  }
}

function main() {
  console.log('═══════════════════════════════════════════\n');
  console.log('🖼️  HTML-zu-WebP Konvertierung\n');
  console.log('═══════════════════════════════════════════\n');
  
  let totalConverted = 0;

  for (const file of HTML_FILES) {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
      totalConverted += processFile(filePath);
    } else {
      console.log(`⏭️  ${file} (nicht gefunden)\n`);
    }
  }

  console.log('═══════════════════════════════════════════');
  console.log(`✅ Fertig! ${totalConverted} Bilder konvertiert`);
  console.log('═══════════════════════════════════════════\n');
}

main();
