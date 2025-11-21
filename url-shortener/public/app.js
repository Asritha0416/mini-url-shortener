async function fetchLinks(){
  const r = await fetch('/api/links');
  const data = await r.json();
  const area = document.getElementById('linksArea');
  if(!data || data.length === 0) { area.innerHTML = '<div class="muted">No links yet.</div>'; return; }
  let html = '<table><thead><tr><th>Short</th><th>Original</th><th>Clicks</th></tr></thead><tbody>';
  data.forEach(l => {
    html += `<tr>
      <td><a href="/${l.shortId}" target="_blank" rel="noreferrer">${l.shortId}</a></td>
      <td style="max-width:400px;overflow:hidden;text-overflow:ellipsis;">${l.url}</td>
      <td>${l.clicks || 0}</td>
    </tr>`;
  });
  html += '</tbody></table>';
  area.innerHTML = html;
}

document.getElementById('createForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const url = document.getElementById('url').value.trim();
  const title = document.getElementById('title').value.trim();
  if(!url) return alert('Please enter a URL');
  const res = await fetch('/api/links', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, title })
  });
  const data = await res.json();
  if(res.ok){
    const out = document.getElementById('result');
    out.innerHTML = `Short URL: <a href="${data.shortUrl}" target="_blank">${data.shortUrl}</a>`;
    document.getElementById('url').value=''; document.getElementById('title').value='';
    fetchLinks();
  } else {
    alert(data.error || 'Error creating link');
  }
});

// initial load
fetchLinks();
