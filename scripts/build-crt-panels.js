// Build the CRT panels used in the GitHub profile.
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '../assets/crt');
fs.mkdirSync(dir, {recursive:true});
const escape = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const write = (name, data) => fs.writeFileSync(path.join(dir,name+'.svg'), data);
const text = (x,y,s,size,color='#dce3df',weight=400) => `<text x="${x}" y="${y}" fill="${color}" font-family="ui-monospace,Consolas,monospace" font-size="${size}" font-weight="${weight}">${escape(s)}</text>`;
function panel(w,h,body,accent='#abd4bf') {
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
 <defs><pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#223238" stroke-width="1"/></pattern><pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 3H4" stroke="#000" stroke-opacity=".16"/></pattern></defs>
 <rect x=".5" y=".5" width="${w-1}" height="${h-1}" rx="5" fill="#101b20" stroke="#365057"/>
 <rect x="1" y="1" width="${w-2}" height="${h-2}" rx="5" fill="url(#grid)" opacity=".6"/>
 <rect x="1" y="1" width="${w-2}" height="${h-2}" rx="5" fill="url(#scan)"/>
 <path d="M1 13V5Q1 1 5 1H16 M${w-16} ${h-1}H${w-5}Q${w-1} ${h-1} ${w-1} ${h-5}V${h-13}" fill="none" stroke="${accent}" stroke-width="2"/>
 ${body}</svg>`;
}
const cards=[
 ['finance','01 / MOBILE','FinanceManager','Private Android finance.','On-device data and an agent.','FLUTTER / SQLITE','#abd4bf','M0 10h5l3-5 5 10 4-7h8'],
 ['holocron','02 / ANALYSIS','HOLOCRON','Codeforces mistake analysis.','Patterns backed by submissions.','PYTHON / TYPESCRIPT','#83b9ed','M0 16l5-5 5 2 6-9 4 4 5-6'],
 ['guardian','03 / AGENTS','Experiment Guardian','A/B decisions and flag cleanup.','Human approval at each step.','PYTHON / FLAGS','#9fc9b8','M0 13h5V7h6v8h7V5h7'],
 ['bundled','04 / REALTIME','Bundled IQ','Multiplayer math and Sudoku.','Server-authoritative scoring.','FLUTTER / SOCKET.IO','#83b9ed','M0 15h5V5h5v10h5V5h5v10h5'],
 ['vision','05 / VISION','GI Tract Detection','Two-stage capsule endoscopy.','Research with YOLOv8.','PYTHON / PYTORCH','#abd4bf','M0 12l4-4 4 4 4-7 5 10 4-6 4 2']
];
for(const [file,kicker,title,line1,line2,stack,accent,wave] of cards){
 const body=text(18,25,kicker,11,accent,600)+
 `<g transform="translate(380 12)" fill="none" stroke="${accent}" stroke-width="1.5"><path d="${wave}"/></g><path d="M18 35H422" stroke="#31454b"/>`+
 text(18,65,title,22,'#e2eae5',600)+text(18,90,line1,14,'#aabbb9')+text(18,109,line2,14,'#aabbb9')+
 `<rect x="18" y="122" width="224" height="22" rx="3" fill="#203238"/>`+text(25,137,stack,11,accent);
 write(file,panel(440,158,body,accent));
}
write('profile',panel(900,126,text(22,26,'SYSTEM / PROFILE',12,'#abd4bf',600)+
 '<path d="M22 35H878" stroke="#31454b"/>'+
 text(22,59,'B.Tech Computer Science · KIIT · Class of 2028',19,'#e2eae5',600)+
 text(22,82,'Previously Software Developer Intern at Frunest',14,'#aabbb9')+
 text(22,104,'India / CGPA 8.7',13,'#83b9ed')));
write('tools',panel(900,118,text(22,26,'ENVIRONMENT / TOOLCHAIN',12,'#abd4bf',600)+
 '<path d="M22 35H878" stroke="#31454b"/>'+
 text(22,61,'Flutter   Dart   Python   Java   C   JavaScript   TypeScript',17,'#e2eae5')+
 text(22,90,'SQLite   PostgreSQL   Supabase   Socket.IO   Git   pytest',15,'#aabbb9')));
write('activity',panel(900,118,text(22,26,'LOG / MILESTONES',12,'#83b9ed',600)+
 '<path d="M22 35H878" stroke="#31454b"/>'+
 text(22,61,'150+ DSA problems  /  572 FinanceManager tests  /  6 hackathons',16,'#e2eae5')+
 text(22,90,'Shipped a production Flutter app · Retired 3 flags on a live project',14,'#aabbb9'),'#83b9ed'));