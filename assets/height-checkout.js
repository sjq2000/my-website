(function () {
  'use strict';

  const field = id => document.getElementById(id);
  const results = field('results');
  const paidPredictionParts = results.querySelectorAll('[data-height-paid]');
  const adultHeightLabel = field('adultHeightLabel');
  const predictionBundle = results.querySelector('[data-height-buy="both"]');
  const assessment = field('heightAssessment');
  const developerButton = field('heightDeveloperOpen');
  const developerStatus = field('heightDeveloperStatus');
  const assessmentGenerate = field('heightAssessmentGenerate');
  const assessmentReport = field('heightAssessmentReport');
  const assessmentCard = field('heightAssessmentCard');
  const assessmentBody = field('heightAssessmentBody');
  const assessmentNote = field('heightAssessmentNote');
  const assessmentOffer = field('heightAssessmentOffer');
  let assessmentRequested = false;
  let noticeTranslation;
  let developerTranslation;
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
  const memberActive = () => Boolean(window.SJQMemberAccess?.isUnlocked());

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
    noticeTranslation = [zh, en];
    notice.textContent = heightText(zh, en);
    notice.hidden = !zh;
    retry.hidden = !retryable;
    if (focus) notice.focus();
  }

  function values(ids) {
    return Object.fromEntries(ids.map(id => [id, field(id).value]));
  }

  function createReference() {
    if (typeof window.crypto?.randomUUID === 'function') return window.crypto.randomUUID();
    const bytes = new Uint8Array(16);
    if (window.crypto?.getRandomValues) window.crypto.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  function measurementKey() {
    const [sex, ...measurements] = predictionIds.map(id => field(id).value);
    return JSON.stringify([sex, ...measurements.map(Number)]);
  }

  function owns(product) {
    return memberActive() || (developerActive && Date.now() < developerUntil) || previous[product] === true || state.receipts.some(receipt =>
      receipt.measurement === measurementKey() && products[receipt.product]?.includes(product));
  }

  function readAssessmentValue(id, defaultValue) {
    const value = parseFloat(field(id).value);
    return Number.isFinite(value) && value >= 0 ? value : defaultValue;
  }

  function assessmentPercent(value, reference) {
    return Math.max(0, Math.min(1.25, value / reference)) / 1.25 * 100;
  }

  function buildAssessment() {
    const vitaminD = readAssessmentValue('vitaminD', 22);
    const protein = readAssessmentValue('animalProtein', 40);
    const calcium = readAssessmentValue('calciumIntake', 500);
    const sleep = readAssessmentValue('sleepHours', 7);
    const exercise = readAssessmentValue('exerciseLevel', 50);

    const parts = [
      ['维生素D', assessmentPercent(vitaminD, 30), vitaminD.toFixed(1) + ' ng/mL', 0.25],
      ['动物蛋白', assessmentPercent(protein, 55), protein.toFixed(0) + ' g/天', 0.20],
      ['钙摄入', assessmentPercent(calcium, 800), calcium.toFixed(0) + ' mg/天', 0.20],
      ['睡眠', assessmentPercent(sleep, 9), sleep.toFixed(1) + ' 小时', 0.25],
      ['运动', assessmentPercent(exercise, 100), exercise === 0 ? '不运动' : exercise + '%', 0.10]
    ];
    const score = parts.reduce((total, [, percent, , weight]) => total + percent * weight, 0);
    const [weakest] = parts.reduce((lowest, part) => part[1] < lowest[1] ? part : lowest);
    const tips = {
      '维生素D': '维生素D 偏低，户外日照或补充剂是性价比最高的一步，每天 15–20 分钟日照即可。',
      '动物蛋白': '动物蛋白摄入不足，按体重每公斤 1.2–1.5 g 补足，优先鸡蛋、奶、瘦肉。',
      '钙摄入': '钙摄入不足，每天 300–500 ml 奶或等量豆制品，配合维生素D 才吸收。',
      '睡眠': '睡眠时长偏短，生长激素主要在深睡分泌，尽量保证 8 小时以上并固定入睡时间。',
      '运动': '运动量偏低，纵向弹跳和抗阻训练对骨骼纵向生长刺激最直接。'
    };
    return { score, parts, tip: tips[weakest] };
  }

  function renderAssessment(hasPrediction, hasAssessment) {
    assessmentReport.hidden = !assessmentRequested && !hasAssessment;
    if (assessmentReport.hidden) return;

    const hasData = !!window.heightPredictionData;
    const showBody = hasData && (hasPrediction || hasAssessment);
    assessmentNote.hidden = showBody;
    assessmentNote.textContent = hasData
      ? '生长状态评估随成年身高报告一起解锁。'
      : '请先计算上方的成年身高，再查看生长状态评估。';
    assessmentOffer.hidden = hasAssessment;
    assessmentBody.hidden = !showBody;
    assessmentBody.inert = !hasAssessment;
    assessmentCard.classList.toggle('ga-locked', !hasAssessment);
    if (!showBody) return;

    const { score, parts, tip } = buildAssessment();
    const rows = parts.map(([name, progress, value]) =>
      '<div class="ga-row"><span class="ga-l">' + name + '</span>' +
      '<span class="ga-t"><i style="width:' + progress.toFixed(1) + '%"></i></span>' +
      '<span class="ga-v">' + value + '</span></div>'
    ).join('');
    assessmentBody.innerHTML =
      '<div class="ga-score">' + score.toFixed(0) + '<small>/ 100 生长支持度</small></div>' +
      rows + '<div class="ga-tips"><b>最该补的一项：</b>' + tip + '</div>';
  }

  function update() {
    const hasPrediction = owns('hp');
    const hasAssessment = owns('ga');
    results.classList.toggle('locked', !hasPrediction);
    for (const part of paidPredictionParts) part.inert = !hasPrediction;
    adultHeightLabel.textContent = hasPrediction ? '预测成年身高' : '预测成年身高（解锁可见）';
    predictionBundle.hidden = hasAssessment;
    renderAssessment(hasPrediction, hasAssessment);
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

  function updateCheckoutLinks() {
    const localizedSuffix = document.documentElement.lang.toLowerCase().startsWith('en') ? 'En' : 'Zh';
    document.querySelectorAll('[data-height-buy]').forEach(link => {
      const localizedUrl = link.dataset[`checkoutUrl${localizedSuffix}`];
      if (localizedUrl) link.dataset.checkoutUrl = localizedUrl;
    });
  }
  updateCheckoutLinks();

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
      let reference;
      try {
        reference = createReference();
      } catch (_) {
        display('浏览器无法准备付款。请更新浏览器后重试。', 'This browser could not prepare checkout. Update your browser and try again.', { focus: true });
        return;
      }
      const draft = {
        reference,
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
      const url = new URL(link.dataset.checkoutUrl || predictionBundle.dataset.checkoutUrl);
      url.searchParams.set('client_reference_id', draft.reference);
      try { window.SJQAnalytics?.track('report_checkout_click', 'height'); } catch (_) {}
      location.assign(url);
    });
  });

  window.addEventListener('sjq-height-result', update);
  window.addEventListener('sjq-member-access-change', update);
  for (const id of predictionIds) {
    field(id).addEventListener('input', () => {
      window.heightPredictionData = null;
      results.classList.remove('show');
      update();
    });
  }
  assessmentGenerate.addEventListener('click', () => {
    if (assessmentIds.some(id => !field(id).reportValidity())) return;
    assessmentRequested = true;
    if (state.last?.measurement === measurementKey()) {
      Object.assign(state.last.fields, values(assessmentIds));
      save();
    }
    renderAssessment(owns('hp'), owns('ga'));
  });
  retry.addEventListener('click', verifyReturn);

  function decodeBase64Url(text) {
    return Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), char => char.charCodeAt(0));
  }

  function setDeveloper(active, message) {
    developerActive = active;
    developerButton.setAttribute('aria-pressed', String(active));
    developerTranslation = message;
    developerStatus.textContent = heightText(...message);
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


  window.addEventListener('sjq-language-change', () => {
    updateCheckoutLinks();
    if (noticeTranslation) notice.textContent = heightText(...noticeTranslation);
    if (developerTranslation) developerStatus.textContent = heightText(...developerTranslation);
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
