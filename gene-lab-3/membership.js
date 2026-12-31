(function () {
  'use strict';
  const api = document.querySelector('meta[name="gene-membership-api"]')?.content;
  const storageKey = 'sjq-gene-member-session', returnKey = 'sjq-gene-member-return';
  let token = '', email = '', expires = 0, checked = 0, lang = 'zh', redraw = () => {}, dialog;
  try { token = localStorage.getItem(storageKey) || ''; } catch {}
  const tr = (zh, en) => lang === 'zh' ? zh : en;
  const active = () => Boolean(token && expires > Date.now() && checked > Date.now() - 300000);
  function saveToken(value) {
    token = value;
    try { value ? localStorage.setItem(storageKey, value) : localStorage.removeItem(storageKey); } catch {}
  }
  async function call(path, body = {}, authenticated = true) {
    const response = await fetch(new URL('/membership/' + path, api), {
      method: 'POST', headers: { 'Content-Type': 'application/json', ...(authenticated && token ? { Authorization: 'Bearer ' + token } : {}) },
      body: JSON.stringify(body), signal: AbortSignal.timeout(20000)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) { const error = new Error(data.error || 'unavailable'); error.status = response.status; throw error; }
    return data;
  }
  function accept(data) { email = data.email || email; expires = Number(data.expires) || 0; checked = Date.now(); }
  function clear() { saveToken(''); email = ''; expires = checked = 0; }
  async function ensure() {
    if (!token) return false;
    try { accept(await call('status')); return active(); }
    catch (e) { expires = checked = 0; if (e.status === 401) clear(); return false; }
  }
  function node(parent, tag, value, cls) {
    const n = document.createElement(tag); if (value) n.textContent = value; if (cls) n.className = cls; parent.append(n); return n;
  }
  function button(parent, label, cls, action) {
    const b = node(parent, 'button', label, cls || 'btn'); b.type = 'button';
    b.onclick = async () => {
      if (b.disabled) return;
      b.disabled = true;
      try { await action(); } catch (e) { message(e.message === 'rate' ? tr('请求次数过多，请稍后重试。', 'Too many requests. Try again later.') : tr('操作失败，请稍后重试。', 'Something went wrong. Please try again.')); }
      finally { b.disabled = false; }
    };
    return b;
  }
  function message(value) {
    const target = dialog?.querySelector('.membership-error');
    if (target) target.textContent = value;
  }
  function shell(title) {
    if (!dialog) {
      dialog = document.createElement('dialog'); dialog.className = 'membership-dialog';
      document.body.append(dialog); dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    }
    dialog.replaceChildren();
    const head = node(dialog, 'div', '', 'membership-head'); node(head, 'h2', title);
    button(head, '✕', 'btn ghost', () => dialog.close()).setAttribute('aria-label', tr('关闭', 'Close'));
    const body = node(dialog, 'div', '', 'membership-body');
    if (!dialog.open) dialog.showModal();
    return body;
  }
  function errorLine(body) { node(body, 'p', '', 'membership-error').setAttribute('role', 'status'); }
  const passPrice = () => tr('¥69', 'US$29');
  function benefit(parent, symbol, title, desc) {
    const card = node(parent, 'div', '', 'membership-benefit');
    node(card, 'span', symbol, 'membership-benefit-icon');
    const copy = node(card, 'div', '', 'membership-benefit-copy');
    node(copy, 'strong', title);
    node(copy, 'span', desc);
  }
  function plans() {
    const body = shell(tr('全站会员', 'All-access membership'));
    const hero = node(body, 'section', '', 'membership-hero');
    node(hero, 'span', tr('全站通享 · 6 个月', 'ALL ACCESS · 6 MONTHS'), 'membership-kicker');
    node(hero, 'h3', tr('全站所有内容，全部解锁', 'Everything in the lab, unlocked'), 'membership-hero-title');
    node(hero, 'p', tr('无限制使用全部报告功能。人群匹配、成分拆解、基因热力图，一次全部打开。', 'Unlimited use of every report feature. Matches, components and heatmaps, all opened at once.'), 'membership-hero-text');
    const price = node(hero, 'div', '', 'membership-hero-price');
    node(price, 'b', passPrice(), 'membership-hero-amount');
    node(price, 'span', tr('/ 6 个月 · 一次付款', '/ 6 months · one payment'), 'membership-hero-note');
    button(hero, active() ? tr('查看会员权益', 'View membership') : tr('立即解锁全部内容', 'Unlock everything'), 'btn primary membership-cta', () => active() ? account() : token ? checkout() : emailStep('join'));
    node(hero, 'p', tr('一次付款，到期后手动续费。', 'One payment. Renew manually when the pass expires.'), 'membership-hero-foot');
    const benefits = node(body, 'div', '', 'membership-benefits');
    benefit(benefits, '∞', tr('不限次数', 'Unlimited reports'), tr('6 个月内不限次数生成完整报告', 'Unlimited full reports for 6 months'));
    benefit(benefits, '◎', tr('全部匹配', 'All matches'), tr('全部人群匹配结果，不再只显示前面几条', 'Every population match, no preview cut-off'));
    benefit(benefits, '◈', tr('全部成分', 'All components'), tr('祖源、23魔方、微基因三个标签全部展开', 'Ancestry, 23Mofang and WeGene fully expanded'));
    benefit(benefits, '▦', tr('完整热力图', 'Full heatmap'), tr('解锁色阶和完整地图，所有样本都能看', 'Unlock the colour scale and the full map for every sample'));
    if (!active()) button(body, tr('已有会员？邮箱登录', 'Already a member? Sign in'), 'btn ghost membership-login', () => emailStep('login'));
    node(body, 'p', tr('致力于做全中国第一的分子人类学网站——参考数据与分析模型持续更新，让每一份报告更完整、更准确。', 'Committed to building China’s #1 molecular anthropology website — reference data and analytical models are continuously updated, making every report more complete and accurate.'), 'membership-note membership-slogan');
    errorLine(body);
  }
  function emailStep(mode) {
    const body = shell(tr('邮箱登录', 'Sign in with email'));
    node(body, 'p', tr('输入邮箱接收验证码，无需设置密码。', 'Enter your email to receive a code. No password needed.'));
    const label = node(body, 'label', tr('邮箱', 'Email'), 'membership-label');
    const input = node(label, 'input'); input.type = 'email'; input.autocomplete = 'email';
    button(body, tr('发送验证码', 'Send code'), 'btn primary', async () => {
      if (!input.reportValidity()) return;
      const result = await call('request-code', { email: input.value.trim() }, false); codeStep(mode, result.challenge);
    });
    button(body, tr('返回方案', 'Back to plans'), 'btn ghost', plans); errorLine(body);
    input.focus();
  }
  function codeStep(mode, challenge) {
    const body = shell(tr('验证邮箱', 'Verify email'));
    node(body, 'p', tr('请输入邮件中的六位验证码，10分钟内有效。', 'Enter the six-digit code from your email. It expires in 10 minutes.'));
    const label = node(body, 'label', tr('验证码', 'Code'), 'membership-label');
    const input = node(label, 'input'); input.inputMode = 'numeric'; input.autocomplete = 'one-time-code'; input.maxLength = 6;
    button(body, tr('验证并继续', 'Verify and continue'), 'btn primary', async () => {
      if (!/^\d{6}$/.test(input.value.trim())) { message(tr('请输入六位验证码。', 'Enter six digits.')); return; }
      const result = await call('verify-code', { challenge, code: input.value.trim() }, false);
      saveToken(result.token); accept(result); redraw();
      if (mode === 'join' && !active()) {
        try { await goCheckout(); }
        catch { checkout(); message(tr('支付页面暂时无法打开，请重试。', 'Unable to open checkout. Please retry.')); }
      } else account();
    });
    button(body, tr('重新输入邮箱', 'Use another email'), 'btn ghost', () => emailStep(mode)); errorLine(body); input.focus();
  }
  async function goCheckout() {
    const result = await call('create-checkout', { lang });
    const url = new URL(result.url);
    if (url.protocol !== 'https:' || url.hostname !== 'checkout.stripe.com') throw new Error('checkout');
    location.assign(url.href);
  }
  function checkout() {
    const body = shell(tr('确认半年会员', 'Confirm 6-month pass'));
    node(body, 'p', passPrice() + tr(' 一次付款，6 个月内无限制使用，全站内容全部解锁。', ' once for six months of unlimited use with everything unlocked.'));
    button(body, tr('前往 Stripe 支付', 'Continue to Stripe'), 'btn primary', async () => {
      await goCheckout();
    });
    button(body, tr('返回方案', 'Back to plans'), 'btn ghost', plans); errorLine(body);
  }
  function account() {
    if (!token || !active()) { plans(); return; }
    const body = shell(tr('会员中心', 'Membership account'));
    const card = node(body, 'section', '', 'membership-hero membership-status-card');
    node(card, 'span', tr('全站会员已开通', 'ALL ACCESS ACTIVE'), 'membership-kicker');
    node(card, 'h3', tr('全站所有内容，全部解锁', 'Everything in the lab, unlocked'), 'membership-hero-title');
    node(card, 'p', email, 'membership-hero-text');
    node(card, 'p', tr('有效期至 ', 'Expires ') + new Date(expires).toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-AU'), 'membership-hero-text');
    button(card, tr('续费半年', 'Renew for 6 months'), 'btn primary membership-cta', checkout);
    button(body, tr('退出登录', 'Sign out'), 'btn ghost', async () => {
      try { await call('logout'); } finally { clear(); dialog.close(); redraw(); }
    }); errorLine(body);
  }
  async function finishReturn() {
    let id = '';
    try { id = sessionStorage.getItem(returnKey) || ''; } catch {}
    if (!id) return;
    if (!token) { emailStep('login'); return; }
    try {
      const result = await call('complete', { sessionId: id }); accept(result);
      if (!active()) throw new Error('pending');
      sessionStorage.removeItem(returnKey); redraw(); account();
    } catch {
      const body = shell(tr('确认会员付款', 'Confirm membership payment'));
      node(body, 'p', tr('付款确认尚未完成，请稍后重新验证。', 'Payment is not confirmed yet. Please retry.'));
      button(body, tr('重新验证付款', 'Retry verification'), 'btn primary', finishReturn); errorLine(body);
    }
  }
  window.SJQMembership = Object.freeze({
    isUnlocked: active, ensure,
    async start(callback) {
      redraw = callback;
      const url = new URL(location.href), id = url.searchParams.get('membership_session_id');
      if (id) {
        try { sessionStorage.setItem(returnKey, id); } catch {}
        url.searchParams.delete('membership_session_id'); history.replaceState(null, '', url);
      }
      await ensure(); redraw(); await finishReturn();
    },
    refreshHeader(language, callback) {
      lang = language; redraw = callback;
      const b = document.getElementById('membershipAccount');
      if (b) { b.hidden = false; b.textContent = tr('会员中心', 'Membership'); b.onclick = async () => { await ensure(); redraw(); account(); }; }
    },
  });
  window.addEventListener('focus', () => { if (token) ensure().then(redraw); });
})();
