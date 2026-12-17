import { describe,it,expect } from 'vitest';
import { appendMeasurement,latestBySpeed,comparableSpeeds,measurementsAtSpeed,compareMeasurements } from './profiles';
import type { ProfileStore,Measurement } from './profiles';
const initial:ProfileStore={schemaVersion:1,cameras:[{id:'a',name:'4A',serialNumber:'',notes:'',measurements:[]}]};
const m:Measurement={id:'1',date:'2026-12-17T10:00:00Z',nominalDenominator:300,samplesUs:[3593,3636,3610],notes:''};
describe('profiles',()=>{
 it('appends without replacing earlier measurements',()=>{
  const first=appendMeasurement(initial,'a',m);
  const second=appendMeasurement(first,'a',{...m,id:'2',date:'2026-12-18T10:00:00Z'});
  expect(initial.cameras[0].measurements).toHaveLength(0);
  expect(second.cameras[0].measurements).toHaveLength(2);
  expect(latestBySpeed(second.cameras[0]).map(x=>x.id)).toEqual(['2']);
 });
 it('rejects unknown cameras and invalid measurements',()=>{
  expect(()=>appendMeasurement(initial,'b',m)).toThrow();
  expect(()=>appendMeasurement(initial,'a',{...m,samplesUs:[0,1,2]})).toThrow();
 });
});

describe('comparison',()=>{
 const later={...m,id:'2',date:'2026-12-18T10:00:00Z',samplesUs:m.samplesUs.map(v=>v*2)};
 it('only offers speeds with repeated measurements',()=>{
  const camera={...initial.cameras[0],measurements:[later,m,{...m,id:'3',nominalDenominator:125}]};
  expect(comparableSpeeds(camera)).toEqual([300]);
  expect(measurementsAtSpeed(camera,300).map(x=>x.id)).toEqual(['1','2']);
 });
 it('calculates signed B minus A differences',()=>{
  const r=compareMeasurements(m,later);
  expect(r.deltaUs).toBe(3613);
  expect(r.deltaEv).toBeCloseTo(1);
  expect(r.deltaSdUs).toBeCloseTo(r.a.sdUs);
 });
 it('rejects different speeds and identical measurements',()=>{
  expect(()=>compareMeasurements(m,{...later,nominalDenominator:125})).toThrow();
  expect(()=>compareMeasurements(m,m)).toThrow();
 });
});
