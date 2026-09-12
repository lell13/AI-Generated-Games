const assert=require('node:assert/strict'),A=require('../data.js'),{cells}=require('./geometry.json');
const xy=([lon,lat])=>[(lon+14)*18,(68-lat)*26];
function inside(pt,r){let yes=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>pt[1])!==(b[1]>pt[1])&&pt[0]<(b[0]-a[0])*(pt[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
function owners(pt){return cells.flatMap((c,i)=>inside(xy(pt),c)?[A.provinces[i]]:[]);}
for(const [label,pt,allowed] of [['Tarifa',[-5.60,36.01],['CAS','GRA']],['Algeciras',[-5.45,36.13],['CAS','GRA']],['Cadiz',[-6.29,36.53],['CAS','GRA']],['Tangier',[-5.80,35.78],['MOR']],['European Constantinople',[28.95,41.02],['BYZ']],['Uskudar (Asia)',[29.04,41.02],['OTT']],['Kadikoy (Asia)',[29.03,40.98],['OTT']]]){const pp=owners(pt);assert.equal(pp.length,1,label+' must belong to exactly one province: '+pp.map(p=>p.name));assert(allowed.includes(pp[0].owner),label+' assigned to '+pp[0].name);console.log('PASS '+label+' -> '+pp[0].name+' ('+pp[0].owner+')');}
assert(cells.every(c=>c.length>=3),'No empty province polygons');
