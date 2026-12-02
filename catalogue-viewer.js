const $ = id => document.getElementById(id);
const [title, prev, next, pages, zoomOut, zoomIn, download, reader, status, canvas] =
  ['title', 'prev', 'next', 'pages', 'zoomOut', 'zoomIn', 'download', 'reader', 'status', 'page'].map($);
const pdfJsRoot = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.624/';
let pdf;
let pageNumber = 1;
let zoom = 1;
let rendering = false;
let resizeTimer;

function updateControls() {
  prev.disabled = rendering || pageNumber === 1;
  next.disabled = rendering || pageNumber === pdf.numPages;
  zoomOut.disabled = rendering || zoom <= 0.75;
  zoomIn.disabled = rendering || zoom >= 2.5;
}

async function renderPage() {
  if (rendering) return;
  rendering = true;
  updateControls();
  try {
    const page = await pdf.getPage(pageNumber);
    const original = page.getViewport({scale:1});
    const availableWidth = Math.max(200, reader.clientWidth - 32);
    const scale = Math.min(availableWidth, 1100) / original.width * zoom;
    const viewport = page.getViewport({scale});
    const density = Math.min(window.devicePixelRatio || 1, 2, 4096 / Math.max(viewport.width, viewport.height));
    canvas.width = Math.ceil(viewport.width * density);
    canvas.height = Math.ceil(viewport.height * density);
    canvas.style.width = Math.ceil(viewport.width) + 'px';
    canvas.style.height = Math.ceil(viewport.height) + 'px';
    await page.render({canvas, viewport, transform:[density,0,0,density,0,0]}).promise;
    pages.textContent = pageNumber + ' / ' + pdf.numPages;
    canvas.hidden = false;
    status.hidden = true;
  } catch {
    canvas.hidden = true;
    status.hidden = false;
    status.textContent = '이 페이지를 표시할 수 없습니다. 다른 페이지로 이동하거나 PDF를 다운로드할 수 있습니다.';
  } finally {
    rendering = false;
    updateControls();
  }
}

try {
  const id = new URLSearchParams(location.search).get('id');
  const response = await fetch('./catalog-links.json?v=20261202-current');
  if (!response.ok) throw new Error('Catalogue index unavailable');
  const {catalogs} = await response.json();
  if (!id || !Object.hasOwn(catalogs, id)) throw new Error('Unknown catalogue');
  const entry = catalogs[id];
  const url = new URL(entry.url);
  if (url.origin !== 'https://www.mercedes-benz.co.kr' || !url.pathname.toLowerCase().endsWith('.pdf')) throw new Error('Invalid catalogue');
  document.title = title.textContent = entry.title + ' 공식 카탈로그';
  download.href = url.href;
  download.target = '_blank';
  download.rel = 'noopener noreferrer';
  download.hidden = false;
  const {getDocument, GlobalWorkerOptions} = await import(pdfJsRoot + 'legacy/build/pdf.mjs');
  GlobalWorkerOptions.workerSrc = pdfJsRoot + 'legacy/build/pdf.worker.mjs';
  const relay = 'https://kjm-approach-auth.kjm032900.workers.dev/public-catalogue.pdf?id=' + encodeURIComponent(id);
  const openPdf = source => getDocument({
    url:source, disableStream:true, cMapUrl:pdfJsRoot + 'cmaps/', cMapPacked:true,
    standardFontDataUrl:pdfJsRoot + 'standard_fonts/', wasmUrl:pdfJsRoot + 'wasm/'
  }).promise;
  try { pdf = await openPdf(url.href); }
  catch { pdf = await openPdf(relay); }
  prev.addEventListener('click', () => { pageNumber--; renderPage(); });
  next.addEventListener('click', () => { pageNumber++; renderPage(); });
  zoomOut.addEventListener('click', () => { zoom -= 0.25; renderPage(); });
  zoomIn.addEventListener('click', () => { zoom += 0.25; renderPage(); });
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderPage, 150);
  });
  await renderPage();
} catch (error) {
  console.error('Catalogue viewer:', error.message);
  status.textContent = 'PDF를 불러오지 못했습니다. 공식 카탈로그 목록에서 해당 차종을 확인해 주세요.';
}