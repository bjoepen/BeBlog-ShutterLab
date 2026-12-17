import { describe, it, expect } from 'vitest';
import { analyze } from './measurement';
describe('measurement', () => {
  it.each([[60,20936,50],[125,11944,80],[250,7560,125]])('recommends meter speed for 1/%i', (nominal, duration, recommendation) => {
    const r = analyze(nominal,[duration-100,duration,duration+100]);
    expect(r.meanUs).toBe(duration);
    expect(r.sdUs).toBe(100);
    expect(r.recommended).toBe(recommendation);
    expect(r.ev).toBeCloseTo(Math.log2(nominal*duration/1e6));
    expect(r.residualEv).toBeCloseTo(Math.log2(recommendation*duration/1e6));
  });
  it('handles exact exposures', () => { const r=analyze(125,[8000,8000,8000]); expect(r.ev).toBe(0); expect(r.sdUs).toBe(0); });
  it('rejects invalid measurements', () => { expect(()=>analyze(125,[0,1,2])).toThrow(); expect(()=>analyze(125,[1,2])).toThrow(); });
});
