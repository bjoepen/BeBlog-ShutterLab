# Stückliste

Referenz ist der im Dezember 2026 montierte Messstand. Mengen und Details mit offenem Prüfstatus sind vor Veröffentlichung eines vollständigen Nachbaus zu bestätigen.

## Mechanik

| Menge | Bauteil | Spezifikation / Hinweis |
| --- | --- | --- |
| 1 | Bodenplatte | 3D-Druck |
| 1 | Führungsschlitten | 3D-Druck |
| 1 | Sensorausleger | 3D-Druck, mit Aufnahme für die Sensorplatine |
| 2 | Aluminiumführungen | Ø 5 × 100 mm (Maße am Original bestätigen) |
| offen | Gewindeeinsätze | Ruthex M3; genaue Ausführung und Anzahl bestätigen |
| 2 | Schrauben | M3 × 14 mm, Höhenfixierung |
| 1 | Madenschraube | M3 × 6 mm, Auslegerfixierung |

Material, Druckparameter und finale Dateirevisionen: noch zu ergänzen.

## Elektronik

| Menge | Bauteil | Spezifikation / Hinweis |
| --- | --- | --- |
| 1 | Raspberry Pi Pico | MicroPython |
| 1 | Optischer Sensor Eckstein SE02004 | VCC → Pico 3V3 OUT (Pin 36), GND → Pico GND, A0 / AO → Pico GPIO 26 / ADC0 (Pin 31), D0 / DO bewusst nicht angeschlossen |
| nach Aufbau | Messschaltung und Anschlussleitungen | Tatsächliche Bauteile und Werte ergänzen |
| 1 | Breadboard | Vorhandener Versuchsaufbau |
| 1 | Lichtquelle | Tatsächlich eingesetzte Lichtquelle dokumentieren |
| 1 | USB-Datenkabel | Verbindung zum Rechner |

Die Firmware nutzt ausschließlich den ADC mit softwareseitiger Hysterese (`HELL = 30000`, `DUNKEL = 36000`). Der digitale Schaltausgang des Sensors und dessen einstellbare Schwelle werden nicht verwendet. Die Anschlussbeschriftung auf der Sensorplatine ist gegebenenfalls noch visuell zu bestätigen.

Details siehe [Verdrahtung](wiring.md).
