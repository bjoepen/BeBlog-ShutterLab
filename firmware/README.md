# Firmware

## Referenzstand

`Belichtungszeit.py` ist das unveränderte MicroPython-Programm des funktionierenden Hardware-PoC (Northern Lines Shutter Tester V0.2).

## Messaufbau

- Raspberry Pi Pico mit MicroPython
- Fotodiode und Messschaltung am ADC-Eingang GPIO 26
- Lichtquelle und Kameraverschluss im optischen Messweg
- USB-Verbindung zur seriellen Ausgabe

Die [Hardwaredokumentation](../hardware/README.md) beschreibt den mechanischen Aufbau und die [Anschlussbelegung des Sensors Eckstein SE02004](../hardware/wiring.md). Offene Angaben und Prüfungen sind dort aufgeführt.

## Messablauf

1. Auf Dunkelheit warten (ADC >= 36000).
2. Auf Lichteinfall warten (ADC <= 30000).
3. Startzeit mit `ticks_us()` erfassen.
4. Bei erneuter Dunkelheit (ADC >= 36000) die Dauer mit `ticks_diff()` bestimmen.
5. Positive Messdauer seriell ausgeben.
6. Nach 100 ms erneut auf eine Auslösung warten.

Die beiden ADC-Schwellwerte bilden eine Hysterese. Die Zeitmessung erfolgt auf dem Pico; die USB-Ausgabe erfolgt erst danach.

## Verwendung

Für den eigenständigen Betrieb mit ShutterLab das Programm mit Thonny als `main.py` auf dem Pico speichern. Thonny schließen, den Pico vom USB trennen und erneut anschließen. MicroPython startet das Messprogramm automatisch. In ShutterLab den Betriebsmodus Pico / USB wählen und die passende serielle Schnittstelle verbinden. Die Firmware sendet die Messwerte ohne weitere Befehle.

Beispielausgabe (illustrativ):

```text
Northern Lines Shutter Tester V0.2
Ready.
Impuls: 11944 us | 11.944 ms | 1/83.7 s
```

## Grenzen

Die Zeitbasis beträgt eine Mikrosekunde. Die tatsächliche Messgenauigkeit hängt unter anderem von ADC-Abfrage, Programmlaufzeit, Sensorik und Schwellwerten ab. Der Aufbau ist nicht kalibriert.

ShutterLab 0.1.0 verwendet dieses bestehende zeilenbasierte Ausgabeformat und übernimmt den ganzzahligen Mikrosekundenwert. Die USB-Schnittstelle wird mit 115200 Baud geöffnet. Dieser Firmware-Referenzstand bleibt unverändert.
