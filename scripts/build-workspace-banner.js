// Generate the animated pixel workspace banner without external dependencies.
const fs = require('fs');
const path = require('path');
const W=720,H=144,frames=24;
const glyphs={
 A:'01110 10001 10001 11111 10001 10001 10001',B:'11110 10001 10001 11110 10001 10001 11110',C:'01111 10000 10000 10000 10000 10000 01111',D:'11110 10001 10001 10001 10001 10001 11110',E:'11111 10000 10000 11110 10000 10000 11111',F:'11111 10000 10000 11110 10000 10000 10000',G:'01111 10000 10000 10111 10001 10001 01111',H:'10001 10001 10001 11111 10001 10001 10001',I:'11111 00100 00100 00100 00100 00100 11111',J:'00111 00010 00010 00010 10010 10010 01100',K:'10001 10010 10100 11000 10100 10010 10001',L:'10000 10000 10000 10000 10000 10000 11111',M:'10001 11011 10101 10101 10001 10001 10001',N:'10001 11001 10101 10011 10001 10001 10001',O:'01110 10001 10001 10001 10001 10001 01110',P:'11110 10001 10001 11110 10000 10000 10000',Q:'01110 10001 10001 10001 10101 10010 01101',R:'11110 10001 10001 11110 10100 10010 10001',S:'01111 10000 10000 01110 00001 00001 11110',T:'11111 00100 00100 00100 00100 00100 00100',U:'10001 10001 10001 10001 10001 10001 01110',V:'10001 10001 10001 10001 10001 01010 00100',W:'10001 10001 10001 10101 10101 11011 10001',X:'10001 10001 01010 00100 01010 10001 10001',Y:'10001 10001 01010 00100 00100 00100 00100',Z:'11111 00001 00010 00100 01000 10000 11111',
 '0':'01110 10001 10011 10101 11001 10001 01110','1':'00100 01100 00100 00100 00100 00100 01110','2':'01110 10001 00001 00010 00100 01000 11111','/':'00001 00001 00010 00100 01000 10000 10000','>':'10000 01000 00100 00010 00100 01000 10000','_':'00000 00000 00000 00000 00000 00000 11111',' ':'00000 00000 00000 00000 00000 00000 00000'
};
const palette=['0c1419','101d23','15272d','1c3439','28484c','35616a','43838d','65b1b4','9ad3c1','c5e5d5','e0f2e9','29465d','315f87','428acc','67b7f2','a0dcff'];
function rect(p,x,y,w,h,c){for(let yy=Math.max(0,y);yy<Math.min(H,y+h);yy++)for(let xx=Math.max(0,x);xx<Math.min(W,x+w);xx++)p[yy*W+xx]=c}
function label(p,s,x,y,scale,c){for(const ch of s){const rows=(glyphs[ch]||glyphs[' ']).split(' ');rows.forEach((r,j)=>[...r].forEach((v,i)=>{if(v==='1')rect(p,x+i*scale,y+j*scale,scale,scale,c)}));x+=6*scale}}
function frame(f){const p=new Uint8Array(W*H);
 for(let x=0;x<W;x+=16)rect(p,x,0,1,H,1);
 for(let y=0;y<H;y+=16)rect(p,0,y,W,1,1);
 for(let i=0;i<55;i++){const x=(i*137+f*3)%W,y=(i*47+13)%H;rect(p,x,y,2,2,(i+f)%7===0?7:3)}
 for(let i=0;i<5;i++){const y=24+i*23;for(let x=480;x<W;x++){let step=Math.floor((x-480)/22);let yy=y+(step%3===1?8:0);rect(p,x,yy,1,1,4)}const x=480+(f*9+i*43)%240;rect(p,x,y+(Math.floor((x-480)/22)%3===1?8:0),4,3,i%2?13:7)}
 const scan=(f*6)%H;rect(p,0,scan,W,1,2);
 rect(p,12,11,696,1,4);rect(p,12,H-12,696,1,4);
 rect(p,24,25,5,5,f%12<6?8:5);
 label(p,'DTW / DEVELOPER PROFILE',38,23,1,7);
 label(p,'>_ GHAZANFAR ALI AHMED',25,48,3,10);
 label(p,'APPS / SYSTEMS / AGENT WORKFLOWS',27,86,1,8);
 label(p,'INDIA / IST',27,111,1,6);
 for(let i=0;i<6;i++)rect(p,480+i*9,119,5,4,i<((f%12)/2+1)?8:3);
 return p}
function pack(p){let out=[],bits=0,n=0;function emit(v){bits|=v<<n;n+=5;while(n>=8){out.push(bits&255);bits>>=8;n-=8}}
 for(let i=0;i<p.length;){emit(16);for(let j=0;j<12&&i<p.length;j++)emit(p[i++])}
 emit(17);if(n)out.push(bits&255);return out}
let bytes=[];const add=(...b)=>bytes.push(...b),word=v=>add(v&255,v>>8),str=s=>{for(const c of s)add(c.charCodeAt(0))};
str('GIF89a');word(W);word(H);add(0xf3,0,0);
for(const c of palette)add(parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16));
add(0x21,0xff,11);str('NETSCAPE2.0');add(3,1,0,0,0);
for(let f=0;f<frames;f++){add(0x21,0xf9,4,4);word(9);add(0,0,0x2c);word(0);word(0);word(W);word(H);add(0,4);const data=pack(frame(f));for(let i=0;i<data.length;i+=255){const block=data.slice(i,i+255);add(block.length,...block)}add(0)}
add(0x3b);fs.writeFileSync(path.join(__dirname,'../assets/workspace-banner.gif'),Buffer.from(bytes));