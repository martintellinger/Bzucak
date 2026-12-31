// Vyrobí složku obrazky/ (vlajky, obrysy států, obrázky k zaostřování) a obrazky.json se seznamem pro hru.
// Zdroje: flag-icons (MIT), world-atlas / Natural Earth (public domain), Microsoft Fluent Emoji 3D (MIT).
const fs=require('fs'),{geoMercator,geoPath,geoArea,geoCentroid,geoDistance}=require('d3-geo'),topo=require('topojson-client');
const {chromium}=require('playwright');
// kód|číslo|název|skupina|úroveň vlajky|úroveň obrysu (0 = nepoužít)
const Z=`cz|203|Česko|evropa1|1|1
sk|703|Slovensko|evropa1|1|1
pl|616|Polsko|evropa1|1|2
de|276|Německo|evropa1|1|2
at|040|Rakousko|evropa1|1|2
hu|348|Maďarsko|evropa1|2|2
ch|756|Švýcarsko|evropa1|1|3
si|705|Slovinsko|evropa1|2|3
hr|191|Chorvatsko|evropa1|1|1
fr|250|Francie|evropa2|1|1
it|380|Itálie|evropa2|1|1
es|724|Španělsko|evropa2|1|1
pt|620|Portugalsko|evropa2|2|2
gb|826|Velká Británie|evropa2|1|1
ie|372|Irsko|evropa2|2|2
be|056|Belgie|evropa2|2|3
nl|528|Nizozemsko|evropa2|2|2
gr|300|Řecko|evropa2|1|1
no|578|Norsko|sever|2|1
se|752|Švédsko|sever|1|1
fi|246|Finsko|sever|1|2
dk|208|Dánsko|sever|2|2
is|352|Island|sever|2|1
ee|233|Estonsko|sever|3|3
lv|428|Lotyšsko|sever|3|3
lt|440|Litva|sever|3|3
ua|804|Ukrajina|vychod|1|2
ro|642|Rumunsko|vychod|2|3
bg|100|Bulharsko|vychod|2|3
rs|688|Srbsko|vychod|3|3
al|008|Albánie|vychod|2|3
tr|792|Turecko|vychod|1|2
us|840|USA|amerika|1|1
ca|124|Kanada|amerika|1|1
mx|484|Mexiko|amerika|2|1
br|076|Brazílie|amerika|1|1
ar|032|Argentina|amerika|2|2
cl|152|Chile|amerika|2|1
pe|604|Peru|amerika|3|3
co|170|Kolumbie|amerika|3|3
cu|192|Kuba|amerika|2|1
jp|392|Japonsko|asie|1|1
cn|156|Čína|asie|1|2
in|356|Indie|asie|2|1
kr|410|Jižní Korea|asie|2|2
vn|704|Vietnam|asie|2|2
th|764|Thajsko|asie|2|2
mn|496|Mongolsko|asie|3|3
kz|398|Kazachstán|asie|3|2
il|376|Izrael|asie|2|2
sa|682|Saúdská Arábie|asie|2|2
au|036|Austrálie|jih|1|1
nz|554|Nový Zéland|jih|2|1
za|710|Jihoafrická republika|jih|2|2
eg|818|Egypt|jih|2|1
ma|504|Maroko|jih|2|3
ke|404|Keňa|jih|3|3
mg|450|Madagaskar|jih|3|1
ng|566|Nigérie|jih|3|3`.split('\n').map(l=>l.split('|'));
const E={ryšavá:'1f98a Liška,1f42f Tygr,1f981 Lev,1f43b Medvěd,1f435 Opice,1f436 Pes,1f434 Kůň',šedá:'1f418 Slon,1f43a Vlk,1f428 Koala,1f42d Myš,1f98f Nosorožec,1f99b Hroch',černobílá:'1f43c Panda,1f42e Kráva,1f993 Zebra,1f9a1 Jezevec,1f9a8 Skunk,1f427 Tučňák',zelená:'1f438 Žába,1f40a Krokodýl,1f422 Želva,1f40d Had,1f98e Ještěrka,1f995 Dinosaurus',moře:'1f419 Chobotnice,1f99e Humr,1f980 Krab,1f990 Kreveta,1f991 Oliheň,1f42c Delfín,1f433 Velryba,1f988 Žralok',ptáci:'1f989 Sova,1f985 Orel,1f986 Kachna,1f413 Kohout,1f99c Papoušek,1f9a9 Plameňák,1f99a Páv,1f983 Krocan',ovoce:'1f34e Jablko,1f352 Třešně,1f353 Jahoda,1f345 Rajče,1f351 Broskev,1f34a Mandarinka,1f96d Mango',zelenina:'1f951 Avokádo,1f95d Kiwi,1f966 Brokolice,1f952 Okurka,1f350 Hruška,1f349 Meloun',dobroty:'1f355 Pizza,1f354 Hamburger,1f32d Párek v rohlíku,1f32e Taco,1f950 Croissant,1f968 Preclík,1f95e Lívance,1f9c7 Vafle,1f369 Kobliha,1f36a Sušenka',doprava:'1f697 Auto,1f68c Autobus,1f69c Traktor,1f692 Hasičské auto,1f691 Sanitka,1f3cd-fe0f Motorka,1f681 Vrtulník,1f680 Raketa,26f5 Plachetnice',hudba:'1f3b8 Kytara,1f3bb Housle,1f3ba Trubka,1f3b7 Saxofon,1f941 Buben,1fa97 Harmonika,1fa95 Banjo'};
(async()=>{
const D='obrazky';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});const L=[];
const w=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json')),F=topo.feature(w,w.objects.countries).features;
const b=await chromium.launch(),p=await b.newPage({viewport:{width:640,height:480}});
const webp=async(html,W,H,q=.86)=>{await p.setViewportSize({width:W,height:H});await p.setContent(`<body style="margin:0">${html}`);await p.waitForFunction(()=>[...document.images].every(i=>i.complete));const png=(await p.screenshot({omitBackground:true})).toString('base64');
  return Buffer.from(await p.evaluate(async([s,W,H,q])=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(i,0,0);return c.toDataURL('image/webp',q).split(',')[1]},[png,W,H,q]),'base64')};
for(const [k,num,n,g,lv,lm] of Z){
  const svg=fs.readFileSync(`node_modules/flag-icons/flags/4x3/${k}.svg`).toString('base64');
  fs.writeFileSync(`${D}/v-${k}.webp`,await webp(`<img style="display:block;width:560px;height:420px" src="data:image/svg+xml;base64,${svg}">`,560,420));L.push(['v',+lv,g,n,`v-${k}.webp`]);
  if(+lm){const f=F.find(f=>f.id===num);if(!f)throw Error(n);let c=f.geometry.type==='MultiPolygon'?f.geometry.coordinates:[f.geometry.coordinates];
    const P=c.map(x=>({x,a:geoArea({type:'Polygon',coordinates:x})})).sort((a,b)=>b.a-a.a),m=geoCentroid({type:'Polygon',coordinates:P[0].x}),far={us:.35,no:.13,fr:.12,es:.16,pt:.06,nl:.05,cl:.4,ca:.6,nz:.13,au:.45,jp:.25,gb:.13,in:.25,cn:.5}[k]||.3;
    const keep=P.filter(o=>o.a>P[0].a*(k==='ca'?.006:.0025)&&geoDistance(geoCentroid({type:'Polygon',coordinates:o.x}),m)<far).map(o=>o.x);
    const G={type:'Feature',geometry:{type:'MultiPolygon',coordinates:keep}},pr=geoMercator().rotate([-m[0],0]).fitExtent([[12,12],[488,488]],G);const path=geoPath(pr).digits(k==='ca'?0:1)(G),bb=geoPath(pr).bounds(G);
    const X=bb.map((q,i)=>q.map(v=>Math.round(v+(i?10:-10))));fs.writeFileSync(`${D}/m-${k}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${X[0][0]} ${X[0][1]} ${X[1][0]-X[0][0]} ${X[1][1]-X[0][1]}" width="${X[1][0]-X[0][0]}" height="${X[1][1]-X[0][1]}"><path d="${path}" fill="#353535" stroke="#353535" stroke-linejoin="round"/></svg>`);L.push(['m',+lm,g,n,`m-${k}.svg`])}}
for(const g in E)for(const x of E[g].split(',')){const i=x.indexOf(' '),c=x.slice(0,i);let f=`node_modules/@lobehub/fluent-emoji-3d/assets/${c}.webp`;if(!fs.existsSync(f))f=f.replace('-fe0f','');fs.writeFileSync(`${D}/z-${c}.webp`,await webp(`<img style="display:block;width:420px;height:420px" src="data:image/webp;base64,${fs.readFileSync(f).toString('base64')}">`,420,420));L.push(['z',1,g,x.slice(i+1),`z-${c}.webp`])}
await b.close();fs.writeFileSync('obrazky.json','[\n'+L.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
console.log(['v','m','z'].map(t=>t+' '+[1,2,3].map(l=>L.filter(x=>x[0]===t&&x[1]===l).length)).join(' | '))})();
