const fs=require("fs");const src=fs.readFileSync(process.argv[2],"utf8").split("/*CORE*/")[1].split("/*END*/")[0];
const {CAT,PAGES,make,trap,solve}=new Function(src+";return{CAT,PAGES,make,trap,solve}")();
for(const k in CAT)for(const w of CAT[k])if(!/^[A-ZÄÖÜẞ]+$/.test(w))console.log("Zeichen?",k,w);
console.log("aktuell:");PAGES.forEach((p,i)=>{const q=make(...p);console.log(i+1,JSON.stringify(trap(q)),q.cats.join(", "),JSON.stringify(solve(q.cats,q.c)[0]))});
if(process.argv[3]){const want=[[3,2,3,12],[4,2,2,12],[4,1,2,8],[5,2,2,12],[5,1,1,6],[6,1,1,6]];
 want.forEach(([n,sp,lo,hi],i)=>{let b=null;const t0=Date.now();for(let s=1+i*1e5;Date.now()-t0<9000;s++){const t=trap(make(s,n,sp));if(t.sol<lo||t.sol>hi)continue;const v=t.dead/t.all*Math.min(t.all,25);if(!b||v>b.v)b={v,s,n,sp,...t}}console.log(JSON.stringify(b))})}
let t0=Date.now(),n=0,ok=0;while(Date.now()-t0<4000){const t=trap(make(n+++777,5,2));if(t.sol>1&&t.sol<60&&t.dead>4)ok++}console.log("Neu mischen: ms je Versuch",(4000/n).toFixed(1),"Trefferquote",(ok/n).toFixed(2));
