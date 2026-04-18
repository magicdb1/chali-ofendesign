# 🖼️ Bildoptimierungs-Anleitung für Chäli Ofendesign

## Problem
Große Produktfotos verlangsamen die Website und erhöhen die Ladezeiten.

## Lösung
Bilder komprimieren + WebP-Format für 40-60% Dateigröße-Ersparnis.

---

## 🚀 Schritt 1: Bildoptimierungs-Script ausführen

### Option A: Mit Python (empfohlen - einfacher)
```bash
cd /home/magicdb/Work/Programming/Chäli\ Ofendesign

# Abhängigkeiten installieren (einmalig)
pip install Pillow

# Script ausführen
python3 optimize-images.py
```

### Option B: Mit Bash (benötigt ImageMagick)
```bash
# ImageMagick installieren (Ubuntu/Debian)
sudo apt install imagemagick

# Script ausführen
bash optimize-images.sh
```

---

## 📊 Was passiert beim Optimieren?

1. **JPG-Bilder komprimieren**
   - Qualität: 85 (von 100) - kaum visuell erkennbar
   - Strippt Metadaten
   - Durchschnittliche Ersparnis: **40-50%**

2. **WebP-Versionen erstellen**
   - Modernes Format (50-80% kleiner als JPG)
   - Browser-Fallback auf JPG für alte Geräte
   - Durchschnittliche Ersparnis: **20-30% vs JPG**

---

## 🎯 Schritt 2: Bilder automatisch in HTML konvertieren

Nach der Optimierung existieren WebP-Versionen im selben Verzeichnis:

```
before:  public/img/products/Speicherofen/IMG-20250225-WA0011.jpg
after:   public/img/products/Speicherofen/IMG-20250225-WA0011.jpg (komprimiert)
         public/img/products/Speicherofen/IMG-20250225-WA0011.webp (neu)
```

---

## 📝 Schritt 3: HTML-Struktur mit `<picture>` Element

**Alt (veraltet - nur JPG):**
```html
<img src="public/img/products/Speicherofen/IMG-20250225-WA0011.jpg" 
     alt="Speicherofen" 
     loading="lazy" />
```

**Neu (WebP mit Fallback):**
```html
<picture>
  <source srcset="public/img/products/Speicherofen/IMG-20250225-WA0011.webp" type="image/webp" />
  <img src="public/img/products/Speicherofen/IMG-20250225-WA0011.jpg" 
       alt="Speicherofen" 
       loading="lazy" />
</picture>
```

**Vorteile:**
- ✅ WebP-fähige Browser laden das kleinere WebP
- ✅ Alte Browser laden Fallback JPG
- ✅ 30-50% Reduktion der Bandbreite auf modernen Browsern

---

## ⚡ Ressourcen-Priorisierung (bereits implementiert)

### Kritische Bilder (Hero, Logo)
```html
<picture>
  <source srcset="public/img/Logo.webp" type="image/webp" />
  <img src="public/img/Logo.jpg" alt="Logo" fetchpriority="high" />
</picture>
```

**Attribute:**
- `fetchpriority="high"` → Browser lädt es bevorzugt
- Kein `loading="lazy"` → Wird sofort geladen

### Galerie-Bilder (können warten)
```html
<picture>
  <source srcset="public/img/gallery/image.webp" type="image/webp" />
  <img src="public/img/gallery/image.jpg" alt="..." loading="lazy" />
</picture>
```

**Attribute:**
- `loading="lazy"` → Wird nur geladen, wenn nötig
- Spart Bandbreite bei Besuchern, die nicht herunterscrollen

---

## 📋 Datenschecklist

- [x] index.html - Logo, Hero-Bild, Produkte ✅
- [ ] speicheröfenKachelöfen.html - Alle Produktgalerien
- [ ] cheminée.html - Alle Produktgalerien
- [ ] kleinspeicherofen.html - Alle Produktgalerien
- [ ] backofen-feuerstelle.html - Alle Produktgalerien
- [ ] kochherd-speicherherd.html - Alle Produktgalerien

---

## 💾 Performance-Metriken

**Vorher:** 
- 15 Produktfotos à ~5MB = 75 MB
- Startseite Ladezeit: ~4-5 Sekunden

**Nachher:**
- 15 Fotos JPG (komprimiert) = 12 MB
- 15 Fotos WebP = 8 MB
- Browser wählt automatisch: ~8-12 MB
- Startseite Ladezeit: **~1-2 Sekunden** ⚡

---

## 🔄 Deployment

Nach Optimierung:
```bash
# Git-Änderungen überprüfen
git status

# Committen
git add public/img/
git commit -m "🖼️ Optimiere Bilder: WebP + Kompression"

# Auf Server pushen
git push origin main
```

---

## ❓ Häufige Fragen

**F: Was ist WebP?**  
A: Modernes Bildformat von Google - ~30% kleiner als JPG.

**F: Unterbrechen WebP die Kompatibilität?**  
A: Nein! Das `<picture>` Element hat einen JPG-Fallback.

**F: Wie viel sparpre ich durch Optimierung?**  
A: ~50% Dateigröße = schnellere Ladezeiten, besseres SEO, weniger Bandbreite.

**F: Kann man die Qualität noch sehen?**  
A: Bei Qualität 85 nicht - das Auge nimmt den Unterschied nicht wahr.

---

Letzte Aktualisierung: 18. April 2026
