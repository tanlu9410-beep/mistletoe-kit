// Host adapter for a design running in an opaque document.
(() => {
  'use strict';
  const M = window.Mistletoe ??= {};
  const defaultKit = new URL('../', document.currentScript.src);
  const drawingFiles = [
    'lib/matter.min.js', 'lib/winter.js', 'brush.js', 'examples/sea-pair.js',
    'forms.js', 'florist.js', 'gather.js', 'examples/seven.js', 'examples/one-ring.js',
    'examples/boat.js', 'examples/kitten.js', 'mistletoe.js', 'examples/variations.js'
  ];
  const cardFiles = ['card/season.js', 'card/print.js', 'card/letter.js', 'card/open.js', 'card/moon.js'];
  const resourceCache = new Map();
  const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; " +
    "img-src data: blob:; font-src data:; frame-src 'none'; form-action 'none'; base-uri 'none'";

  function resource(base, path) {
    const url = new URL(path, base).href;
    const read = () => fetch(url, {
      credentials:'omit', redirect:'error', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(10000)
    })
      .then(response => {
        if (!response.ok) throw Error(path + ' · HTTP ' + response.status);
        return response.text();
      });
    // The editable design reloads whenever the preview is mounted.
    if (path === 'my-design.js') return read();
    if (!resourceCache.has(url)) {
      resourceCache.set(url, read().catch(error => {
        resourceCache.delete(url);
        throw error;
      }));
    }
    return resourceCache.get(url);
  }

  const json = value => JSON.stringify(value).replaceAll('<', '\\u003c');
  const html = script => '<!doctype html><html><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="referrer" content="no-referrer">' +
    '<meta http-equiv="Content-Security-Policy" content="' + policy + '">' +
    '<style>html,body{width:100%;height:100%;margin:0;background:transparent}</style>' +
    '</head><body><script>' + script + '</script></body></html>';

  // Runs inside the drawing frame. The outer document also restricts frame-src,
  // so navigating the drawing frame itself cannot request an HTTP document.
  function draw(scripts, designSource, css) {
    const owner = parent.parent;
    const send = owner.postMessage.bind(owner);
    const scriptTag = document.createElement.bind(document, 'script');
    const appendScript = document.head.append.bind(document.head);
    let dead = false, gift, card, port, emit;
    const post = (type, data, transfer) => emit?.({mistletoe:type, data}, transfer ?? []);
    function fault(error) {
      if (dead) return;
      dead = true;
      post('error', String(error?.message || error).slice(0, 500));
    }
    addEventListener('error', e => { e.preventDefault(); fault(e.error || e.message); });
    addEventListener('unhandledrejection', e => { e.preventDefault(); fault(e.reason); });
    if (css) {
      const style = document.createElement('style');
      style.textContent = css;
      document.head.append(style);
    }
    const state = () => ({count:gift.count,onBranch:gift.onBranch});
    function storage(entries) {
      const values = new Map(entries);
      const patch = new Map();
      const set = (key, value) => { values.set(key, value); patch.set(key, value); };
      const flush = () => {
        if (patch.size) post('store', [...patch]);
        patch.clear();
      };
      return {
        get length() { return values.size; },
        key(index) { return [...values.keys()][index] ?? null; },
        getItem(key) { return values.get(key) ?? null; },
        setItem: set,
        flush
      };
    }

    const root = document.createElement('div');
    const composer = document.createElement('div');
    root.style.cssText = 'position:absolute;inset:0;overflow:hidden';
    composer.style.position = 'absolute';
    root.append(composer);
    document.body.append(root);
    const resize = ([x,y,w,h]) => Object.assign(composer.style, {
      left:x+'px', top:y+'px', width:w+'px', height:h+'px'
    });
    let store;
    async function start(options) {
      for (const code of [...scripts, designSource]) {
        const node = scriptTag();
        node.textContent = code;
        appendScript(node);
        if (dead) return;
      }
      if (!window.myDesign || typeof window.myDesign !== 'object') throw Error('缺少 window.myDesign');
      const {mode, rect, settings, entries, record, story, origin, side} = options;
      const M = window.Mistletoe;
      if (mode !== 'gift') {
        const config = {design:window.myDesign, record, story:{...window.myCard,...story}};
        if (mode === 'envelope') {
          const button = document.createElement('button');
          root.append(button);
          await M.envelope(button, config);
          const bitmap = await createImageBitmap(button.querySelector('canvas'));
          const {from,to} = config.story;
          const name = value => typeof value === 'string' && value.trim() ? value : null;
          post('ready', {bitmap,from:name(from),to:name(to)}, [bitmap]);
          return;
        }
        if (origin) config.origin = {getBoundingClientRect:() => origin};
        card = M.openCard({...config,side,onClose:() => post('close'),
          onDownload:(blob,name) => post('download',{blob,name})});
        if (!await card.ready) {
          if (card.host.isConnected) throw Error('无法印制纪念卡');
          return;
        }
        post('ready');
        return;
      }

      resize(rect);
      store = entries && storage(entries);
      const design = window.myDesign;
      const {proof, snowFill, autoScale, trackNudges, ...mountSettings} = settings;
      let scale = mountSettings.scale;
      let reportDrop;
      gift = M.mount({...design,...mountSettings,...(autoScale ? {fitScale:() => scale} : {}),
        root,composer,touch:false,bubbleRects:undefined,
        storeKey:store ? 'frame' : null, storage:store,
        onDrop(event) {
          reportDrop = {...event,...state()};
          design.onDrop?.(event);
        },
        onRing(event) { post('ring', event); design.onRing?.(event); },
        onError:fault});
      if (snowFill != null) gift.motion.setSnow(snowFill);
      let lastCircles, nudgeFrame;
      function publishNudges() {
        if (dead) return;
        const circles = gift.motion.nudgeCircles(), encoded = JSON.stringify(circles);
        if (encoded !== lastCircles) {
          lastCircles = encoded;
          post('nudgeCircles', circles);
        }
        nudgeFrame = requestAnimationFrame(publishNudges);
      }
      if (trackNudges) publishNudges();
      const commands = {
        kiss: arg => gift.kiss(arg),
        invite: () => gift.invite(),
        touch: ({x,y}) => gift.rig.touch(x,y),
        nudge: ({id,dx}) => gift.motion.nudgeBerry(id,dx),
        ring: () => gift.ring(),
        resize: data => { scale = data.scale; resize(data.rect); gift.resize(); if(proof)post("stats",gift.inspect()); },
        destroy: () => { cancelAnimationFrame(nudgeFrame); gift.destroy(); }
      };
      function command(message) {
        const {method, arg, id} = message;
        if (!Object.hasOwn(commands, method)) return;
        reportDrop = null;
        const result = commands[method](arg);
        if (reportDrop || (method === 'nudge' && result)) gift.motion.save();
        store?.flush();
        if (reportDrop) post('drop', reportDrop);
        post('result', {id, result, ...state()});
      }
      port.onmessage = e => {
        if (dead) return;
        try {
          if (e.data?.mistletoe === 'command') command(e.data.data);
          else if (e.data?.mistletoe === 'orientation') gift.motion.orient(e.data.data);
        } catch (error) { fault(error); }
      };
      post('ready', {...state(), stats:proof ? gift.inspect() : null});
    }
    // Flush background settling changes as well as changes from commands.
    let lastCount, lastBranch;
    setInterval(() => {
      store?.flush();
      if (!gift || dead || (lastCount === gift.count && lastBranch === gift.onBranch)) return;
      ({count:lastCount,onBranch:lastBranch} = state());
      post('state', state());
    }, 100);
    function receive(e) {
      if (e.source !== owner || e.data?.mistletoe !== 'start' || !e.ports[0]) return;
      removeEventListener('message', receive);
      port = e.ports[0];
      emit = port.postMessage.bind(port);
      start(e.data.data).catch(fault);
    }
    addEventListener('message', receive);
    send({mistletoe:'boot'}, '*');
  }

  async function create(options, config) {
    const {root, kit = defaultKit, design = null, onError, signal} = options;
    const hasCards = config.mode !== 'gift';
    let close = () => {};
    try {
      if (!(root instanceof HTMLElement)) throw Error('找不到挂件容器');
      if (design !== null && typeof design !== 'string') throw TypeError('design 使用源码文本');
      const base = new URL(kit, document.baseURI);
      if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password)
        throw Error('隔离框通过 HTTP 加载包文件');
      if (!base.pathname.endsWith('/')) base.pathname += '/';
      const files = drawingFiles.map(name => 'engine/' + name);
      if (hasCards) files.push(...cardFiles.map(name => 'engine/' + name), 'host/my-card.js');
      const [scripts, code, css] = await Promise.all([
        Promise.all(files.map(path => resource(base, path))),
        design ?? resource(base, 'my-design.js'),
        hasCards ? resource(base, 'engine/card/fonts.css') : ''
      ]);
      if (signal?.aborted) return null;
      const child = html('(' + draw.toString() + ')(' + [scripts,code,css].map(json).join(',') + ')');
      const guard = [
        "const frame = document.createElement('iframe');",
        "frame.setAttribute('sandbox','allow-scripts');",
        "frame.setAttribute('credentialless','');",
        "frame.referrerPolicy = 'no-referrer';",
        "frame.style.cssText = 'display:block;width:100%;height:100%;border:0';",
        "let loaded = false;",
        "frame.addEventListener('load', () => {",
        "  if (loaded) parent.postMessage({mistletoe:'navigated'}, '*');",
        "  loaded = true;",
        "});",
        'frame.srcdoc = ' + json(child) + ';',
        'document.body.append(frame);'
      ].join('\n');

      const frame = document.createElement('iframe');
      frame.title = hasCards ? '槲寄生纪念卡' : '槲寄生';
      frame.setAttribute('sandbox','allow-scripts');
      frame.setAttribute('credentialless','');
      frame.referrerPolicy = 'no-referrer';
      frame.style.cssText = config.mode === 'card'
        ? 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483647'
        : 'position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none;z-index:3';
      if (config.mode !== 'card') {
        frame.tabIndex = -1;
        frame.setAttribute('aria-hidden','true');
      }
      const ready = deferred();
      const channel = new MessageChannel();
      let terminal = false, closing = false, booted = false;
      close = () => {
        if (terminal) return;
        terminal = true;
        clearTimeout(timer);
        removeEventListener('message', receive);
        signal?.removeEventListener('abort', close);
        channel.port1.close();
        if (!booted) channel.port2.close();
        frame.remove();
        config.cleanup?.();
        ready.resolve(null);
      };
      const fail = message => { close(); onError?.(String(message).slice(0,500)); };
      const timer = setTimeout(() => fail('隔离框加载超时'), 12000);
      const send = (type, data) => channel.port1.postMessage({mistletoe:type,data});
      function receive(e) {
        if (terminal || e.origin !== 'null') return;
        if (e.source === frame.contentWindow && e.data?.mistletoe === 'navigated') {
          fail('设计尝试离开隔离框');
          return;
        }
        if (booted || e.source !== frame.contentWindow?.[0] || e.data?.mistletoe !== 'boot') return;
        try {
          e.source.postMessage({mistletoe:'start',data:config.init(frame)}, '*', [channel.port2]);
          booted = true;
        } catch (error) { fail(error.message); }
      }
      channel.port1.onmessage = e => {
        if (terminal) return;
        const {mistletoe:type,data} = e.data || {};
        if (type === 'error') fail(typeof data === 'string' ? data : '设计运行出错');
        else if (type === 'ready') {
          clearTimeout(timer);
          ready.resolve({data,send,close,frame, get closing(){return closing;},
            beginClose(){closing = true;}});
        } else config.receive?.(type, data, close);
      };
      addEventListener('message', receive);
      signal?.addEventListener('abort', close, {once:true});
      frame.srcdoc = html(guard);
      root.append(frame);
      return await ready.promise;
    } catch (error) {
      close();
      onError?.(error.message);
      return null;
    }
  }

  function deferred() {
    let resolve;
    const promise = new Promise(r => { resolve = r; });
    return {promise,resolve};
  }

  function pile(storeKey) {
    if (!storeKey) return null;
    const key = 'mistletoe.frame.' + storeKey;
    const read = () => {
      try { return new Map(JSON.parse(localStorage.getItem(key) || '[]')); }
      catch { return new Map(); }
    };
    return {
      read: () => [...read()],
      patch(entries) {
        if (!Array.isArray(entries)) return;
        const saved = read();
        for (const pair of entries) {
          if (!Array.isArray(pair)) continue;
          const [name,value] = pair;
          if (typeof name === 'string' && name.length <= 512 && (name === 'frame' || name.startsWith('frame.')) &&
              typeof value === 'string' && value.length <= 1000000) saved.set(name,value);
        }
        try {
          const encoded = JSON.stringify([...saved]);
          if (encoded.length <= 2000000) localStorage.setItem(key, encoded);
        } catch { /* Local storage can be unavailable. */ }
      }
    };
  }

  M.frame = async function(options) {
    const {root, composer, onDrop, onRing, touch, storeKey, scale, fitScale, top = 40, snow, snowFill, proof} = options;
    if (!root?.clientWidth || !(composer instanceof HTMLElement)) {
      options.onError?.('隔离框需要可见容器和输入框');
      return null;
    }
    const store = pile(storeKey);
    const rect = frame => {
      const host = frame.getBoundingClientRect();
      const input = composer.getBoundingClientRect();
      const x = frame.clientWidth / host.width, y = frame.clientHeight / host.height;
      return [(input.left-host.left)*x,(input.top-host.top)*y,input.width*x,input.height*y];
    };
    let bridge, serial = 0, observer, count = 0, onBranch = 0, closingTimer, disposed = false;
    let tiltEnabled = false, askingTilt;
    let circles = [], gesture;
    const presses = new AbortController();
    const pending = new Map();
    const state = data => {
      if (Number.isSafeInteger(data?.count) && data.count >= 0) count = data.count;
      if (Number.isSafeInteger(data?.onBranch) && data.onBranch >= 0) onBranch = data.onBranch;
    };
    const send = (method, arg) => {
      if (disposed || bridge.closing) return Promise.resolve(false);
      const id = ++serial, reply = deferred();
      pending.set(id,reply);
      bridge.send('command',{method,arg,id});
      return reply.promise;
    };
    const resize = () => send('resize', {rect:rect(bridge.frame),scale:fitScale?.()});
    function suppress(e) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
    function press(e) {
      if (e.button !== 0 || e.isPrimary === false) return;
      gesture = null;
      if (disposed || bridge.closing || e.target.closest?.('a,button,select')) return;
      const bounds = bridge.frame.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const x = (e.clientX-bounds.left)*bridge.frame.clientWidth/bounds.width;
      const y = (e.clientY-bounds.top)*bridge.frame.clientHeight/bounds.height;
      let hit, nearest = Infinity;
      for (const circle of circles) {
        const [,cx,cy,r] = circle, distance = Math.hypot(x-cx,y-cy);
        if (distance < r && distance < nearest) {
          hit = circle;
          nearest = distance;
        }
      }
      if (hit) {
        gesture = {id:e.pointerId,target:e.target,touch:e.pointerType === 'touch',ended:false};
        suppress(e);
        send('nudge',{id:hit[0],dx:x-hit[1]});
      } else if (!e.target.closest?.('input,textarea,[contenteditable]')) {
        send('touch',{x,y});
      }
    }
    function followPress(e) {
      if (!gesture || gesture.id !== e.pointerId || gesture.ended) return;
      if (e.type === 'pointercancel') { gesture = null; return; }
      if (e.type === 'pointerup') gesture.ended = true;
      suppress(e);
    }
    function click(e) {
      if (!gesture?.ended || !e.detail || !e.composedPath().includes(gesture.target)) return;
      gesture = null;
      suppress(e);
    }
    function touchPress(e) {
      if (gesture?.touch && !gesture.ended && e.target === gesture.target) e.preventDefault();
    }
    function orient({beta,gamma}) {
      if (!document.hidden && !disposed && !bridge.closing)
        bridge.send('orientation',{beta,gamma,angle:screen.orientation?.angle ?? window.orientation ?? 0});
    }
    async function enableTilt() {
      const D = window.DeviceOrientationEvent;
      if (disposed || bridge.closing || !D) return false;
      if (tiltEnabled) return true;
      try {
        if (typeof D.requestPermission === 'function') {
          askingTilt ??= D.requestPermission();
          if (await askingTilt !== 'granted') return false;
        }
      } catch { return false; }
      finally { askingTilt = null; }
      if (disposed || bridge.closing) return false;
      addEventListener('deviceorientation', orient);
      return tiltEnabled = true;
    }
    bridge = await create(options, {
      mode:'gift',
      init:frame => {
        const size = fitScale?.() ?? scale;
        return {mode:'gift',rect:rect(frame),entries:store?.read(),settings:{
          top, ...(size == null ? {} : {scale:size}), ...(snow == null ? {} : {snow}),
          autoScale:!!fitScale, snowFill, proof, detail:options.detail===true, trackNudges:touch!==false
        }};
      },
      cleanup() {
        disposed = true;
        clearTimeout(closingTimer);
        observer?.disconnect();
        presses.abort();
        removeEventListener('deviceorientation', orient);
        for (const reply of pending.values()) reply.resolve(false);
        pending.clear();
      },
      receive(type, data) {
        if (type === 'stats' && bridge?.data) bridge.data.stats=data;
        if (type === 'result') {
          state(data);
          pending.get(data?.id)?.resolve(data?.result ?? true);
          pending.delete(data?.id);
        } else if (type === 'state') state(data);
        else if (type === 'nudgeCircles')
          circles = Array.isArray(data) ? data.slice(0,64).filter(circle =>
            Array.isArray(circle) && circle.length === 4 && typeof circle[0] === 'string' &&
            circle[0].length <= 256 && circle.slice(1).every(Number.isFinite) && circle[3] > 0) : [];
        else if (type === 'store') store?.patch(data);
        else if (type === 'ring' && ['heavy','ring','kiss','touch'].includes(data?.reason))
          onRing?.({reason:data.reason});
        else if (type === 'drop' && typeof data?.id === 'string' && data.id.length <= 256 &&
                 ['touch','kiss'].includes(data.source)) {
          state(data);
          onDrop?.({id:data.id,source:data.source,heavy:data.heavy === true});
        }
      }
    });
    if (!bridge || disposed) return null;
    state(bridge.data);
    observer = new ResizeObserver(resize);
    observer.observe(root);
    observer.observe(composer);
    if (touch !== false) {
      const listen = {capture:true,signal:presses.signal};
      root.addEventListener('pointerdown', press, listen);
      for (const type of ['pointermove','pointerup','pointercancel']) addEventListener(type,followPress,listen);
      root.addEventListener('click', click, listen);
      root.addEventListener('touchstart', touchPress, {...listen,passive:false});
      root.addEventListener('touchmove', touchPress, {...listen,passive:false});
    }
    return {
      kiss({id,heavy = false,history = false} = {}) {
        return send('kiss',{id:id == null ? null : String(id),heavy:!!heavy,history:!!history});
      },
      invite:() => send('invite'), ring:() => send('ring'), resize, enableTilt,
      get count(){return count;}, get onBranch(){return onBranch;},
      inspect:() => bridge.data?.stats,
      async destroy(){
        if (disposed || bridge.closing) return;
        const done = send('destroy');
        bridge.beginClose();
        bridge.frame.hidden = true;
        closingTimer = setTimeout(bridge.close, 300);
        await done;
        bridge.close();
      }
    };
  };

  M.frameCard = async function(options) {
    const root = document.body;
    const bridge = await create({...options, root}, {
      mode:'card',
      init:() => ({mode:'card',record:options.record,story:options.story,origin:options.origin,
        side:options.side === 'back' ? 'back' : 'front'}),
      cleanup:options.onClose,
      receive(type, data, close) {
        if (type === 'close') close();
        if (type !== 'download' || !(data?.blob instanceof Blob) || data.blob.type !== 'image/png' ||
            data.blob.size > 20000000 || typeof data.name !== 'string') return;
        const link = document.createElement('a');
        link.download = data.name.slice(0,100);
        link.href = URL.createObjectURL(data.blob);
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      }
    });
    return bridge && {close:bridge.close, ready:true};
  };

  M.frameEnvelope = async function(button, options) {
    button.disabled = true;
    let bridge;
    try {
      bridge = await create({...options, root:button}, {
        mode:'envelope',init:() => ({mode:'envelope',record:options.record,story:options.story})
      });
      const {bitmap:preview,from,to} = bridge?.data ?? {};
      const hasThumbnail = preview instanceof ImageBitmap && preview.width === 930 && preview.height === 600;
      if (hasThumbnail) {
        const canvas = document.createElement('canvas');
        canvas.width = preview.width; canvas.height = preview.height;
        canvas.style.cssText = 'display:block;width:100%;height:auto;pointer-events:none';
        canvas.getContext('2d').drawImage(preview,0,0);
        button.replaceChildren(canvas);
      } else button.textContent = '查看来信';
      button.setAttribute('aria-label','拆开来信');
      button.onclick = async () => {
        if (button.disabled) return;
        button.disabled = true;
        await M.frameCard({...options,origin:hasThumbnail ? button.getBoundingClientRect().toJSON() : null,
          onClose(){button.disabled = false; button.focus(); options.onClose?.();}});
        button.disabled = false;
      };
      const name = value => typeof value === 'string' && value.trim() ? value : null;
      return {from:name(from),to:name(to)};
    } finally {
      if (bridge?.data?.bitmap instanceof ImageBitmap) bridge.data.bitmap.close();
      bridge?.close();
      button.disabled = false;
    }
  };
})();
