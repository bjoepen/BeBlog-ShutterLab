# BeBlog ShutterLab

Ein schlankes Desktopwerkzeug zur Messung, Auswertung und Dokumentation der Verschlusszeiten analoger Kameras.

**Ein Werkzeug, kein Ökosystem.**

## Version 0.1.0

- Optische Verschlusszeitenmessung mit Raspberry Pi Pico über USB.
- Drei Einzelmessungen pro Messreihe, Statistik und Belichtungsabweichung in EV.
- Empfehlung einer passenden Verschlusszeit am Belichtungsmesser einschließlich Restabweichung.
- Historische und individuell eingebbare Verschlusszeiten.
- Lokale JSON-Kameraprofile mit datierten Messreihen und historischem Vergleich.
- PDF-Korrekturkarten (85 × 55 mm), CSV- und Markdown-Export.
- Simulationsmodus ohne Speicherung fiktiver Messwerte.

## Hardware und Messstand

Für die optische Messung steht ein kompakter, manuell verstellbarer Prüfstand mit 3D-gedruckten Bauteilen zur Verfügung. Der Sensor lässt sich in Höhe und Tiefe positionieren, der Ausleger bei Bedarf um 180° drehen.

![Montierter ShutterLab-Messstand](hardware/images/IMG_2375.jpeg)

Die [Hardwaredokumentation](hardware/README.md) ergänzt die bestehende [Firmware-Dokumentation](firmware/README.md) um den mechanischen Aufbau, die Stückliste und die Verdrahtung.

## Installation und Bedienung

Die primäre Zielplattform ist macOS auf Apple Silicon. Die DMG wird lokal aus dem Repository gebaut; siehe [Entwicklung und Release](docs/development.md). Die Anwendung aus der DMG in den Programme-Ordner ziehen.

1. Das [Messprogramm](firmware/Belichtungszeit.py) als `main.py` auf einem Pico mit MicroPython speichern. Den [Messaufbau](firmware/README.md) beachten.
2. ShutterLab öffnen, Pico / USB auswählen und die serielle Schnittstelle verbinden.
3. Optional ein Kameraprofil anlegen oder auswählen.
4. Nominelle Verschlusszeit auswählen und die Messreihe starten.
5. Kameraverschluss dreimal auslösen. ShutterLab wertet automatisch aus.
6. Reale Messreihe bei Bedarf im Kameraprofil speichern.
7. Messhistorie vergleichen oder die Korrekturkarte bzw. das Messprotokoll exportieren.

PDF-Korrekturkarten bei 100 % / tatsächlicher Größe drucken.

## Technik und Daten

Tauri, Svelte, TypeScript und Rust; Raspberry Pi Pico, Fotodiode und MicroPython. Die zeitkritische Messung erfolgt direkt auf dem Pico, unabhängig von USB und Desktopanwendung.

Kameraprofile liegen lokal unter `~/Library/Application Support/de.beblog.shutterlab/profiles.json`. Zum Sichern diese Datei bei geschlossener Anwendung kopieren.

Der Messaufbau ist nicht kalibriert. Die Ergebnisse dienen der fotografischen Orientierung und sind nicht metrologisch rückführbar. Die Empfehlungen verwenden angenommene Drittelstufen des Belichtungsmessers.

Keine Cloud, keine Benutzerkonten, keine unnötige Komplexität.

**Wir wollen fotografieren – nicht ausschließlich Kameras vermessen.**
