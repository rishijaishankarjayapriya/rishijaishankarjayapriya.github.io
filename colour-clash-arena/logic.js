(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;root.ColourClash=api;})(typeof self!=='undefined'?self:this,function(){
const ROOMS=[30,60,180,300];
function colorOf(n){if(n===0||n===5)return'violet';return[1,3,7,9].includes(n)?'green':'red';}
function sizeOf(n){return n>=5?'big':'small';}
function multiplier(pick,result){
 if(pick.type==='number')return pick.value===result?9:0;
 if(pick.type==='size')return pick.value===sizeOf(result)?2:0;
 if(pick.type==='color'){
   if(pick.value==='violet')return colorOf(result)==='violet'?4.5:0;
   if(result===5&&pick.value==='green')return 1.5;
   if(result===0&&pick.value==='red')return 1.5;
   return colorOf(result)===pick.value?2:0;
 }
 return 0;
}
function payout(pick,result,stake){return Math.floor(stake*multiplier(pick,result));}
function periodAt(nowMs,durationSec){const d=durationSec*1000;const start=Math.floor(nowMs/d)*d;return{start,end:start+d,id:durationSec+'-'+Math.floor(nowMs/d),remainingMs:start+d-nowMs};}
function validStake(stake,balance){return Number.isInteger(stake)&&stake>=10&&stake<=10000&&stake<=balance;}
return{ROOMS,colorOf,sizeOf,multiplier,payout,periodAt,validStake};
});
