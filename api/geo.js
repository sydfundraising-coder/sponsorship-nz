// Vercel serverless function: GET /api/geo
// Returns the visitor's approximate location from Vercel's IP-geolocation headers.
// Used by zholi.html to show donors only the mandir(s) near them.
// Nothing is stored; the response is not cached.
module.exports = (req, res) => {
  const h = (k) => req.headers[k] || null;
  const num = (v) => (v == null || v === '' || isNaN(parseFloat(v)) ? null : parseFloat(v));
  let city = h('x-vercel-ip-city');
  try { city = city ? decodeURIComponent(city) : null; } catch (e) { /* keep raw */ }
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  res.status(200).send(JSON.stringify({
    country: h('x-vercel-ip-country'),
    region: h('x-vercel-ip-country-region'),
    city,
    lat: num(h('x-vercel-ip-latitude')),
    lng: num(h('x-vercel-ip-longitude')),
  }));
};
