// Vercel 서버 함수: 카카오 책 검색 API를 대신 호출해 REST API 키를 숨긴다.
module.exports = async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 60);
  if (!q) return res.status(200).json({ items: [] });
  try {
    const r = await fetch(
      'https://dapi.kakao.com/v3/search/book?size=8&query=' + encodeURIComponent(q),
      { headers: { Authorization: 'KakaoAK ' + process.env.KAKAO_REST_KEY } }
    );
    if (!r.ok) return res.status(502).json({ error: 'upstream ' + r.status });
    const j = await r.json();
    res.setHeader('Cache-Control', 's-maxage=3600');
    return res.status(200).json({
      items: (j.documents || []).map(d => ({
        title: d.title, authors: d.authors, publisher: d.publisher, thumb: d.thumbnail
      }))
    });
  } catch (e) {
    return res.status(500).json({ error: 'fail' });
  }
};
