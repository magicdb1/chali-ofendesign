#!/bin/bash

# Bildoptimierungs-Script für Chäli Ofendesign
# Konvertiert JPG/PNG zu optimiertem JPG und WebP
# Benötigt: ImageMagick (convert command)

echo "🖼️  Starte Bildoptimierung..."

# Verzeichnis mit Bildern
IMG_DIR="public/img"
QUALITY=85  # Jpeg Qualität (0-100)
WEBP_QUALITY=80  # WebP Qualität

# Zähler
optimized=0
webp_created=0

# Funktion zum Optimieren einzelner Bilder
optimize_image() {
  local file="$1"
  local dir=$(dirname "$file")
  local filename=$(basename "$file")
  local name="${filename%.*}"
  local ext="${filename##*.}"
  
  # Nur JPG/PNG verarbeiten
  if [[ "$ext" != @(jpg|jpeg|png|JPG|JPEG|PNG) ]]; then
    return
  fi
  
  # Optimiertes JPG erstellen (überschreibt Original)
  echo "📦 Komprimiere: $filename"
  convert "$file" -quality $QUALITY -strip -interlace Plane "$file" 2>/dev/null
  ((optimized++))
  
  # WebP Version erstellen mit ImageMagick (convert statt cwebp)
  webp_file="$dir/${name}.webp"
  if [ ! -f "$webp_file" ]; then
    echo "   🅦 → WebP: ${name}.webp"
    convert "$file" -quality $WEBP_QUALITY -strip "$webp_file" 2>/dev/null
    ((webp_created++))
  fi
}

# Rekursiv alle Bilder verarbeiten
find "$IMG_DIR" -type f \( -iname "*.jpg" -o -iname "*.jpeg" -o -iname "*.png" \) | while read file; do
  optimize_image "$file"
done

echo ""
echo "✅ Bildoptimierung abgeschlossen!"
echo "   📦 Komprimiert: $optimized Bilder"
echo "   🅦 WebP erstellt: $webp_created Dateien"
echo ""
echo "📍 Nächster Schritt:"
echo "   node convert-html-webp.js"
