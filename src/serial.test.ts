import { describe, it, expect } from 'vitest';
import { parseMeasurement } from './serial';
describe('Pico serial protocol', () => {
  it('reads the raw microseconds', () => expect(parseMeasurement('Impuls: 11944 us | 11.944 ms | 1/83.7 s\r')).toBe(11944));
  it.each(['Ready.', 'Northern Lines Shutter Tester V0.2', 'Impuls: 0 us |', 'Impuls: -1 us |', 'Impuls: 1.5 us |', 'Impuls: 999999999999999999 us |', 'Impuls: 123 us'])('ignores %s', line => expect(parseMeasurement(line)).toBeNull());
});
