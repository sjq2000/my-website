(function () {
  'use strict';

  const field = id => document.getElementById(id);
  const results = field('results');
  const report = field('heightPredictionReport');
  const assessment = field('heightAssessment');
  const assessmentDetails = field('heightAssessmentDetails');
  const developerButton = field('heightDeveloperOpen');
  const developerStatus = field('heightDeveloperStatus');
  const assessmentGenerate = field('heightAssessmentGenerate');
  const assessmentReport = field('heightAssessmentReport');
  const notice = field('heightCheckoutNotice');
  const retry = field('heightCheckoutRetry');
  const predictionIds = ['sex', 'birthYear', 'birthMonth', 'measureYear', 'measureMonth', 'currentHeight'];
  const contextIds = ['targetSex', 'fatherHeight', 'motherHeight'];
  const assessmentIds = ['vitaminD', 'animalProtein', 'calciumIntake', 'sleepHours', 'exerciseLevel'];
  const products = { hp: ['hp'], ga: ['ga'], both: ['hp', 'ga'] };
  const storageKey = 'sjq-height-checkout-v2';
  const verifyUrl = notice.dataset.verifyUrl || '';
  const developerStorageKey = 'sjq-height-developer-ticket';
  const developerPublicKey = {
    kty: 'EC',
    crv: 'P-256',
    x: 'hpsmBgfWNgIAX8B1NpitQCwDlvXjValnhBjZ6NBABsI',
    y: 'UGASq_jjI8ONmy8Pde7vAYlmPEpQg4z8yz3tjucIB7M'
  };
  let developerUntil = 0;
  let developerActive = false;

  function read(storage, key) {
    try { return JSON.parse(window[storage].getItem(key)) || {}; }
    catch (_) { return {}; }
  }

  const state = read('sessionStorage', storageKey);
  // Existing purchases already open in this browser remain usable during the migration.
  const previous = verifyUrl ? {} : read('localStorage', 'sjq-height-unlock');
  state.receipts = Array.isArray(state.receipts) ? state.receipts : [];

  function save() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(state));
      return true;
    } catch (_) { return false; }
  }

  function display(zh, en, { retryable = false, focus = false } = {}) {
    notice.textContent = document.documentElement.lang.startsWith('en') ? en : zh;
    notice.hidden = !zh;
    retry.hidden = !retryable;
    if (focus) notice.focus();
  }

  function values(ids) {
    return Object.fromEntries(ids.map(id => [id, field(id).value]));
  }

  function measurementKey() {
    const [sex, ...measurements] = predictionIds.map(id => field(id).value);
    return JSON.stringify([sex, ...measurements.map(Number)]);
  }

  function owns(product) {
    return (developerActive && Date.now() < developerUntil) || previous[product] === true || state.receipts.some(receipt =>
      receipt.measurement === measurementKey() && products[receipt.product]?.includes(product));
  }

  function renderAssessment() {
    const data = window.heightPredictionData;
    if (!data || !owns('ga')) {
      assessmentReport.hidden = true;
      return;
    }
    assessmentReport.innerHTML = window.renderHeightGrowthReport({
      ...data,
      ...values(assessmentIds),
      exerciseLevel: field('exerciseLevel').value || 50
    });
    assessmentReport.hidden = false;
  }

  function update() {
    const hasPrediction = owns('hp');
    const hasAssessment = owns('ga');
    results.classList.toggle('locked', !hasPrediction);
    report.inert = !hasPrediction;
    document.querySelector('[data-height-buy="both"]').hidden = hasAssessment;
    document.querySelector('[data-height-buy="ga"]').hidden = hasAssessment;
    if (hasAssessment && assessmentGenerate.hidden) assessmentDetails.open = true;
    assessmentGenerate.hidden = !hasAssessment;
    renderAssessment();
    window.dispatchEvent(new Event('sjq-height-report-updated'));
  }

  function restore(draft) {
    for (const [id, value] of Object.entries(draft.fields)) {
      if ([...predictionIds, ...contextIds, ...assessmentIds].includes(id)) field(id).value = value;
    }
    window.calculate();
  }

  function grant(product, draft) {
    if (product !== draft.product || !products[product]) return false;
    if (!state.receipts.some(receipt => receipt.reference === draft.reference)) {
      state.receipts.push({ reference: draft.reference, measurement: draft.measurement, product });
    }
    state.last = draft;
    delete state.pending;
    delete state.returnSession;
    save();
    restore(draft);
    display('已解锁本次报告。', 'Your report is unlocked.');
    (product === 'ga' ? assessment : results).scrollIntoView({ block: 'start' });
    return true;
  }

  let verifying = false;
  async function verifyReturn() {
    if (verifying) return;
    const draft = state.pending;
    if (!draft || !state.returnSession || !verifyUrl) return;
    verifying = true;
    display('正在向 Stripe 核对付款…', 'Checking your payment with Stripe…');
    try {
      const response = await fetch(verifyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: state.returnSession, reference: draft.reference }),
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(12000)
      });
      if (response.status === 409) {
        display('付款还在处理中。请稍后再核对一次。', 'Payment is still processing. Please check again shortly.', { retryable: true });
        return;
      }
      if (!response.ok) throw new Error('Unable to verify payment');
      const { product } = await response.json();
      if (!grant(product, draft)) throw new Error('Unexpected product');
    } catch (_) {
      display('暂时无法确认付款。请保留 Stripe 凭证，稍后再核对。', 'Payment could not be verified yet. Keep your Stripe receipt and try again.', { retryable: true });
    } finally {
      verifying = false;
    }
  }

  document.querySelectorAll('[data-height-buy]').forEach(link => {
    link.addEventListener('click', () => {
      const previousDraft = state.pending;
      if (state.returnSession && previousDraft) {
        display('请先核对上次付款，再开始新订单。', 'Check your previous payment before starting a new order.', { retryable: true, focus: true });
        return;
      }
      if (!window.heightPredictionData) {
        display('请先计算成年身高，再购买报告。', 'Calculate your adult height before purchasing.');
        field('heightPredictionForm').scrollIntoView({ block: 'start' });
        field('birthYear').focus({ preventScroll: true });
        return;
      }
      const product = link.dataset.heightBuy;
      if (products[product].every(owns)) return;
      if (products[product].includes('ga') && assessmentIds.some(id => !field(id).reportValidity())) return;
      const draft = {
        reference: crypto.randomUUID(),
        product,
        measurement: measurementKey(),
        fields: values([...predictionIds, ...contextIds, ...assessmentIds])
      };
      state.pending = draft;
      if (!save()) {
        state.pending = previousDraft;
        display('当前浏览器无法保存本次计算，请允许网站存储或换一个浏览器后付款。', 'This browser could not save your calculation. Allow site storage or switch browsers before paying.', { focus: true });
        return;
      }
      const url = new URL(link.dataset.checkoutUrl);
      url.searchParams.set('client_reference_id', draft.reference);
      window.SJQAnalytics?.track('report_checkout_click', 'height');
      location.assign(url);
    });
  });

  window.addEventListener('sjq-height-result', update);
  for (const id of predictionIds) {
    field(id).addEventListener('input', () => {
      results.classList.remove('show');
      update();
    });
    field(id).addEventListener('change', update);
  }
  assessmentGenerate.addEventListener('click', () => {
    if (assessmentIds.some(id => !field(id).reportValidity())) return;
    if (!window.heightPredictionData) {
      field('heightPredictionForm').scrollIntoView({ block: 'start' });
      field('birthYear').focus({ preventScroll: true });
      return;
    }
    if (state.last?.measurement === measurementKey()) {
      Object.assign(state.last.fields, values(assessmentIds));
      save();
    }
    renderAssessment();
  });
  retry.addEventListener('click', verifyReturn);

  function decodeBase64Url(text) {
    return Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), char => char.charCodeAt(0));
  }

  function setDeveloper(active, message) {
    developerActive = active;
    developerButton.setAttribute('aria-pressed', String(active));
    const language = document.documentElement.lang.startsWith('en') ? 1 : 0;
    developerStatus.textContent = message[language];
    developerStatus.hidden = false;
    update();
  }

  function enableDeveloper() {
    setDeveloper(true, ['开发者模式已开启。用页面里的表单计算即可查看完整报告。', 'Developer mode is on. Use the calculator to view the full reports.']);
  }

  async function authorizeDeveloper() {
    try {
      const supplied = heightDeveloperTicket;
      const ticket = supplied || sessionStorage.getItem(developerStorageKey);
      if (!ticket || !/^[A-Za-z0-9_-]{30,240}\.[A-Za-z0-9_-]{86}$/.test(ticket)) return;
      const [payload, signature] = ticket.split('.').map(decodeBase64Url);
      const [purpose, origin, expiry] = new TextDecoder().decode(payload).split('|');
      const expiresAt = Number(expiry) * 1000;
      const remaining = expiresAt - Date.now();
      if (purpose !== 'height-report-developer' || origin !== location.origin ||
          !Number.isSafeInteger(expiresAt) || remaining <= 0 || remaining > 8 * 60 * 60 * 1000) return;
      const key = await crypto.subtle.importKey('jwk', developerPublicKey, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, signature, payload)) return;
      developerUntil = expiresAt;
      sessionStorage.setItem(developerStorageKey, ticket);
      enableDeveloper();
      setTimeout(() => {
        developerUntil = 0;
        sessionStorage.removeItem(developerStorageKey);
        setDeveloper(false, ['开发者会话已到期，请从电脑重新打开开发者模式。', 'Your developer session has expired. Reopen developer mode from your computer.']);
      }, remaining);
    } catch (_) {
      developerUntil = 0;
    }
  }

  developerButton.addEventListener('click', () => {
    if (Date.now() >= developerUntil) {
      setDeveloper(false, ['请从已授权的电脑打开「身高报告开发者」启动器。', 'Open the Height Report Developer launcher on your authorized computer.']);
      return;
    }
    if (developerActive) {
      setDeveloper(false, ['已切回访客视图。', 'Visitor view is on.']);
    } else {
      enableDeveloper();
    }
  });


  const returnUrl = new URL(location.href);
  const sessionId = returnUrl.searchParams.get('session_id');
  const legacyProduct = returnUrl.searchParams.get('paid');
  if (sessionId || legacyProduct) {
    returnUrl.searchParams.delete('session_id');
    returnUrl.searchParams.delete('paid');
    history.replaceState(history.state, '', returnUrl);
  }
  const draft = state.pending;
  if (verifyUrl && sessionId && draft && /^cs_(live|test)_[A-Za-z0-9]{10,250}$/.test(sessionId)) {
    state.returnSession = sessionId;
    save();
  }
  if (verifyUrl && state.returnSession && draft) {
    restore(draft);
    verifyReturn();
  } else if (!verifyUrl && draft && legacyProduct === draft.product) {
    grant(legacyProduct, draft);
  } else if (sessionId || legacyProduct) {
    if (state.last) restore(state.last);
    display('未能关联本次订单。若已付款，请保留 Stripe 凭证并联系网站支持。', 'This order could not be linked. If you already paid, keep your Stripe receipt and contact site support.');
  } else if (state.last) {
    restore(state.last);
  } else if (draft) {
    restore(draft);
  }
  update();
  authorizeDeveloper();
})();
