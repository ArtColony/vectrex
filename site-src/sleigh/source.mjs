// One lazy, line-numbered reader for the assembled widget and its sources.
export function installViewer(beforeOpen) {
  const dialog = document.getElementById('source-dialog');
  if (!dialog.showModal) return;
  const get = id => dialog.querySelector('#'+id);
  const link = document.getElementById('source');
  const select = get('files');
  const listing = get('listing');
  const code = get('code');
  const root = 'https://github.com/ArtColony/vectrex/';
  let request;

  async function load() {
    request?.abort();
    request = new AbortController();
    const {signal} = request;
    const file = select.value;
    const name = file.split('/').pop();
    const bundled = file === 'command.ps';
    const url = bundled || file.startsWith('site-src/') ? name : 'source/'+name;
    get('github').href = root + (bundled ? 'tree/main/gallery/sleigh' : 'blob/main/'+file);
    get('download').href = url;
    get('meta').textContent = 'Loading…';
    get('lines').textContent = code.textContent = '';
    listing.scrollTo(0,0);
    try {
      const response = await fetch(url,{signal});
      if (!response.ok) throw Error(response.status);
      const bytes = await response.arrayBuffer();
      if (signal.aborted) return;
      const text = new TextDecoder().decode(bytes).replace(/\n$/, '');
      const n = text.split('\n').length;
      get('lines').textContent = Array.from({length:n},(_,i) => i+1).join('\n');
      code.textContent = text;
      get('meta').textContent = n+' lines · '+(bytes.byteLength/1024).toFixed(1)+' KB';
    } catch {
      if (signal.aborted) return;
      get('meta').textContent = '';
      code.textContent = 'Could not load this file. Open the GitHub link above.';
    }
  }

  function open() {
    beforeOpen();
    dialog.showModal();
    listing.focus();
    load();
  }
  link.addEventListener('click',event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    open();
  });
  select.addEventListener('change',load);
  get('close-source').onclick = () => dialog.close();
  let backdrop;
  dialog.onpointerdown = e => { backdrop = e.target === dialog; };
  dialog.onclick = e => { if (backdrop && e.target === dialog) dialog.close(); };
  dialog.onclose = () => {
    request?.abort();
    link.focus({preventScroll:true});
  };
  if (location.hash === '#source') open();
}
