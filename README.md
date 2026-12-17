# BeBlog ShutterLab

Ein schlankes Desktopwerkzeug zur Messung, Auswertung und Dokumentation der Verschlusszeiten analoger Kameras.

**Ein Werkzeug, kein Ökosystem.**

## Funktionen (geplant)

- Verschlusszeiten mit einem Raspberry Pi Pico optisch messen.
- Einzelmessungen, Mittelwert, Streuung und effektive Verschlusszeit auswerten.
- Belichtungsabweichung in EV berechnen und eine passende Einstellung am Belichtungsmesser empfehlen.
- Kamerabezogene Messreihen lokal speichern und exportieren.

## Technik

- Desktop: Tauri, Svelte, TypeScript und Rust
- Messhardware: Raspberry Pi Pico, Fotodiode, MicroPython und USB-Serial
- Entwicklungsplattform: macOS (Mac mini)

Die zeitkritische Messung erfolgt direkt auf dem Pico, unabhängig von USB und Desktopanwendung.

## Projektstatus

Hardware-Proof-of-Concept erfolgreich. Erste Referenzmessungen mit der Lubitel 166 Universal liegen vor. Die Desktopanwendung befindet sich in Planung.

Der Messaufbau ist nicht kalibriert. Die Ergebnisse dienen der fotografischen Orientierung und sind nicht metrologisch rückführbar.

Keine Cloud, keine Benutzerkonten, keine unnötige Komplexität.

**Wir wollen fotografieren – nicht ausschließlich Kameras vermessen.**
