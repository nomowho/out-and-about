{
  const btn = document.getElementById('copy'), note = document.getElementById('note'), pre = document.getElementById('text');
  btn.addEventListener('click', async () => {
    try {
      try { await navigator.clipboard.writeText(pre.textContent); }
      catch { const a = document.createElement('textarea'); a.value = pre.textContent; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); if (!ok) throw 0; }
      btn.textContent = '已複製'; note.textContent = '建議貼到 Claude 製作，記得把【】裡的內容換成你的行程。'; setTimeout(() => { btn.textContent = '複製 prompt'; }, 2500); }
    catch { getSelection().selectAllChildren(pre); note.textContent = '瀏覽器擋住了自動複製，文字已經幫你選好，請手動複製。'; }
  });
  const v = document.getElementById('film');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) v.play().catch(() => {});
}
