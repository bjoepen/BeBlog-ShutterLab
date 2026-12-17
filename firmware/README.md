# Firmware

## Referenzstand

`Belichtungszeit.py` ist das unveränderte MicroPython-Programm des funktionierenden Hardware-PoC (Northern Lines Shutter Tester V0.2).

## Messaufbau

- Raspberry Pi Pico mit MicroPython
- Fotodiode und Messschaltung am ADC-Eingang GPIO 26
- Lichtquelle und Kameraverschluss im optischen Messweg
- USB-Verbindung zur seriellen Ausgabe

Die genaue Beschaltung und mechanische Anordnung sind noch zu dokumentieren.

## Messablauf

1. Auf Dunkelheit warten (ADC >= 36000).
2. Auf Lichteinfall warten (ADC <= 30000).
3. Startzeit mit `ticks_us()` erfassen.
4. Bei erneuter Dunkelheit (ADC >= 36000) die Dauer mit `ticks_diff()` bestimmen.
5. Positive Messdauer seriell ausgeben.
6. Nach 100 ms erneut auf eine Auslösung warten.

Die beiden ADC-Schwellwerte bilden eine Hysterese. Die Zeitmessung erfolgt auf dem Pico; die USB-Ausgabe erfolgt erst danach.

## Verwendung

Das Programm auf einem Pico mit MicroPython ausführen, beispielsweise über die REPL bzw. einen MicroPython-Editor. Die serielle Ausgabe beobachten und den Kameraverschluss auslösen.

Beispielausgabe (illustrativ):

```text
Northern Lines Shutter Tester V0.2
Ready.
Impuls: 11944 us | 11.944 ms | 1/83.7 s
```

## Grenzen

Die Zeitbasis beträgt eine Mikrosekunde. Die tatsächliche Messgenauigkeit hängt unter anderem von ADC-Abfrage, Programmlaufzeit, Sensorik und Schwellwerten ab. Der Aufbau ist nicht kalibriert.

Das spätere Kommunikationsprotokoll der Desktopanwendung ist noch nicht festgelegt. Dieser Referenzstand bleibt zunächst unverändert.
