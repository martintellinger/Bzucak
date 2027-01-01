// Doplní do obrazky/ obrázky o-*.webp pro režim Nejmenší (co už je jako z-*, nechá být). Spouštět po obrazky.js.
const fs=require('fs'),{chromium}=require('playwright');
(async()=>{const D='obrazky',b=await chromium.launch(),p=await b.newPage();let n=0;
for(const l of fs.readFileSync('nejmensi.txt','utf8').split('\n')){if(!/^[0-9a-f]{4}/.test(l))continue;const c=l.split('|')[0];if(fs.existsSync(`${D}/z-${c}.webp`)||fs.existsSync(`${D}/o-${c}.webp`))continue;
  const s=fs.readFileSync(`node_modules/@lobehub/fluent-emoji-3d/assets/${c}.webp`).toString('base64');
  const o=await p.evaluate(async s=>{const i=new Image();i.src='data:image/webp;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=c.height=320;c.getContext('2d').drawImage(i,0,0,320,320);return c.toDataURL('image/webp',.86).split(',')[1]},s);
  fs.writeFileSync(`${D}/o-${c}.webp`,Buffer.from(o,'base64'));n++}
await b.close();console.log('nových obrázků',n)})();
