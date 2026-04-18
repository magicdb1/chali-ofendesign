const fs = require('fs');
const path = require('path');

// Produktseiten die aktualisiert werden sollen
const productPages = [
  'speicheröfenKachelöfen.html',
  'cheminée.html',
  'kleinspeicherofen.html',
  'backofen-feuerstelle.html',
  'kochherd-speicherherd.html'
];

const dir = '/home/magicdb/Work/Programming/Chäli Ofendesign';

productPages.forEach(page => {
  const filePath = path.join(dir, page);
  
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Ersetze alle img-Tags in Galerien mit gallery-image Klasse und loading lazy
  content = content.replace(
    /<img\s+([^>]*?)src="([^"]+)"([^>]*?)alt="([^"]+)"([^>]*?)\/>\s*(?=\s*<img|\s*<\/div>)/g,
    (match, before, src, middle, alt) => {
      // Überprüfe, ob bereits gallery-image Klasse vorhanden ist
      if (match.includes('gallery-image')) {
        return match;
      }
      // Füge gallery-image Klasse und loading="lazy" hinzu
      return `<img\n          ${before}src="${src}"${middle}alt="${alt}"\n          class="gallery-image"\n          loading="lazy"\n        />`;
    }
  );
  
  // Speichere die Datei
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`✅ Updated: ${page}`);
});

console.log('\n🎉 Alle Produktseiten aktualisiert!');
