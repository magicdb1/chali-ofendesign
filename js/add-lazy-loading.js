const fs = require('fs');
const path = require('path');

const htmlFiles = [
  'backofen-feuerstelle.html',
  'cheminée.html',
  'datenschutz.html',
  'impressum.html',
  'index.html',
  'kleinspeicherofen.html',
  'kochherd-speicherherd.html',
  'speicheröfenKachelöfen.html'
];

const dir = '/home/magicdb/Work/Programming/Chäli Ofendesign';

htmlFiles.forEach(file => {
  const filePath = path.join(dir, file);
  
  let content = fs.readFileSync(filePath, 'utf8');
  let count = 0;
  
  // Ersetze alle <img ...src="..." ohne loading="lazy"
  content = content.replace(
    /<img\s+([^>]*?)src="([^"]+)"([^>]*?)\/>/g,
    (match) => {
      // Ignoriere wenn bereits loading vorhanden, oder lightboxImage
      if (match.includes('loading=') || match.includes('lightboxImage') || match.includes('id="lightboxImage"')) {
        return match;
      }
      count++;
      // Füge loading="lazy" hinzu vor dem />
      return match.replace('/>', 'loading="lazy" />');
    }
  );
  
  if (count > 0) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ ${file}: ${count} Bilder mit lazy loading aktualisiert`);
  } else {
    console.log(`✓ ${file}: Bereits komplett`);
  }
});

console.log('\n🎉 Alle Bilder mit Lazy Loading versehen!');
