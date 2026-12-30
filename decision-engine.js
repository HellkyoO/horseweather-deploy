(function (root, factory) {
  const engine = factory();
  if (typeof module === "object" && module.exports) module.exports = engine;
  if (root) root.HorseWeatherEngine = engine;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const WET_CODES = new Set([51,53,55,56,57,61,63,65,66,67,80,81,82,85,86,95,96,99]);
  const finite = value => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value)) ? Number(value) : null;

  function decide(input, profile) {
    const raw = input || {}, p = profile || {};
    const temp = finite(raw.temp), feels = finite(raw.feels) ?? temp;
    const wind = finite(raw.wind), chance = finite(raw.chance), rain = finite(raw.rain);
    const humidity = finite(raw.humidity), minimum = finite(raw.minimum);
    const night = Boolean(raw.night), codes = Array.isArray(raw.codes) ? raw.codes.map(finite).filter(v => v !== null) : [];
    const cold = night ? (minimum ?? feels) : feels;
    const missing = [];
    if (cold === null) missing.push("température ressentie");
    if (wind === null) missing.push("vent");
    if (chance === null && rain === null && !codes.length) missing.push("précipitations");
    if (missing.length >= 2) return {
      kind:"uncertain", title:"Données météo insuffisantes",
      body:`Impossible d'établir un repère fiable : il manque ${missing.join(", ")}. Réessayez lorsque les prévisions seront disponibles et observez directement votre cheval.`,
      reasons:missing.map(x=>`donnée manquante : ${x}`), score:null, confidence:"faible"
    };

    let coldScore = 0;
    if (cold !== null) coldScore = cold <= 0 ? 3 : cold <= 4 ? 2 : cold <= 8 ? 1 : 0;
    let exposureScore = 0;
    if (wind !== null) exposureScore += wind >= 40 ? 2 : wind >= 25 ? 1 : 0;
    const wetCodeRatio = codes.length ? codes.filter(c=>WET_CODES.has(c)).length / codes.length : 0;
    const rainLikely = (chance ?? 0) >= 60 || (rain ?? 0) >= 1 || wetCodeRatio >= 0.5;
    if (rainLikely) exposureScore += 1;
    if ((rain ?? 0) >= 3 && (wind ?? 0) >= 20) exposureScore += 1;

    let horseModifier = 0;
    if (p.coat === "clipped") horseModifier += 2;
    else if (p.coat === "trace") horseModifier += 1;
    if (p.sensitivity === "sensitive") horseModifier += 2;
    else if (p.sensitivity === "robust") horseModifier -= 1;
    if (p.age === "young" || p.age === "senior") horseModifier += 1;
    if (p.condition === "thin") horseModifier += 1;
    if (p.shelter === "no") horseModifier += 1;
    else if (p.shelter === "partial") horseModifier += 0.5;

    const total = coldScore + exposureScore + horseModifier;
    const wetAndExposed = rainLikely && cold !== null && cold <= 10 && (wind ?? 0) >= 20;
    const reasons = [];
    if (cold !== null && cold <= 8) reasons.push(night ? `minimum ressentie prévue de ${Math.round(cold)} °C` : `ressenti d'environ ${Math.round(cold)} °C`);
    if (wind !== null && wind >= 25) reasons.push(`vent soutenu pouvant atteindre ${Math.round(wind)} km/h`);
    if (rainLikely) reasons.push("conditions humides possibles ou précipitations relevées");
    if (p.coat === "clipped") reasons.push("cheval tondu");
    else if (p.coat === "trace") reasons.push("tonte partielle");
    if (p.sensitivity === "sensitive") reasons.push("sensibilité au froid renseignée");
    if (p.age === "young" || p.age === "senior") reasons.push("âge nécessitant une vigilance individualisée");
    if (p.condition === "thin") reasons.push("état corporel renseigné comme plutôt maigre");
    if (p.shelter === "no") reasons.push("pas d'abri accessible renseigné");
    else if (p.shelter === "partial") reasons.push("abri seulement partiellement accessible");

    let result;
    if (wetAndExposed) result = {
      kind:"rain", title:"Protection contre les intempéries à évaluer",
      body:"La fraîcheur, les précipitations possibles et l'exposition au vent se combinent. Si une protection est nécessaire, vérifiez qu'elle est adaptée, imperméable et respirante, et qu'elle ne tient pas trop chaud."
    };
    else if (total >= 7 || (cold !== null && cold <= 0 && total >= 5)) result = {
      kind:"warm", title:"Protection contre le froid à évaluer",
      body:"Plusieurs facteurs de vigilance sont réunis. Évaluez les besoins propres à ce cheval et contrôlez régulièrement sa chaleur, sa transpiration et son comportement."
    };
    else if (total >= 3 || (cold !== null && cold <= 8) || (wind ?? 0) >= 30 || rainLikely) result = {
      kind:"watch", title:"Couverture légère à évaluer",
      body:"La situation mérite une vérification individuelle. Une couverture légère peut être envisagée si le cheval montre des signes d'inconfort ou s'il est réellement exposé."
    };
    else result = {
      kind:"none", title:"Pas de couverture particulièrement indiquée",
      body:"Les informations disponibles ne font pas ressortir de besoin évident de couverture. Cette indication reste à confirmer par l'observation du cheval et de son environnement."
    };

    if (p.shelter === "yes" && result.kind !== "none") result.body += " L'accès à un abri est un élément favorable, sans supprimer le besoin d'observer le cheval.";
    if (reasons.length) result.body += ` Facteurs relevés : ${reasons.slice(0,4).join(" ; ")}.`;
    if (humidity !== null && humidity >= 85) result.body += " L'humidité de l'air est élevée ; elle est affichée comme contexte, sans être utilisée seule pour décider d'une couverture.";
    return { ...result, reasons, score:Number(total.toFixed(1)), confidence:missing.length ? "partielle" : "standard" };
  }
  return { decide };
});
