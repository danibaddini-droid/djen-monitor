export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { numeroOab, ufOab, dataDisponibilizacaoInicio, dataDisponibilizacaoFim, itensPorPagina = 25 } = req.query;
    if (!numeroOab || !ufOab) return res.status(400).json({ error: 'OAB e UF são obrigatórios.' });

    const params = new URLSearchParams({
      numeroOab: String(numeroOab).replace(/\D/g, ''),
      ufOab: String(ufOab).trim().toUpperCase(),
      itensPorPagina: String(itensPorPagina)
    });
    if (dataDisponibilizacaoInicio) params.append('dataDisponibilizacaoInicio', dataDisponibilizacaoInicio);
    if (dataDisponibilizacaoFim) params.append('dataDisponibilizacaoFim', dataDisponibilizacaoFim);

    try {
      const response = await fetch(`https://comunicaapi.pje.jus.br/api/v1/comunicacao?${params.toString()}`, {
        headers: { Accept: 'application/json', 'User-Agent': 'DJEN-Monitor-PWA/1.0' }
      });
      const data = await response.json();
      return res.status(response.status).json(data);
    } catch (err) {
      return res.status(502).json({ error: 'Falha ao consultar CNJ', details: err.message });
    }
  }
