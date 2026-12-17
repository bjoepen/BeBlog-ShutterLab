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


## Release 0.1.0 (macOS, Apple Silicon)

Vor dem Build die endgültigen Icons (einschließlich `src-tauri/icons/icon.icns` und `icon.png`) sowie die aktualisierten Lockfiles und pnpm-Buildfreigaben ins Repository übernehmen. Icons lassen sich bei Bedarf mit `pnpm tauri icon /Pfad/zum/Icon.png` erzeugen.

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm build
pnpm tauri build --bundles dmg
```

Der native Build auf einem Apple-Silicon-Mac erzeugt die DMG unter `src-tauri/target/release/bundle/dmg/` (bei abweichendem Cargo-Target-Verzeichnis entsprechend dort). Das App-Bundle befindet sich unter `src-tauri/target/release/bundle/macos/`.

Die DMG öffnen, die Anwendung in den Programme-Ordner kopieren und den installierten Build mit Pico und vorhandenen Kameraprofilen testen. Je einen Export erzeugen und prüfen. Erst nach erfolgreicher Abnahme den Release-Commit mit `v0.1.0` taggen.

Es ist keine Developer-ID-Signierung oder Apple-Notarisierung eingerichtet. Der lokale Build dient zunächst der eigenen Nutzung; eine Weitergabe an Dritte kann zusätzliche Signierungs- und Notarisierungsschritte erfordern. Keine globalen Gatekeeper-Einstellungen ändern.
