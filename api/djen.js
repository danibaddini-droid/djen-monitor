export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const { numeroOab, ufOab, dataDisponibilizacaoInicio, dataDisponibilizacaoFim, itensPorPagina = 25 } = req.query;
  if (!numeroOab || !ufOab) {
    return res.status(400).json({ error: 'Número da OAB e UF são obrigatórios.' });
  }

  const params = new URLSearchParams({
    numeroOab: String(numeroOab).replace(/\D/g, ''),
    ufOab: String(ufOab).trim().toUpperCase(),
    pagina: '1',
    itensPorPagina: String(itensPorPagina)
  });

  if (dataDisponibilizacaoInicio) params.append('dataDisponibilizacaoInicio', dataDisponibilizacaoInicio);
  if (dataDisponibilizacaoFim) params.append('dataDisponibilizacaoFim', dataDisponibilizacaoFim);

  const urlCnj = `https://comunicaapi.pje.jus.br/api/v1/comunicacao?${params.toString()}`;

  try {
    const response = await fetch(urlCnj, {
      method: 'GET',
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'Origin': 'https://comunica.pje.jus.br',
        'Referer': 'https://comunica.pje.jus.br/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
      }
    });

    const text = await response.text();
    if (!response.ok) {
      return res.status(response.status).json({
        error: `O servidor do CNJ retornou erro ${response.status}.`,
        details: text.slice(0, 300)
      });
    }

    const data = JSON.parse(text);
    return res.status(200).json(data);
  } catch (err) {
    return res.status(502).json({
      error: 'Tempo esgotado ou falha de conexão com comunicaapi.pje.jus.br.',
      details: err.message
    });
  }
}
