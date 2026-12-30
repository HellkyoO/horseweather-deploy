(function(root,factory){const engine=factory();if(typeof module==='object'&&module.exports)module.exports=engine;if(root)root.HorseWeatherEngine=engine;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const WET=new Set([51,53,55,56,57,61,63,65,66,67,80,81,82,85,86,95,96,99]);
const num=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))?Number(v):null;
function decide(input={},profile={}){
 const cold=num(input.night?input.minimum:input.feels)??num(input.temp),wind=num(input.wind),chance=num(input.chance),rain=num(input.rain),humidity=num(input.humidity);
 const codes=Array.isArray(input.codes)?input.codes.map(num).filter(v=>v!==null):[];
 const wet=codes.length?codes.some(c=>WET.has(c)):false;
 const rainLikely=(chance??0)>=60||(rain??0)>=1||wet;
 const missing=[];if(cold===null)missing.push('température ressentie');if(wind===null)missing.push('vent');if(chance===null&&rain===null&&!codes.length)missing.push('précipitations');
 if(missing.length>=2)return{kind:'uncertain',title:'Données météo insuffisantes',body:`Il manque ${missing.join(', ')}. Réessayez plus tard et observez directement le cheval.`,reasons:missing,score:null};
 let score= cold===null?0:cold<=0?3:cold<=4?2:cold<=8?1:0;
 score+=wind===null?0:wind>=40?2:wind>=25?1:0;
 if(rainLikely)score+=1;if((rain??0)>=3&&(wind??0)>=20)score+=1;
 if(profile.coat==='clipped')score+=2;else if(profile.coat==='trace')score+=1;
 if(profile.sensitivity==='sensitive')score+=2;else if(profile.sensitivity==='robust')score-=1;
 if(['young','senior'].includes(profile.age))score+=1;
 if(profile.condition==='thin')score+=1;
 if(profile.shelter==='no')score+=1;else if(profile.shelter==='partial')score+=.5;
 const reasons=[];
 if(cold!==null&&cold<=8)reasons.push(`${input.night?'minimum ressentie':'ressenti'} : ${Math.round(cold)} °C`);
 if(wind!==null&&wind>=25)reasons.push(`vent soutenu : ${Math.round(wind)} km/h`);
 if(rainLikely)reasons.push('pluie ou conditions humides possibles');
 if(profile.coat==='clipped')reasons.push('cheval tondu');if(profile.coat==='trace')reasons.push('tonte partielle');
 if(profile.sensitivity==='sensitive')reasons.push('sensibilité au froid renseignée');if(profile.condition==='thin')reasons.push('état corporel plutôt maigre');if(profile.shelter==='no')reasons.push('pas d’abri accessible');
 let r;
 if(rainLikely&&cold!==null&&cold<=10&&(wind??0)>=20)r={kind:'rain',title:'Protection contre les intempéries à évaluer',body:'Fraîcheur, précipitations possibles et exposition au vent se combinent. Si une protection est nécessaire, vérifiez qu’elle est imperméable, respirante et adaptée.'};
 else if(score>=7||(cold!==null&&cold<=0&&score>=5))r={kind:'warm',title:'Protection contre le froid à évaluer',body:'Plusieurs facteurs de vigilance sont réunis. Évaluez les besoins propres à ce cheval et contrôlez régulièrement sa chaleur, sa transpiration et son comportement.'};
 else if(score>=3||(cold!==null&&cold<=8)||(wind??0)>=30||rainLikely)r={kind:'watch',title:'Couverture légère à évaluer',body:'La situation mérite une vérification individuelle. Une couverture légère peut être envisagée si le cheval montre des signes d’inconfort ou s’il est réellement exposé.'};
 else r={kind:'none',title:'Pas de couverture particulièrement indiquée',body:'Les informations disponibles ne font pas ressortir de besoin évident de couverture. Confirmez toujours ce repère par l’observation du cheval.'};
 if(profile.shelter==='yes'&&r.kind!=='none')r.body+=' L’accès à un abri est un élément favorable.';
 if(reasons.length)r.body+=` Facteurs relevés : ${reasons.slice(0,4).join(' ; ')}.`;
 if(humidity!==null&&humidity>=85)r.body+=' L’humidité de l’air est élevée ; elle est affichée comme contexte, sans décider seule de la couverture.';
 const gear=Array.isArray(profile.blankets)?profile.blankets:[];
 if(gear.length){
  const waterproof=gear.filter(b=>b.waterproof||/imperméable|extérieur/i.test(b.type||'')||/imperm/i.test(b.name||''));
  const insulated=gear.filter(b=>Number(b.weight||0)>=100);
  r.body+=` Inventaire enregistré : ${gear.length} couverture(s).`;
  if(r.kind==='rain'&&waterproof.length)r.body+=` ${waterproof.length} équipement(s) déclaré(s) imperméable(s) dans votre inventaire ; vérifiez leur état et leur respirabilité.`;
  else if(r.kind==='warm'&&insulated.length)r.body+=` ${insulated.length} couverture(s) avec grammage renseigné d’au moins 100 g dans votre inventaire ; vérifiez qu’une protection plus chaude est réellement adaptée au cheval.`;
  else r.body+=' Vérifiez l’état, l’ajustement, l’imperméabilité et le grammage de l’équipement que vous envisagez.';
 }
 return{...r,reasons,score:Number(score.toFixed(1)),confidence:missing.length?'partielle':'standard'};
}
return{decide};
});
