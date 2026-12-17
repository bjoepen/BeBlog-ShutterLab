export const cameraSpeeds = [1, 2, 4, 5, 8, 10, 15, 20, 25, 30, 50, 60, 100, 125, 200, 250, 300, 500, 1000, 2000, 4000];
export const meterSpeeds = [1, 1.3, 1.6, 2, 2.5, 3.2, 4, 5, 6, 8, 10, 13, 15, 20, 25, 30, 40, 50, 60, 80, 100, 125, 160, 200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600, 2000, 2500, 3200, 4000];
export function analyze(nominal: number, durationsUs: readonly number[]) {
  if (!Number.isFinite(nominal) || nominal <= 0 || durationsUs.length !== 3 ||
      durationsUs.some(v => !Number.isSafeInteger(v) || v <= 0)) throw new Error('Drei gültige Messwerte erforderlich.');
  const meanUs = durationsUs.reduce((a,b) => a+b, 0) / durationsUs.length;
  const sdUs = Math.sqrt(durationsUs.reduce((a,b) => a+(b-meanUs)**2,0)/(durationsUs.length-1));
  const evAt = (speed: number) => Math.log2(meanUs * speed / 1e6);
  const recommended = meterSpeeds.reduce((a,b) => Math.abs(evAt(b)) < Math.abs(evAt(a)) ? b : a);
  return { meanUs, sdUs, minUs: Math.min(...durationsUs), maxUs: Math.max(...durationsUs),
    effective: 1e6/meanUs, ev: evAt(nominal), recommended, residualEv: evAt(recommended),
    spreadEv: Math.log2(Math.max(...durationsUs)/Math.min(...durationsUs)) };
}
