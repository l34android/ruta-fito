const UA = { 'User-Agent': 'ruta-fito-diag/1 (github l34android/ruta-fito)', 'Content-Type': 'application/x-www-form-urlencoded' };
const spots = { maschwitz: [-34.38, -58.74, 6000], villamaria: [-32.41, -63.24, 5000], rosario: [-32.949, -60.638, 800] };
for (const [k, [lat, lon, r]] of Object.entries(spots)) {
  const q = `[out:json][timeout:60];(node["amenity"="fuel"](around:${r},${lat},${lon});way["amenity"="fuel"](around:${r},${lat},${lon}););out center tags;`;
  const res = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: UA });
  const j = JSON.parse(await res.text());
  for (const e of j.elements) { const t = e.tags || {}; console.log(k, '|', t.name || '-', '|', t.brand || '-', '|', t.operator || '-', '|', (e.lat ?? e.center.lat).toFixed(5), (e.lon ?? e.center.lon).toFixed(5), '|', t['addr:street'] || '', t['addr:housenumber'] || ''); }
  await new Promise((s) => setTimeout(s, 2000));
}
// Route with candidate stops for distances
const pts = [[-57.88337, -34.87194], [-58.7600, -34.3790], [-60.6382, -32.9499], [-63.2436, -32.4106], [-64.2976, -31.2936]];
const r = await (await fetch(`https://router.project-osrm.org/route/v1/driving/${pts.map((p) => p.join(',')).join(';')}?overview=false`)).json();
console.log('LEGS', r.routes[0].legs.map((l) => Math.round(l.distance / 1000) + 'km/' + Math.round(l.duration / 60) + 'm').join(' '), 'total', Math.round(r.routes[0].distance / 1000));
