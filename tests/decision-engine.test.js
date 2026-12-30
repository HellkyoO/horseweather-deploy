const test=require('node:test');
const assert=require('node:assert/strict');
global.window=global;
require('../decision-engine.js');
test('moteur retourne un résultat explicable avec données météo',()=>{
 const r=global.HorseWeatherEngine.decide({temp:8,feels:5,wind:12,chance:20},{name:'Ela',coat:'unclipped',sensitivity:'normal',shelter:'yes',condition:'normal'});
 assert.ok(r.title);assert.ok(r.body);assert.ok(Array.isArray(r.factors));
});
test('moteur signale les facteurs de vigilance du profil',()=>{
 const r=global.HorseWeatherEngine.decide({temp:9,feels:7,wind:10,chance:10},{coat:'clipped',sensitivity:'sensitive',shelter:'no',condition:'thin'});
 assert.equal(r.kind,'uncertain');assert.match(r.body,/tondu/);assert.match(r.body,/pas d’abri/);
});
test('moteur ne produit pas de recommandation si la température manque',()=>{
 const r=global.HorseWeatherEngine.decide({temp:null,feels:null},{});
 assert.equal(r.kind,'uncertain');assert.match(r.title,/insuffisantes/);
});
