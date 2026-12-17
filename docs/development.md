# Entwicklung

Erster Stand: Messansicht mit expliziter Simulation. Keine Verbindung zum Pico, keine Speicherung von simulierten Daten.

```sh
pnpm install
pnpm check
pnpm test
pnpm build
pnpm tauri dev
```

Für die native Anwendung sind Rust und die macOS Command Line Tools erforderlich. Lockfiles nach der ersten lokalen Installation einchecken.

Als nächstes: serielle Übernahme des bestehenden Pico-Ausgabeformats, anschließend lokale JSON-Kameraprofile mit datierten Messreihen und Export. Die ursprüngliche Firmware bleibt unverändert.
