# Elektronik und Verdrahtung

## Verifizierter Firmware-Referenzstand

Der Pico liest den analogen Sensor über ADC am GPIO 26 aus. Die Messung erfolgt direkt auf dem Pico; erst danach wird die gemessene Dauer per USB ausgegeben. Der bestehende Messcode und das serielle Protokoll bleiben unverändert.

Siehe [Firmware-Dokumentation](../firmware/README.md) und [Messprogramm](../firmware/Belichtungszeit.py).

## Tatsächliche Beschaltung

Die folgenden Angaben sind am vorhandenen Aufbau zu prüfen und einzutragen:

- Exakte Typbezeichnung und Pinbelegung der Sensorplatine.
- Versorgungsspannung, Masse und Anschluss an GPIO 26.
- Gegebenenfalls Widerstände, deren Werte und weitere Bauteile.
- Verwendete Lichtquelle und deren Versorgung.
- Schaltbild oder eindeutige Anschlusstabelle für den nachgebauten Referenzstand.

Bis diese Angaben bestätigt sind, ist diese Datei **keine vollständige Verdrahtungsanleitung**. Die zulässigen Spannungsgrenzen der Pico-ADC-Eingänge sowie die Polarität und Versorgung des konkret verwendeten Sensors sind bei der Dokumentation und beim Nachbau zu beachten.

## Optischer Messweg

Die Lichtquelle beleuchtet den Sensor durch den Kameraverschluss. Fremdlicht und die Sensorposition beeinflussen das Messergebnis. Die Hysterese der vorhandenen Firmware setzt beim Referenzaufbau voraus, dass die ADC-Werte bei Beleuchtung sinken.

Eine Änderung der Sensorik oder ihrer Beschaltung erfordert eine Überprüfung der Signalpegel und der Messschwellwerte.
