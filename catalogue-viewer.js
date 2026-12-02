const id = new URLSearchParams(location.search).get('id');
try {
  const response = await fetch('./catalog-links.json?v=20261202-current');
  if (!response.ok) throw new Error('Catalogue list unavailable');
  const { catalogs } = await response.json();
  if (!id || !Object.hasOwn(catalogs, id)) throw new Error('Unknown catalogue');
  const entry = catalogs[id];
  const url = new URL(entry.url);
  if (url.origin !== 'https://www.mercedes-benz.co.kr' || !/\.pdf$/i.test(url.pathname)) throw new Error('Invalid catalogue');
  document.title = document.getElementById('title').textContent = entry.title + ' 공식 카탈로그';
  const download = document.getElementById('download');
  download.href = url.href;
  download.rel = 'noopener noreferrer';
  download.target = '_blank';
  download.hidden = false;
} catch {
  document.getElementById('status').textContent = '벤츠코리아 공식 목록에서 해당 차종을 선택해 주세요.';
}
