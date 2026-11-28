# Pipe Rush — House Adventure

Το παιχνίδι είναι το `www/index.html` (αυτοτελές HTML). Το Capacitor το πακετάρει ως εφαρμογή Android.

## Πώς βγαίνει το APK

Κάθε push στο `main` τρέχει το GitHub Actions workflow **Build Android APK**. Το APK εμφανίζεται:
- στα **Releases** του repo (`build-N`), για λήψη από το κινητό,
- και ως artifact στο αντίστοιχο run του **Actions**.

Για εγκατάσταση στο Android: άνοιξε το `.apk` και επίτρεψε «εγκατάσταση από άγνωστες πηγές» για τον browser ή τα Αρχεία.

## Δομή

| Αρχείο | Τι είναι |
|---|---|
| `www/index.html` | Το παιχνίδι (από το Drive: Pipe-Rush-House-Adventure.html) |
| `www/android-bridge.js` | Συμπεριφορά μόνο για Android: κουμπί Back, παύση ήχου στο παρασκήνιο |
| `capacitor.config.json` | Όνομα και αναγνωριστικό εφαρμογής (`gr.sphereweb.piperush`) |
| `android/` | Το project Android (κάθετη οθόνη, εικονίδιο) |
| `design/` | Πηγαία γραφικά |

## Τοπικό build (προαιρετικό)

Χρειάζεται Node 22, JDK 21 και Android SDK.

```
npm ci
npx cap sync android
cd android && ./gradlew assembleDebug
```
