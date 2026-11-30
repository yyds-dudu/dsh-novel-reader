window.__ModuleLoader__.load({
  id: '@local/dsh-novel-reader',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useMemo, useRef } = React;

    const NS = '@local/dsh-novel-reader';
    const STORE_KEY = NS + ':state';
    const TEXT_KEY = NS + ':text'; // 全文单独存：大文件下翻页只写轻量元数据，避免每页重复序列化整本小说
    const PROFILES_KEY = NS + ':profiles'; // 多套样式配置：{ 名称: style对象 }

    // 给任意颜色套上透明度：alpha>=1 原样返回；支持 #rgb/#rrggbb 与 rgb()/rgba()
    function withOpacity(color, alpha) {
      if (alpha == null || alpha >= 1) return color;
      const a = Math.max(0, Math.min(1, alpha));
      if (typeof color !== 'string') return color;
      const hex = color.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
      if (hex) {
        let h = hex[1];
        if (h.length === 3) h = h.split('').map(c => c + c).join('');
        const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
        return `rgba(${r}, ${g}, ${b}, ${a})`;
      }
      const m = color.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
      if (m) return `rgba(${m[1]}, ${m[2]}, ${m[3]}, ${a})`;
      return color;
    }

    // 空值 = 跟随输入框真实样式。字体/尺寸/配色全部从输入框计算样式读取，做到完美隐蔽。
    const DEFAULT_STYLE = {
      fontSize: 0, lineHeight: 0, fontFamily: '',
      textColor: '', bgColor: '', bgOpacity: 1, width: 0, height: 0, customRegex: '',
      // 设置面板独立样式（与阅读区一一对应，互不干扰）。空值 = 跟随输入框真实样式。
      panelFontSize: 0, panelLineHeight: 0, panelFontFamily: '',
      panelTextColor: '', panelBgColor: '', panelWidth: 0, panelHeight: 0,
      panelRadiusValue: '', // 设置面板圆角；空字符串 = 跟随输入框
      panelBorderVisible: true, // 设置面板边框开关
      radiusValue: '', // 阅读区圆角像素值；空字符串 = 跟随输入框真实圆角
      borderVisible: true, // 阅读区是否显示窗口边框
    };

    const DICT = {
      en: {
        name: 'Novel', import: 'Import txt', importing: 'Importing...', settings: 'Settings', close: 'Close',
        prevChapter: 'Prev ch.', nextChapter: 'Next ch.', prevPage: '‹', nextPage: '›',
        chapterPlaceholder: 'Select a chapter',
        noBook: 'No book imported', importHint: 'Click Import txt or drop a .txt file here (UTF-8 / GBK)',
        settingsTitle: 'Reading settings', followInput: 'Follow input style',
        followInputHint: 'Match the input box size, colors and font',
        panelStyleGroup: 'Appearance', readerStyleGroup: 'Reading area',
        panelGroup: 'Settings panel style', readerGroup: 'Reading area style',
        readerTextGroup: 'Text & layout', readerSizeGroup: 'Window size', chapterGroup: 'Chapter detection', actionGroup: 'Actions',
        panelTextGroup: 'Panel text & font', panelSizeGroup: 'Panel size',
        readerFollowLabel: 'Reading area follows input', panelFollowLabel: 'Panel follows input',
        panelFontSize: 'Font size', panelLineHeight: 'Line height', panelFontFamily: 'Font',
        panelTextColor: 'Panel text', panelBgColor: 'Panel background',
        fontSize: 'Font size', lineHeight: 'Line height', fontFamily: 'Font',
        textColor: 'Text color', backgroundColor: 'Background', bgOpacity: 'Background opacity', windowWidth: 'Panel width',
        windowHeight: 'Panel height', customChapterRegex: 'Chapter regex',
        borderStyleGroup: 'Border', borderRadius: 'Corner radius', borderVisible: 'Show border',
        readerBorderGroup: 'Reading area border', panelBorderGroup: 'Settings panel border',
        pin: 'Pin open', unpin: 'Unpin',
        profileGroup: 'Saved profiles', profileName: 'Profile name', profileSave: 'Save current',
        profileSelect: 'Apply', profileDelete: 'Delete', profileNone: 'No saved profiles yet',
        profileSaved: 'Saved: {name}', profileDeleted: 'Deleted: {name}', profileApplied: 'Applied: {name}',
        profileEmptyName: 'Enter a profile name first', profileConfirmDelete: 'Delete profile "{name}"?',
        regexHint: 'One regex per line; empty uses built-in rules', reset: 'Reset', resetPos: 'Reset position', done: 'Done',
        chapterCount: 'ch', page: 'p', noChapters: 'No chapter detected; reading the whole file as one',
        decodeError: 'Cannot decode this file (tried UTF-8 and GBK)', importFailed: 'Import failed',
        byteUnavailable: 'Browser cannot read raw bytes and UTF-8 decoding failed. Re-save the file as UTF-8.',
        styleTip: 'Click 📖 to open · Mouse out closes · Click again to reopen · Drag the bar to move · Drop a .txt to import',
        resizeHint: 'Drag the window edge to resize; changes are saved automatically',
        reopenHint: 'Book data was cleared by the browser; please re-import the same file to resume.',
        imported: 'Imported: {name} · {chapters} chapters',
      },
      zh: {
        name: '小说', import: '导入 txt', importing: '导入中…', settings: '设置', close: '收起',
        prevChapter: '上一章', nextChapter: '下一章', prevPage: '‹', nextPage: '›',
        chapterPlaceholder: '选择章节',
        noBook: '尚未导入小说', importHint: '点击「导入 txt」或把 .txt 文件拖到这里（支持 UTF-8 / GBK）',
        settingsTitle: '阅读设置', followInput: '跟随输入框样式',
        followInputHint: '自动匹配输入框的尺寸、配色和字体',
        panelStyleGroup: '外观', readerStyleGroup: '阅读区域',
        panelGroup: '设置面板样式', readerGroup: '阅读区样式',
        readerTextGroup: '阅读区文字与排版', readerSizeGroup: '阅读区尺寸', chapterGroup: '章节识别', actionGroup: '操作',
        panelTextGroup: '面板文字与字体', panelSizeGroup: '面板尺寸',
        readerFollowLabel: '阅读区跟随输入框', panelFollowLabel: '面板跟随输入框',
        panelFontSize: '字号', panelLineHeight: '行距', panelFontFamily: '字体',
        panelTextColor: '面板文字颜色', panelBgColor: '面板背景颜色',
        fontSize: '字号', lineHeight: '行距', fontFamily: '字体',
        textColor: '文字颜色', backgroundColor: '背景颜色', bgOpacity: '背景透明度', windowWidth: '面板宽度',
        windowHeight: '面板高度', customChapterRegex: '章节识别正则',
        borderStyleGroup: '窗口边框', borderRadius: '圆角大小', borderVisible: '显示边框',
        readerBorderGroup: '阅读区边框', panelBorderGroup: '设置面板边框',
        pin: '钉住常开', unpin: '取消钉住',
        profileGroup: '已保存配置', profileName: '配置名称', profileSave: '保存当前配置',
        profileSelect: '应用', profileDelete: '删除', profileNone: '暂无保存的配置',
        profileSaved: '已保存：{name}', profileDeleted: '已删除：{name}', profileApplied: '已应用：{name}',
        profileEmptyName: '请先输入配置名称', profileConfirmDelete: '确定删除配置「{name}」？',
        regexHint: '每行一条正则；留空用内置规则', reset: '恢复默认', resetPos: '重置位置', done: '完成',
        chapterCount: '章', page: '页', noChapters: '未识别到章节，整本作为一章阅读',
        decodeError: '无法解码该文件（已尝试 UTF-8 与 GBK）', importFailed: '导入失败',
        byteUnavailable: '浏览器无法读取原始字节且 UTF-8 解码失败，请将文件另存为 UTF-8。',
        styleTip: '点击 📖 打开 · 鼠标移出收起 · 再点图标重开 · 拖动底部条移动 · 拖入 .txt 导入',
        resizeHint: '拖动窗口边缘可调整大小，改动会自动保存',
        reopenHint: '书籍正文已被浏览器清理，请重新导入同一文件继续阅读。',
        imported: '已导入：{name} · 共 {chapters} 章',
      },
    };

    // ---- 章节识别 ----
    const BUILTIN_PATTERNS = [
      /^\s*第[零一二三四五六七八九十百千两0-9]+[章节回卷部篇集][^\n]{0,40}$/gm,
      /^\s*(Chapter|CHAPTER|chapter)\s+[0-9零一二三四五六七八九十]+[^\n]{0,40}$/gm,
    ];
    function detectChapters(text, custom) {
      const patterns = BUILTIN_PATTERNS.slice();
      if (custom) for (const line of custom.split('\n')) {
        const s = line.trim(); if (!s) continue;
        try { patterns.push(new RegExp(s, 'gm')); } catch (e) { /* 非法正则忽略 */ }
      }
      const points = [];
      for (const re of patterns) {
        re.lastIndex = 0; let m;
        while ((m = re.exec(text)) !== null) {
          points.push({ start: m.index, title: m[0].trim().slice(0, 40) || '开篇' });
          if (m[0].length === 0) re.lastIndex++;
        }
      }
      points.sort((a, b) => a.start - b.start);
      const uniq = [];
      for (const p of points) if (!uniq.length || p.start - uniq[uniq.length - 1].start > 8) uniq.push(p);
      if (!uniq.length) return [{ title: '开篇', start: 0, end: text.length }];
      const chapters = [];
      if (uniq[0].start > Math.min(2000, text.length * 0.05)) {
        chapters.push({ title: '开篇', start: 0, end: uniq[0].start });
      }
      for (let i = 0; i < uniq.length; i++) {
        chapters.push({ title: uniq[i].title, start: uniq[i].start, end: i + 1 < uniq.length ? uniq[i + 1].start : text.length });
      }
      return chapters.length ? chapters : [{ title: '开篇', start: 0, end: text.length }];
    }

    // ---- 排版优化：不沿用 txt 原排版，自动识别段落、合并硬换行、便于阅读 ----
    function normalizeText(raw) {
      const lines = raw.replace(/\r\n?/g, '\n').split('\n');
      // 探测原文件排版风格：是否用「首行缩进两格」标记段落
      const hasIndent = lines.some(l => /^[\u3000 ]{2,}/.test(l));
      const out = [];
      const isHeading = (s) => /^(第[零一二三四五六七八九十百千两0-9]+[章节回卷部篇集]|Chapter\s+\d|序章|楔子|番外|尾声|后记|PROLOGUE|EPILOGUE)/i.test(s);
      for (let line of lines) {
        const indented = /^[\u3000 ]{2,}/.test(line);
        const content = line.replace(/^[\s\u3000]+|[\s\u3000]+$/g, '');
        if (!content) {
          if (out.length && out[out.length - 1] !== '') out.push(''); // 连续空行压成一个
          continue;
        }
        // 有缩进标记时：带缩进/标题/空行后首行 = 新段，无缩进行 = 硬换行并入当前段
        // 无缩进标记时：每行本就是作者分段，逐行独立，绝不合并成一整块
        const newPara = isHeading(content) || (hasIndent ? indented : true) || !out.length || out[out.length - 1] === '';
        if (newPara) out.push(content);
        else out[out.length - 1] += content;
      }
      // 统一用空行分隔段落，阅读时段间距清晰
      return out.filter((l, i) => l !== '' || (i > 0 && out[i - 1] !== '')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
    }

    // ---- 分页：按窗口高度自适应，以「物理行」为单位切分 ----
    // 不再按字符数估算（中英文混排会估偏，导致一页文字超出高度被裁掉看不到）。
    // 每页最多放 lpp 个物理行，正好适配阅读区高度，放不下的整行移到下一页。
    function layoutPages(text, eff) {
      const fs = eff.fontSize || 14;
      // 每行可容纳的字符数：中文按 1 个全角宽，英文/数字/半角标点按 0.55 宽估算
      const cpl = Math.max(8, Math.floor((eff.width - 28) / fs));
      // 每页行数：由阅读区高度决定（减去工具栏与内边距占用的高度）
      const lpp = Math.max(2, Math.floor((eff.height - 40) / (fs * (eff.lineHeight || 1.6))));
      const physical = [];
      for (const line of String(text).split('\n')) {
        if (line === '') { physical.push(''); continue; } // 空行（段落间距）单独占一行
        let cur = '', w = 0;
        for (const ch of line) {
          const cw = /[\x00-\xff]/.test(ch) ? 0.55 : 1;
          if (w + cw > cpl && cur) { physical.push(cur); cur = ''; w = 0; }
          cur += ch; w += cw;
        }
        physical.push(cur);
      }
      const pages = [];
      for (let i = 0; i < physical.length; i += lpp) {
        pages.push(physical.slice(i, i + lpp).join('\n'));
      }
      return pages.length ? pages : [''];
    }

    // ---- 共享 store ----
    function createStore(initial) {
      let state = initial; const ls = new Set();
      return {
        get: () => state,
        set(patch) {
          state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
          for (const l of Array.from(ls)) l();
        },
        subscribe(l) { ls.add(l); return () => ls.delete(l); },
      };
    }
    function useStore(store) {
      const [s, setS] = useState(store.get());
      useEffect(() => store.subscribe(() => setS(store.get())), [store]);
      return s;
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        let tr = (k) => (DICT.zh[k] || DICT.en[k] || k);
        // 按 DSH 现有插件写法：register(ns, { zh, en })，再 bind(ns) 取翻译函数
        try {
          ctx.locale.register(NS, { zh: DICT.zh, en: DICT.en });
          const bound = ctx.locale.bind(NS);
          tr = (k) => {
            try { const v = bound(k); if (typeof v === 'string' && v) return v; } catch (e) { /* 回退本地字典 */ }
            return DICT.zh[k] || DICT.en[k] || k;
          };
        } catch (e) { /* 本地字典回退 */ }
        const t = (k, vars) => {
          let v = tr(k);
          if (vars) for (const key of Object.keys(vars)) v = String(v).replace('{' + key + '}', vars[key]);
          return v;
        };

        // 多套样式配置：从独立 key 读取，损坏时回退空集
        function loadProfiles() {
          try {
            const raw = localStorage.getItem(PROFILES_KEY);
            const d = raw ? JSON.parse(raw) : null;
            return d && typeof d === 'object' && !Array.isArray(d) ? d : {};
          } catch (e) { return {}; }
        }
        function saveProfiles(p) {
          try { localStorage.setItem(PROFILES_KEY, JSON.stringify(p)); } catch (e) { /* 存储不可用 */ }
          store.set({ profiles: p });
        }

        const store = createStore({
          open: false, pinned: false, book: null, chapterIndex: 0, pageIndex: 0,
          style: { ...DEFAULT_STYLE }, pos: null, settingsOpen: false, notice: '',
          profiles: loadProfiles(), profileName: '', // 多套样式配置
        });
        // 点击图标打开；未钉住时鼠标移出阅读区即收起，需重新点击图标才能再次打开。
        // 钉住后只能点工具栏「收起」关闭，移出不会收起。
        // 用短延迟避免鼠标在图标与阅读区之间移动时闪烁；进入阅读区即取消收起。
        let hideTimer = null;
        let dragActive = false; // 正在拖动面板时暂停自动收起
        function cancelHide() { if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; } }
        function scheduleHide() {
          cancelHide();
          hideTimer = setTimeout(() => {
            hideTimer = null;
            const st = store.get();
            // 钉住、设置面板打开、或正在拖动时不自动收起
            if (st.open && !st.pinned && !st.settingsOpen && !dragActive) store.set({ open: false, notice: '' });
          }, 200);
        }
        let fullText = '';
        let canStoreText = true; // 大文件超过配额后关闭全文持久化，仍保留进度
        let savedProgress = null; // { name, chapterIndex, pageIndex }
        let anchorEl = null; // 触发图标的 DOM 节点，用于向上定位真实输入框

        // 从图标向上找到真实编辑器，再读取它的矩形与计算样式（配色/字体/圆角）
        function findEditorInfo() {
          if (!anchorEl || typeof document === 'undefined') return null;
          // 常见编辑器形态：原生 textarea / contenteditable / ProseMirror / CodeMirror / role=textbox
          const EDIT_SEL = 'textarea, [contenteditable="true"], [contenteditable]:not([contenteditable="false"]), [role="textbox"], .ProseMirror, .cm-content';
          const isEditor = (n) => n && (
            n.tagName === 'TEXTAREA' ||
            (n.getAttribute && n.getAttribute('contenteditable') === 'true') ||
            (n.getAttribute && n.getAttribute('role') === 'textbox') ||
            (n.matches && n.matches(EDIT_SEL))
          );
          let editor = null;
          let node = anchorEl;
          while (node && node !== document.body) {
            if (isEditor(node)) { editor = node; break; }
            if (node.querySelector) { const inner = node.querySelector(EDIT_SEL); if (inner) { editor = inner; break; } }
            node = node.parentElement;
          }
          // 兜底：从图标向上没找到时，全局查找第一个可见编辑器
          if ((!editor || !editor.getBoundingClientRect) && document.querySelectorAll) {
            const cands = document.querySelectorAll(EDIT_SEL);
            for (const c of cands) {
              if (c.getBoundingClientRect && c.getBoundingClientRect().width) { editor = c; break; }
            }
          }
          if (!editor || !editor.getBoundingClientRect) return null;
          const cs = window.getComputedStyle ? window.getComputedStyle(editor) : null;
          // 背景向上找第一个非透明色，保证取到输入框卡片的底色
          let bg = ''; let bgNode = editor;
          while (bgNode && bgNode !== document.body) {
            const c = window.getComputedStyle ? window.getComputedStyle(bgNode) : null;
            const v = c && c.backgroundColor;
            if (v && v !== 'rgba(0, 0, 0, 0)' && v !== 'transparent' && v !== 'rgba(0,0,0,0)') { bg = v; break; }
            bgNode = bgNode.parentElement;
          }
          // 圆角/边框/阴影：输入框卡片往往把这些画在外层容器上，向上找第一个「有效值」
          // （textarea 自身常是 0px 圆角、无边框，直接取它会导致圆角/边框丢失）
          let radius = '', border = '', shadow = '';
          let bnode = editor;
          while (bnode && bnode !== document.body) {
            const c = window.getComputedStyle ? window.getComputedStyle(bnode) : null;
            if (c) {
              const br = c.borderRadius || '';
              if (!radius && br && parseFloat(br) > 0) radius = br;
              const bw = parseFloat(c.borderTopWidth) || 0;
              const bs = c.borderTopStyle;
              if (!border && bw > 0 && bs && bs !== 'none') {
                border = c.borderTopWidth + ' ' + bs + ' ' + c.borderTopColor;
              }
              if (!shadow && c.boxShadow && c.boxShadow !== 'none') shadow = c.boxShadow;
            }
            if (radius && border && shadow) break;
            bnode = bnode.parentElement;
          }
          // 定位基准：用提供背景的「视觉卡片」矩形，而非内部 textarea 的矩形。
          // 用户看到的“输入框”是这张卡片；textarea 通常有内边距、与卡片存在偏移，
          // 用卡片矩形才能让 XY / 宽高与输入框完全对齐，消除像素偏移。
          const boxEl = (bgNode && bgNode !== document.body && bgNode.getBoundingClientRect) ? bgNode : editor;
          const r = boxEl.getBoundingClientRect();
          if (!r || !r.width) return null;
          return {
            x: r.left, y: r.top, width: r.width, height: r.height,
            bg, color: (cs && cs.color) || '', fontFamily: (cs && cs.fontFamily) || '',
            fontSize: cs ? (parseFloat(cs.fontSize) || 0) : 0,
            lineHeight: cs && cs.lineHeight && cs.lineHeight !== 'normal' ? (parseFloat(cs.lineHeight) || 0) : 0,
            radius: radius || '8px', border, shadow,
          };
        }

        // 翻页只写轻量状态；全文单独、按需写入
        function persist() {
          const s = store.get();
          const base = {
            style: s.style, pos: s.pos, pinned: s.pinned,
            book: s.book ? { name: s.book.name, chapters: s.book.chapters, length: s.book.length } : null,
            chapterIndex: s.chapterIndex, pageIndex: s.pageIndex,
          };
          try { localStorage.setItem(STORE_KEY, JSON.stringify(base)); } catch (e) { /* 存储不可用 */ }
        }
        function persistText() {
          if (!canStoreText) return;
          try { localStorage.setItem(TEXT_KEY, fullText); }
          catch (e) { canStoreText = false; try { localStorage.removeItem(TEXT_KEY); } catch (e2) {} }
        }
        try {
          const raw = localStorage.getItem(STORE_KEY);
          if (raw) {
            const d = JSON.parse(raw);
            const stored = localStorage.getItem(TEXT_KEY) || (typeof d.text === 'string' ? d.text : '');
            fullText = stored ? normalizeText(stored) : ''; // 旧数据也套用统一排版
            savedProgress = d.book ? { name: d.book.name, chapterIndex: d.chapterIndex || 0, pageIndex: d.pageIndex || 0 } : null;
            store.set({
              book: d.book || null,
              style: { ...DEFAULT_STYLE, ...(d.style || {}) },
              pos: null, // 不使用旧位置，每次打开都重新贴合输入框，避免框跑偏超出范围
              pinned: !!d.pinned,
              chapterIndex: d.chapterIndex || 0, pageIndex: d.pageIndex || 0,
            });
          }
        } catch (e) { /* 忽略损坏的本地数据 */ }

        // 读取文件：显式按钮 / 拖放共用
        async function readFile(file) {
          if (!file) return;
          store.set({ notice: tr('importing') });
          try {
            let text = '';
            const buf = await file.arrayBuffer();
            const bytes = new Uint8Array(buf);
            if (bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) {
              text = new TextDecoder('utf-8').decode(bytes.subarray(3));
            } else {
              try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
              catch (err) {
                try { text = new TextDecoder('gbk').decode(bytes); }
                catch (err2) { throw new Error(tr('decodeError')); }
              }
            }
            fullText = normalizeText(text); // 统一排版：不沿用原 txt 的缩进与硬换行
            const chapters = detectChapters(fullText, store.get().style.customRegex);
            let ci = 0, pi = 0;
            if (savedProgress && savedProgress.name === file.name) {
              ci = Math.min(savedProgress.chapterIndex, chapters.length - 1); pi = savedProgress.pageIndex;
            }
            store.set({
              book: { name: file.name, chapters, length: text.length },
              chapterIndex: ci, pageIndex: pi,
              notice: t('imported', { name: file.name, chapters: chapters.length }),
            });
            persistText();
            persist();
          } catch (err) {
            store.set({ notice: (err && err.message) || tr('importFailed') });
          }
        }

        // ---- 触发图标：只保留一个图标，无文字 ----
        function Trigger() {
          const s = useStore(store);
          return h('button', {
            type: 'button', title: tr('name'),
            ref: (node) => { anchorEl = node; },
            // 只有点击才打开/关闭阅读区；悬浮不触发打开
            onClick: (e) => {
              e.stopPropagation();
              cancelHide();
              const cur = store.get();
              // 钉住状态下图标不能关闭阅读区，只能点工具栏「收起」关闭
              if (cur.open && cur.pinned) return;
              // 打开时清除旧位置：未钉住的阅读区每次都精确贴合输入框当前位置
              store.set({ open: !cur.open, settingsOpen: false, notice: '', pos: cur.open ? cur.pos : null });
            },
            style: {
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: 26, height: 26, padding: 0,
              border: '1px solid var(--dsw-alias-border-l2, #d6dde7)', borderRadius: 7,
              background: s.open ? 'var(--dsw-alias-bg-layer-2, #e8eef7)' : 'transparent',
              cursor: 'pointer', fontSize: 15, lineHeight: 1,
            },
          }, '📖');
        }

        // ---- 伪输入框覆盖层 ----
        function InlineReader() {
          const s = useStore(store);
          const fileRef = useRef(null);
          const [info, setInfo] = useState(null); // 真实输入框的矩形与计算样式
          const dragRef = useRef(null);
          const [dragging, setDragging] = useState(false);
          const resizeRef = useRef(null); // 边缘缩放：起始鼠标位置 / 起始宽高 / 方向
          const [resizing, setResizing] = useState(false);
          const [chapterMenuOpen, setChapterMenuOpen] = useState(false); // 章节下拉菜单开合

          // 读取真实输入框的矩形与配色，作为覆盖层的默认样式
          useEffect(() => {
            if (!s.open) return;
            const measure = () => setInfo(findEditorInfo());
            measure();
            const t1 = setTimeout(measure, 60); // 渲染时序兜底
            const t2 = setTimeout(measure, 320);
            window.addEventListener('resize', measure);
            return () => { clearTimeout(t1); clearTimeout(t2); window.removeEventListener('resize', measure); };
          }, [s.open]);

          useEffect(() => {
            if (!dragging) return;
            function move(e) {
              const d = dragRef.current; if (!d) return;
              store.set({ pos: { x: Math.max(0, e.clientX - d.dx), y: Math.max(0, e.clientY - d.dy) } });
            }
            function up() { setDragging(false); dragActive = false; dragRef.current = null; persist(); }
            document.addEventListener('mousemove', move);
            document.addEventListener('mouseup', up);
            return () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); };
          }, [dragging]);

          // 边缘拖拽缩放：移动鼠标实时改写宽高，正文按新尺寸自动重新分页
          useEffect(() => {
            if (!resizing) return;
            function move(e) {
              const r = resizeRef.current; if (!r) return;
              const minW = 120, minH = 80;
              let w = r.w, hh = r.h;
              if (r.dir.indexOf('e') >= 0) w = Math.max(minW, r.w + (e.clientX - r.x));
              if (r.dir.indexOf('s') >= 0) hh = Math.max(minH, r.h + (e.clientY - r.y));
              store.set({ style: { ...store.get().style, width: w, height: hh } });
            }
            function up() {
              resizeRef.current = null; setResizing(false); dragActive = false;
              persist(); // 缩放结束自动保存样式，下次打开无需重设
            }
            document.addEventListener('mousemove', move);
            document.addEventListener('mouseup', up);
            return () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); };
          }, [resizing]);

          // 有效样式：用户显式设置优先，否则跟随输入框，再否则用安全兜底
          const st = s.style;
          const eff = {
            // pos 为拖拽后的自定义位置；否则精确贴合输入框矩形（保留亚像素，取整数值会引入 1px 偏移）
            x: s.pos ? s.pos.x : (info ? info.x : 24),
            y: s.pos ? s.pos.y : (info ? info.y : Math.max(8, (typeof window !== 'undefined' ? window.innerHeight : 800) - 200)),
            width: st.width || (info ? info.width : 640),
            height: st.height || (info ? info.height : 160),
            bg: st.bgColor || (info && info.bg) || 'rgba(127,127,127,0.08)',
            color: st.textColor || (info && info.color) || 'inherit',
            fontFamily: st.fontFamily || (info && info.fontFamily) || 'inherit',
            fontSize: st.fontSize || (info && info.fontSize) || 14,
            lineHeight: st.lineHeight || (info && info.lineHeight && info.lineHeight / info.fontSize < 4 ? info.lineHeight / info.fontSize : 1.6),
            radius: info ? info.radius : '8px',
            border: info ? info.border : '',
            shadow: info ? info.shadow : '',
          };
          // 设置面板有效样式：与阅读区 eff 一一对应、完全独立。空值 = 跟随输入框。
          // 必须在所有使用处之前定义，避免 TDZ。
          const peff = {
            width: st.panelWidth || 520,
            height: st.panelHeight || Math.min(560, (typeof window !== 'undefined' ? window.innerHeight : 800) - 60),
            bg: st.panelBgColor || (info && info.bg) || 'rgba(127,127,127,0.08)',
            color: st.panelTextColor || (info && info.color) || 'inherit',
            fontFamily: st.panelFontFamily || (info && info.fontFamily) || 'inherit',
            fontSize: st.panelFontSize || 13,
            lineHeight: st.panelLineHeight || 1.6,
          };

          const chapter = s.book && s.book.chapters[s.chapterIndex] || null;
          const pages = useMemo(
            () => chapter ? layoutPages(fullText.slice(chapter.start, chapter.end), eff) : [],
            [chapter && chapter.start, chapter && chapter.end, eff.width, eff.height, eff.fontSize, eff.lineHeight, fullText]
          );
          const pageCount = pages.length;
          const pageIndex = Math.min(s.pageIndex, Math.max(0, pageCount - 1));
          const pageText = pages[pageIndex] || '';

          function goPage(delta) {
            const next = pageIndex + delta;
            if (next < 0) { goChapter(-1); return; }
            if (next >= pageCount) { goChapter(1); return; }
            store.set({ pageIndex: next }); persist();
          }
          function goChapter(delta) {
            if (!s.book) return;
            const next = s.chapterIndex + delta;
            if (next < 0 || next >= s.book.chapters.length) return;
            store.set({ chapterIndex: next, pageIndex: 0 }); persist();
          }
          // 开始边缘缩放：记录初始宽高与鼠标位置、当前面板左上角
          function startResize(e, dir) {
            e.preventDefault(); e.stopPropagation();
            resizeRef.current = {
              x: e.clientX, y: e.clientY, w: eff.width, h: eff.height, dir: dir,
            };
            dragActive = true; cancelHide(); setResizing(true);
          }
          function onFile(e) { readFile(e.target.files && e.target.files[0]); e.target.value = ''; }
          function onDrop(e) {
            e.preventDefault();
            const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
            if (file && /\.txt$/i.test(file.name)) readFile(file);
            else store.set({ notice: tr('importHint') });
          }

          if (!s.open) return null;
          const isSettings = !!s.settingsOpen;
          // 设置面板配色直接取自 peff（与阅读区 eff 完全独立），改一边不影响另一边。
          const panelBg = peff.bg;
          const panelColor = peff.color;
          // 阅读区渲染背景：在基础背景色上叠加透明度（跟随开关/取色器仍用 eff.bg 原值，不受影响）
          const readerBg = withOpacity(eff.bg, st.bgOpacity);
          // 设置模式用 peff 尺寸（可自定义），超出滚动；阅读模式用 eff 精确贴合输入框尺寸
          const panelW = isSettings ? peff.width : eff.width;
          const panelH = isSettings ? peff.height : eff.height;
          const panelTop = isSettings && typeof window !== 'undefined'
            ? Math.max(8, Math.min(eff.y, window.innerHeight - panelH - 20)) : eff.y;
          // 边框样式：设置面板与阅读区各自独立（圆角/显示开关分开存），默认都跟随输入框。
          // 边框颜色源随模式取对应背景所属元素，避免串色。必须在 wrapStyle 之前定义，避免 TDZ。
          function borderOf(radiusRaw, visible, baseBorder) {
            const radius = radiusRaw !== '' && radiusRaw != null ? radiusRaw + 'px' : (baseBorder && baseBorder.radius) || eff.radius;
            const border = visible !== false ? ((baseBorder && baseBorder.border) || eff.border || '1px solid rgba(120,140,170,0.55)') : 'none';
            return { radius, border };
          }
          const readerBorder = borderOf(st.radiusValue, st.borderVisible, { radius: eff.radius, border: eff.border });
          const panelBorder = borderOf(st.panelRadiusValue, st.panelBorderVisible, { radius: eff.radius, border: eff.border });
          const borderOn = isSettings ? (st.panelBorderVisible !== false) : (st.borderVisible !== false);
          const finalRadius = isSettings ? panelBorder.radius : readerBorder.radius;
          const finalBorder = isSettings ? panelBorder.border : readerBorder.border;
          // 当前模式的字体/字号/行距：设置面板用 peff，阅读区用 eff
          const curFont = isSettings ? peff.fontFamily : eff.fontFamily;
          const curFontSize = isSettings ? peff.fontSize : eff.fontSize;
          const wrapStyle = {
            position: 'fixed', left: eff.x, top: panelTop, width: panelW, height: panelH,
            // border-box：让宽高包含边框与内边距，精确覆盖输入框而不多出像素
            boxSizing: 'border-box',
            zIndex: 100000, display: 'flex', flexDirection: 'column', overflow: 'hidden',
            background: isSettings ? panelBg : readerBg,
            color: isSettings ? panelColor : eff.color,
            fontFamily: curFont, fontSize: curFontSize,
            border: finalBorder, borderRadius: finalRadius,
            boxShadow: eff.shadow || undefined,
          };
          const toolBtn = (label, fn, disabled) => h('button', {
            type: 'button', onClick: fn, disabled: !!disabled,
            style: {
              border: 'none', background: 'transparent', color: 'inherit', fontSize: 12,
              padding: '2px 6px', cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.35 : 1,
            },
          }, label);

          function onReadClick(e) {
            if (s.settingsOpen) return;
            const sel = window.getSelection && window.getSelection();
            if (sel && String(sel).length > 0) return; // 选中文本时不翻页
            const r = e.currentTarget.getBoundingClientRect();
            const rel = (e.clientX - r.left) / r.width;
            if (rel < 0.28) goPage(-1); else if (rel > 0.72) goPage(1);
          }

          // 两套「跟随输入框」状态：各自只看自己那组字段是否全空，互不干扰
          const readerFollow = !st.fontSize && !st.lineHeight && !st.fontFamily && !st.bgColor && !st.textColor && !st.width && !st.height && !st.radiusValue && (st.bgOpacity == null || st.bgOpacity >= 1) && st.borderVisible !== false;
          const panelFollow = !st.panelFontSize && !st.panelLineHeight && !st.panelFontFamily && !st.panelBgColor && !st.panelTextColor && !st.panelWidth && !st.panelHeight && !st.panelRadiusValue && st.panelBorderVisible !== false;
          // 各自「跟随」开关切换时只改自己那组字段，绝不碰对方
          const READER_CLEAR = { fontSize: 0, lineHeight: 0, fontFamily: '', textColor: '', bgColor: '', bgOpacity: 1, width: 0, height: 0, radiusValue: '', borderVisible: true };
          const PANEL_CLEAR = { panelFontSize: 0, panelLineHeight: 0, panelFontFamily: '', panelTextColor: '', panelBgColor: '', panelWidth: 0, panelHeight: 0, panelRadiusValue: '', panelBorderVisible: true };
          const READER_FILL = {
            fontSize: eff.fontSize, lineHeight: eff.lineHeight, fontFamily: eff.fontFamily,
            textColor: eff.color, bgColor: eff.bg, bgOpacity: 1, width: Math.round(eff.width), height: Math.round(eff.height),
            radiusValue: Math.round(parseFloat(eff.radius) || 0), borderVisible: st.borderVisible !== false,
          };
          const PANEL_FILL = {
            panelFontSize: peff.fontSize, panelLineHeight: peff.lineHeight, panelFontFamily: peff.fontFamily,
            panelTextColor: peff.color, panelBgColor: peff.bg, panelWidth: Math.round(peff.width), panelHeight: Math.round(peff.height),
            panelRadiusValue: Math.round(parseFloat(eff.radius) || 0), panelBorderVisible: st.panelBorderVisible !== false,
          };
          function updateStyle(patch) {
            store.set({ style: { ...store.get().style, ...patch } }); persist();
          }
          // 数字输入框统一样式（宽/高用），必须在 return 之前定义避免 TDZ
          const numberInputStyle = {
            width: 76, border: '1px solid rgba(120,140,170,0.4)', borderRadius: 5,
            background: 'transparent', color: 'inherit', fontSize: 12, padding: '2px 4px',
          };

          // 工具栏：置于窗口底部（用户要求），拖动它仍可移动整个面板
          const toolbar = h('div', {
            onMouseDown: (e) => {
              if (e.target.closest('button,select,input,textarea')) return;
              dragRef.current = { dx: e.clientX - eff.x, dy: e.clientY - panelTop };
              dragActive = true; cancelHide(); setDragging(true);
            },
            style: {
              position: 'relative', zIndex: 3,
              display: 'flex', alignItems: 'center', gap: 4, padding: '2px 8px', flexWrap: 'wrap',
              background: isSettings ? panelBg : readerBg,
              borderTop: borderOn ? '1px solid rgba(120,140,170,0.25)' : 'none',
              color: isSettings ? panelColor : eff.color,
              cursor: dragging ? 'grabbing' : 'grab', flexShrink: 0, fontSize: 12,
            },
          },
            toolBtn('⚙ ' + tr('settings'), () => store.set({ settingsOpen: !s.settingsOpen })),
            toolBtn(s.pinned ? '📌 ' + tr('unpin') : '📍 ' + tr('pin'), () => {
              cancelHide();
              store.set({ pinned: !s.pinned }); persist();
            }),
            toolBtn(tr('prevChapter'), () => goChapter(-1), !s.book || s.chapterIndex <= 0),
            // 章节下拉：固定高度的可滚动列表，章节再多也不会撑高窗口
            h('div', { style: { position: 'relative' } },
              h('button', {
                type: 'button', disabled: !s.book,
                onClick: () => setChapterMenuOpen(!chapterMenuOpen),
                style: {
                  maxWidth: 150, border: '1px solid rgba(120,140,170,0.4)', borderRadius: 6,
                  background: 'transparent', color: 'inherit', fontSize: 12, padding: '2px 6px',
                  cursor: s.book ? 'pointer' : 'default', opacity: s.book ? 1 : 0.4,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                },
              }, s.book && s.book.chapters[s.chapterIndex] ? s.book.chapters[s.chapterIndex].title : tr('chapterPlaceholder'), ' ▾'),
              chapterMenuOpen && s.book ? h('div', {
                style: {
                  position: 'absolute', left: 0, bottom: '100%', zIndex: 5,
                  maxHeight: 220, overflowY: 'auto', minWidth: 160,
                  border: '1px solid rgba(120,140,170,0.45)', borderRadius: 6,
                  background: isSettings ? panelBg : readerBg, color: isSettings ? panelColor : eff.color,
                  boxShadow: '0 2px 10px rgba(0,0,0,0.25)',
                },
              }, s.book.chapters.map((c, i) => h('button', {
                key: i, type: 'button',
                onClick: () => { store.set({ chapterIndex: i, pageIndex: 0 }); persist(); setChapterMenuOpen(false); },
                style: {
                  display: 'block', width: '100%', textAlign: 'left', border: 'none',
                  background: i === s.chapterIndex ? 'rgba(120,140,170,0.22)' : 'transparent',
                  color: 'inherit', fontSize: 12, padding: '4px 8px', cursor: 'pointer',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                },
              }, c.title))) : null
            ),
            toolBtn(tr('nextChapter'), () => goChapter(1), !s.book || s.chapterIndex >= s.book.chapters.length - 1),
            h('span', { style: { flex: 1, minWidth: 4 } }),
            h('span', { style: { opacity: 0.75, whiteSpace: 'nowrap' } },
              s.book ? `${s.chapterIndex + 1}/${s.book.chapters.length}${tr('chapterCount')} · ${pageIndex + 1}/${pageCount}${tr('page')}` : ''),
            toolBtn(tr('import'), () => fileRef.current && fileRef.current.click()),
            toolBtn('✕ ' + tr('close'), () => {
              cancelHide();
              store.set({ open: false, pinned: false, settingsOpen: false, notice: '' }); persist();
            })
          );

          return h('div', {
            style: wrapStyle,
            onMouseEnter: () => cancelHide(), // 鼠标进入阅读区，取消收起
            onMouseLeave: () => scheduleHide(), // 鼠标移出阅读区即收起，需重新点击图标打开
            onDragOver: (e) => e.preventDefault(),
            onDrop: onDrop,
          },
            // 正文区：左 28% 上一页，右 28% 下一页，中间可选中
            !s.settingsOpen ? h('div', {
              onClick: onReadClick,
              style: {
                position: 'relative', flex: 1, overflow: 'hidden', padding: '2px 14px',
                fontSize: eff.fontSize, lineHeight: eff.lineHeight, cursor: 'pointer',
              },
            },
              !s.book
                ? h('div', { style: { opacity: 0.7, fontSize: 13, lineHeight: 1.6 } }, tr('importHint'))
                : (!fullText
                  ? h('div', null,
                      h('div', { style: { opacity: 0.7, fontSize: 12, marginBottom: 4 } }, tr('reopenHint')),
                      h('button', {
                        type: 'button', onClick: () => fileRef.current && fileRef.current.click(),
                        style: { border: '1px solid rgba(120,140,170,0.4)', background: 'transparent', color: 'inherit', borderRadius: 6, fontSize: 12, padding: '2px 8px', cursor: 'pointer' },
                      }, tr('import'))
                    )
                  : h('div', { style: { whiteSpace: 'pre-wrap', wordBreak: 'break-word', userSelect: 'text' } }, pageText)),
              h('div', { style: { position: 'absolute', left: 0, top: 0, bottom: 0, width: '28%', display: 'flex', alignItems: 'center', pointerEvents: 'none' } },
                h('span', { style: { opacity: 0.15, fontSize: 22, paddingLeft: 4 } }, tr('prevPage'))),
              h('div', { style: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '28%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', pointerEvents: 'none' } },
                h('span', { style: { opacity: 0.15, fontSize: 22, paddingRight: 4 } }, tr('nextPage'))),
              // 边缘缩放手柄：右边缘调宽、下边缘调高、右下角同时调
              h('div', { title: tr('resizeHint'), onMouseDown: e => startResize(e, 'e'), onClick: e => e.stopPropagation(), style: { position: 'absolute', right: 0, top: 10, bottom: 10, width: 6, cursor: 'ew-resize', zIndex: 4 } }),
              h('div', { title: tr('resizeHint'), onMouseDown: e => startResize(e, 's'), onClick: e => e.stopPropagation(), style: { position: 'absolute', bottom: 0, left: 10, right: 10, height: 6, cursor: 'ns-resize', zIndex: 4 } }),
              h('div', { title: tr('resizeHint'), onMouseDown: e => startResize(e, 'se'), onClick: e => e.stopPropagation(), style: { position: 'absolute', right: 0, bottom: 0, width: 16, height: 16, cursor: 'nwse-resize', zIndex: 5 } })
            ) : null,
            // 隐藏的文件选择 input
            h('input', { ref: fileRef, type: 'file', accept: '.txt,text/plain', style: { display: 'none' }, onChange: onFile }),
            // 设置面板：独立大面板完整展示
            s.settingsOpen ? h('div', {
              style: {
                position: 'relative', flex: 1, minHeight: 0, background: panelBg, color: panelColor,
                padding: '12px 16px 16px', overflowY: 'auto',
                fontFamily: peff.fontFamily, fontSize: peff.fontSize, lineHeight: peff.lineHeight,
              },
            },
              h('div', { style: { position: 'sticky', top: 0, zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 600, marginBottom: 4, padding: '2px 0 8px', background: panelBg } },
                h('span', null, tr('settingsTitle')),
                h('button', {
                  type: 'button', onClick: () => store.set({ settingsOpen: false }),
                  style: { border: 'none', background: 'transparent', color: 'inherit', cursor: 'pointer', fontSize: 13, padding: 0 },
                }, '✕ ' + tr('done'))
              ),
              // ---- 分组1：多套样式配置（保存当前 / 应用 / 删除）----
              group(tr('profileGroup'),
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 } },
                h('input', {
                  type: 'text', value: s.profileName || '', placeholder: tr('profileName'),
                  onChange: e => store.set({ profileName: e.target.value }),
                  style: { flex: 1, minWidth: 0, border: '1px solid rgba(120,140,170,0.4)', borderRadius: 5, background: 'transparent', color: 'inherit', fontSize: 12, padding: '3px 6px' },
                }),
                toolBtn(tr('profileSave'), () => {
                  const name = String(store.get().profileName || '').trim();
                  if (!name) { store.set({ notice: tr('profileEmptyName') }); return; }
                  const p = { ...loadProfiles(), [name]: { ...store.get().style } };
                  saveProfiles(p);
                  store.set({ notice: t('profileSaved', { name }) });
                })
              ),
              Object.keys(s.profiles || {}).length === 0
                ? h('div', { style: { opacity: 0.6, fontSize: 12, marginBottom: 8 } }, tr('profileNone'))
                : h('div', { style: { marginBottom: 8 } }, Object.keys(s.profiles).map(name =>
                    h('div', { key: name, style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 } },
                      h('span', { style: { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, name),
                      toolBtn(tr('profileSelect'), () => {
                        updateStyle({ ...DEFAULT_STYLE, ...(s.profiles[name] || {}) });
                        store.set({ pos: null });
                        if (s.book) store.set({ book: { ...s.book, chapters: detectChapters(fullText, store.get().style.customRegex) }, chapterIndex: 0, pageIndex: 0 });
                        store.set({ notice: t('profileApplied', { name }) });
                        persist();
                      }),
                      toolBtn(tr('profileDelete'), () => {
                        if (typeof window !== 'undefined' && window.confirm && !window.confirm(t('profileConfirmDelete', { name }))) return;
                        const p = { ...loadProfiles() }; delete p[name];
                        saveProfiles(p);
                        store.set({ notice: t('profileDeleted', { name }) });
                      })
                    )
                  ))),
              divider(),
              // ===== 大分组A：设置面板样式（内含外观/边框/尺寸小分组）=====
              bigGroup(tr('panelGroup'),
              // ---- 小分组2a：设置面板外观（完全独立于阅读区）----
              group(tr('panelStyleGroup'),
              h('label', { style: { display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 10, cursor: 'pointer' } },
                h('input', {
                  type: 'checkbox', checked: panelFollow,
                  onChange: e => { updateStyle(e.target.checked ? PANEL_CLEAR : PANEL_FILL); persist(); },
                }),
                h('span', null, h('span', null, tr('panelFollowLabel')), h('span', { style: { display: 'block', opacity: 0.65, fontSize: 11 } }, tr('followInputHint')))
              ),
              // 设置面板独立文字与配色（与阅读区分开）
              settingRow(tr('panelFontSize'), h('input', { type: 'range', min: 11, max: 24, value: peff.fontSize, onChange: e => updateStyle({ panelFontSize: Number(e.target.value) }) }), peff.fontSize),
              settingRow(tr('panelLineHeight'), h('input', { type: 'range', min: 1.2, max: 2.4, step: 0.1, value: peff.lineHeight, onChange: e => updateStyle({ panelLineHeight: Number(e.target.value) }) }), peff.lineHeight.toFixed(1)),
              settingRow(tr('panelFontFamily'), h('select', { value: st.panelFontFamily || 'default', onChange: e => updateStyle({ panelFontFamily: e.target.value === 'default' ? '' : e.target.value }) },
                h('option', { value: 'default' }, '跟随输入框'),
                h('option', { value: 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", serif' }, '系统字体'),
                h('option', { value: '"Songti SC", SimSun, serif' }, '宋体'),
                h('option', { value: '"PingFang SC", "Microsoft YaHei", sans-serif' }, '黑体'),
                h('option', { value: 'Menlo, Consolas, monospace' }, '等宽')
              )),
              settingRow(tr('panelTextColor'), h('input', { type: 'color', value: toHex(panelColor, '#888888'), onChange: e => updateStyle({ panelTextColor: e.target.value }) })),
              settingRow(tr('panelBgColor'), h('input', { type: 'color', value: toHex(panelBg, '#ffffff'), onChange: e => updateStyle({ panelBgColor: e.target.value }) })),
              ),
              divider(),
              // ---- 分组3：设置面板边框（与阅读区独立）----
              group(tr('panelBorderGroup'),
              settingRow(tr('borderRadius'), h('input', {
                type: 'range', min: 0, max: 40, step: 1,
                value: st.panelRadiusValue !== '' && st.panelRadiusValue != null ? Number(st.panelRadiusValue) : Math.round(parseFloat(eff.radius) || 0),
                onChange: e => updateStyle({ panelRadiusValue: String(e.target.value) }),
              }), (st.panelRadiusValue !== '' && st.panelRadiusValue != null ? st.panelRadiusValue : (parseFloat(eff.radius) || 0)) + 'px'),
              settingRow(tr('borderVisible'), h('input', {
                type: 'checkbox', checked: st.panelBorderVisible !== false,
                onChange: e => updateStyle({ panelBorderVisible: e.target.checked }),
              })),
              ),
              divider(),
              // ---- 分组3c：设置面板尺寸（与阅读区独立）----
              group(tr('panelSizeGroup'),
              settingRow(tr('windowWidth'), h('input', {
                type: 'number', min: 200, step: 1, value: Math.round(peff.width),
                onChange: e => { const v = Number(e.target.value); if (v > 0) updateStyle({ panelWidth: v }); },
                style: numberInputStyle,
              }), 'px'),
              settingRow(tr('windowHeight'), h('input', {
                type: 'number', min: 200, step: 1, value: Math.round(peff.height),
                onChange: e => { const v = Number(e.target.value); if (v > 0) updateStyle({ panelHeight: v }); },
                style: numberInputStyle,
              }), 'px'),
              ),
              ), // 关闭大分组A：设置面板样式
              // ===== 大分组B：阅读区样式（内含文字/边框/尺寸小分组）=====
              bigGroup(tr('readerGroup'),
              // ---- 小分组4a：阅读区文字与排版 ----
              group(tr('readerTextGroup'),
              h('label', { style: { display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 10, cursor: 'pointer' } },
                h('input', {
                  type: 'checkbox', checked: readerFollow,
                  onChange: e => { updateStyle(e.target.checked ? READER_CLEAR : READER_FILL); store.set({ pos: null }); persist(); },
                }),
                h('span', null, h('span', null, tr('readerFollowLabel')), h('span', { style: { display: 'block', opacity: 0.65, fontSize: 11 } }, tr('followInputHint')))
              ),
              settingRow(tr('fontSize'), h('input', { type: 'range', min: 12, max: 36, value: eff.fontSize, onChange: e => updateStyle({ fontSize: Number(e.target.value) }) }), eff.fontSize),
              settingRow(tr('lineHeight'), h('input', { type: 'range', min: 1.2, max: 2.6, step: 0.1, value: eff.lineHeight, onChange: e => updateStyle({ lineHeight: Number(e.target.value) }) }), eff.lineHeight.toFixed(1)),
              settingRow(tr('fontFamily'), h('select', { value: st.fontFamily || 'default', onChange: e => updateStyle({ fontFamily: e.target.value === 'default' ? '' : e.target.value }) },
                h('option', { value: 'default' }, '跟随输入框'),
                h('option', { value: 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", serif' }, '系统字体'),
                h('option', { value: '"Songti SC", SimSun, serif' }, '宋体'),
                h('option', { value: '"PingFang SC", "Microsoft YaHei", sans-serif' }, '黑体'),
                h('option', { value: 'Menlo, Consolas, monospace' }, '等宽')
              )),
              settingRow(tr('textColor'), h('input', { type: 'color', value: toHex(eff.color, '#888888'), onChange: e => updateStyle({ textColor: e.target.value }) })),
              settingRow(tr('backgroundColor'), h('input', { type: 'color', value: toHex(eff.bg, '#ffffff'), onChange: e => updateStyle({ bgColor: e.target.value }) })),
              settingRow(tr('bgOpacity'), h('input', {
                type: 'range', min: 0.1, max: 1, step: 0.05,
                value: st.bgOpacity == null ? 1 : st.bgOpacity,
                onChange: e => updateStyle({ bgOpacity: Number(e.target.value) }),
              }), Math.round((st.bgOpacity == null ? 1 : st.bgOpacity) * 100) + '%'),
              ),
              divider(),
              // ---- 小分组4b：阅读区边框（与设置面板独立）----
              group(tr('readerBorderGroup'),
              settingRow(tr('borderRadius'), h('input', {
                type: 'range', min: 0, max: 40, step: 1,
                value: st.radiusValue !== '' && st.radiusValue != null ? Number(st.radiusValue) : Math.round(parseFloat(eff.radius) || 0),
                onChange: e => updateStyle({ radiusValue: String(e.target.value) }),
              }), (st.radiusValue !== '' && st.radiusValue != null ? st.radiusValue : (parseFloat(eff.radius) || 0)) + 'px'),
              settingRow(tr('borderVisible'), h('input', {
                type: 'checkbox', checked: st.borderVisible !== false,
                onChange: e => updateStyle({ borderVisible: e.target.checked }),
              })),
              ),
              divider(),
              // ---- 小分组4c：窗口尺寸（宽高用数字输入框，允许自由输入精确值）----
              group(tr('readerSizeGroup'),
              settingRow(tr('windowWidth'), h('input', {
                type: 'number', min: 80, step: 1, value: Math.round(eff.width),
                onChange: e => { const v = Number(e.target.value); if (v > 0) updateStyle({ width: v }); },
                style: numberInputStyle,
              }), 'px'),
              settingRow(tr('windowHeight'), h('input', {
                type: 'number', min: 40, step: 1, value: Math.round(eff.height),
                onChange: e => { const v = Number(e.target.value); if (v > 0) updateStyle({ height: v }); },
                style: numberInputStyle,
              }), 'px'),
              ),
              ), // 关闭大分组B：阅读区样式
              divider(),
              // ---- 分组6：章节识别 ----
              group(tr('chapterGroup'),
              h('div', { style: { fontSize: 12, marginTop: 2, opacity: 0.8 } }, tr('regexHint')),
              h('textarea', {
                value: st.customRegex, rows: 2, placeholder: tr('customChapterRegex'),
                onChange: e => updateStyle({ customRegex: e.target.value }),
                style: { width: '100%', marginTop: 4, fontSize: 12, fontFamily: 'monospace', boxSizing: 'border-box' },
              }),
              ),
              divider(),
              // ---- 分组7：操作 ----
              group(tr('actionGroup'),
              h('div', { style: { display: 'flex', gap: 8, marginTop: 2, flexWrap: 'wrap' } },
                toolBtn(tr('reset'), () => {
                  updateStyle({ ...DEFAULT_STYLE });
                  store.set({ pos: null });
                  if (s.book) store.set({ book: { ...s.book, chapters: detectChapters(fullText, '') }, chapterIndex: 0, pageIndex: 0 });
                }),
                toolBtn(tr('resetPos'), () => { store.set({ pos: null }); persist(); }),
                toolBtn(tr('done'), () => {
                  if (s.book) store.set({ book: { ...s.book, chapters: detectChapters(fullText, store.get().style.customRegex) } });
                  store.set({ settingsOpen: false }); persist();
                })
              ),
              )
            ) : null,
            // 工具栏固定在窗口最下方
            toolbar
          );

          function settingRow(label, control, value) {
            return h('div', {
              style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6 },
            }, h('span', null, label), h('span', { style: { display: 'flex', alignItems: 'center', gap: 6 } }, control, value !== undefined ? h('span', { style: { minWidth: 28, textAlign: 'right', opacity: 0.7 } }, value) : null));
          }
          // 分组标题：带小色块，便于快速定位
          function groupTitle(label) {
            return h('div', {
              style: { display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 12, margin: '2px 0 8px' },
            }, h('span', { style: { width: 3, height: 12, borderRadius: 2, background: 'currentColor', opacity: 0.55 } }), h('span', null, label));
          }
          // 分组间的分割线
          function divider() {
            return h('div', { style: { height: 1, background: 'currentColor', opacity: 0.15, margin: '12px 0' } });
          }
          // 一组：标题 + 若干控件，组间由 divider 分隔
          function group(label, ...children) {
            return h('div', null, groupTitle(label), ...children);
          }
          // 大分组：把同类小分组收进一个带外框的容器（如「设置面板样式」「阅读区样式」）
          function bigGroup(label, ...children) {
            return h('div', {
              style: {
                border: '1px solid rgba(120,140,170,0.28)', borderRadius: 8,
                padding: '10px 12px 4px', margin: '10px 0 4px',
              },
            },
              h('div', {
                style: {
                  display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700,
                  fontSize: 13, marginBottom: 10, paddingBottom: 6,
                  borderBottom: '1px solid rgba(120,140,170,0.22)',
                },
              }, h('span', { style: { width: 4, height: 14, borderRadius: 2, background: 'currentColor', opacity: 0.65 } }), h('span', null, label)),
              ...children
            );
          }
          function toHex(color, fallback) {
            if (typeof color !== 'string') return fallback;
            if (/^#[0-9a-fA-F]{6}$/.test(color)) return color;
            const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
            if (!m) return fallback;
            return '#' + [1, 2, 3].map(i => Number(m[i]).toString(16).padStart(2, '0')).join('');
          }
        }

        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left', id: 'novel-reader-trigger', order: 6, label: () => tr('name'), locale: NS,
        }, Trigger));

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'novel-reader-overlay', order: 50, label: () => tr('name'), locale: NS,
        }, InlineReader));
      },
    };
  },
});
