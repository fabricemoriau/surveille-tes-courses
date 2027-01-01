# Scan Tes Courses — Application de Suivi & Comparaison des Courses

**Scan Tes Courses** est une application moderne et intelligente conçue pour suivre vos stocks domestiques, analyser vos tickets de caisse par OCR (IA Gemini), comparer les prix en direct des supermarchés français en Euros (€) et optimiser votre budget courses.

---

## ⚡ Fonctionnalités Clés

- 📊 **Tableau de Bord & Ticker Live** : Suivez la valeur de votre stock domestique, le budget mensuel/annuel en Euros (€) et les variations de prix en direct par enseigne (E.Leclerc, Carrefour, Intermarché, Auchan, Lidl).
- 📷 **Scan OCR de Tickets par IA (Gemini)** : Photographiez votre ticket de caisse et laissez l'IA extraire automatiquement les articles, prix unitaires et catégories.
- 🔍 **Lecteur de Codes-Barres EAN** : Scanner avec bip sonore et vibreur, relié à l'API mondiale Open Food Facts.
- 🥖 **Garde-Manger & Diagnostic IA** : Suggestions automatiques de réapprovisionnement, alertes anti-gaspillage et recettes adaptées par régime.
- 📱 **PWA & APK Android Natif (Capacitor)** : Expérience réactive utilisable directement sur navigateur ou installée en APK sur smartphone.

---

## 🛠️ Stack Technique

- **Frontend** : React 19, TypeScript 5.8, Tailwind CSS v4, Motion, Lucide Icons
- **PWA & Build** : Vite 6, Vite PWA, Workbox
- **Natif Android** : Capacitor 8, Gradle 8.14, Java 21 / Android SDK
- **IA & OCR** : Google Gemini 2.5 Vision API

---

## 🚀 Installation & Build

```bash
# Installation des dépendances
npm install

# Lancement en développement
npm run dev

# Build de production
npm run build

# Préparation et compilation de l'APK Android
npm run apk:prepare
cd android && ./gradlew assembleDebug
```
