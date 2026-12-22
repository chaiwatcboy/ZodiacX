// ติดตั้งเป็นแอป และเปิดใช้แบบออฟไลน์
// ปุ่มติดตั้ง: ใส่ data-install ที่ปุ่มใดก็ได้ในหน้า (ซ่อนเองเมื่อติดตั้งแล้วหรือเบราว์เซอร์ไม่รองรับ)
(() => {
  const script = document.currentScript;
  const appName = script.dataset.name || document.title;
  const iosNote = script.dataset.iosNote || '';
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // เบราว์เซอร์ที่เปิดอยู่ในแอปแชตหรือโซเชียล ติดตั้งแอปไม่ได้
  const inApp = /\bLine\/|FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly/i.test(ua);
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let promptEvent = null;

  function refresh() {
    const show = !installed() && !!(promptEvent || isIOS || inApp);
    document.querySelectorAll('[data-install]').forEach(el => {
      el.hidden = !show;
      el.style.display = show ? '' : 'none';
    });
  }

  function guide(title, steps, note) {
    const box = document.createElement('dialog');
    box.setAttribute('aria-label', title);
    box.style.cssText = 'border:0;border-radius:18px;padding:20px;width:min(400px,calc(100% - 32px));margin:auto;background:#fff;color:#1e293b;font-size:16px;line-height:1.6;box-shadow:0 20px 60px rgba(0,0,0,.4)';
    const h = document.createElement('h2');
    h.textContent = title;
    h.style.cssText = 'font-size:19px;font-weight:700;margin:0 0 10px;color:#0f172a';
    const list = document.createElement('ol');
    list.style.cssText = 'margin:0 0 12px;padding-left:24px;list-style:decimal';
    steps.forEach(s => { const li = document.createElement('li'); li.textContent = s; li.style.margin = '6px 0'; list.append(li); });
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'เข้าใจแล้ว';
    close.style.cssText = 'width:100%;min-height:48px;border:0;border-radius:12px;background:#0f172a;color:#fff;font:inherit;font-weight:600;cursor:pointer';
    close.onclick = () => box.close();
    box.append(h, list);
    if (note) { const p = document.createElement('p'); p.textContent = note; p.style.cssText = 'margin:0 0 14px;font-size:14.5px;color:#475569'; box.append(p); }
    box.append(close);
    box.addEventListener('close', () => box.remove());
    box.addEventListener('click', e => { if (e.target === box) box.close(); });
    document.body.append(box);
    box.showModal();
  }

  async function install() {
    if (promptEvent) {
      const event = promptEvent;
      promptEvent = null;
      event.prompt();
      await event.userChoice;
      refresh();
    } else if (inApp) {
      guide('เปิดในเบราว์เซอร์ก่อน', ['แตะเมนู ⋯ หรือปุ่มแชร์ของแอปนี้', `เลือก “เปิดในเบราว์เซอร์” (${isIOS ? 'Safari' : 'Chrome'})`, 'แล้วกดปุ่มติดตั้งอีกครั้ง']);
    } else {
      guide(`ติดตั้ง ${appName}`, ['แตะปุ่มแชร์ของเบราว์เซอร์ (สี่เหลี่ยมมีลูกศรชี้ขึ้น)', 'เลื่อนลงแล้วเลือก “เพิ่มไปยังหน้าจอโฮม”', 'แตะ “เพิ่ม”'], iosNote);
    }
  }

  // แอปที่ติดตั้งแล้วเก็บไฟล์ที่เหลือไว้ใช้ออฟไลน์ให้ครบ
  const saveAll = () => navigator.serviceWorker?.ready.then(reg => reg.active?.postMessage('save-all')).catch(() => {});

  addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptEvent = e; refresh(); });
  addEventListener('appinstalled', () => { promptEvent = null; refresh(); saveAll(); });
  document.addEventListener('click', e => { if (e.target.closest?.('[data-install]')) install(); });

  function start() {
    refresh();
    if ('serviceWorker' in navigator && isSecureContext) {
      navigator.serviceWorker.register('sw.js').catch(e => console.warn('ใช้ออฟไลน์ไม่ได้:', e));
      if (installed()) saveAll();
    }
  }
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
