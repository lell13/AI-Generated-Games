const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),A=require('../data.js');
const geo=JSON.parse(fs.readFileSync(path.join(__dirname,'land-50m.geojson'),'utf8'));
const project=([x,y])=>[(x+14)*18,(68-y)*26];
const rings=geo.features.flatMap(f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates).map(p=>p[0]);
function inRing(pt,r){let yes=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>pt[1])!==(b[1]>pt[1])&&pt[0]<(b[0]-a[0])*(pt[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
const onLand=p=>rings.some(r=>inRing(p,r));
const pts=A.provinces.map(p=>project([p.lon,p.lat]));
function clip(poly,a,b){const n=[b[0]-a[0],b[1]-a[1]],c=(b[0]*b[0]+b[1]*b[1]-a[0]*a[0]-a[1]*a[1])/2;
const val=p=>p[0]*n[0]+p[1]*n[1]-c,out=[];for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],v=val(p),w=val(q);if(v<=0)out.push(p);if((v<=0)!==(w<=0)){const t=v/(v-w);out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}return out;}
// A coastline clip alone does not stop a nearest-city cell from claiming the
// opposite shore. Geographic masks are independent of political ownership.
const african=new Set(['Tangier','Fez','Marrakesh','Tlemcen','Algiers','Tunis','Tripoli','Alexandria','Cairo']);
const iberian=new Set(['Lisbon','Porto','Algarve','Galicia','León','Toledo','Burgos','Andalusia','Granada','Valencia','Barcelona','Zaragoza','Navarre','Mallorca']);
const thracian=new Set(['Constantinople','Edirne']);
const asian=new Set(['Smyrna','Bursa','Ankara','Konya','Sivas','Trebizond','Tbilisi','Aleppo','Damascus']);
const africaMask=[[-14,28],[34,28],[34,32],[30,33],[20,33],[12,38],[-1,37],[-5.4,35.96],[-14,35.96]];
const northMask=[[-14,68],[-14,35.96],[-5.4,35.96],[-1,37],[12,38],[20,33],[30,33],[34,32],[34,28],[48,28],[48,68]];
// Dardanelles -> Sea of Marmara -> Bosporus. A narrow gap remains water even
// where the low-resolution source coastline joins the two shores.
const europeMask=[[-14,28],[25.6,28],[25.6,39],[26.12,40.02],[26.60,40.42],[28.96,40.98],[29.04,41.23],[30,42],[48,43.5],[48,68],[-14,68]];
const asiaMask=[[25.63,28],[48,28],[48,43.47],[30.03,41.98],[29.07,41.23],[28.99,40.96],[26.63,40.39],[26.15,40],[25.63,39]];
const cells=pts.map((p,i)=>{const n=A.provinces[i].name;let poly=(african.has(n)?africaMask:iberian.has(n)?northMask:thracian.has(n)?europeMask:asian.has(n)?asiaMask:[[-14,68],[48,68],[48,28],[-14,28]]).map(project);
 pts.forEach((q,j)=>{const m=A.provinces[j].name;const otherShore=(african.has(n)&&iberian.has(m))||(iberian.has(n)&&african.has(m))||(thracian.has(n)&&asian.has(m))||(asian.has(n)&&thracian.has(m));if(i!==j&&!otherShore)poly=clip(poly,p,q)});return poly;});
const adj=pts.map(()=>[]);
for(let i=0;i<cells.length;i++)for(let j=i+1;j<cells.length;j++){
 const common=cells[i].filter(a=>cells[j].some(b=>Math.hypot(a[0]-b[0],a[1]-b[1])<.01));
 if(common.length>=2){const a=A.provinces[i],b=A.provinces[j];const dry=[.25,.5,.75].every(t=>onLand([a.lon+(b.lon-a.lon)*t,a.lat+(b.lat-a.lat)*t]));if(dry){adj[i].push(j);adj[j].push(i);}}
}
const straits=[['London','Calais'],['Copenhagen','Scania'],['Copenhagen','Jutland'],['Stockholm','Finland'],['Calabria','Catania'],['Palermo','Catania'],['Corsica','Genoa'],['Corsica','Sardinia'],['Mallorca','Valencia'],['Rhodes','Smyrna'],['Crete','Morea'],['Cyprus','Aleppo'],['Constantinople','Bursa'],['Constantinople','Edirne'],['Kaffa','Crimea'],['Venice','Verona']];
const sea=[];for(const [an,bn] of straits){const a=A.provinces.findIndex(p=>p.name===an),b=A.provinces.findIndex(p=>p.name===bn);if(!adj[a].includes(b)){adj[a].push(b);adj[b].push(a);sea.push([a,b]);}}
// Geographic simplification can isolate a coastal seed; connect it to its closest inland neighbour.
for(let i=0;i<adj.length;i++)if(!adj[i].length){let best=-1,d=Infinity;for(let j=0;j<pts.length;j++)if(i!==j){const dist=Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1]);if(dist<d){best=j;d=dist;}}adj[i].push(best);adj[best].push(i);sea.push([i,best]);}
const localRings=rings.map(r=>{let p=r.map(project);for(const [a,b] of [[[1,0],[-1,0]],[[1115,0],[1117,0]],[[0,1],[0,-1]],[[0,1039],[0,1041]]])p=clip(p,a,b);return p;}).filter(p=>p.length>=3);
const land=localRings.map(r=>'M'+r.map(p=>p.map(n=>n.toFixed(2)).join(',')).join('L')+'Z').join('');
const map={land,cells:cells.map(c=>c.map(p=>p.map(n=>+n.toFixed(2)))),pts,adj,sea};
fs.writeFileSync(path.join(root,'map-data.js'),'const GEOGRAPHY = '+JSON.stringify(map)+';\n');
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
html=html.replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+fs.readFileSync(path.join(root,'style.css'),'utf8')+'</style>');
for(const f of ['data.js','map-data.js','engine.js','ui.js'])html=html.replace(`<script src="${f}"></script>`,()=>'<script>'+fs.readFileSync(path.join(root,f),'utf8').replaceAll('</script','<\\/script')+'</script>');
fs.writeFileSync(path.join(root,'..','Crown & Provinces v0.2.html'),html);
console.log(`Built standalone game: ${A.provinces.length} provinces; ${A.nations.length} states; ${(Buffer.byteLength(html)/1024).toFixed(0)} KB`);
fs.writeFileSync(path.join(root,'tools','adjacency.json'),JSON.stringify(adj));
fs.writeFileSync(path.join(root,'tools','geometry.json'),JSON.stringify({cells:map.cells,pts}));
