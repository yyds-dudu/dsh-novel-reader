window.__ModuleLoader__.load({
  // 与包名一致：加载器按 manifest 包名组织浏览器模块图，id 不一致会导致模块无法挂载。
  id: '@yyds-dudu/dsh-novel-reader',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useMemo, useRef } = React;

    const NS = '@local/dsh-novel-reader';
    const STORE_KEY = NS + ':state'; // 旧版统一状态键，仅用于启动时迁移
    const UI_KEY = NS + ':ui'; // 配置域：样式 / 位置 / 钉住状态
    const PROGRESS_KEY = NS + ':progress'; // 进度域：书号 / 章节 / 页码（与书籍、配置彻底分离）
    const TEXT_KEY = NS + ':text'; // 全文单独存：大文件下翻页只写轻量元数据，避免每页重复序列化整本小说
    const PROFILES_KEY = NS + ':profiles'; // 多套样式配置：{ 名称: style对象 }
    const DB_NAME = 'dsh-novel-reader'; // IndexedDB：本地书架（元数据 + 正文）
    const SOURCES_KEY = NS + ':sources'; // 用户自填书源，存 JSON 数组
    const HIDDEN_KEY = NS + ':hidden-sources'; // 用户删除的社区书源 id，重启后仍生效
    const SEARCH_KEY = NS + ':search'; // 搜索偏好：{ concurrency, sourceIds }；sourceIds 为 null 表示按默认全选
    const BACKUP_KEY = NS + ':backup'; // 备份偏好：{ interval, lastAt }；interval 毫秒，0 = 关闭
    const MAX_BOOK_TEXT = 2000000; // 单本正文上限，防止异常页面撑爆本地存储
    const BUILTIN_SOURCES = [
      { id: 'daizhige', name: '殆知阁（公版古典）' },
      { id: 'wikisource', name: '维基文库（自由授权）' },
    ];
    // 自定义书源的示例模板：新手可以直接照着改
    const SAMPLE_SOURCE = {
      name: '示例站点',
      search: {
        url: 'https://example.com/search?q={q}&page={page}',
        item: '<a href="(?<url>[^"]+)"[^>]*>(?<title>[^<]+)</a>',
      },
      book: { content: '<div class="content">(?<body>[\s\S]+?)</div>' },
    };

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
        settingsTitle: 'Reading settings', followInput: 'Follow input style', styleManage: 'Style manager',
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
        searchTitle: 'Find books', searchPlaceholder: 'Title or keyword', searchButton: 'Search',
        searching: 'Searching…', searchEmpty: 'Type a keyword and search. Built-in source is public-domain classics.',
        searchNoResult: 'No results', manageSources: 'Sources', sourceLabel: 'Source', sourceDaizhige: 'Daizhige (public domain)', sourceWikisource: 'Wikisource (free license)',
        shelfTitle: 'Bookshelf', shelfEmpty: 'No books yet. Search online or import a .txt.',
        openBook: 'Open', download: 'Download txt', deleteBook: 'Delete', back: 'Back',
        sourcesTitle: 'Custom sources', sourcesHint: 'JSON array. Each item: name, search.url ({q}, optional {page}), search.item regex with named groups url/title, book.content regex (optional named group body). Example below; save then pick it in Find books.',
        sourcesSave: 'Save sources', sourcesSaved: 'Saved {count} custom source(s)', sourcesInvalid: 'Invalid JSON',
        importBook: 'Import', importingBook: 'Downloading…', serverUnreachable: 'Cannot reach local service. Is the plugin host running?',
        bookImported: 'Imported: {title}', bookTruncated: ' (text truncated)',
        confirmDeleteBook: 'Delete "{title}"? The local text will be removed too.', currentReading: 'Reading',
        healthRun: '🩺 Check', healthBusy: 'Checking…', healthProgress: 'Checking {done}/{total}',
        healthDone: 'Checked: {ok}/{total} available',
        stopLabel: '⏹ Stop', searchContinueShort: 'Search again', searchStopped: 'Stopped',
        searchSettings: 'Search settings · {n} at a time · {m} sources',
        searchConcurrency: 'Concurrency', searchSourcesCount: '{n} of {m} sources selected',
        searchSelectAll: 'All', searchSelectRecommended: 'Recommended', searchSelectClear: 'None', searchResetDefault: 'Default',
        searchNoSelected: 'Pick at least one source to search',
        searchPoolProgress: 'Searching {done}/{total} sources · {hits} hits · {failed} failed',
        searchPoolResult: '{done}/{total} sources done · {hits} hits · {failed} failed',
        searchNoHit: 'Tried {n} sources, none matched "{q}"',
        searchSourceCount: '{n} source(s)', searchHeat: 'heat {n}',
        sourceBuiltinTag: 'built-in', sourceCustomTag: 'custom',
        fetchingAll: 'Fetching all chapters and downloading txt… (delete the book in the shelf to abort)',
        importedAndDownloaded: 'Imported and downloaded: {name}.txt',
        importDownloadFailed: 'Added to shelf, but the automatic download failed: {msg}',
        downloadedOk: 'Downloaded: {name}.txt', downloadFailed: 'Download failed: {msg}',
        deletedDownloadStopped: 'Deleted; download stopped', deletedOne: 'Deleted', deleteFailed: 'Delete failed: {msg}',
        downloadStopped: 'Download stopped', downloadingShelf: '⏳ Downloading',
        sourcesManageTitle: 'Source management', sourceAdd: '＋ New', sourceAddTitle: 'New source', sourceEditTitle: 'Edit source',
        saveLabel: 'Save',
        sourceEditorHint: 'Paste a Legado (reading3) source JSON (object or array). Rules only; @js:, <js>, java.* and XPath are rejected.',
        sourcesSummary: 'Built-in {b} · Community {c} (✔{ok} OK) · Custom {n}',
        sourcesBuiltinGroup: 'Built-in sources (read-only)', sourcesBuiltinTag: 'Licensed content',
        sourcesCustomGroup: 'Custom sources (editable)',
        sourcesCustomEmpty: 'No custom sources yet. Click “＋ New” to add one.',
        sourcesCommunityGroup: 'Community sources ({n}, disable or delete)',
        sourceDisabledTag: ' · disabled', sourceDisable: 'Disable', sourceEnable: 'Enable',
        editLabel: 'Edit', deleteLabel: 'Delete', sourceNameFallback: 'Source {n}',
        sourceSaved: 'Saved {n} custom source(s)', sourceSaveFailed: 'Save failed: {msg}', sourceDeleted: 'Deleted: {name}',
        confirmDeleteSource: 'Delete source "{name}"?', confirmDeleteCommunity: 'Delete community source "{name}"?',
        sourceSelectAll: 'All', sourceSelectNone: 'None', sourceSelectInvalid: 'Select invalid',
        sourceBatchDelete: '🗑 Delete ({n})', sourceBatchDone: 'Deleted {n} source(s)', sourceBatchNone: 'No source selected',
        confirmBatchDelete: 'Delete {n} selected source(s)? Custom sources are removed; community sources are hidden.',
        sourceHealthRun: '🩺 Check all', sourceHealthHint: 'Checks search → contents → text for each source; ~12s each.',
        sourceCheckBadge: { ok: '✔', partial: '△', unknown: '?', fail: '✕' },
        loadingChapter: 'Loading this chapter…', reloadChapter: 'Reload chapter', onlineTag: ' · online', wordsWan: '0k words',
        backupGroup: 'Data backup', backupDirHint: 'Backups are saved to ~/.dsh/novel-reader-backups/ on this computer.',
        settingsTabSearch: 'Search settings', backupConfig: 'Backup config', backupProgress: 'Backup progress', backupBooks: 'Backup books',
        backupRestoreAll: 'Restore all', backupUnchanged: 'Books unchanged, skipped',
        backupKindHint: 'Each backup creates 3 files: config (styles, sources & settings), progress (current book & chapter position), books (full text in library).',
        backupKindConfig: 'Config', backupKindProgress: 'Progress', backupKindBooks: 'Books', backupKindAll: 'Legacy',
        backupNow: '💾 Back up now', backupBusy: 'Backing up…', backupDone: 'Backup saved: {name}',
        backupFailed: 'Backup failed: {msg}', backupInterval: 'Auto backup',
        backupIntervalOff: 'Off', backupIntervalHour: 'Every hour', backupInterval6h: 'Every 6 hours', backupIntervalDay: 'Every day',
        backupIntervalHint: 'Runs while DSH is open; missed runs are made up at next launch.',
        backupHistory: 'History', backupHistoryEmpty: 'No backups yet',
        backupRestore: 'Restore', backupDelete: 'Delete', backupRestoring: 'Restoring…',
        backupRestored: 'Restored: {name}. Refresh the window to apply.',
        backupConfirmRestore: 'Restore "{name}"? This replaces the current bookshelf, all text and reading progress.',
        backupConfirmDelete: 'Delete backup "{name}"?', backupDeleted: 'Backup deleted',
        backupAutoLabel: ' (auto)', backupLastAt: 'Last: {t}', backupNever: 'Never backed up',
        backupKeepDays: 'Keep backups for', backupKeepForever: 'Forever', backupKeepDayUnit: ' days',
        backupCleanDone: 'Cleaned {n} old backup(s)', backupDeleteAll: 'Delete all backups', backupDeleteBatch: 'Delete batch',
        backupConfirmDeleteBatch: 'Delete all backups in this batch?', backupConfirmDeleteAll: 'Delete ALL backups? This cannot be undone.',
      },
      zh: {
        name: '小说', import: '导入 txt', importing: '导入中…', settings: '设置', close: '收起',
        prevChapter: '上一章', nextChapter: '下一章', prevPage: '‹', nextPage: '›',
        chapterPlaceholder: '选择章节',
        noBook: '尚未导入小说', importHint: '点击「导入 txt」或把 .txt 文件拖到这里（支持 UTF-8 / GBK）',
        settingsTitle: '阅读设置', followInput: '跟随输入框样式', styleManage: '样式管理',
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
        searchTitle: '找书', searchPlaceholder: '书名或关键词', searchButton: '搜索',
        searching: '搜索中…', searchEmpty: '输入关键词后搜索；内置源为公版古典文献。',
        searchNoResult: '没有找到结果', manageSources: '书源', sourceLabel: '书源', sourceDaizhige: '殆知阁（公版古典）', sourceWikisource: '维基文库（自由授权）',
        shelfTitle: '书架', shelfEmpty: '书架还是空的，去「找书」或导入一份 txt。',
        openBook: '打开', download: '下载 txt', deleteBook: '删除', back: '返回',
        sourcesTitle: '自定义书源', sourcesHint: 'JSON 数组，每项：name、search.url（含 {q}，可选 {page}）、search.item 正则需命名组 url/title、book.content 正则（可选命名组 body）。下面是示例，保存后在「找书」里选择。',
        sourcesSave: '保存书源', sourcesSaved: '已保存 {count} 个自定义书源', sourcesInvalid: 'JSON 格式有误',
        importBook: '导入', importingBook: '下载中…', serverUnreachable: '连不上本地服务，请确认插件宿主已运行。',
        bookImported: '已导入：{title}', bookTruncated: '（正文过长已截断）',
        confirmDeleteBook: '确定删除「{title}」？本地正文也会一起删除。', currentReading: '在读',
        healthRun: '🩺 体检', healthBusy: '体检中…', healthProgress: '体检中 {done}/{total}',
        healthDone: '体检完成：{ok}/{total} 可用',
        stopLabel: '⏹ 停止', searchContinueShort: '重新搜索', searchStopped: '已停止',
        searchSettings: '搜索设置 · 并发 {n} · {m} 个书源',
        searchConcurrency: '并发数', searchSourcesCount: '已选 {n}/{m} 个书源',
        searchSelectAll: '全选', searchSelectRecommended: '推荐', searchSelectClear: '清空', searchResetDefault: '恢复默认',
        searchNoSelected: '至少选择一个书源才能搜索',
        searchPoolProgress: '并发搜索中 已完成 {done}/{total} · 命中 {hits} · 失败 {failed}',
        searchPoolResult: '已完成 {done}/{total} · 命中 {hits} · 失败 {failed}',
        searchNoHit: '已试过 {n} 个书源，都没有找到「{q}」',
        searchSourceCount: '{n} 个来源', searchHeat: '热度 {n}',
        sourceBuiltinTag: '内置', sourceCustomTag: '自定义',
        fetchingAll: '正在抓取全部章节并下载 txt…（可在书架点 ✕ 删除来中止）',
        importedAndDownloaded: '已导入并下载：{name}.txt',
        importDownloadFailed: '已加入书架，但自动下载失败：{msg}',
        downloadedOk: '已下载：{name}.txt', downloadFailed: '下载失败：{msg}',
        deletedDownloadStopped: '已删除，下载任务已停止', deletedOne: '已删除', deleteFailed: '删除失败：{msg}',
        downloadStopped: '已停止下载', downloadingShelf: '⏳ 下载中',
        sourcesManageTitle: '书源管理', sourceAdd: '＋ 新增', sourceAddTitle: '新增书源', sourceEditTitle: '编辑书源',
        saveLabel: '保存',
        sourceEditorHint: '粘贴阅读3 / Legado 书源 JSON（单个对象或数组）。仅支持纯规则；含 @js: / <js> / java.* / XPath 的会报错。',
        sourcesSummary: '内置 {b} · 社区 {c}（✔{ok} 可用）· 自定义 {n}',
        sourcesBuiltinGroup: '内置书源（不可删除）', sourcesBuiltinTag: '合规内容源',
        sourcesCustomGroup: '自定义书源（可编辑/删除）',
        sourcesCustomEmpty: '还没有自定义书源，点右上角「＋ 新增」导入',
        sourcesCommunityGroup: '社区书源（{n}，可停用/删除）',
        sourceDisabledTag: ' · 已停用', sourceDisable: '停用', sourceEnable: '启用',
        editLabel: '编辑', deleteLabel: '删除', sourceNameFallback: '书源 {n}',
        sourceSaved: '已保存，共 {n} 个自定义书源', sourceSaveFailed: '保存失败：{msg}', sourceDeleted: '已删除：{name}',
        confirmDeleteSource: '确定删除书源「{name}」？', confirmDeleteCommunity: '确定删除社区书源「{name}」？',
        sourceSelectAll: '全选', sourceSelectNone: '全不选', sourceSelectInvalid: '全选无效',
        sourceBatchDelete: '🗑 批量删除（{n}）', sourceBatchDone: '已删除 {n} 个书源', sourceBatchNone: '没有选中书源',
        confirmBatchDelete: '确定删除选中的 {n} 个书源？自定义源会被移除，社区源会被隐藏。',
        sourceHealthRun: '🩺 一键探测', sourceHealthHint: '逐源检查搜索→目录→正文，每个源约 12 秒。',
        sourceCheckBadge: { ok: '✔', partial: '△', unknown: '?', fail: '✕' },
        loadingChapter: '正在加载本章…', reloadChapter: '重新加载本章', onlineTag: ' · 在线', wordsWan: ' 万字',
        backupGroup: '数据备份', backupDirHint: '备份保存在本机 ~/.dsh/novel-reader-backups/ 目录。',
        settingsTabSearch: '搜索设置', backupConfig: '备份配置', backupProgress: '备份进度', backupBooks: '备份书籍',
        backupRestoreAll: '全量恢复', backupUnchanged: '书籍备份无变化，已跳过',
        backupKindHint: '每次备份生成 3 个文件：配置（样式/书源/设置）、进度（当前书籍与章节位置）、书籍（书架全部正文）。',
        backupKindConfig: '配置', backupKindProgress: '进度', backupKindBooks: '书籍', backupKindAll: '旧格式',
        backupNow: '💾 立即备份', backupBusy: '备份中…', backupDone: '备份完成：{name}',
        backupFailed: '备份失败：{msg}', backupInterval: '自动备份',
        backupIntervalOff: '关闭', backupIntervalHour: '每小时', backupInterval6h: '每 6 小时', backupIntervalDay: '每天',
        backupIntervalHint: '仅在 DSH 运行时执行；错过的时间会在下次启动时补备份一次。',
        backupHistory: '历史备份', backupHistoryEmpty: '暂无备份',
        backupRestore: '恢复', backupDelete: '删除', backupRestoring: '恢复中…',
        backupRestored: '已恢复：{name}。刷新窗口后生效。',
        backupConfirmRestore: '确定恢复「{name}」？当前书架、全部正文与阅读进度将被替换。',
        backupConfirmDelete: '确定删除备份「{name}」？', backupDeleted: '备份已删除',
        backupAutoLabel: '（自动）', backupLastAt: '上次：{t}', backupNever: '尚未备份',
        backupKeepDays: '备份保留', backupKeepForever: '永久', backupKeepDayUnit: ' 天',
        backupCleanDone: '已清理 {n} 份旧备份', backupDeleteAll: '清空全部', backupDeleteBatch: '删除整批',
        backupConfirmDeleteBatch: '确定删除该批次的全部备份？', backupConfirmDeleteAll: '确定清空所有备份？此操作不可恢复。',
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
        // 自定义书源：JSON 数组，损坏时当作空
        function loadCustomRaw() {
          try { return localStorage.getItem(SOURCES_KEY) || ''; } catch (e) { return ''; }
        }
        function loadCustomSources() {
          try {
            const arr = JSON.parse(loadCustomRaw() || '[]');
            return Array.isArray(arr) ? arr.filter(x => x && typeof x === 'object' && (x.name || x.bookSourceName)) : [];
          } catch (e) { return []; }
        }
        function saveProfiles(p) {
          try { localStorage.setItem(PROFILES_KEY, JSON.stringify(p)); } catch (e) { /* 存储不可用 */ }
          store.set({ profiles: p });
        }

        const searchPrefs = loadSearchPrefs();
        const backupPrefs = loadBackupPrefs();
        const store = createStore({
          open: false, pinned: false, book: null, chapterIndex: 0, pageIndex: 0,
          style: { ...DEFAULT_STYLE }, pos: null, settingsOpen: false, notice: '',
          profiles: loadProfiles(), profileName: '', // 多套样式配置
          // 在线找书 / 书架
          panelView: 'read', books: [], textVersion: 0,
          searchQuery: '', searching: false, searchResults: [], searchError: '', importing: '', importProgress: '',
          searchStopped: false, searchConcurrency: searchPrefs.concurrency, searchSourceIds: searchPrefs.sourceIds,
          searchSettingsOpen: false, searchDone: 0, searchTotal: 0, searchFailed: 0, searchHits: 0,
          editingSource: null, // { index, json }：书源编辑框状态；index>=0 编辑，-1 新增
          activeSourceId: 'daizhige', customSources: loadCustomSources(),
          communitySources: [], healthBusy: false, healthMsg: '', selectedSources: [],
          sourcesRaw: loadCustomRaw() || JSON.stringify([SAMPLE_SOURCE], null, 2),
          backupInterval: backupPrefs.interval, backupLastAt: backupPrefs.lastAt, backupKeepDays: backupPrefs.keepDays,
          backupBusy: false, backupHistory: [], backupDir: '',
          settingsTab: 'panel', // 设置页左侧目录选中项
        });
        // 点击图标打开；未钉住时鼠标移出阅读区即收起，需重新点击图标才能再次打开。
        // 钉住后只能点工具栏「收起」关闭，移出不会收起。
        // 用短延迟避免鼠标在图标与阅读区之间移动时闪烁；进入阅读区即取消收起。
        let hideTimer = null;
        let dragActive = false; // 正在拖动面板时暂停自动收起
        let keepOpenOnLeave = false; // 从大弹窗返回阅读区时，忽略紧随其后的一次移出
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
        // 弹窗「返回」：回到阅读视图并忽略紧随其后的移出（鼠标仍在原弹窗区域）
        function backToRead() { keepOpenOnLeave = true; store.set({ panelView: 'read' }); }
        // 弹窗「✕」：真正关闭整个面板，下次点图标重新打开
        function closePanel() { store.set({ panelView: 'read', open: false }); }
        let fullText = ''; // 当前在读的正文；持久化在 IndexedDB，localStorage 只存轻量状态
        let chapterText = ''; // 在线书的当前章正文；按章缓存到 IndexedDB，不整本存
        let anchorEl = null; // 触发图标的 DOM 节点，用于向上定位真实输入框

        // ---- 本地书库：IndexedDB 两个表，meta 放轻量元数据，texts 单独放整本正文 ----
        let dbPromise = null;
        function openDb() {
          if (dbPromise) return dbPromise;
          dbPromise = new Promise((resolve, reject) => {
            if (typeof indexedDB === 'undefined') { reject(new Error('当前环境不支持 IndexedDB，无法保存书架')); return; }
            const req = indexedDB.open(DB_NAME, 1);
            req.onupgradeneeded = () => {
              const db = req.result;
              if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'id' });
              if (!db.objectStoreNames.contains('texts')) db.createObjectStore('texts', { keyPath: 'id' });
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error || new Error('IndexedDB 打开失败'));
          });
          return dbPromise;
        }
        function dbRun(storeName, mode, fn) {
          return openDb().then(db => new Promise((resolve, reject) => {
            let tx;
            try { tx = db.transaction(storeName, mode); } catch (e) { reject(e); return; }
            const os = tx.objectStore(storeName);
            let req;
            try { req = fn(os); } catch (e) { reject(e); return; }
            tx.oncomplete = () => resolve(req ? req.result : undefined);
            tx.onerror = () => reject(tx.error || new Error('本地书库写入失败'));
            tx.onabort = () => reject(tx.error || new Error('本地书库操作被中止'));
          }));
        }
        const dbGet = (name, key) => dbRun(name, 'readonly', os => os.get(key));
        const dbAll = name => dbRun(name, 'readonly', os => os.getAll());
        const dbPut = (name, value) => dbRun(name, 'readwrite', os => os.put(value));
        const dbDel = (name, key) => dbRun(name, 'readwrite', os => os.delete(key));

        // 同一本书（同源同地址）重复导入时覆盖，避免书架堆重复条目
        function bookKey(source, url, title) {
          const sid = source && source.spec ? 'custom:' + (source.spec.name || source.spec.bookSourceName || 'source') : ((source && source.id) || 'local');
          const base = url ? sid + '|' + url : 'local|' + title;
          let hash = 0;
          for (let i = 0; i < base.length; i++) hash = (hash * 31 + base.charCodeAt(i)) | 0;
          return 'b' + (hash >>> 0).toString(36);
        }
        async function saveBook(entry) {
          const text = String(entry.text || '');
          if (text.length > MAX_BOOK_TEXT) throw new Error('正文超过 ' + Math.round(MAX_BOOK_TEXT / 10000) + ' 万字上限，已放弃导入');
          const id = bookKey(entry.source, entry.url, entry.title);
          const chapters = detectChapters(text, store.get().style.customRegex);
          const meta = {
            id, title: String(entry.title || '未命名').slice(0, 80), author: String(entry.author || ''),
            source: entry.source || { id: 'local' }, url: entry.url || '',
            chapters, chars: text.length, updatedAt: Date.now(),
          };
          await dbPut('meta', meta);
          await dbPut('texts', { id, text });
          await refreshBooks();
          return meta;
        }
        async function refreshBooks() {
          try {
            const list = await dbAll('meta');
            list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
            store.set({ books: list });
          } catch (e) { store.set({ notice: '读取书架失败：' + ((e && e.message) || e) }); }
        }
        async function openBook(id) {
          try {
            const meta = await dbGet('meta', id);
            if (!meta) throw new Error('找不到这本书');
            const st = store.get();
            const same = st.book && st.book.id === id;
            if (meta.online) {
              const chapters = meta.chapters || [];
              const idx = same ? Math.min(st.chapterIndex, Math.max(0, chapters.length - 1)) : 0;
              const cache = await dbGet('texts', id + ':' + idx);
              fullText = '';
              chapterText = (cache && cache.text) || '';
              store.set({
                book: { id: meta.id, name: meta.title, author: meta.author || '', url: meta.url || '', source: meta.source || null, chapters, length: meta.chars || 0, online: true },
                chapterIndex: idx, pageIndex: same ? st.pageIndex : 0, panelView: 'read',
                textVersion: (st.textVersion || 0) + 1,
              });
              persistProgress();
              if (!chapterText) await loadChapter(idx);
              return;
            }
            const rec = await dbGet('texts', id);
            if (!rec) throw new Error('这本书的正文已不在本地，请重新导入');
            chapterText = '';
            fullText = rec.text || '';
            const chapters = meta.chapters && meta.chapters.length ? meta.chapters : detectChapters(fullText, st.style.customRegex);
            store.set({
              book: { id: meta.id, name: meta.title, author: meta.author || '', url: meta.url || '', source: meta.source || null, chapters, length: meta.chars || fullText.length },
              chapterIndex: same ? Math.min(st.chapterIndex, chapters.length - 1) : 0,
              pageIndex: same ? st.pageIndex : 0,
              panelView: 'read',
              textVersion: (st.textVersion || 0) + 1,
            });
            persistProgress();
          } catch (e) { store.set({ notice: (e && e.message) || '打开失败' }); }
        }
        // ---- 下载任务取消 ----
        // 一本书一个任务；删除书籍时置 cancelled，抓取循环在下一个检查点立刻退出，
        // 并且把「取消之后才写进去」的缓存一并清掉，避免留下孤儿数据。
        const downloadJobs = new Map(); // bookId -> { cancelled }

        function startDownload(bookId) {
          const job = { bookId, cancelled: false };
          downloadJobs.set(bookId, job);
          return job;
        }
        function endDownload(bookId) {
          downloadJobs.delete(bookId);
        }
        // 返回是否确实取消了一个进行中的任务
        function cancelDownload(bookId) {
          const job = downloadJobs.get(bookId);
          if (!job) return false;
          job.cancelled = true;
          downloadJobs.delete(bookId);
          return true;
        }
        const isCancelled = (job) => !!(job && job.cancelled);

        // 在线书：逐章抓取（优先读缓存）合并为全文；onProgress(done,total) 回报进度。
        // job 取消后立即抛 CancelledError，并清理本次已写入的缓存。
        async function fetchOnlineText(meta, onProgress, job) {
          const chapters = meta.chapters || [];
          const pieces = new Array(chapters.length).fill('');
          const written = []; // 本次新写入的缓存 key，取消时回滚
          let done = 0;
          const report = () => { if (onProgress) onProgress(done, chapters.length); };
          // 取消检查点：抛出带 cancelled 标记的错误，调用方据此静默收场
          const throwIfCancelled = () => {
            if (isCancelled(job)) {
              const err = new Error('下载已取消');
              err.cancelled = true;
              throw err;
            }
          };
          // 1) 先读缓存
          const missing = [];
          for (let i = 0; i < chapters.length; i++) {
            if (i % 20 === 0) throwIfCancelled();
            const cache = await dbGet('texts', meta.id + ':' + i);
            if (cache && cache.text) { pieces[i] = cache.text; done++; } else missing.push(i);
          }
          report();
          // 2) 批量抓缺失章节
          const BATCH = 20;
          for (let s = 0; s < missing.length; s += BATCH) {
            throwIfCancelled(); // 每批开头：取消后不再发新请求
            const idxs = missing.slice(s, s + BATCH);
            const urls = idxs.map(i => chapters[i].url);
            let got = null;
            try { got = (await hostCall('contents', { source: meta.source, urls })).texts || null; } catch { got = null; }
            for (const i of idxs) {
              throwIfCancelled(); // 逐章：取消后立即停
              let one = got && got[chapters[i].url];
              if (!one) {
                // 批量没拿到，退回单章
                try {
                  const data = await hostCall('content', { source: meta.source, url: chapters[i].url });
                  one = data.text || '';
                } catch { one = ''; }
              }
              one = normalizeText(one || '');
              if (one) {
                pieces[i] = one;
                await dbPut('texts', { id: meta.id + ':' + i, text: one });
                written.push(meta.id + ':' + i);
              }
              done++;
              report();
            }
          }
          // 3) 缺失章节保留章节标题占位，方便用户看出哪里没抓到
          for (let i = 0; i < chapters.length; i++) {
            if (!pieces[i]) pieces[i] = '【' + (chapters[i].title || ('第' + (i + 1) + '章')) + ' 抓取失败，可在书架点 💾 重试】';
          }
          return pieces.join('\n\n');
        }

        // 取消下载并清理：删掉 bookId 的所有章节缓存，不留孤儿数据
        async function purgeBookCache(bookId, chapterCount) {
          try { await dbDel('texts', bookId); } catch (e) { /* 忽略 */ }
          const n = Number(chapterCount) || 0;
          for (let i = 0; i < n; i++) {
            try { await dbDel('texts', bookId + ':' + i); } catch (e) { /* 忽略 */ }
          }
        }
        // 浏览器 Blob 下载 txt
        function triggerTxtDownload(text, title) {
          const safe = String(title || 'book').replace(/[\\/:*?"<>|]/g, '_').slice(0, 60);
          const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url; a.download = safe + '.txt';
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { /* 忽略 */ } }, 5000);
          return safe;
        }
        async function exportBook(id, title) {
          const meta = await dbGet('meta', id).catch(() => null);
          const job = startDownload(id);
          try {
            let text = '';
            if (meta && meta.online) {
              text = await fetchOnlineText(meta, (done, total) => store.set({ importProgress: done + '/' + total }), job);
              if (!text) throw new Error('没有可下载的章节正文');
            } else {
              const rec = await dbGet('texts', id);
              if (!rec || !rec.text) throw new Error('本地没有这本书的正文');
              text = rec.text;
            }
            // 抓取期间被取消：不再生成 txt
            if (isCancelled(job)) return;
            const safe = triggerTxtDownload(text, title);
            store.set({ importing: '', importProgress: '', notice: t('downloadedOk', { name: safe }) });
          } catch (e) {
            if (e && e.cancelled) return; // 用户主动取消，静默
            store.set({ notice: t('downloadFailed', { msg: (e && e.message) || e }) });
          } finally {
            endDownload(id);
            store.set({ importProgress: '' });
          }
        }
        async function removeBook(id) {
          const st = store.get();
          const meta = st.books.find(b => b.id === id);
          if (typeof window !== 'undefined' && window.confirm && !window.confirm(t('confirmDeleteBook', { title: (meta && meta.title) || '这本书' }))) return;
          // 先叫停下载任务：正在进行的抓取会在下一个检查点退出，不再往库里写
          const wasDownloading = cancelDownload(id);
          try {
            await dbDel('meta', id);
            await dbDel('texts', id);
            // 章节缓存可能数量很多，逐条删；若删书时仍在下载，最后再清一次兜底
            const count = meta && meta.online && meta.chapters ? meta.chapters.length : 0;
            for (let i = 0; i < count; i++) await dbDel('texts', id + ':' + i);
            if (st.book && st.book.id === id) {
              fullText = '';
              store.set({ book: null, chapterIndex: 0, pageIndex: 0, panelView: 'shelf', textVersion: (st.textVersion || 0) + 1 });
              persistProgress();
            }
            await refreshBooks();
            // 清掉可能残留的进度显示
            store.set({ notice: wasDownloading ? t('deletedDownloadStopped') : t('deletedOne'), importProgress: '', importing: '' });
            // 被取消的任务可能在删除之后才处理完手上那一章，稍后再清一次残留缓存
            if (wasDownloading) {
              setTimeout(() => { purgeBookCache(id, count).catch(() => {}); }, 1500);
            }
          } catch (e) { store.set({ notice: t('deleteFailed', { msg: (e && e.message) || e }) }); }
        }

        // ---- 在线找书：全部走宿主同源路由，浏览器不直接跨域抓站点 ----
        async function hostCall(path, payload) {
          let res;
          try {
            res = await fetch('/api/dsh-novel-reader/' + path, {
              method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload),
            });
          } catch (e) { throw new Error(tr('serverUnreachable')); }
          let data = null;
          try { data = await res.json(); } catch (e) { data = null; }
          if (!res.ok || !data || !data.ok) throw new Error((data && data.error) || ('请求失败：HTTP ' + res.status));
          return data;
        }

        // ---- 数据备份：localStorage 六键 + IndexedDB meta/texts 全量 → 宿主写 JSON 到 DSH 数据目录 ----
        const BACKUP_INTERVALS = [
          { ms: 0, key: 'backupIntervalOff' },
          { ms: 60 * 60 * 1000, key: 'backupIntervalHour' },
          { ms: 6 * 60 * 60 * 1000, key: 'backupInterval6h' },
          { ms: 24 * 60 * 60 * 1000, key: 'backupIntervalDay' },
        ];
        const BACKUP_FORMAT = 'dsh-novel-reader-backup';
        let backupTimer = null;
        let backupBusy = false;

        /** 三类备份数据收集：config / progress / books 各自独立，互不混装。 */
        const CONFIG_STORAGE_KEYS = [UI_KEY, PROFILES_KEY, SOURCES_KEY, HIDDEN_KEY, SEARCH_KEY, BACKUP_KEY];
        const BACKUP_KINDS = ['config', 'progress', 'books'];

        function loadBackupPrefs() {
          try {
            const d = JSON.parse(localStorage.getItem(BACKUP_KEY) || 'null');
            const ms = d && Number(d.interval);
            const KEEP_DAYS = [1, 3, 7, 30, 0];
            const kd = d && Number(d.keepDays);
            return {
              interval: BACKUP_INTERVALS.some(x => x.ms === ms) ? ms : 24 * 60 * 60 * 1000,
              lastAt: d && Number(d.lastAt) > 0 ? Number(d.lastAt) : 0,
              keepDays: KEEP_DAYS.includes(kd) ? kd : 1, // 默认保留 1 天；0 = 永久
            };
          } catch (e) { return { interval: 24 * 60 * 60 * 1000, lastAt: 0, keepDays: 1 }; }
        }
        function saveBackupPrefs(patch) {
          const st = store.get();
          const next = {
            interval: patch.interval !== undefined ? patch.interval : st.backupInterval,
            lastAt: patch.lastAt !== undefined ? patch.lastAt : st.backupLastAt,
            keepDays: patch.keepDays !== undefined ? patch.keepDays : st.backupKeepDays,
          };
          try { localStorage.setItem(BACKUP_KEY, JSON.stringify(next)); } catch (e) { /* 存储不可用 */ }
          store.set({ backupInterval: next.interval, backupLastAt: next.lastAt });
        }

        /** 按类型收集备份数据：config=配置键，progress=进度键，books=IndexedDB 两表。 */
        async function collectBackupData(kind) {
          const storage = {};
          const keys = kind === 'config' ? CONFIG_STORAGE_KEYS : kind === 'progress' ? [PROGRESS_KEY] : [];
          for (const key of keys) {
            try { const v = localStorage.getItem(key); if (v != null) storage[key] = v; } catch (e) { /* 忽略不可用键 */ }
          }
          const meta = kind === 'books' ? await dbAll('meta') : [];
          const texts = kind === 'books' ? await dbAll('texts') : [];
          // 旧版整本正文键：只在 config 备份里保留，供旧格式恢复兼容
          if (kind === 'config') { try { const v = localStorage.getItem(TEXT_KEY); if (v != null) storage[TEXT_KEY] = v; } catch (e) { /* 忽略 */ } }
          return { format: BACKUP_FORMAT, version: 2, kind, exportedAt: new Date().toISOString(), storage, meta, texts };
        }
        /** 书籍指纹：meta 与 texts 全部记录的 id + updatedAt + chars + 正文长度聚合，变化才重写 books 备份。 */
        async function booksFingerprint() {
          const [meta, texts] = await Promise.all([dbAll('meta'), dbAll('texts')]);
          const parts = [];
          for (const row of meta) parts.push('m:' + row.id + ':' + (row.updatedAt || '') + ':' + (row.chars || ''));
          for (const row of texts) parts.push('t:' + row.id + ':' + String(row.text || '').length);
          return parts.sort().join('|');
        }
        /** 北京时间（UTC+8）：输入毫秒或日期 → 'YYYY-MM-DD HH:MM:SS'；sep 非冒号时替换时间分隔符（用于文件名）。 */
        function beijingTime(input, sep) {
          const ms = (typeof input === 'number' ? input : new Date(input).getTime()) + 8 * 3600 * 1000;
          const core = new Date(ms).toISOString().slice(0, 19).replace('T', ' ');
          return sep && sep !== ':' ? core.replace(/:/g, sep) : core;
        }
        /** 解析备份时间戳：新北京时间 'YYYY-MM-DD HH-MM-SS' / 旧 UTC 'YYYY-MM-DDTHH-mm-ss-SSSZ' → 毫秒。 */
        function parseBackupStamp(stamp) {
          let m = /^(\d{4}-\d{2}-\d{2}) (\d{2})-(\d{2})-(\d{2})$/.exec(String(stamp));
          if (m) return Date.parse(m[1] + 'T' + m[2] + ':' + m[3] + ':' + m[4] + '+08:00');
          m = /^(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z$/.exec(String(stamp));
          if (m) return Date.parse(m[1] + 'T' + m[2] + ':' + m[3] + ':' + m[4] + '.' + m[5] + 'Z');
          return NaN;
        }
        /** 备份时间显示：已是北京时间字符串直接显示，兼容旧 ISO 与文件名 stamp。 */
        function formatBackupTime(value) {
          const v = String(value);
          if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/.test(v)) return v.slice(0, 19);
          const ts = isFinite(Date.parse(v)) ? Date.parse(v) : parseBackupStamp(v);
          return isFinite(ts) ? beijingTime(ts) : v.slice(0, 19);
        }
        function backupName(kind, at) {
          // at 为北京时间 stamp（YYYY-MM-DD HH-MM-SS），直接拼入文件名
          return 'novel-reader-' + kind + '-' + String(at) + '.json';
        }
        /** 找最近一份 books 备份的指纹；自动备份时无变化则跳过写入，节省空间。 */
        async function lastBooksFingerprint() {
          // backupHistory 是分组后的批次数组（无 name 字段），需从每批的 files 里找 books 文件；
          // 批次已按时间戳倒序，取第一个命中即最新。
          let hit = null;
          for (const batch of (store.get().backupHistory || [])) {
            const f = (batch.files || []).find(x => /^novel-reader-books-/.test(x.name));
            if (f) { hit = f; break; }
          }
          if (!hit) return { name: null, fp: '' };
          try {
            const r = await hostCall('backup/restore', { name: hit.name });
            const d = r.data;
            return { name: hit.name, fp: d && d.fingerprint ? d.fingerprint : '' };
          } catch (e) { return { name: hit.name, fp: '' }; }
        }
        /** 备份一次；auto=true 时静默失败并跳过无变化的 books；全量（all=true）强制重写三份。 */
        async function runBackup(auto, all, kindsOverride) {
          if (backupBusy) return;
          backupBusy = true;
          if (!auto) store.set({ backupBusy: true, notice: tr('backupBusy') });
          const saveOne = async (kind, name, data) => {
            await hostCall('backup/save', { name, data });
          };
          try {
            const now = Date.now();
            const stamp = beijingTime(now, '-');
            const displayAt = beijingTime(now);
            const kinds = kindsOverride ? [kindsOverride] : (all || auto) ? BACKUP_KINDS.slice() : [BACKUP_KINDS[0]];
            let fingerprint = '';
            if (auto && !kindsOverride) {
              fingerprint = await booksFingerprint();
              const last = await lastBooksFingerprint();
              if (last.fp && last.fp === fingerprint) {
                const i = kinds.indexOf('books');
                if (i >= 0) kinds.splice(i, 1); // 书籍无变化只跳过 books，配置与进度仍备份
              }
            }
            for (const kind of kinds) {
              const data = await collectBackupData(kind);
              if (kind === 'books') { if (!fingerprint) fingerprint = await booksFingerprint(); data.fingerprint = fingerprint; }
              await saveOne(kind, backupName(kind, stamp), data);
            }
            saveBackupPrefs({ lastAt: now });
            if (!auto) store.set({ notice: kinds.length ? t('backupDone', { name: displayAt }) : tr('backupUnchanged') });
            await loadBackupHistory();
            const cleaned = await cleanupOldBackups(); // 每次备份后按保留天数清理过期批次
            if (auto) scheduleBackup(); // 自动备份后安排下一次
            else if (cleaned) store.set({ notice: t('backupDone', { name: displayAt }) + ' · ' + t('backupCleanDone', { n: cleaned }) });
            return true;
          } catch (e) {
            if (!auto) store.set({ notice: t('backupFailed', { msg: (e && e.message) || e }) });
            if (auto) scheduleBackup(); // 自动备份失败也要安排下一次，避免定时任务停摆
          } finally {
            backupBusy = false;
            store.set({ backupBusy: false });
          }
        }
        /** 链式 setTimeout：按 lastAt + interval 算下次时间；错过的在启动时立即补一次。 */
        function scheduleBackup() {
          if (backupTimer) { clearTimeout(backupTimer); backupTimer = null; }
          const interval = store.get().backupInterval;
          if (!interval) return;
          const last = store.get().backupLastAt || 0;
          const due = last + interval;
          const delay = due <= Date.now() ? 0 : Math.min(due - Date.now(), 2147483647);
          backupTimer = setTimeout(() => {
            backupTimer = null;
            runBackup(true);
          }, delay);
        }
        /** 历史按批次分组：同时间戳的 config/progress/books 为一组；旧 v1 单文件也成一组。 */
        function groupBackupHistory(items) {
          const byKey = new Map();
          for (const item of items || []) {
            const m = /^novel-reader-(config|progress|books)-(.+)\.json$/.exec(item.name);
            const key = m ? m[2] : item.name;
            if (!byKey.has(key)) byKey.set(key, { key, label: item.createdAt || key, names: [], files: [] });
            const g = byKey.get(key);
            g.names.push(item.name);
            g.files.push({ name: item.name, kind: m ? m[1] : 'all', createdAt: item.createdAt });
          }
          return Array.from(byKey.values()).sort((a, b) => b.key.localeCompare(a.key));
        }
        async function loadBackupHistory() {
          try {
            const data = await hostCall('backup/list', {});
            const items = data.items || [];
            store.set({ backupHistory: groupBackupHistory(items), backupDir: data.directory || '' });
          } catch (e) { store.set({ backupHistory: [], backupDir: '' }); }
        }
        /** 恢复单份：按 kind 只动对应数据域，不跨界。旧 v1 无 kind 时按 v1 兼容路径处理。 */
        async function restoreOne(name) {
          const d = (await hostCall('backup/restore', { name })).data;
          if (!d || d.format !== BACKUP_FORMAT) throw new Error(tr('backupFailed').replace('{msg}', '格式不正确'));
          if (d.version === 2 && BACKUP_KINDS.includes(d.kind)) {
            if (d.kind === 'config') {
              for (const key of CONFIG_STORAGE_KEYS) {
                try { if (d.storage && d.storage[key] != null) localStorage.setItem(key, d.storage[key]); else localStorage.removeItem(key); } catch (e) { /* 忽略 */ }
              }
            } else if (d.kind === 'progress') {
              try { if (d.storage && d.storage[PROGRESS_KEY] != null) localStorage.setItem(PROGRESS_KEY, d.storage[PROGRESS_KEY]); else localStorage.removeItem(PROGRESS_KEY); } catch (e) { /* 忽略 */ }
            } else if (d.kind === 'books') {
              await dbRun('meta', 'readwrite', os => os.clear());
              await dbRun('texts', 'readwrite', os => os.clear());
              for (const row of (d.meta || [])) await dbPut('meta', row);
              for (const row of (d.texts || [])) await dbPut('texts', row);
            }
            return;
          }
          // 旧 v1：全量格式，按新域边界拆分落盘（含旧 :state 的迁移）
          if (!Array.isArray(d.meta) || !Array.isArray(d.texts)) throw new Error(tr('backupFailed').replace('{msg}', '格式不正确'));
          await dbRun('meta', 'readwrite', os => os.clear());
          await dbRun('texts', 'readwrite', os => os.clear());
          for (const row of d.meta) await dbPut('meta', row);
          for (const row of d.texts) await dbPut('texts', row);
          const st = d.storage || {};
          for (const key of [UI_KEY, PROGRESS_KEY, PROFILES_KEY, SOURCES_KEY, HIDDEN_KEY, SEARCH_KEY, BACKUP_KEY]) {
            try { if (st[key] != null) localStorage.setItem(key, st[key]); else localStorage.removeItem(key); } catch (e) { /* 忽略 */ }
          }
          if (st[STORE_KEY]) {
            try { localStorage.setItem(STORE_KEY, st[STORE_KEY]); } catch (e) { /* 忽略 */ }
            migrateStateKey();
          }
        }
        /** 恢复单份备份：只改对应域，保留其余数据。 */
        async function restoreBackup(name) {
          if (typeof window !== 'undefined' && window.confirm && !window.confirm(t('backupConfirmRestore', { name }))) return;
          store.set({ backupBusy: true, notice: tr('backupRestoring') });
          try {
            await restoreOne(name);
            store.set({ notice: t('backupRestored', { name }), backupBusy: false });
            hydrate().catch(() => {});
          } catch (e) {
            store.set({ notice: t('backupFailed', { msg: (e && e.message) || e }), backupBusy: false });
          }
        }
        /** 全量恢复：按批次（同时间戳）三份依次还原；旧 v1 单文件直接走兼容路径。 */
        async function restoreBatch(batch) {
          if (typeof window !== 'undefined' && window.confirm && !window.confirm(t('backupConfirmRestore', { name: batch.label }))) return;
          store.set({ backupBusy: true, notice: tr('backupRestoring') });
          try {
            for (const name of batch.names) await restoreOne(name);
            store.set({ notice: t('backupRestored', { name: batch.label }), backupBusy: false });
            hydrate().catch(() => {});
          } catch (e) {
            store.set({ notice: t('backupFailed', { msg: (e && e.message) || e }), backupBusy: false });
          }
        }
        async function deleteBackup(name) {
          if (typeof window !== 'undefined' && window.confirm && !window.confirm(t('backupConfirmDelete', { name }))) return;
          try {
            await hostCall('backup/delete', { name });
            store.set({ notice: tr('backupDeleted') });
            await loadBackupHistory();
          } catch (e) { store.set({ notice: t('backupFailed', { msg: (e && e.message) || e }) }); }
        }
        /** 删除整个批次（同时间戳的三份）；silent=true 为自动清理，不弹确认、不改提示。 */
        async function deleteBatch(batch, silent) {
          const names = (batch.names || []).slice();
          if (!names.length) return 0;
          if (!silent && typeof window !== 'undefined' && window.confirm && !window.confirm(t('backupConfirmDeleteBatch', { name: batch.label }))) return 0;
          let n = 0;
          for (const name of names) {
            try { await hostCall('backup/delete', { name }); n++; } catch (e) { /* 单份失败不影响其余 */ }
          }
          await loadBackupHistory();
          if (!silent) store.set({ notice: t('backupCleanDone', { n }) });
          return n;
        }
        /** 清空全部备份。 */
        async function deleteAllBackups() {
          if (typeof window !== 'undefined' && window.confirm && !window.confirm(tr('backupConfirmDeleteAll'))) return;
          const names = (store.get().backupHistory || []).reduce((a, b) => a.concat(b.names || []), []);
          let n = 0;
          for (const name of names) {
            try { await hostCall('backup/delete', { name }); n++; } catch (e) { /* 忽略 */ }
          }
          store.set({ notice: t('backupCleanDone', { n }) });
          await loadBackupHistory();
        }
        /** 每次备份后按保留天数清理过期批次；keepDays=0 表示永久，不清理。返回清理份数。 */
        async function cleanupOldBackups() {
          const keepDays = store.get().backupKeepDays || 0;
          if (!keepDays) return 0;
          const cutoff = Date.now() - keepDays * 24 * 60 * 60 * 1000;
          let n = 0;
          for (const batch of (store.get().backupHistory || [])) {
            // 批次 key 为文件名时间戳（新北京时间 / 旧 UTC）；无法解析则跳过，避免误删
            const ts = parseBackupStamp(batch.key);
            if (isFinite(ts) && ts < cutoff) n += await deleteBatch(batch, true);
          }
          return n;
        }

        // 被用户删除的社区书源 id（持久化，重启后仍过滤）
        function loadHiddenSources() {
          try {
            const arr = JSON.parse(localStorage.getItem(HIDDEN_KEY) || '[]');
            return Array.isArray(arr) ? arr.map(String) : [];
          } catch (e) { return []; }
        }

        // 拉取社区书源清单（只含元数据，规则在宿主侧）
        async function loadCommunitySources() {
          try {
            const data = await hostCall('sources', {});
            const hidden = new Set(loadHiddenSources());
            const list = (data.community || []).filter((x) => !hidden.has(x.id));
            store.set({ communitySources: list });
          } catch (e) { /* 宿主未就绪时忽略，内置源仍可用 */ }
        }

        // 书源体检：对社区源跑一次「搜索→目录→正文」，回写健康状态
        async function runHealth(ids) {
          const st = store.get();
          if (st.healthBusy) return;
          const targets = ids && ids.length ? ids : (st.communitySources || []).map((x) => x.id);
          if (!targets.length) return;
          store.set({ healthBusy: true, healthMsg: t('healthProgress', { done: 0, total: targets.length }) });
          const map = new Map();
          // 分批，每批 8 个，避免一次请求太久
          for (let i = 0; i < targets.length; i += 8) {
            const batch = targets.slice(i, i + 8);
            try {
              const data = await hostCall('health', { ids: batch, query: '剑来' });
              for (const r of data.items || []) map.set(r.id, r);
            } catch (e) { /* 单批失败不影响其它 */ }
            store.set({ healthMsg: t('healthProgress', { done: Math.min(i + 8, targets.length), total: targets.length }) });
          }
          const merged = (store.get().communitySources || []).map((x) => {
            const r = map.get(x.id);
            if (!r) return x;
            return { ...x, status: r.status, enabled: r.status === 'ok', stats: { search: r.search, chapters: r.chapters, contentLen: r.contentLen } };
          });
          store.set({ panelView: 'sources', communitySources: merged, healthBusy: false, healthMsg: '', notice: t('healthDone', { ok: merged.filter((x) => x.status === 'ok').length, total: merged.length }) });
        }

        function currentSource() {
          const st = store.get();
          const active = st.activeSourceId || 'daizhige';
          // 先按名称找自定义 / 阅读3 书源
          const spec = (st.customSources || []).find(x => (x.name || x.bookSourceName) === active);
          if (spec) return { spec };
          // 再按 id 找内置源或社区源（两者都是 { id } 形态，宿主侧负责解析）
          if (BUILTIN_SOURCES.some(x => x.id === active)) return { id: active };
          if ((st.communitySources || []).some(x => x.id === active)) return { id: active };
          return { id: 'daizhige' };
        }
        // ---- 并发多源搜索 ----
        // 先由用户挑好参与并发查询的书源（选择会记住，下次直接用），搜索时按并发量同时打多个源；
        // 结果按「书名相似度 + 热度」倒序排，同一本书多源命中会合并去重。
        let searchAbort = null; // 当前搜索的取消令牌

        function loadSearchPrefs() {
          try {
            const d = JSON.parse(localStorage.getItem(SEARCH_KEY) || 'null');
            if (!d || typeof d !== 'object') return { concurrency: 5, sourceIds: null };
            return {
              concurrency: Math.max(1, Math.min(10, Number(d.concurrency) || 5)),
              sourceIds: Array.isArray(d.sourceIds) ? d.sourceIds.filter(x => typeof x === 'string') : null,
            };
          } catch (e) { return { concurrency: 5, sourceIds: null }; }
        }
        /** 保存搜索偏好：并发量 / 选中的书源（null = 默认全选）。 */
        function saveSearchPrefs(patch) {
          const st = store.get();
          const next = {
            concurrency: patch.concurrency != null ? Math.max(1, Math.min(10, Number(patch.concurrency) || 5)) : st.searchConcurrency,
            sourceIds: patch.sourceIds !== undefined ? patch.sourceIds : st.searchSourceIds,
          };
          try { localStorage.setItem(SEARCH_KEY, JSON.stringify(next)); } catch (e) { /* 存储不可用 */ }
          store.set({ searchConcurrency: next.concurrency, searchSourceIds: next.sourceIds });
        }

        const STATUS_RANK = { ok: 0, partial: 1, unknown: 2 };
        /** 全部可搜索书源，按可用性排序：内置 → 自定义 → 社区验证 → 社区候选 → 社区未验证。 */
        function allSearchSources() {
          const st = store.get();
          const list = [];
          for (const b of BUILTIN_SOURCES) list.push({ id: b.id, name: b.name, status: 'ok', group: 'builtin' });
          for (const cs of st.customSources || []) {
            const nm = cs.name || cs.bookSourceName;
            if (nm) list.push({ id: nm, name: nm, status: 'ok', group: 'custom' });
          }
          const community = (st.communitySources || []).filter(x => x.enabled !== false).slice()
            .sort((a, b) => (STATUS_RANK[a.status] == null ? 2 : STATUS_RANK[a.status]) - (STATUS_RANK[b.status] == null ? 2 : STATUS_RANK[b.status]));
          for (const c of community) list.push({ id: c.id, name: c.name, status: c.status || 'unknown', group: 'community' });
          return list;
        }
        /** 实际参与本轮搜索的书源：用户选过就按选择，没选过用默认全集。 */
        function selectedSearchSources() {
          const all = allSearchSources();
          const ids = store.get().searchSourceIds;
          if (!Array.isArray(ids)) return all;
          const pick = new Set(ids);
          return all.filter(x => pick.has(x.id));
        }
        function normTitle(v) {
          return String(v == null ? '' : v).toLowerCase()
            .replace(/[\s\u3000·:：\-—–_,，.。!！?？'"“”‘’()（）\[\]【】<>《》]/g, '');
        }
        /** 书名相似度：完全一致 100，前缀 92，包含 86，其余按双字重合度折算。 */
        function titleSimilarity(q, title) {
          const a = normTitle(q), b = normTitle(title);
          if (!a || !b) return 0;
          if (b === a) return 100;
          if (b.startsWith(a)) return 92;
          if (b.includes(a)) return 86;
          const A = [], B = new Set();
          for (let i = 0; i + 1 < a.length; i += 1) A.push(a.slice(i, i + 2));
          for (let i = 0; i + 1 < b.length; i += 1) B.add(b.slice(i, i + 2));
          if (!A.length || !B.size) return 0;
          let hit = 0;
          for (const g of A) if (B.has(g)) hit += 1;
          return Math.round((2 * hit / (A.length + B.size)) * 78);
        }
        /** 把「N 小时前 / 3 天前 / 2026-05-01」这类更新时间折算成天数，认不出返回 null。 */
        function ageDays(raw) {
          const s = String(raw || '');
          if (!s) return null;
          if (/刚刚|分钟|小时/.test(s)) return 0.1;
          const ago = /(\d+)\s*天前/.exec(s);
          if (ago) return Number(ago[1]);
          let y, m, d;
          const full = /(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})/.exec(s);
          if (full) { y = Number(full[1]); m = Number(full[2]); d = Number(full[3]); }
          else {
            const half = /(\d{1,2})[-/月](\d{1,2})/.exec(s);
            if (!half) return null;
            m = Number(half[1]); d = Number(half[2]); y = new Date().getFullYear();
          }
          const t = new Date(y, m - 1, d).getTime();
          if (!Number.isFinite(t)) return null;
          const diff = (Date.now() - t) / 86400000;
          return diff >= -1 ? Math.max(0, diff) : null;
        }
        /** 热度：有更新时间就按新鲜度给分，没有就退回书源可信度（ok 10 / partial 5 / 未验证 2）。 */
        function heatScore(item, src) {
          const days = ageDays(item.updateTime);
          let heat = days == null ? (src.status === 'ok' ? 10 : (src.status === 'partial' ? 5 : 2)) : Math.max(0, 15 - days * 0.5);
          if (item.author) heat += 2;
          return Math.round(heat);
        }
        /** 收集一条结果：过滤不像的、按「标题+作者」去重，同书多源命中记下全部来源。 */
        function collectItem(bucket, query, src, item) {
          const title = String(item.title || '').trim();
          const url = String(item.url || '').trim();
          if (!title || !url) return;
          const sim = titleSimilarity(query, title);
          if (sim < 55) return; // 完全不像的书名直接过滤掉
          // 各站作者字段格式不一（「作者：X」「著者：X」），统一去掉前缀再去重
          const author = String(item.author || '').replace(/^(?:作者|著者|author)\s*[:：]\s*/i, '').trim();
          const key = normTitle(title) + '#' + normTitle(author);
          const heat = heatScore({ ...item, author }, src);
          const rec = {
            title, author, url,
            _srcId: src.id, _srcName: src.name, sim, heat, score: sim + heat, sources: [src.name],
          };
          const old = bucket.get(key);
          if (!old) { bucket.set(key, rec); return; }
          if (!old.sources.includes(src.name)) old.sources.push(src.name);
          // 同书多源命中：换成分数明显更高的来源作为导入入口，否则保留先到的那条
          if (rec.score > old.score + 6) { rec.sources = old.sources; bucket.set(key, rec); }
        }
        function rankResults(bucket) {
          return Array.from(bucket.values()).sort((a, b) => (b.score - a.score) || (a.title.length - b.title.length));
        }
        function withTimeout(promise, ms) {
          return new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error('timeout')), ms);
            promise.then((v) => { clearTimeout(timer); resolve(v); }, (e) => { clearTimeout(timer); reject(e); });
          });
        }

        /** 并发搜索：按设置的书源集合与并发量同时查询，结果边到边排序，可随时停止。 */
        async function runSearch() {
          const st = store.get();
          const query = String(st.searchQuery || '').trim();
          if (!query || st.searching) return;
          // 社区源是异步拉取的；还没拿到时先补一次，否则只会搜到内置源
          if (!(st.communitySources || []).length) { try { await loadCommunitySources(); } catch (e) { /* 忽略 */ } }
          const list = selectedSearchSources();
          if (!list.length) { store.set({ searchError: t('searchNoSelected') }); return; }
          const concurrency = Math.max(1, Math.min(10, Number(store.get().searchConcurrency) || 5));
          const token = { cancelled: false };
          searchAbort = token;
          const bucket = new Map();
          let done = 0, failed = 0, cursor = 0, lastPublish = 0;
          store.set({ searching: true, searchStopped: false, searchError: '', searchResults: [], searchHits: 0, searchDone: 0, searchTotal: list.length, searchFailed: 0 });
          const publish = (final) => {
            const ranked = rankResults(bucket);
            const now = Date.now();
            if (!final && now - lastPublish < 250) return; // 结果多时合并刷新，避免每个源都重渲染
            lastPublish = now;
            store.set({ searchResults: ranked, searchHits: ranked.length, searchDone: done, searchFailed: failed });
            return ranked;
          };
          const worker = async () => {
            while (!token.cancelled) {
              const index = cursor; cursor += 1;
              if (index >= list.length) return;
              const src = list[index];
              try {
                const data = await withTimeout(hostCall('search', { source: { id: src.id }, query, page: 0 }), 15000);
                const items = (data && data.items) || [];
                for (const it of items) collectItem(bucket, query, src, it);
              } catch (e) { failed += 1; } // 单源超时/报错只计数，不影响其它源
              done += 1;
              if (!token.cancelled) publish(false);
            }
          };
          try {
            await Promise.all(Array.from({ length: Math.min(concurrency, list.length) }, worker));
          } catch (e) {
            store.set({ searchError: (e && e.message) || '搜索失败' });
          } finally {
            if (searchAbort === token) searchAbort = null;
          }
          if (token.cancelled) { store.set({ searching: false, searchStopped: true, searchDone: done, searchFailed: failed }); return; }
          const ranked = publish(true);
          store.set({
            searching: false, searchDone: done, searchFailed: failed,
            searchError: ranked.length ? '' : t('searchNoHit', { n: list.length, q: query }),
          });
        }

        /** 停止当前搜索：不再派发新书源，正在飞的请求结果直接丢弃。 */
        function stopSearch() {
          if (searchAbort) searchAbort.cancelled = true;
          store.set({ searching: false, searchStopped: true });
        }
        async function importSearchItem(item) {
          if (store.get().importing) return;
          store.set({ importing: item.url, searchError: '' });
          try {
            // 优先用这条结果实际的来源（自动搜索时可能来自任意一个源）
            const source = item && item._srcId ? { id: item._srcId } : currentSource();
            const spec = source.spec;
            // 阅读3 书源，以及维基文库这类按章组织结构的内置源，都走在线阅读
            const isOnline = (!!(spec && (spec.bookSourceName || spec.bookSourceUrl) && spec.ruleToc))
              || source.id === 'wikisource'
              || String(source.id || '').startsWith('src:');
            if (isOnline) {
              const toc = await hostCall('chapters', { source, url: item.url, hint: { title: item.title, author: item.author } });
              const chapters = (toc.chapters || []).map(c => ({ title: c.title, url: c.url, start: 0, end: 0 }));
              if (!chapters.length) throw new Error('这本书没有可在线阅读的章节');
              const id = bookKey(source, item.url, item.title);
              const meta = {
                id, title: toc.title || item.title, author: toc.author || item.author || '',
                source, url: item.url, chapters, chars: 0, online: true, updatedAt: Date.now(),
              };
              await dbPut('meta', meta);
              await refreshBooks();
              await openBook(id);
              // 在线书：点导入即抓取所有章节并下载 txt 到本地（逐章缓存，可断点续抓）
              store.set({ panelView: 'read', notice: t('fetchingAll') });
              const job = startDownload(id);
              try {
                const full = await fetchOnlineText(meta, (done, total) => store.set({ importProgress: done + '/' + total }), job);
                // 抓取过程中用户删了这本书：什么都别做
                if (isCancelled(job)) return;
                if (full) {
                  const safe = triggerTxtDownload(full, meta.title);
                  store.set({ notice: t('importedAndDownloaded', { name: safe }) });
                }
              } catch (dlErr) {
                if (dlErr && dlErr.cancelled) return; // 用户主动取消，静默收场
                store.set({ notice: t('importDownloadFailed', { msg: (dlErr && dlErr.message) || dlErr }) });
              } finally {
                endDownload(id);
                store.set({ importing: '', importProgress: '' });
              }
              return;
            }
            const data = await hostCall('book', { source, url: item.url });
            const text = normalizeText(data.text || '');
            if (text.length < 50) throw new Error('正文过短，放弃导入');
            const meta = await saveBook({
              title: data.title || item.title, author: data.author || '',
              source, url: item.url, text,
            });
            await openBook(meta.id);
            store.set({ importing: '', panelView: 'read', notice: t('bookImported', { title: meta.title }) + (data.truncated ? tr('bookTruncated') : '') });
          } catch (e) { store.set({ importing: '', searchError: (e && e.message) || '导入失败' }); }
        }
        // 在线书：按需抓取单章正文并缓存；失败只提示不阻塞阅读
        async function loadChapter(index) {
          const st = store.get();
          const book = st.book;
          if (!book || !book.online || !book.chapters[index]) return;
          if (index !== st.chapterIndex) return;
          const key = book.id + ':' + index;
          try {
            const cache = await dbGet('texts', key);
            if (cache && cache.text) {
              if (index === store.get().chapterIndex) { chapterText = cache.text; store.set({ textVersion: (store.get().textVersion || 0) + 1 }); }
              return;
            }
            const data = await hostCall('content', { source: book.source, url: book.chapters[index].url });
            const text = normalizeText(data.text || '');
            await dbPut('texts', { id: key, text });
            if (index === store.get().chapterIndex) {
              chapterText = text;
              store.set({ textVersion: (store.get().textVersion || 0) + 1, notice: '' });
            }
          } catch (e) {
            if (index === store.get().chapterIndex) store.set({ notice: '章节加载失败：' + ((e && e.message) || e) });
          }
        }

        // ---- 自定义书源的增 / 改 / 删 ----
        /** 校验一条书源，返回规范化对象；不合法抛中文错误。 */
        function normalizeSource(spec) {
          if (!spec || typeof spec !== 'object' || Array.isArray(spec)) throw new Error('书源必须是一个 JSON 对象');
          const isLegado = !!(spec.bookSourceName || spec.bookSourceUrl) && !!(spec.ruleSearch || spec.ruleToc || spec.ruleContent);
          const isSpec = !!(spec.name && spec.search && spec.search.url && spec.search.item && spec.book && spec.book.content);
          if (!isLegado && !isSpec) throw new Error('需为自定义书源 JSON 或阅读3（Legado）书源 JSON');
          if (isLegado) {
            // 提前挡掉本插件跑不了的规则，避免保存后才在搜索时失败
            const rules = [spec.searchUrl, spec.ruleSearch, spec.ruleToc, spec.ruleContent]
              .map((x) => (typeof x === 'string' ? x : JSON.stringify(x || {}))).join(' ');
            if (/@js:|<js|java\.|webJs/.test(rules)) throw new Error('这个书源用了 JS 规则（@js:/<js>/java.*），当前版本不支持');
            if (/@xpath:|^\s*\/\//m.test(String(spec.ruleToc && spec.ruleToc.chapterList || ''))) throw new Error('这个书源用了 XPath 规则，当前版本不支持');
          }
          return spec;
        }

        function persistCustomSources(list) {
          localStorage.setItem(SOURCES_KEY, JSON.stringify(list));
          store.set({ customSources: list });
        }

        /** 保存编辑框里的书源（新增或覆盖）。支持粘贴单个对象或数组。 */
        function saveSourceInEditor() {
          const editing = store.get().editingSource;
          if (!editing) return;
          try {
            const raw = String(editing.json || '').trim();
            if (!raw) throw new Error('内容为空');
            let parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) parsed = [parsed];
            const list = (store.get().customSources || []).slice();
            if (editing.index >= 0) {
              // 编辑模式：只替换这一条（数组只取第一条）
              list[editing.index] = normalizeSource(parsed[0]);
            } else {
              // 新增模式：追加（支持一次粘数组）
              for (const one of parsed) list.push(normalizeSource(one));
            }
            persistCustomSources(list);
            store.set({ editingSource: null, notice: t('sourceSaved', { n: list.length }) });
          } catch (e) {
            store.set({ notice: t('sourceSaveFailed', { msg: (e && e.message) || e }) });
          }
        }

        /** 删除第 index 个自定义书源。 */
        function removeSource(index) {
          const list = (store.get().customSources || []).slice();
          if (index < 0 || index >= list.length) return;
          const name = list[index].bookSourceName || list[index].name || ('书源 ' + (index + 1));
          if (typeof window !== 'undefined' && window.confirm && !window.confirm(t('confirmDeleteSource', { name }))) return;
          list.splice(index, 1);
          persistCustomSources(list);
          store.set({ selectedSources: [], notice: t('sourceDeleted', { name }) });
        }

        /** 启用 / 停用社区书源（停用后自动搜索会跳过）。 */
        function toggleCommunitySource(id) {
          const list = (store.get().communitySources || []).map((x) => x.id === id ? { ...x, enabled: x.enabled === false } : x);
          store.set({ communitySources: list });
        }

        // ---- 书源批量选择 / 删除 ----
        /** 切换一条书源的选择态。key: c:<index> 自定义 / m:<id> 社区。 */
        function toggleSourceSelection(key) {
          const list = store.get().selectedSources || [];
          store.set({ selectedSources: list.includes(key) ? list.filter(x => x !== key) : [...list, key] });
        }
        /** 全选 / 全不选；invalidOnly=true 时只选状态为 unknown 或 fail 的社区源，以及自定义源。 */
        function selectAllSources(mode) {
          const st = store.get();
          let keys;
          if (mode === 'all') {
            keys = [
              ...(st.customSources || []).map((_, i) => 'c:' + i),
              ...(st.communitySources || []).map(x => 'm:' + x.id),
            ];
          } else if (mode === 'invalid') {
            // 一键探测只会探测社区源，所以「全选无效」只选社区源中未知/失败的；自定义源请手动勾选
            keys = (st.communitySources || []).filter(x => x.status === 'unknown' || x.status === 'fail').map(x => 'm:' + x.id);
          } else keys = [];
          store.set({ selectedSources: keys });
        }
        /** 批量删除：自定义源真删；社区源加入隐藏集。内置源不参与。 */
        function batchDeleteSources() {
          const st = store.get();
          const keys = st.selectedSources || [];
          if (!keys.length) { store.set({ notice: t('sourceBatchNone') }); return; }
          if (typeof window !== 'undefined' && window.confirm && !window.confirm(t('confirmBatchDelete', { n: keys.length }))) return;
          const customToRemove = new Set(keys.filter(k => k.startsWith('c:')).map(k => Number(k.slice(2))));
          const communityToRemove = new Set(keys.filter(k => k.startsWith('m:')).map(k => k.slice(2)));
          const customs = (st.customSources || []).filter((_, i) => !customToRemove.has(i));
          persistCustomSources(customs);
          if (communityToRemove.size) {
            const hidden = new Set(loadHiddenSources());
            for (const id of communityToRemove) hidden.add(id);
            try { localStorage.setItem(HIDDEN_KEY, JSON.stringify([...hidden])); } catch (e) { /* 忽略 */ }
          }
          const community = (st.communitySources || []).filter(x => !communityToRemove.has(x.id));
          store.set({ communitySources: community, selectedSources: [], notice: t('sourceBatchDone', { n: keys.length }) });
        }

        /** 从本地隐藏一个社区书源（不删内置数据，只是标记 hidden 并重启后仍生效需持久化）。 */
        function removeCommunitySource(id) {
          const st2 = store.get();
          const target = (st2.communitySources || []).find((x) => x.id === id);
          if (!target) return;
          if (typeof window !== 'undefined' && window.confirm && !window.confirm(t('confirmDeleteCommunity', { name: target.name }))) return;
          const hidden = new Set(loadHiddenSources());
          hidden.add(id);
          try { localStorage.setItem(HIDDEN_KEY, JSON.stringify([...hidden])); } catch (e) { /* 忽略 */ }
          const list = (st2.communitySources || []).filter((x) => x.id !== id);
          store.set({ communitySources: list, selectedSources: (st2.selectedSources || []).filter(k => k !== 'm:' + id), notice: t('sourceDeleted', { name: target.name }) });
        }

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

        // 配置域：样式 / 位置 / 钉住状态，只写 :ui，与进度完全分离
        function persistConfig() {
          const s = store.get();
          try { localStorage.setItem(UI_KEY, JSON.stringify({ style: s.style, pos: s.pos, pinned: s.pinned })); } catch (e) { /* 存储不可用 */ }
        }
        // 进度域：书号 / 章节 / 页码，只写 :progress；恢复备份时即使书不在书架也保留数据
        function persistProgress() {
          const s = store.get();
          try { localStorage.setItem(PROGRESS_KEY, JSON.stringify({ bookId: s.book ? s.book.id : null, chapterIndex: s.chapterIndex, pageIndex: s.pageIndex })); } catch (e) { /* 存储不可用 */ }
        }
        /** 启动迁移：旧 :state 拆成 :ui（样式/位置/钉住）+ :progress（进度），随后删旧键。 */
        function migrateStateKey() {
          let old = null;
          try {
            const raw = localStorage.getItem(STORE_KEY);
            if (raw) old = JSON.parse(raw);
          } catch (e) { old = null; }
          if (!old || typeof old !== 'object') return null;
          try {
            if (old.style != null || old.pos != null || old.pinned != null) {
              const ui = { style: old.style || { ...DEFAULT_STYLE }, pos: old.pos || null, pinned: !!old.pinned };
              localStorage.setItem(UI_KEY, JSON.stringify(ui));
            }
            if (old.bookId !== undefined || old.chapterIndex !== undefined || old.pageIndex !== undefined) {
              localStorage.setItem(PROGRESS_KEY, JSON.stringify({ bookId: old.bookId || null, chapterIndex: old.chapterIndex || 0, pageIndex: old.pageIndex || 0 }));
            }
            localStorage.removeItem(STORE_KEY);
          } catch (e) { /* 存储不可用：保留旧键，下次再试 */ }
          return old;
        }
        // 启动：恢复样式与上次在读的书；旧版把整本正文塞 localStorage 的数据顺带迁移进书库
        async function hydrate() {
          const ui = (() => { try { const d = JSON.parse(localStorage.getItem(UI_KEY) || 'null'); return d && typeof d === 'object' ? d : null; } catch (e) { return null; } })();
          const progress = (() => { try { const d = JSON.parse(localStorage.getItem(PROGRESS_KEY) || 'null'); return d && typeof d === 'object' ? d : null; } catch (e) { return null; } })();
          const old = migrateStateKey();
          const cfg = ui || old;
          const saved = progress || old;
          if (cfg && cfg.style) store.set({ style: { ...DEFAULT_STYLE, ...cfg.style }, pos: cfg.pos || null, pinned: !!cfg.pinned });
          try { await refreshBooks(); } catch (e) { /* 书库不可用时仍可继续导入 */ }
          try { await loadCommunitySources(); } catch (e) { /* 社区源不可用时忽略 */ }
          let activeId = (saved && saved.bookId) || null;
          if (!activeId) {
            try { activeId = await migrateLegacy(saved); } catch (e) { activeId = null; }
          }
          const books = store.get().books || [];
          if (!activeId && books.length) activeId = books[0].id;
          if (!activeId) return;
          await openBook(activeId);
          if (saved && saved.bookId === activeId) {
            const chapters = (store.get().book && store.get().book.chapters) || [];
            store.set({ chapterIndex: Math.min(saved.chapterIndex || 0, Math.max(0, chapters.length - 1)), pageIndex: saved.pageIndex || 0 });
          }
        }
        async function migrateLegacy(saved) {
          let text = '';
          try { text = localStorage.getItem(TEXT_KEY) || ''; } catch (e) { return null; }
          if (!text) return null;
          const meta = await saveBook({
            title: (saved && saved.book && saved.book.name) || '本地导入', author: '',
            source: { id: 'local' }, url: '', text: normalizeText(text),
          });
          try { localStorage.removeItem(TEXT_KEY); } catch (e) { /* 忽略 */ }
          return meta.id;
        }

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
            const normalized = normalizeText(text); // 统一排版：不沿用原 txt 的缩进与硬换行
            const title = file.name.replace(/\.txt$/i, '');
            const meta = await saveBook({ title, author: '', source: { id: 'local' }, url: '', text: normalized });
            store.set({ notice: t('imported', { name: title, chapters: meta.chapters.length }) });
            await openBook(meta.id);
            store.set({ panelView: 'read' });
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
          // 章节弹层：脱离面板容器渲染（fixed），避免被面板的 overflow:hidden 裁剪
          const chapterBtnRef = useRef(null); // 章节按钮，用于测量弹层位置
          const chapterMenuRef = useRef(null); // 章节列表，用于打开时滚动到当前章
          const [chapterMenuRect, setChapterMenuRect] = useState(null); // 弹层定位（fixed 坐标系）

          // 在线书：进入某章时按需抓取正文（已缓存则直接读）
          useEffect(() => {
            if (s.open && s.book && s.book.online && s.panelView === 'read') loadChapter(s.chapterIndex);
          }, [s.open, s.book && s.book.id, s.chapterIndex, s.panelView]);

          // 打开章节菜单时滚动到当前章，让用户先看到正在读的位置
          useEffect(() => {
            const el = chapterMenuRef.current;
            if (!chapterMenuOpen || !el) return;
            const row = el.children && el.children[s.chapterIndex];
            if (row) el.scrollTop = Math.max(0, row.offsetTop - el.clientHeight / 2 + row.offsetHeight / 2);
          }, [chapterMenuOpen]);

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
            function up() { setDragging(false); dragActive = false; dragRef.current = null; persistConfig(); }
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
              persistConfig(); // 缩放结束自动保存样式，下次打开无需重设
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
            () => chapter ? layoutPages(s.book.online ? chapterText : fullText.slice(chapter.start, chapter.end), eff) : [],
            // fullText/chapterText 是模块内变量，靠 textVersion 触发重算（换书/异步载入正文时递增）
            [chapter && chapter.start, chapter && chapter.end, eff.width, eff.height, eff.fontSize, eff.lineHeight, s.textVersion]
          );
          const pageCount = pages.length;
          const pageIndex = Math.min(s.pageIndex, Math.max(0, pageCount - 1));
          const pageText = pages[pageIndex] || '';

          function goPage(delta) {
            const next = pageIndex + delta;
            if (next < 0) { goChapter(-1); return; }
            if (next >= pageCount) { goChapter(1); return; }
            store.set({ pageIndex: next }); persistProgress();
          }
          function goChapter(delta) {
            if (!s.book) return;
            const next = s.chapterIndex + delta;
            if (next < 0 || next >= s.book.chapters.length) return;
            if (s.book.online) { chapterText = ''; store.set({ chapterIndex: next, pageIndex: 0, textVersion: (s.textVersion || 0) + 1 }); }
            else store.set({ chapterIndex: next, pageIndex: 0 });
            persistProgress();
          }
          // 打开/关闭章节弹层：打开时量出按钮位置，弹层固定在按钮上方（不受面板裁剪）
          function toggleChapterMenu() {
            if (!s.book) return;
            if (chapterMenuOpen) { setChapterMenuOpen(false); return; }
            const btn = chapterBtnRef.current;
            if (btn) {
              const r = btn.getBoundingClientRect();
              const width = Math.max(r.width, 200);
              setChapterMenuRect({
                left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)),
                bottom: window.innerHeight - r.top + 4, // 贴按钮上沿向上展开
                width,
                maxHeight: Math.min(280, Math.max(120, r.top - 12)), // 约十章高度，且不超出屏幕顶部
              });
            }
            setChapterMenuOpen(true);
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
          // 书架/找书/书源：不再挤在输入框大小里，改用与设置面板一样的大面板弹窗
          const isPopup = s.panelView !== 'read';
          const isLarge = isSettings || isPopup; // 两种「大面板」共用 peff 尺寸与配色
          // 设置面板配色直接取自 peff（与阅读区 eff 完全独立），改一边不影响另一边。
          const panelBg = peff.bg;
          const panelColor = peff.color;
          // 阅读区渲染背景：在基础背景色上叠加透明度（跟随开关/取色器仍用 eff.bg 原值，不受影响）
          const readerBg = withOpacity(eff.bg, st.bgOpacity);
          // 设置模式用 peff 尺寸（可自定义），超出滚动；阅读模式用 eff 精确贴合输入框尺寸
          const panelW = isLarge ? peff.width : eff.width;
          const panelH = isLarge ? peff.height : eff.height;
          const panelTop = isLarge && typeof window !== 'undefined'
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
          const borderOn = isLarge ? (st.panelBorderVisible !== false) : (st.borderVisible !== false);
          const finalRadius = isLarge ? panelBorder.radius : readerBorder.radius;
          const finalBorder = isLarge ? panelBorder.border : readerBorder.border;
          // 当前模式的字体/字号/行距：大面板用 peff，阅读区用 eff
          const curFont = isLarge ? peff.fontFamily : eff.fontFamily;
          const curFontSize = isLarge ? peff.fontSize : eff.fontSize;
          const wrapStyle = {
            position: 'fixed', left: eff.x, top: panelTop, width: panelW, height: panelH,
            // border-box：让宽高包含边框与内边距，精确覆盖输入框而不多出像素
            boxSizing: 'border-box',
            zIndex: 100000, display: 'flex', flexDirection: 'column', overflow: 'hidden',
            background: isLarge ? panelBg : readerBg,
            color: isLarge ? panelColor : eff.color,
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
            store.set({ style: { ...store.get().style, ...patch } }); persistConfig();
          }
          // 数字输入框统一样式（宽/高用），必须在 return 之前定义避免 TDZ
          const numberInputStyle = {
            width: 76, border: '1px solid rgba(120,140,170,0.4)', borderRadius: 5,
            background: 'transparent', color: 'inherit', fontSize: 12, padding: '2px 4px',
          };

          // ---- 三个视图：找书 / 书架 / 书源，都复用同一块面板，用 panelView 切换 ----
          const smallBtn = {
            border: '1px solid rgba(120,140,170,0.4)', borderRadius: 5, background: 'transparent',
            color: 'inherit', fontSize: 12, padding: '2px 8px', cursor: 'pointer', whiteSpace: 'nowrap',
          };
          const fieldStyle = {
            border: '1px solid rgba(120,140,170,0.45)', borderRadius: 6, background: 'transparent',
            color: 'inherit', fontSize: 12, padding: '3px 8px', minWidth: 0,
          };
          const viewStyle = { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 6, padding: '8px 12px', fontSize: 12, color: 'inherit' };
          const viewHeader = { display: 'flex', alignItems: 'center', gap: 6 };
          const rowStyle = { display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', borderBottom: '1px solid rgba(120,140,170,0.18)' };
          const lineStyle = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
          const noticeStyle = { fontSize: 11, opacity: 0.85, padding: '2px 0', cursor: 'pointer', flexShrink: 0 };

          function readView() {
            const hint = !s.book ? tr('importHint') : (s.book.online ? (!chapterText ? t('loadingChapter') : null) : (!fullText ? tr('reopenHint') : null));
            const hintBtn = s.book && s.book.online && !chapterText
              ? h('button', { type: 'button', onClick: () => loadChapter(s.chapterIndex), style: smallBtn }, t('reloadChapter'))
              : (s.book && !s.book.online && !fullText
                ? h('button', { type: 'button', onClick: () => fileRef.current && fileRef.current.click(), style: smallBtn }, tr('import'))
                : null);
            return h('div', {
              onClick: onReadClick, onDragOver: e => e.preventDefault(), onDrop: onDrop,
              style: { position: 'relative', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', padding: '2px 14px' },
            },
              s.notice || s.importProgress ? h('div', { style: noticeStyle, onClick: () => store.set({ notice: '', importProgress: '' }) }, (s.importProgress ? '[' + s.importProgress + '] ' : '') + (s.notice || '')) : null,
              h('div', { style: { flex: 1, minHeight: 0, overflow: 'hidden', fontSize: eff.fontSize, lineHeight: eff.lineHeight, cursor: 'pointer' } },
                hint
                  ? h('div', null,
                      h('div', { style: { opacity: 0.7, fontSize: 13, lineHeight: 1.8 } }, hint),
                      hintBtn)
                  : h('div', { style: { whiteSpace: 'pre-wrap', wordBreak: 'break-word', userSelect: 'text' } }, pageText)),
              h('div', { style: { position: 'absolute', left: 0, top: 0, bottom: 0, width: '28%', display: 'flex', alignItems: 'center', pointerEvents: 'none' } },
                h('span', { style: { opacity: 0.15, fontSize: 22, paddingLeft: 4 } }, tr('prevPage'))),
              h('div', { style: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '28%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', pointerEvents: 'none' } },
                h('span', { style: { opacity: 0.15, fontSize: 22, paddingRight: 4 } }, tr('nextPage'))),
              // 边缘缩放手柄：右边缘调宽、下边缘调高、右下角同时调
              h('div', { title: tr('resizeHint'), onMouseDown: e => startResize(e, 'e'), onClick: e => e.stopPropagation(), style: { position: 'absolute', right: 0, top: 10, bottom: 10, width: 6, cursor: 'ew-resize', zIndex: 4 } }),
              h('div', { title: tr('resizeHint'), onMouseDown: e => startResize(e, 's'), onClick: e => e.stopPropagation(), style: { position: 'absolute', bottom: 0, left: 10, right: 10, height: 6, cursor: 'ns-resize', zIndex: 4 } }),
              h('div', { title: tr('resizeHint'), onMouseDown: e => startResize(e, 'se'), onClick: e => e.stopPropagation(), style: { position: 'absolute', right: 0, bottom: 0, width: 16, height: 16, cursor: 'nwse-resize', zIndex: 5 } })
            );
          }

          /** 搜索设置区：并发量 + 参与并发查询的书源（选择会记住）。 */
          function searchSettingsView() {
            const all = allSearchSources();
            const pick = new Set(selectedSearchSources().map(x => x.id));
            const toggle = (id) => {
              const ids = all.filter(x => pick.has(x.id) !== (x.id === id)).map(x => x.id);
              saveSearchPrefs({ sourceIds: ids });
            };
            const mark = (st2) => (st2 === 'ok' ? '✔' : (st2 === 'partial' ? '△' : '?'));
            return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6, padding: '6px 0', flex: 1, minHeight: 0, borderTop: '1px solid rgba(128,128,128,0.25)', borderBottom: '1px solid rgba(128,128,128,0.25)' } },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, flexWrap: 'wrap' } },
                h('span', { style: { opacity: 0.8 } }, tr('searchConcurrency')),
                h('input', {
                  type: 'number', min: 1, max: 10, value: s.searchConcurrency,
                  onChange: e => saveSearchPrefs({ concurrency: Number(e.target.value) }),
                  style: { ...fieldStyle, width: 56, padding: '2px 4px' },
                }),
                h('button', { type: 'button', onClick: () => saveSearchPrefs({ sourceIds: all.filter(x => x.status === 'ok').map(x => x.id) }), style: { ...smallBtn, fontSize: 11 } }, tr('searchSelectRecommended')),
                h('button', { type: 'button', onClick: () => saveSearchPrefs({ sourceIds: all.map(x => x.id) }), style: { ...smallBtn, fontSize: 11 } }, tr('searchSelectAll')),
                h('button', { type: 'button', onClick: () => saveSearchPrefs({ sourceIds: [] }), style: { ...smallBtn, fontSize: 11 } }, tr('searchSelectClear')),
                h('button', { type: 'button', onClick: () => saveSearchPrefs({ sourceIds: null }), style: { ...smallBtn, fontSize: 11 } }, tr('searchResetDefault'))
              ),
              h('div', { style: { fontSize: 11, opacity: 0.7 } }, t('searchSourcesCount', { n: pick.size, m: all.length })),
              h('div', { style: { display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minHeight: 0, overflowY: 'auto' } },
                all.map(src2 => h('label', { key: src2.id, style: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' } },
                  h('input', { type: 'checkbox', checked: pick.has(src2.id), onChange: () => toggle(src2.id) }),
                  h('span', null, mark(src2.status) + ' ' + src2.name),
                  // 社区源同名很多（同一站点的多个镜像），把小字换成域名便于区分
                  h('span', { style: { opacity: 0.55, fontSize: 10 } }, src2.group === 'builtin' ? t('sourceBuiltinTag') : (src2.group === 'custom' ? t('sourceCustomTag') : src2.id.replace(/^src:/, '')))
                ))
              ),
              pick.size === 0 ? h('div', { style: { fontSize: 11, color: '#c0392b' } }, tr('searchNoSelected')) : null
            );
          }

          function searchView() {
            const rows = s.searchResults || [];
            return h('div', { style: viewStyle },
              h('div', { style: viewHeader },
                toolBtn('← ' + tr('back'), backToRead),
                h('span', { style: { flex: 1, fontWeight: 600 } }, tr('searchTitle')),
                toolBtn(tr('manageSources'), () => store.set({ settingsOpen: true, settingsTab: 'sources', panelView: 'read' })),
                toolBtn(s.healthBusy ? (s.healthMsg || t('healthRun')) : t('healthRun'), () => runHealth(), s.healthBusy),
                toolBtn('✕', closePanel)
              ),
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 6 } },
                h('input', {
                  type: 'text', value: s.searchQuery, placeholder: tr('searchPlaceholder'),
                  onChange: e => store.set({ searchQuery: e.target.value }),
                  onKeyDown: e => { if (e.key === 'Enter') runSearch(); },
                  style: { ...fieldStyle, flex: 1 },
                }),
                s.searching
                  ? h('button', { type: 'button', onClick: stopSearch, style: { ...smallBtn, color: '#c0392b', fontWeight: 600 } }, t('stopLabel'))
                  : h('button', { type: 'button', onClick: () => runSearch(), style: { ...smallBtn, fontWeight: 600 } }, tr('searchButton'))
              ),
              // 搜索设置：跳转设置页对应 tab（复用同一份视图，避免两处维护）
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, opacity: 0.85, cursor: 'pointer' }, onClick: () => store.set({ settingsOpen: true, settingsTab: 'search', panelView: 'read' }) },
                h('span', null, '▸ ' + t('searchSettings', { n: s.searchConcurrency, m: selectedSearchSources().length }))
              ),
              (s.searching || s.searchDone > 0)
                ? h('div', { style: { fontSize: 11, opacity: 0.8 } },
                    s.searching ? t('searchPoolProgress', { done: s.searchDone, total: s.searchTotal, hits: s.searchHits, failed: s.searchFailed })
                      : t('searchPoolResult', { done: s.searchDone, total: s.searchTotal, hits: s.searchHits, failed: s.searchFailed }))
                : null,
              s.searchError ? h('div', { style: { color: '#c0392b', fontSize: 12 } }, s.searchError) : null,
              s.searchStopped && !s.searching
                ? h('div', { style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 11 } },
                    h('span', { style: { opacity: 0.75 } }, t('searchStopped')),
                    h('button', { type: 'button', onClick: () => runSearch(), style: { ...smallBtn, fontSize: 11 } }, t('searchContinueShort')))
                : null,
              h('div', { style: { flex: 1, minHeight: 0, overflowY: 'auto' } },
                rows.length === 0
                  ? h('div', { style: { opacity: 0.65, marginTop: 8, fontSize: 12, lineHeight: 1.7 } }, s.searching ? tr('searching') : tr('searchEmpty'))
                  : rows.map((item, i) => h('div', { key: i, style: rowStyle },
                      h('div', { style: { flex: 1, minWidth: 0 } },
                        h('div', { style: lineStyle }, item.title),
                        h('div', { style: { opacity: 0.6, fontSize: 11 } },
                          (item.author ? item.author + ' · ' : '')
                            + t('searchSourceCount', { n: (item.sources || []).length })
                            + (item.sources && item.sources.length ? ' · ' + item.sources.slice(0, 2).join(' / ') : '')
                            + ' · ' + t('searchHeat', { n: item.heat || 0 })),
                        item.note ? h('div', { style: { opacity: 0.6, fontSize: 11 } }, item.note) : null),
                      h('button', {
                        type: 'button', disabled: !!s.importing, onClick: () => importSearchItem(item),
                        style: { ...smallBtn, opacity: s.importing ? 0.4 : 1 },
                      }, s.importing === item.url ? ((s.importProgress ? s.importProgress + ' ' : '') + tr('importingBook')) : tr('importBook'))
                    ))
              ),
              s.notice ? h('div', { style: noticeStyle, onClick: () => store.set({ notice: '' }) }, s.notice) : null
            );
          }

          function shelfView() {
            const books = s.books || [];
            return h('div', { style: viewStyle },
              h('div', { style: viewHeader },
                toolBtn('← ' + tr('back'), backToRead),
                h('span', { style: { flex: 1, fontWeight: 600 } }, tr('shelfTitle')),
                toolBtn('🔍 ' + tr('searchTitle'), () => store.set({ panelView: 'search' })),
                toolBtn('✕', closePanel)
              ),
              h('div', { style: { flex: 1, minHeight: 0, overflowY: 'auto' } },
                books.length === 0
                  ? h('div', { style: { opacity: 0.65, marginTop: 8, lineHeight: 1.7 } }, tr('shelfEmpty'))
                  : books.map(meta => {
                      const current = s.book && s.book.id === meta.id;
                      // 这本书是否正在抓取全章（下载任务存在且未结束）
                      const downloading = downloadJobs.has(meta.id);
                      return h('div', { key: meta.id, style: rowStyle },
                        h('div', { style: { flex: 1, minWidth: 0 } },
                          h('div', { style: lineStyle }, meta.title),
                          h('div', { style: { opacity: 0.6, fontSize: 11 } },
                            (meta.author ? meta.author + ' · ' : '') + (meta.chapters ? meta.chapters.length : 0) + tr('chapterCount')
                              + (meta.online ? t('onlineTag') : ' · ' + Math.max(1, Math.round((meta.chars || 0) / 10000)) + t('wordsWan'))
                              + (downloading ? ' · ' + t('downloadingShelf') + (s.importProgress ? ' ' + s.importProgress : '') : '')
                              + (current ? ' · ' + tr('currentReading') : ''))),
                        h('button', { type: 'button', onClick: () => openBook(meta.id), style: { ...smallBtn, fontWeight: current ? 600 : 400 } }, tr('openBook')),
                        // 下载中把下载按钮换成「停止」：只停下载，不删书
                        downloading
                          ? h('button', {
                              type: 'button',
                              onClick: () => { cancelDownload(meta.id); store.set({ importProgress: '', notice: t('downloadStopped') }); },
                              style: { ...smallBtn, color: '#c0392b' },
                            }, t('stopLabel'))
                          : h('button', { type: 'button', onClick: () => exportBook(meta.id, meta.title), style: smallBtn }, '💾'),
                        h('button', { type: 'button', onClick: () => removeBook(meta.id), style: smallBtn }, '✕')
                      );
                    })
              ),
              s.notice ? h('div', { style: noticeStyle, onClick: () => store.set({ notice: '' }) }, s.notice) : null
            );
          }

          // ---- 书源管理：列表 + 新增 / 编辑 / 删除 ----
          function sourcesView() {
            const editing = s.editingSource;
            if (editing) {
              return h('div', { style: viewStyle },
                h('div', { style: viewHeader },
                  toolBtn('← ' + tr('back'), () => store.set({ editingSource: null, notice: '' })),
                  h('span', { style: { flex: 1, fontWeight: 600 } }, (editing.index >= 0 ? t('sourceEditTitle') : t('sourceAddTitle'))),
                  toolBtn(t('saveLabel'), saveSourceInEditor),
                  toolBtn('✕', closePanel)
                ),
                h('div', { style: { fontSize: 11, opacity: 0.7, lineHeight: 1.6 } },
                  t('sourceEditorHint')),
                h('textarea', {
                  value: editing.json, spellCheck: false,
                  onChange: e => store.set({ editingSource: { ...store.get().editingSource, json: e.target.value } }),
                  style: { flex: 1, minHeight: 160, width: '100%', boxSizing: 'border-box', fontFamily: 'monospace', fontSize: 11, border: '1px solid rgba(120,140,170,0.45)', borderRadius: 6, background: 'transparent', color: 'inherit', padding: '6px 8px', resize: 'vertical' },
                }),
                s.notice ? h('div', { style: noticeStyle, onClick: () => store.set({ notice: '' }) }, s.notice) : null
              );
            }
            const customs = s.customSources || [];
            const builtins = BUILTIN_SOURCES || [];
            const community = s.communitySources || [];
            const okCount = community.filter(x => x.status === 'ok').length;
            return h('div', { style: viewStyle },
              h('div', { style: viewHeader },
                toolBtn('← ' + tr('back'), () => store.set({ settingsTab: 'search', notice: '' })),
                h('span', { style: { flex: 1, fontWeight: 600 } }, t('sourcesManageTitle')),
                toolBtn(t('sourceAdd'), () => store.set({ editingSource: { index: -1, json: '' }, notice: '' })),
                toolBtn(s.healthBusy ? (s.healthMsg || t('healthBusy')) : t('sourceHealthRun'), () => runHealth(), s.healthBusy),
                toolBtn('✕', closePanel)
              ),
              h('div', { style: { fontSize: 11, opacity: 0.7 } },
                t('sourcesSummary', { b: builtins.length, c: community.length, ok: okCount, n: customs.length })),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, padding: '2px 0' } },
                toolBtn(t('sourceSelectAll'), () => selectAllSources('all')),
                toolBtn(t('sourceSelectNone'), () => selectAllSources('none')),
                toolBtn(t('sourceSelectInvalid'), () => selectAllSources('invalid')),
                toolBtn(t('sourceBatchDelete', { n: (s.selectedSources || []).length }), batchDeleteSources),
                h('span', { style: { fontSize: 11, opacity: 0.6 } }, t('sourceHealthHint'))
              ),
              h('div', { style: { flex: 1, minHeight: 0, overflowY: 'auto' } },
                h('div', { style: { opacity: 0.6, fontSize: 11, margin: '6px 0 2px' } }, t('sourcesBuiltinGroup')),
                builtins.map((x) => h('div', { key: 'b:' + x.id, style: rowStyle },
                  h('div', { style: { flex: 1, minWidth: 0 } },
                    h('div', { style: lineStyle }, x.name),
                    h('div', { style: { opacity: 0.55, fontSize: 11 } }, t('sourcesBuiltinTag'))))),
                h('div', { style: { opacity: 0.6, fontSize: 11, margin: '10px 0 2px' } }, t('sourcesCustomGroup')),
                customs.length === 0
                  ? h('div', { style: { opacity: 0.55, fontSize: 11, padding: '4px 0' } }, t('sourcesCustomEmpty'))
                  : customs.map((x, i) => h('div', { key: 'c:' + i, style: rowStyle },
                      h('input', { type: 'checkbox', checked: (s.selectedSources || []).includes('c:' + i), onChange: () => toggleSourceSelection('c:' + i), style: { flexShrink: 0, cursor: 'pointer' } }),
                      h('div', { style: { flex: 1, minWidth: 0 } },
                        h('div', { style: lineStyle }, x.bookSourceName || x.name || t('sourceNameFallback', { n: i + 1 })),
                        h('div', { style: { opacity: 0.55, fontSize: 11 } }, x.bookSourceUrl || '')),
                      h('button', { type: 'button', onClick: () => store.set({ editingSource: { index: i, json: JSON.stringify(x, null, 2) }, notice: '' }), style: smallBtn }, t('editLabel')),
                      h('button', { type: 'button', onClick: () => removeSource(i), style: smallBtn }, t('deleteLabel'))
                    )),
                h('div', { style: { opacity: 0.6, fontSize: 11, margin: '10px 0 2px' } }, t('sourcesCommunityGroup', { n: community.length })),
                community.map((x) => {
                  const on = x.enabled !== false;
                  return h('div', { key: 'm:' + x.id, style: rowStyle },
                    h('input', { type: 'checkbox', checked: (s.selectedSources || []).includes('m:' + x.id), onChange: () => toggleSourceSelection('m:' + x.id), style: { flexShrink: 0, cursor: 'pointer' } }),
                    h('div', { style: { flex: 1, minWidth: 0 } },
                      h('div', { style: lineStyle }, ((t('sourceCheckBadge')[x.status]) || '? ') + x.name),
                      h('div', { style: { opacity: 0.55, fontSize: 11 } }, x.host + (on ? '' : t('sourceDisabledTag')))),
                    h('button', { type: 'button', onClick: () => toggleCommunitySource(x.id), style: smallBtn }, on ? t('sourceDisable') : t('sourceEnable')),
                    h('button', { type: 'button', onClick: () => removeCommunitySource(x.id), style: smallBtn }, t('deleteLabel'))
                  );
                })
              ),
              s.notice ? h('div', { style: noticeStyle, onClick: () => store.set({ notice: '' }) }, s.notice) : null
            );
          }

          const mainView = s.panelView === 'search' ? searchView()
            : s.panelView === 'sources' ? sourcesView()
            : s.panelView === 'shelf' ? shelfView()
            : readView();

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
              store.set({ pinned: !s.pinned }); persistConfig();
            }),
            // 设置面板打开时隐藏切章导航（上一章/章节标题/下一章），关闭设置后保留
            !isSettings ? toolBtn(tr('prevChapter'), () => goChapter(-1), !s.book || s.chapterIndex <= 0) : null,
            // 章节下拉：按钮只负责开合，弹层在根节点外层用 fixed 渲染（见 chapterMenu）
            !isSettings ? h('div', { style: { position: 'relative' } },
              h('button', {
                ref: chapterBtnRef, type: 'button', disabled: !s.book,
                onClick: toggleChapterMenu,
                style: {
                  maxWidth: 150, border: '1px solid rgba(120,140,170,0.4)', borderRadius: 6,
                  background: 'transparent', color: 'inherit', fontSize: 12, padding: '2px 6px',
                  cursor: s.book ? 'pointer' : 'default', opacity: s.book ? 1 : 0.4,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                },
              }, s.book && s.book.chapters[s.chapterIndex] ? s.book.chapters[s.chapterIndex].title : tr('chapterPlaceholder'), ' ▾')
            ) : null,
            !isSettings ? toolBtn(tr('nextChapter'), () => goChapter(1), !s.book || s.chapterIndex >= s.book.chapters.length - 1) : null,
            toolBtn('📚 ' + tr('shelfTitle'), () => store.set({ panelView: 'shelf', settingsOpen: false, open: true })),
            h('span', { style: { flex: 1, minWidth: 4 } }),
            h('span', { style: { opacity: 0.75, whiteSpace: 'nowrap' } },
              s.book ? `${s.chapterIndex + 1}/${s.book.chapters.length}${tr('chapterCount')} · ${pageIndex + 1}/${pageCount}${tr('page')}` : ''),
            toolBtn(tr('import'), () => fileRef.current && fileRef.current.click()),
            toolBtn('✕ ' + tr('close'), () => {
              cancelHide();
              store.set({ open: false, pinned: false, settingsOpen: false, notice: '' }); persistConfig();
            })
          );

          // 章节弹层：fixed 定位在根节点外层，不会被面板的 overflow:hidden 裁掉
          const chapterMenu = chapterMenuOpen && s.book && chapterMenuRect && !isLarge ? h('div', {
            ref: chapterMenuRef,
            style: {
              position: 'fixed', left: chapterMenuRect.left, bottom: chapterMenuRect.bottom,
              width: chapterMenuRect.width, maxHeight: chapterMenuRect.maxHeight,
              overflowY: 'auto', zIndex: 100001,
              border: '1px solid rgba(120,140,170,0.45)', borderRadius: 6,
              background: readerBg, color: eff.color,
              boxShadow: '0 2px 10px rgba(0,0,0,0.25)',
            },
          }, s.book.chapters.map((c, i) => h('button', {
            key: i, type: 'button',
            onClick: () => {
              if (s.book && s.book.online) { chapterText = ''; store.set({ chapterIndex: i, pageIndex: 0, textVersion: (s.textVersion || 0) + 1 }); }
              else store.set({ chapterIndex: i, pageIndex: 0 });
              persistProgress(); setChapterMenuOpen(false);
            },
            style: {
              display: 'block', width: '100%', textAlign: 'left', border: 'none',
              background: i === s.chapterIndex ? 'rgba(120,140,170,0.22)' : 'transparent',
              color: 'inherit', fontSize: 12, padding: '4px 8px', cursor: 'pointer',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            },
          }, c.title))) : null;

          return h(React.Fragment, null, h('div', {
            style: wrapStyle,
            onMouseEnter: () => cancelHide(), // 鼠标进入阅读区，取消收起
            // 弹窗里的书架/找书需要持续操作、章节弹层在面板之外，这两种情况鼠标离开都不收起
            onMouseLeave: () => {
              if (isPopup || chapterMenuOpen) return;
              // 刚点了弹窗里的「返回」：鼠标还在原弹窗位置，不算离开阅读区
              if (keepOpenOnLeave) { keepOpenOnLeave = false; return; }
              scheduleHide();
            },
            onDragOver: (e) => e.preventDefault(),
            onDrop: onDrop,
          },
            // 阅读区只在阅读视图渲染；书架/找书/书源改走下面的独立大弹窗
            s.settingsOpen || isPopup ? null : mainView,
            // 隐藏的文件选择 input
            h('input', { ref: fileRef, type: 'file', accept: '.txt,text/plain', style: { display: 'none' }, onChange: onFile }),
            // 书架/找书/书源：与设置面板同尺寸的独立弹窗，不再受输入框大小限制
            isPopup && !s.settingsOpen ? h('div', {
              style: {
                flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column',
                background: panelBg, color: panelColor,
                fontFamily: peff.fontFamily, fontSize: peff.fontSize, lineHeight: peff.lineHeight,
              },
            }, mainView) : null,
            // 设置面板：左侧目录 + 右侧内容（两栏）
            ((tab) => s.settingsOpen ? h('div', {
              style: {
                position: 'relative', flex: 1, minHeight: 0, display: 'flex', overflow: 'hidden',
                background: panelBg, color: panelColor,
                fontFamily: peff.fontFamily, fontSize: peff.fontSize, lineHeight: peff.lineHeight,
              },
            },
              (() => {
                const tabs = [
                  ['panel', tr('panelGroup')],
                  ['reader', tr('readerGroup')],
                  ['chapter', tr('chapterGroup')],
                  ['search', tr('settingsTabSearch')],
                  ['sources', tr('sourcesManageTitle')],
                  ['backup', tr('backupGroup')],
                  ['action', tr('actionGroup')],
                  ['style', tr('styleManage')],
                ];
                return h('div', {
                  style: {
                    width: 104, flexShrink: 0, borderRight: '1px solid rgba(120,140,170,0.28)',
                    padding: '8px 6px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2,
                  },
                }, tabs.map(([id, label]) => h('button', {
                  key: id, type: 'button',
                  onClick: () => store.set({ settingsTab: id, notice: '' }),
                  style: {
                    textAlign: 'left', border: 'none', borderRadius: 6, cursor: 'pointer',
                    padding: '6px 8px', fontSize: 12, background: tab === id ? 'rgba(120,140,170,0.22)' : 'transparent',
                    color: 'inherit', fontWeight: tab === id ? 700 : 400,
                  },
                }, label)));
              })(),
              h('div', { style: { flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column' } },
              // 标题栏固定在右栏顶部，不随内容区滚动
              h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 600, padding: '10px 16px 8px', borderBottom: '1px solid rgba(120,140,170,0.22)' } },
                h('span', null, tr('settingsTitle')),
                h('button', {
                  type: 'button', onClick: () => store.set({ settingsOpen: false }),
                  style: { border: 'none', background: 'transparent', color: 'inherit', cursor: 'pointer', fontSize: 13, padding: 0 },
                }, '✕ ' + tr('done'))
              ),
              // 内容区独立滚动；提示放在滚动区顶部，随内容滚动
              h('div', { style: { flex: 1, minHeight: 0, overflowY: 'auto', padding: '12px 16px 16px' } },
              s.notice ? h('div', { style: noticeStyle, onClick: () => store.set({ notice: '' }) }, s.notice) : null,
              // ---- tab: 设置面板样式 ----
              tab === 'panel' ? bigGroup(tr('panelGroup'),
              // ---- 小分组2a：设置面板外观（完全独立于阅读区）----
              group(tr('panelStyleGroup'),
              h('label', { style: { display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 10, cursor: 'pointer' } },
                h('input', {
                  type: 'checkbox', checked: panelFollow,
                  onChange: e => { updateStyle(e.target.checked ? PANEL_CLEAR : PANEL_FILL); persistConfig(); },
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
              ) : null, // 关闭大分组A：设置面板样式
              tab === 'reader' ? bigGroup(tr('readerGroup'),
              // ---- 小分组4a：阅读区文字与排版 ----
              group(tr('readerTextGroup'),
              h('label', { style: { display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 10, cursor: 'pointer' } },
                h('input', {
                  type: 'checkbox', checked: readerFollow,
                  onChange: e => { updateStyle(e.target.checked ? READER_CLEAR : READER_FILL); store.set({ pos: null }); persistConfig(); },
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
              ) : null, // 关闭大分组B：阅读区样式
              tab === 'chapter' ? group(tr('chapterGroup'),
              h('div', { style: { fontSize: 12, marginTop: 2, opacity: 0.8 } }, tr('regexHint')),
              h('textarea', {
                value: st.customRegex, rows: 2, placeholder: tr('customChapterRegex'),
                onChange: e => updateStyle({ customRegex: e.target.value }),
                style: { width: '100%', marginTop: 4, fontSize: 12, fontFamily: 'monospace', boxSizing: 'border-box' },
              }),
              ) : null,
              // ---- tab: 数据备份与恢复 ----
              tab === 'backup' ? group(tr('backupGroup'),
              h('div', { style: { fontSize: 12, marginTop: 2, opacity: 0.8 } }, tr('backupDirHint')),
              h('div', { style: { fontSize: 11, opacity: 0.75, margin: '4px 0 6px', lineHeight: 1.5 } }, tr('backupKindHint')),
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, flexWrap: 'wrap' } },
                toolBtn(s.backupBusy ? tr('backupBusy') : tr('backupNow'), () => runBackup(false, true), s.backupBusy),
                BACKUP_KINDS.map(k => toolBtn(
                  tr(k === 'config' ? 'backupConfig' : k === 'progress' ? 'backupProgress' : 'backupBooks') + (s.backupBusy ? '…' : ''),
                  () => runBackup(false, false, k), s.backupBusy
                ))
              ),
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 } },
                h('span', { style: { fontSize: 11, opacity: 0.7 } }, tr('backupInterval')),
                h('select', {
                  value: String(s.backupInterval),
                  onChange: e => {
                    saveBackupPrefs({ interval: Number(e.target.value) });
                    scheduleBackup();
                  },
                  style: { fontSize: 12, background: 'transparent', color: 'inherit', border: '1px solid rgba(120,140,170,0.4)', borderRadius: 5, padding: '2px 4px' },
                }, BACKUP_INTERVALS.map(x => h('option', { key: x.ms, value: String(x.ms) }, tr(x.key))))
              ),
              h('div', { style: { fontSize: 11, opacity: 0.65, marginBottom: 6 } }, tr('backupIntervalHint')),
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 } },
                h('span', { style: { fontSize: 11, opacity: 0.7 } }, tr('backupKeepDays')),
                h('select', {
                  value: String(s.backupKeepDays == null ? 1 : s.backupKeepDays),
                  onChange: e => saveBackupPrefs({ keepDays: Number(e.target.value) }),
                  style: { fontSize: 12, background: 'transparent', color: 'inherit', border: '1px solid rgba(120,140,170,0.4)', borderRadius: 5, padding: '2px 4px' },
                }, [[1, '1' + tr('backupKeepDayUnit')], [3, '3' + tr('backupKeepDayUnit')], [7, '7' + tr('backupKeepDayUnit')], [30, '30' + tr('backupKeepDayUnit')], [0, tr('backupKeepForever')]]
                  .map(([v, label]) => h('option', { key: v, value: String(v) }, label)))
              ),
              h('div', { style: { fontSize: 11, opacity: 0.7, marginBottom: 6 } },
                s.backupLastAt ? t('backupLastAt', { t: beijingTime(s.backupLastAt) }) : tr('backupNever')
              ),
              (s.backupHistory || []).length === 0
                ? h('div', { style: { opacity: 0.6, fontSize: 12, marginBottom: 8 } }, tr('backupHistoryEmpty'))
                : h('div', { style: { marginBottom: 8 } }, [
                    h('div', { style: { display: 'flex', justifyContent: 'flex-end', marginBottom: 6 } },
                      toolBtn(tr('backupDeleteAll'), () => deleteAllBackups(), s.backupBusy)
                    ),
                    ...(s.backupHistory || []).map(batch =>
                    h('div', { key: batch.key, style: { marginBottom: 10, borderBottom: '1px solid rgba(120,140,170,0.18)', paddingBottom: 6 } },
                      h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 } },
                        h('span', { style: { flex: 1, minWidth: 0, fontSize: 11 } }, formatBackupTime(batch.label)),
                        toolBtn(tr('backupRestoreAll'), () => restoreBatch(batch), s.backupBusy),
                        toolBtn(tr('backupDeleteBatch'), () => deleteBatch(batch), s.backupBusy)
                      ),
                      (batch.files || []).map(file =>
                        h('div', { key: file.name, style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 } },
                          h('span', { style: { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 11, opacity: 0.8 }, title: file.name },
                            '[' + tr(file.kind === 'config' ? 'backupKindConfig' : file.kind === 'progress' ? 'backupKindProgress' : file.kind === 'books' ? 'backupKindBooks' : 'backupKindAll') + '] ' + formatBackupTime(file.createdAt || file.name)
                          ),
                          toolBtn(tr('backupRestore'), () => restoreBackup(file.name), s.backupBusy),
                          toolBtn(tr('backupDelete'), () => deleteBackup(file.name))
                        )
                      )
                    ))
                  ])
              ) : null,
              // ---- tab: 搜索设置 ----
              tab === 'search' ? h('div', { style: { display: 'flex', flexDirection: 'column', height: '100%', boxSizing: 'border-box' } },
                groupTitle(tr('settingsTabSearch')), searchSettingsView()
              ) : null,
              // ---- tab: 书源管理 ----
              tab === 'sources' ? sourcesView() : null,
              // ---- tab: 操作 ----
              tab === 'action' ? group(tr('actionGroup'),
              h('div', { style: { display: 'flex', gap: 8, marginTop: 2, flexWrap: 'wrap' } },
                toolBtn(tr('reset'), () => {
                  updateStyle({ ...DEFAULT_STYLE });
                  store.set({ pos: null });
                  if (s.book && fullText) store.set({ book: { ...s.book, chapters: detectChapters(fullText, '') }, chapterIndex: 0, pageIndex: 0 });
                }),
                toolBtn(tr('resetPos'), () => { store.set({ pos: null }); persistConfig(); }),
                toolBtn(tr('done'), () => {
                  if (s.book && fullText) store.set({ book: { ...s.book, chapters: detectChapters(fullText, store.get().style.customRegex) } });
                  store.set({ settingsOpen: false }); persistConfig();
                })
              ),
              ) : null,
              // ---- tab: 样式管理（多套样式配置）----
              tab === 'style' ? group(tr('styleManage'),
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
                        if (s.book && fullText) store.set({ book: { ...s.book, chapters: detectChapters(fullText, store.get().style.customRegex) }, chapterIndex: 0, pageIndex: 0 });
                        store.set({ notice: t('profileApplied', { name }) });
                        persistConfig();
                      }),
                      toolBtn(tr('profileDelete'), () => {
                        if (typeof window !== 'undefined' && window.confirm && !window.confirm(t('profileConfirmDelete', { name }))) return;
                        const p = { ...loadProfiles() }; delete p[name];
                        saveProfiles(p);
                        store.set({ notice: t('profileDeleted', { name }) });
                      })
                    )
                  ))
              ) : null
            )
            )
            ) : null)(s.settingsTab || 'panel'),
            // 工具栏固定在窗口最下方（弹窗模式不显示阅读工具栏）
            isPopup ? null : toolbar
          ), chapterMenu);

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
          // 大分组：把同类小分组收进一个容器（不再带外框，与其他 tab 保持一致）
          function bigGroup(label, ...children) {
            return h('div', {
              style: {
                padding: 0, margin: '10px 0 4px',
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

        // 异步恢复书架与上次在读的书；不阻塞首帧，失败也不影响导入
        hydrate().catch(() => { /* 首次启动时书库不可用，忽略 */ });
        // 备份历史与定时任务：宿主未就绪时历史为空不影响使用；到期时间按 lastAt 算，错过则启动即补
        loadBackupHistory().catch(() => {});
        scheduleBackup();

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
