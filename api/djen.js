export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const query = new URLSearchParams(req.query).toString();
  const workerUrl = `https://djen-monitor.danibaddiniadv.workers.dev/?${query}`;

  try {
    const response = await fetch(workerUrl);
    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(502).json({
      error: 'Erro ao consultar o túnel brasileiro (Worker)',
      details: err.message
    });
  }
}
