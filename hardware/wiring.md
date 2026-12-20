# Elektronik und Verdrahtung

## Verifizierter Firmware-Referenzstand

Der Pico liest den Sensor ausschließlich über ADC0 am GPIO 26 aus. Die Messung erfolgt direkt auf dem Pico; erst danach wird die gemessene Dauer per USB ausgegeben. Die Hysterese wird softwareseitig mit den ADC-Schwellwerten `HELL = 30000` und `DUNKEL = 36000` realisiert. Der digitale Schaltausgang des Sensors und dessen einstellbare Schwelle werden nicht verwendet.

Siehe [Firmware-Dokumentation](../firmware/README.md) und [Messprogramm](../firmware/Belichtungszeit.py).

## Tatsächliche Beschaltung

### Sensor Eckstein SE02004

| Sensoranschluss | Raspberry Pi Pico |
| --- | --- |
| VCC | 3V3 OUT (Pin 36) |
| GND | GND |
| A0 / AO | GPIO 26 / ADC0 (Pin 31) |
| D0 / DO | Bewusst nicht angeschlossen |

Die Anschlussbeschriftung auf der Sensorplatine ist gegebenenfalls noch visuell zu bestätigen.

Die folgenden Angaben sind am vorhandenen Aufbau noch zu prüfen und einzutragen:

- Gegebenenfalls Widerstände, deren Werte und weitere Bauteile.
- Verwendete Lichtquelle und deren Versorgung.

Bis diese Angaben bestätigt sind, ist diese Datei **keine vollständige Verdrahtungsanleitung**. Die zulässigen Spannungsgrenzen der Pico-ADC-Eingänge sowie die Polarität und Versorgung des konkret verwendeten Sensors sind bei der Dokumentation und beim Nachbau zu beachten.

## Optischer Messweg

Die Lichtquelle beleuchtet den Sensor durch den Kameraverschluss. Fremdlicht und die Sensorposition beeinflussen das Messergebnis. Die Hysterese der vorhandenen Firmware setzt beim Referenzaufbau voraus, dass die ADC-Werte bei Beleuchtung sinken.

Eine Änderung der Sensorik oder ihrer Beschaltung erfordert eine Überprüfung der Signalpegel und der Messschwellwerte.
