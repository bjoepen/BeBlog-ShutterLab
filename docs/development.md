# Entwicklung

Messansicht mit Simulation oder Pico/USB. Simulierte Messwerte werden nicht gespeichert.

```sh
pnpm install
pnpm check
pnpm test
pnpm build
pnpm tauri dev
```

Für die native Anwendung sind Rust und die macOS Command Line Tools erforderlich. Lockfiles nach der ersten lokalen Installation einchecken.

Kameraprofile und datierte Messreihen werden als lesbare JSON-Datei im Tauri-App-Datenverzeichnis gespeichert (macOS: ~/Library/Application Support/de.beblog.shutterlab/profiles.json). Alte Messreihen bleiben erhalten. Die Datei enthält Rohwerte in Mikrosekunden; Auswertungen werden neu berechnet. Zum Sichern die Datei bei geschlossener Anwendung kopieren. Unter der Messhistorie lassen sich zwei gespeicherte Messreihen derselben Kamera und Verschlusszeit vergleichen. Differenzen werden als B minus A angegeben. Der PDF-Export erzeugt eine Korrekturkarte im Format 85 × 55 mm mit den letzten Werten je Verschlusszeit (bei mehr als fünf Zeiten mehrere Karten). Beim Druck tatsächliche Größe / 100 % auswählen. CSV (UTF-8, Semikolon, Dezimalpunkt) und Markdown enthalten die vollständige Messhistorie. Alle Exporte werden über einen nativen Speicherdialog abgelegt. Die ursprüngliche Firmware bleibt unverändert.
