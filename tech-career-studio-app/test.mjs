import fs from 'node:fs';const h=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');let pass=0,fail=0;const t=(n,c)=>c?(pass++,console.log('PASS',n)):(fail++,console.log('FAIL',n));
const courses=(h.match(/\["(?:Python|Java|C |C\+\+|JavaScript|React|Node|Full|Web|Android|Flutter|Data|Machine|Deep|Generative|Prompt|Statistics|SQL|Power|Advanced|UI|DSA|Aptitude|Git)/g)||[]).length;
t('24 courses',courses===24);for(const s of ['Mark today attendance','Assignments','Fees are discussed personally','Internships','Jobs & placement','Generate certificate','Verify certificate','Student ID card','Admin dashboard','Our team','Gallery','Admission / Enquiry','Support chat','9047070597','no fake job guarantee','localStorage','serviceWorker','downloadCert','printCert'])t(s,h.includes(s));
for(const n of ['Mahitaa R','Pavish Kumar S','Ishwarya R','Monisha R','Gobika K'])t(n,h.includes(n));
console.log(`\n${pass} pass / ${fail} fail`);process.exit(fail?1:0);
