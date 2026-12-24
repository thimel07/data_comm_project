
const $=id=>document.getElementById(id);
const names=['Dashboard','Bit Stuffing','Line Encoding','CRC','Parity Checker','Hamming Code','Automated Tester'];
let page=0,steps=[],index=0,timer;
function valid(s){if(!/^[01]+$/.test(s))throw Error('Enter binary digits (0 and 1) only.');return s}
function bits(s,extra=[]){return '<div class="bits">'+[...s].map((b,i)=>`<span class="bit ${extra.includes(i)?'special':b==='1'?'one':''}">${b}</span>`).join('')+'</div>'}
function input(id,value,label){return `<label>${label}</label><input id="${id}" value="${value}">`}
function actions(list){return '<div class="actions">'+list.map(([t,f])=>`<button onclick="${f}">${t}</button>`).join('')+'</div>'}
function card(s){return `<div class="card">${s}</div>`}
function show(n){clearInterval(timer);page=n;$('title').textContent=names[n];document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('active',i===n));
let content='';
if(n===0)content='<div class="grid">'+names.slice(1).map((x,i)=>card(`<h3>0${i+1} · ${x}</h3><p>Interactive experiment and visual output.</p><button class="primary" onclick="show(${i+1})">Open module →</button>`)).join('')+'</div>';
if(n===1)content=card(input('data','01111110','Binary data')+actions([['Start','run()'],['Previous','move(-1)'],['Next','move(1)'],['Auto Play','auto()']]))+card('<div id="out"></div>');
if(n===2)content=card(input('data','10110010','Binary data')+actions([['Generate waveforms','run()']]))+'<div id="out"></div>';
if(n===3)content=card(input('data','1101011011','Data')+input('gen','10011','Generator')+actions([['Calculate','run()'],['Previous','move(-1)'],['Next','move(1)'],['Auto Play','auto()']]))+card('<div id="out"></div>');
if(n===4)content=card(input('data','1011','Original data')+actions([['Generate parity','run()']]))+card(input('received','10111','Received data')+actions([['Check error','checkParity()']])+'<div id="out"></div>');
if(n===5)content=card(input('data','1011','Four data bits')+actions([['Generate','run()']]))+card(input('received','0110011','Received seven bits')+actions([['Detect and correct','checkH()']])+'<div id="out"></div>');
if(n===6)content=card(actions([['Run all tests','run()']])+'<div id="out"></div>');
$('app').innerHTML=content;steps=[];index=0;if(n)run()}
function stuff(s){let o='',c=0,ins=[];for(let b of s){o+=b;c=b==='1'?c+1:0;if(c===5){ins.push(o.length);o+='0';c=0}}return[o,ins]}
function destuff(s){let o='',c=0;for(let i=0;i<s.length;i++){o+=s[i];c=s[i]==='1'?c+1:0;if(c===5){i++;c=0}}return o}
function crc(d,g){let a=(d+'0'.repeat(g.length-1)).split(''),st=[a.join('')];for(let i=0;i<d.length;i++){if(a[i]==='1')for(let j=0;j<g.length;j++)a[i+j]=a[i+j]===g[j]?'0':'1';st.push(a.join(''))}return [a.slice(d.length).join(''),st]}
function parity(s){return [...s].filter(x=>x==='1').length%2}
function ham(d){let b=[0,0,0,+d[0],0,+d[1],+d[2],+d[3]];b[1]=b[3]^b[5]^b[7];b[2]=b[3]^b[6]^b[7];b[4]=b[5]^b[6]^b[7];return b.slice(1).join('')}
function checkH(){try{let s=valid($('received').value);if(s.length!==7)throw Error('Enter seven bits');let b=[0,...s.split('').map(Number)],e=(b[1]^b[3]^b[5]^b[7])+2*(b[2]^b[3]^b[6]^b[7])+4*(b[4]^b[5]^b[6]^b[7]);let original=s;if(e)b[e]^=1;$('out').innerHTML=`<h3>${e?'Error at position '+e:'No error detected'}</h3>${bits(original,e?[e-1]:[])}<p>Corrected code</p>${bits(b.slice(1).join(''))}<div class="result">Original data: ${b[3]}${b[5]}${b[6]}${b[7]}</div>`}catch(e){$('out').textContent=e.message}}
function checkParity(){try{let s=valid($('received').value);$('out').innerHTML=bits(s)+`<div class="result">${parity(s)?'Error detected':'No error detected'}</div>`}catch(e){$('out').textContent=e.message}}
function encode(s,t){let l=1,p=-1;return [...s].map(b=>{if(t===0)return [b==='0'?1:-1];if(t===1){if(b==='1')l=-l;return[l]}if(t===2)return b==='0'?[-1,1]:[1,-1];if(t===3){if(b==='0')l=-l;let a=l;l=-l;return[a,l]}if((t===4&&b==='1')||(t===5&&b==='0')){p=-p;return[p]}return[0]})}
function wave(s,t){
 let groups=encode(s,t),a=groups.flat(),step=80,w=s.length*step+30,path='';
 groups.forEach((g,i)=>g.forEach((v,j)=>{
  let x=25+i*step+j*step/g.length,y=85-v*40;
  path+=(i===0&&j===0?'M':'L')+x+','+y+' H'+(x+step/g.length);
 }));
 let labels=[...s].map((b,i)=>`<text x="${25+i*step+40}" y="17" text-anchor="middle" fill="#e2e8f0" font-size="16">${b}</text><line x1="${25+i*step}" x2="${25+i*step}" y1="25" y2="135" stroke="#475569" stroke-dasharray="4 4"/>`).join('');
 return `<div class="scroll"><svg viewBox="0 0 ${w+15} 155" style="min-width:${Math.max(450,w)}px">
 ${labels}<path d="M25 45 H${w} M25 85 H${w} M25 125 H${w}" stroke="#334155"/>
 <text x="0" y="49" fill="#94a3b8" font-size="11">+V</text><text x="5" y="89" fill="#94a3b8" font-size="11">0</text><text x="0" y="129" fill="#94a3b8" font-size="11">−V</text>
 <path d="${path}" fill="none" stroke="#22d3ee" stroke-width="3"/></svg></div>`
}
function explain(s,t){
 let g=encode(s,t);
 return [...s].map((b,i)=>{
 let v=g[i],prev=i?g[i-1].at(-1):1;
 let rule=[
 `Bit ${b} → ${b==='0'?'+V':'−V'} (fixed level)`,
 `Bit ${b} → ${b==='1'?'invert previous level':'keep previous level'} (${prev===v[0]?'unchanged':'changed'})`,
 `Bit ${b} → ${b==='0'?'Low → High':'High → Low'}`,
 `Bit ${b} → ${b==='0'?'transition':'no transition'} at start; middle always transitions`,
 `Bit ${b} → ${b==='1'?'alternating pulse':'zero voltage'}`,
 `Bit ${b} → ${b==='0'?'alternating pulse':'zero voltage'}`
 ][t];
 return `<tr><td>${i+1}</td><td>${b}</td><td>${rule}</td><td>${v.map(x=>x===1?'+V':x===-1?'−V':'0V').join(' → ')}</td></tr>`
 }).join('')
}
function run(){try{let s=valid($('data').value);if(s.length>100)throw Error('Maximum 100 bits');index=0;
if(page===1){let [o,ins]=stuff(s);steps=[...s].map((_,i)=>stuff(s.slice(0,i+1))[0]);$('out').innerHTML=`<h3>Original</h3>${bits(s)}<h3>Stuffed data</h3>${bits(o,ins)}<div class="result">Stuffed: ${o}<br>De-stuffed: ${destuff(o)}</div>`}
if(page===2)$('out').innerHTML=['NRZ-L','NRZ-I','Manchester','Differential Manchester','AMI','Pseudoternary'].map((n,i)=>card(`<h3>${n}</h3><p>${['0 = +V, 1 = −V','1 changes the level; 0 keeps it','0 = Low → High; 1 = High → Low','0 changes level at the start; always change at the middle','1 produces alternating +V/−V pulses; 0 = 0V','0 produces alternating +V/−V pulses; 1 = 0V'][i]}</p>${wave(s,i)}<div class="scroll"><table><thead><tr><th>Step</th><th>Bit</th><th>What happens</th><th>Output</th></tr></thead><tbody>${explain(s,i)}</tbody></table></div>`)).join('');
if(page===3){let g=valid($('gen').value);if(g.length<2||g[0]!=='1'||g.at(-1)!=='1')throw Error('Generator must start and end with 1');let [r,st]=crc(s,g);steps=st;$('out').innerHTML=bits(st[0])+`<div class="result">CRC remainder: ${r}<br>Transmitted: ${s+r}</div>`}
if(page===4){$('received').value=s+parity(s);checkParity();$('out').innerHTML+=`<p>Even parity bit: ${parity(s)} | Odd parity bit: ${1-parity(s)}</p>`}
if(page===5){if(s.length!==4)throw Error('Enter exactly four bits');$('received').value=ham(s);checkH()}
if(page===6){} 
}catch(e){$('out').textContent=e.message}}
function move(n){if(!steps.length)return;index=Math.max(0,Math.min(steps.length-1,index+n));$('out').innerHTML=bits(steps[index])+`<div class="result">Step ${index+1} of ${steps.length}</div>`}
function auto(){clearInterval(timer);index=-1;timer=setInterval(()=>{if(index>=steps.length-1){clearInterval(timer);return}move(1)},700)}
$('nav').innerHTML=names.map((n,i)=>`<button onclick="show(${i})">${n}</button>`).join('');
// Dedicated test runner
const originalRun=run;
run=function(){if(page!==6)return originalRun();let tests=[['Bit stuffing',stuff('111110')[0],'1111100'],['De-stuffing',destuff('1111100'),'111110'],['CRC',crc('1101','1011')[0],'001'],['Even parity',parity('1011'),1],['Odd parity',1-parity('1011'),0],['Hamming',ham('1011'),'0110011'],['NRZ-L',encode('0',0)[0][0],1],['Manchester',encode('1',2)[0].join(','),'1,-1']];$('out').innerHTML='<table><tr><th>Test</th><th>Actual</th><th>Status</th></tr>'+tests.map(t=>`<tr><td>${t[0]}</td><td>${t[1]}</td><td>${t[1]===t[2]?'PASS':'FAIL'}</td></tr>`).join('')+'</table>'};
show(0);
