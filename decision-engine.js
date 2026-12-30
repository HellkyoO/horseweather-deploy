(function(global){
  function decide(w,h){
    const factors=[];
    const rawTemp=w.feels??w.temp;
    const temp=rawTemp===null||rawTemp===undefined||rawTemp===''?NaN:Number(rawTemp);
    if(!Number.isFinite(temp))return{kind:'uncertain',title:'Données insuffisantes',body:'Les conditions météo ne permettent pas de produire un repère exploitable.'};
    if(h.coat==='clipped')factors.push('cheval tondu');
    else if(h.coat==='partial')factors.push('tonte partielle');
    else factors.push('cheval non tondu');
    if(h.sensitivity==='sensitive')factors.push('sensibilité au froid renseignée');
    if(h.shelter==='no')factors.push('pas d’abri accessible');
    if(h.condition==='thin')factors.push('état corporel plutôt maigre');
    let level='modéré',title='Adapter selon le cheval',body='Les conditions doivent être interprétées avec l’état réel du cheval, son environnement et son équipement.';
    if(temp<=3||h.coat==='clipped'||h.sensitivity==='sensitive'||h.shelter==='no'){
      level='attention';title='Vigilance accrue';body='Le ressenti ou certaines caractéristiques du profil invitent à surveiller particulièrement le cheval et son environnement. Vérifiez son confort réel avant toute décision.';
    }else if(temp>=15&&h.coat==='unclipped'&&h.sensitivity!=='sensitive'){
      level='mild';title='Conditions plutôt douces';body='Les conditions semblent relativement douces. Évitez de couvrir par automatisme et surveillez les signes de chaleur.';
    }
    const weather=[];if(Number(w.wind)>=35)weather.push('vent soutenu');if(Number(w.chance)>=70)weather.push('risque de pluie élevé');if(weather.length)body+=' Facteurs météo à considérer : '+weather.join(', ')+'.';
    body+=' Facteurs du profil : '+factors.join(', ')+'.';
    return{kind:level==='attention'?'uncertain':'normal',title,body,factors,disclaimer:'Repère indicatif, non validé comme conseil vétérinaire.'};
  }
  global.HorseWeatherEngine={decide};
})(window);
