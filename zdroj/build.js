// úrovně otázek: 0 = jen děti, 1 = děti i mix, 2 = mix i dospělí, 3 = jen dospělí
const fs=require('fs');
const rows=[...fs.readFileSync('otazky.txt','utf8').trim().split('\n'),...fs.readFileSync('otazky2.txt','utf8').trim().split('\n'),...fs.readFileSync('otazky3.txt','utf8').trim().split('\n'),...fs.readFileSync('otazky-deti.txt','utf8').trim().split('\n')];
// skupiny: špatné odpovědi se losují ze stejné skupiny, pokaždé stejně
let seed=7;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
const g=['skupiny.txt','skupiny-deti.txt'].flatMap(f=>fs.readFileSync(f,'utf8').trim().split('\n'));
for(let i=0;i<g.length;i+=2){const [l,c,t]=g[i].slice(1).split('|'),it=g[i+1].split(';').map(x=>{const k=x.lastIndexOf('=');return[x.slice(0,k),x.slice(k+1)]}),all=[...new Set(it.map(x=>x[1]))];
  for(const [k,a] of it){const w=all.filter(x=>x!==a).map(x=>[rand(),x]).sort((p,q)=>p[0]-q[0]).slice(0,3).map(x=>x[1]);rows.push([l,c,t.replace('{}',()=>k),a,...w].join('|'))}}
const qs=rows.map((l,i)=>{const p=l.split('|');if(p.length!==7||new Set(p.slice(3)).size!==4||!/^[0123]$/.test(p[0])||p.some(x=>!x.trim()))throw Error('Otázka '+(i+1)+': '+l);p[0]=+p[0];return p});
const s=new Set();for(const q of qs){if(s.has(q[2]))throw Error('duplicita: '+q[2]);s.add(q[2])}
const kdo=fs.readFileSync('kdo.txt','utf8').trim().split('\n').map(l=>[+l[0],l.slice(2)]);if(new Set(kdo.map(k=>k[1])).size!==kdo.length)throw Error('duplicita v kdo.txt');
const hl={};{let k;for(const l of fs.readFileSync('hlasky.txt','utf8').trim().split('\n')){if(l[0]==='#')continue;if(l[0]==='@'){k=l.slice(1);hl[k]=[]}else hl[k].push(l)}}
const mel=fs.readFileSync('melodie.txt','utf8').trim().split('\n').filter(l=>l[0]!=='#').map(l=>{const p=l.split('|');if(p.length!==6||p[5].split(' ').some(n=>!/^(-|[A-G]#?[2-6]):[\d.]+$/.test(n)))throw Error('melodie: '+p[2]);return[+p[0],p[1],p[2],+p[3],p[4],p[5]]});
const lib=f=>fs.readFileSync(f,'utf8').replace(/<\/script/gi,'<\\/script');
let h=fs.readFileSync('src.html','utf8');
h=h.replace('/*MQTT*/',()=>lib('node_modules/mqtt/dist/mqtt.min.js')).replace('/*QR*/',()=>lib('node_modules/qrcode-generator/qrcode.js')).replace('/*HL*/{}',()=>JSON.stringify(hl)).replace('/*MEL*/[]',()=>JSON.stringify(mel)).replace('/*KDO*/[]',()=>JSON.stringify(kdo)).replace('/*PICS*/[]',()=>JSON.stringify(JSON.parse(fs.readFileSync('obrazky.json','utf8')))).replace('/*QS*/[]',()=>JSON.stringify(qs).replace(/</g,'\\u003c'));
fs.writeFileSync('out/index.html',h);fs.writeFileSync('all.txt',qs.map(q=>q.join('|')).join('\n'));
console.log('kdo z nás',kdo.length,'| celkem',qs.length,'úrovně',[0,1,2,3].map(l=>qs.filter(q=>q[0]===l).length),'nejdelší',Math.max(...qs.map(q=>q[2].length)));
