async function trace() {
  let url = 'http://localhost:3030/independent';
  console.log('--- Tracing without cookie ---');
  for (let i = 0; i < 15; i++) {
    const res = await fetch(url, { redirect: 'manual' });
    const loc = res.headers.get('location');
    console.log(i, 'URL:', url, 'Status:', res.status, 'Location:', loc);
    if (res.status >= 300 && res.status < 400 && loc) {
      url = new URL(loc, url).href;
    } else {
      break;
    }
  }
}

trace().catch(console.error);
