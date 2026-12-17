from machine import ADC
from time import ticks_us, ticks_diff, sleep_ms

adc = ADC(26)

HELL = 30000
DUNKEL = 36000

print("Northern Lines Shutter Tester V0.2")
print("Ready.")

while True:
    while adc.read_u16() < DUNKEL:
        sleep_ms(1)

    while adc.read_u16() > HELL:
        pass

    start = ticks_us()

    while adc.read_u16() < DUNKEL:
        pass

    dauer = ticks_diff(ticks_us(), start)

    if dauer > 0:
        print("Impuls: {} us | {:.3f} ms | 1/{:.1f} s".format(
            dauer,
            dauer / 1000,
            1000000 / dauer
        ))

    sleep_ms(100)
