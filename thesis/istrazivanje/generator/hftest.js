const ExcelJS=require('exceljs');const {HyperFormula}=require('hyperformula');
(async()=>{
const wb=new ExcelJS.Workbook();await wb.xlsx.readFile('sample.xlsx');
const sheets={};
wb.eachSheet(ws=>{const data=[];ws.eachRow({includeEmpty:true},(row,rn)=>{const arr=[];row.eachCell({includeEmpty:true},(c,cn)=>{let v=c.value;if(v&&typeof v==='object'&&'formula' in v)v='='+v.formula;arr[cn-1]=v==null?null:v;});data[rn-1]=arr;});for(let i=0;i<data.length;i++)if(!data[i])data[i]=[];sheets[ws.name]=data;});
const hf=HyperFormula.buildFromSheets(sheets,{licenseKey:'gpl-v3'});
const id=hf.getSheetId('Rezultati');
for(let r=0;r<40;r++){const a=hf.getCellValue({sheet:id,row:r,col:0});const b=hf.getCellValue({sheet:id,row:r,col:1});if(a)console.log(String(r+1).padStart(2),a.padEnd(48),typeof b==='object'&&b?JSON.stringify(b):b);}
// independent check of H1 in JS
const ws=hf.getSheetId('WHO-5');const d=[];for(let r=1;r<=60;r++){const v=hf.getCellValue({sheet:ws,row:r,col:15});if(typeof v==='number')d.push(v);}
const m=d.reduce((a,b)=>a+b,0)/d.length;const sd=Math.sqrt(d.reduce((a,b)=>a+(b-m)**2,0)/(d.length-1));console.log('JS check n',d.length,'mean',m.toFixed(3),'sd',sd.toFixed(3),'t',(m/(sd/Math.sqrt(d.length))).toFixed(3));
const ps=hf.getSheetId('Po sudioniku');console.log('row P01:',JSON.stringify(hf.getSheetValues(ps)[1].slice(0,6)), 'days',hf.getCellValue({sheet:ps,row:1,col:20}),'reg',hf.getCellValue({sheet:ps,row:1,col:21}));
console.log('P35 row:',JSON.stringify(hf.getSheetValues(ps)[35].slice(0,6)));
})();
