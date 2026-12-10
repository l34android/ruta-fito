const UA = { 'User-Agent': 'ruta-fito-diag/1 (github l34android/ruta-fito)' };
const sleep = (ms) => new Promise((s) => setTimeout(s, ms));
const R = 6371, rad = Math.PI / 180;
const hv = (a, b) => { const h = Math.sin((b[1] - a[1]) * rad / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin((b[0] - a[0]) * rad / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
async function nom(q) { const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=3&countrycodes=ar&q=${encodeURIComponent(q)}`, { headers: UA }); const j = await r.json(); await sleep(1100); return j.map((x) => [+x.lat, +x.lon, x.display_name.slice(0, 70)]); }
for (const q of ['Automóvil Club Argentino, Villa María', 'Automóvil Club Argentino, Zárate', 'Automóvil Club Argentino, San Nicolás de los Arroyos', 'Automóvil Club Argentino, Rosario', 'Automóvil Club Argentino, Bell Ville', 'Automóvil Club Argentino, Cañada de Gómez', 'Automóvil Club Argentino, San Pedro']) console.log('NOM', q, JSON.stringify(await nom(q)));
const start = [-57.88337, -34.87194], end = [-64.2953, -31.2945]; // Berisso, Villa Allende (approx)
const r = await (await fetch(`https://router.project-osrm.org/route/v1/driving/${start.join(',')};${end.join(',')}?overview=full&geometries=geojson`)).json();
const coords = r.routes[0].geometry.coordinates; console.log('ROUTE', Math.round(r.routes[0].distance / 1000), 'km', Math.round(r.routes[0].duration / 60), 'min');
const cum = [0]; for (let i = 1; i < coords.length; i++) cum.push(cum[i - 1] + hv(coords[i - 1], coords[i]));
const q = `[out:json][timeout:90];(node["amenity"="fuel"][~"^(name|operator|brand|official_name)$"~"ACA|Autom[oó]vil Club",i](-35.0,-64.6,-31.1,-57.7);way["amenity"="fuel"][~"^(name|operator|brand|official_name)$"~"ACA|Autom[oó]vil Club",i](-35.0,-64.6,-31.1,-57.7);node["amenity"="fuel"]["name"~"ACA|Automóvil Club|Automovil Club",i](-35.0,-64.6,-31.1,-57.7);way["amenity"="fuel"]["name"~"ACA|Automóvil Club|Automovil Club",i](-35.0,-64.6,-31.1,-57.7);node["amenity"="fuel"]["operator"~"ACA|Automóvil Club",i](-35.0,-64.6,-31.1,-57.7);way["amenity"="fuel"]["operator"~"ACA|Automóvil Club",i](-35.0,-64.6,-31.1,-57.7););out center;`;
const ovr = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...UA } });
const ovt = await ovr.text(); console.log('OVERPASS', ovr.status, ovt.length); const ov = JSON.parse(ovt); console.log('elements', ov.elements.length);
const rows = [];
for (const e of ov.elements) {
  const p = [e.lon ?? e.center.lon, e.lat ?? e.center.lat];
  let best = 1e9, bi = 0; for (let i = 0; i < coords.length; i += 3) { const d = hv(p, coords[i]); if (d < best) { best = d; bi = i; } }
  if (best < 8) rows.push([Math.round(cum[bi]), best.toFixed(1), e.tags.name, e.tags.operator || '', p[1].toFixed(5), p[0].toFixed(5)]);
}
rows.sort((a, b) => a[0] - b[0]).forEach((x) => console.log('ACA', x.join(' | ')));
