import { analyze } from './measurement';
export interface Measurement { id: string; date: string; nominalDenominator: number; samplesUs: number[]; notes: string }
export interface CameraProfile { id: string; name: string; serialNumber: string; notes: string; measurements: Measurement[] }
export interface ProfileStore { schemaVersion: 1; cameras: CameraProfile[] }
export const emptyStore = (): ProfileStore => ({schemaVersion:1,cameras:[]});
export function appendMeasurement(store: ProfileStore, cameraId: string, measurement: Measurement): ProfileStore {
  analyze(measurement.nominalDenominator,measurement.samplesUs);
  if (!store.cameras.some(c=>c.id===cameraId)) throw new Error('Kamera nicht gefunden.');
  return {...store,cameras:store.cameras.map(c=>c.id===cameraId ? {...c,measurements:[...c.measurements,{...measurement,samplesUs:[...measurement.samplesUs]}]} : c)};
}
export function latestBySpeed(camera: CameraProfile): Measurement[] {
  const latest = new Map<number,Measurement>();
  for (const m of camera.measurements) {
    const old=latest.get(m.nominalDenominator);
    if (!old || m.date>=old.date) latest.set(m.nominalDenominator,m);
  }
  return [...latest.values()].sort((a,b)=>a.nominalDenominator-b.nominalDenominator);
}

export function comparableSpeeds(camera: CameraProfile): number[] {
  const counts = new Map<number,number>();
  for (const m of camera.measurements) counts.set(m.nominalDenominator,(counts.get(m.nominalDenominator)??0)+1);
  return [...counts].filter(([,n])=>n>=2).map(([speed])=>speed).sort((a,b)=>a-b);
}
export function measurementsAtSpeed(camera: CameraProfile, nominal: number): Measurement[] {
  return camera.measurements.filter(m=>m.nominalDenominator===nominal).sort((a,b)=>a.date.localeCompare(b.date));
}
export function compareMeasurements(first: Measurement, second: Measurement) {
  if(first.id===second.id || first.nominalDenominator!==second.nominalDenominator) throw new Error('Zwei unterschiedliche Messreihen derselben Verschlusszeit erforderlich.');
  const a=analyze(first.nominalDenominator,first.samplesUs);
  const b=analyze(second.nominalDenominator,second.samplesUs);
  return {a,b,deltaUs:b.meanUs-a.meanUs,deltaEv:b.ev-a.ev,deltaSdUs:b.sdUs-a.sdUs};
}
