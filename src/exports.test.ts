import {describe,it,expect} from 'vitest';
import {csvExport,markdownExport,pdfExport,exportName} from './exports';
import type {CameraProfile} from './profiles';
const camera:CameraProfile={id:'a',name:'Agfa Isola',serialNumber:'',notes:'',measurements:[
{id:'1',date:'2026-12-17T16:15:00Z',nominalDenominator:100,samplesUs:[14020,14120,14220],notes:'Erster Durchlauf'},
{id:'2',date:'2026-12-17T18:05:00Z',nominalDenominator:100,samplesUs:[13364,13338,13219],notes:'=1+1'},
]};
describe('export',()=>{
 it('keeps all raw values in CSV and neutralizes formulas',()=>{const csv=csvExport(camera);expect(csv).toContain('"14020"');expect(csv).toContain('"13364"');expect(csv).toContain('"\'=1+1"');});
 it('includes latest correction and full history in Markdown',()=>{const md=markdownExport(camera);expect(md).toContain('1/80 s');expect(md).toContain('14020, 14120, 14220');expect(md).toContain('13364, 13338, 13219');});
 it('creates a PDF with the requested physical page size',()=>{const pdf=new TextDecoder().decode(pdfExport(camera));expect(pdf.startsWith('%PDF')).toBe(true);expect(pdf).toMatch(/\/MediaBox \[0 0 240\.94\d* 155\.90\d*\]/);});
 it('sanitizes filenames',()=>expect(exportName({...camera,name:'../Agfa / Isola'},'pdf')).toBe('Agfa-Isola-ShutterLab.pdf'));
});
