# ShutterLab – Hardware und Messstand

Der kompakte Messstand hält den optischen Sensor reproduzierbar am Kameraverschluss. Höhe und Tiefe lassen sich unabhängig voneinander einstellen. Der Ausleger kann um 180° gewendet werden, ohne dass die Sensorplatine herausfällt.

## Dokumentation

- [Stückliste](BOM.md)
- [Elektronik und Verdrahtung](wiring.md)
- [Konstruktions- und Druckdateien](cad/README.md)
- [Fotos](images/README.md)
- [Pico-Firmware und Messablauf](../firmware/README.md)

## Mechanischer Aufbau

Der Aufbau besteht aus einer 3D-gedruckten Bodenplatte, zwei senkrechten Aluminiumführungen, einem höhenverstellbaren Schlitten und einem verschiebbaren Sensorausleger. Die Führungen sitzen beim gebauten Exemplar fest in der Bodenplatte; eine zusätzliche Fixierung war dort nicht erforderlich.

### Montage

1. Bodenplatte, Führungsschlitten und Sensorausleger drucken.
2. Die vorgesehenen M3-Gewindeeinsätze in die gedruckten Teile einbringen und vollständig abkühlen lassen.
3. Die beiden Führungen in die Bodenplatte einsetzen.
4. Führungsschlitten aufsetzen und mit zwei M3×14-Schrauben in der gewünschten Höhe fixieren.
5. Ausleger einschieben und mit einer M3×6-Madenschraube fixieren.
6. Sensorplatine einsetzen und Kabel spannungsfrei führen. Vor dem Wenden des Auslegers auf ausreichende Kabellänge achten.

Die Schrauben vorsichtig anziehen; sie dienen der Fixierung, nicht dem Verformen der gedruckten Teile.

## Messung

Kamera und Lichtquelle ausrichten, Sensor nahe dem optischen Messweg positionieren, ohne Kamerateile zu berühren. Höhe und Tiefe einmal einstellen und anschließend die Messreihe gemäß [Haupt-README](../README.md) aufnehmen.

Der Aufbau ist nicht kalibriert und dient der fotografischen Orientierung.

## Dokumentationsstand

Die mechanische Vorrichtung wurde montiert. Die fünf vorhandenen Konstruktionsdateien sind mit ihren Versionsständen verlinkt, ein Foto des Messstands ist eingebunden und die Anschlussbelegung des Sensors Eckstein SE02004 ist dokumentiert.

Die Zuordnung der Dateirevisionen zum montierten Referenzstand, Material, Druckorientierung und Druckparameter sowie die offenen Angaben der Stückliste und Verdrahtung sind noch zu bestätigen oder zu ergänzen. Die Anschlussbeschriftung auf der Sensorplatine ist gegebenenfalls visuell zu prüfen.
