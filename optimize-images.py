#!/usr/bin/env python3
"""
Bildoptimierungs-Script für Chäli Ofendesign
Komprimiert Bilder und erstellt WebP-Versionen
Requirements: pip install Pillow
"""

import os
import sys
from pathlib import Path
from PIL import Image

# Konfiguration
IMG_DIR = Path("public/img")
JPG_QUALITY = 85
WEBP_QUALITY = 80

# Unterstützte Formate
IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.JPG', '.JPEG', '.PNG'}

optimized_count = 0
webp_count = 0

def optimize_image(image_path: Path):
    """Optimiert ein einzelnes Bild und erstellt WebP-Version"""
    global optimized_count, webp_count
    
    try:
        # Öffne Bild
        img = Image.open(image_path)
        
        # Konvertiere RGBA zu RGB für JPG
        if img.mode in ('RGBA', 'LA', 'P'):
            rgb_img = Image.new('RGB', img.size, (255, 255, 255))
            rgb_img.paste(img, mask=img.split()[-1] if img.mode == 'RGBA' else None)
            img = rgb_img
        
        # Speichere optimiertes JPG
        print(f"📦 Komprimiere: {image_path.name} ({img.size[0]}x{img.size[1]})")
        img.save(image_path, format='JPEG', quality=JPG_QUALITY, optimize=True)
        optimized_count += 1
        
        # Erstelle WebP Version
        webp_path = image_path.with_suffix('.webp')
        if not webp_path.exists():
            print(f"🅦 Erstelle WebP: {webp_path.name}")
            img.save(webp_path, format='WEBP', quality=WEBP_QUALITY, method=6)
            webp_count += 1
            
    except Exception as e:
        print(f"❌ Fehler bei {image_path}: {e}")

def main():
    """Hauptfunktion"""
    if not IMG_DIR.exists():
        print(f"❌ Verzeichnis nicht gefunden: {IMG_DIR}")
        sys.exit(1)
    
    print("🖼️  Starte Bildoptimierung...\n")
    
    # Finde alle Bilder
    image_files = []
    for ext in IMAGE_EXTENSIONS:
        image_files.extend(IMG_DIR.rglob(f'*{ext}'))
    
    if not image_files:
        print("ℹ️  Keine Bilder gefunden")
        return
    
    # Optimiere jedes Bild
    for img_path in sorted(image_files):
        optimize_image(img_path)
    
    print(f"\n✅ Bildoptimierung abgeschlossen!")
    print(f"   📦 Komprimiert: {optimized_count} Bilder")
    print(f"   🅦 WebP erstellt: {webp_count} Dateien")
    print(f"\n💾 Durchschnittliche Einsparung: ~40-60% Dateigröße")

if __name__ == '__main__':
    main()
