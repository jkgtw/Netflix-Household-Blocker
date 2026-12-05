// ==UserScript==
// @name         Netflix Household Blocker
// @name:en      Netflix Household Blocker
// @name:zh-TW   Netflix 同戶裝置檢查阻擋器
// @namespace    https://github.com/jkgtw/Netflix-Household-Blocker
// @version      1.0.2
// @description  Blocks selected Netflix household-check requests with local controls and diagnostics.
// @description:en Blocks selected Netflix household-check requests with local controls and diagnostics.
// @description:zh-TW 阻擋特定 Netflix 同戶裝置檢查請求，提供本機啟停、除錯與狀態統計功能。
// @author       jkgtw
// @homepageURL  https://github.com/jkgtw/Netflix-Household-Blocker
// @supportURL   https://github.com/jkgtw/Netflix-Household-Blocker/issues
// @icon         https://raw.githubusercontent.com/jkgtw/Netflix-Household-Blocker/main/icon.png
// @icon64       https://raw.githubusercontent.com/jkgtw/Netflix-Household-Blocker/main/icon.png
// @updateURL    https://raw.githubusercontent.com/jkgtw/Netflix-Household-Blocker/main/Netflix-Household-Blocker.user.js
// @downloadURL  https://raw.githubusercontent.com/jkgtw/Netflix-Household-Blocker/main/Netflix-Household-Blocker.user.js
// @match        https://www.netflix.com/*
// @run-at       document-start
// @sandbox      raw
// @grant        unsafeWindow
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @noframes
// ==/UserScript==

/*
 * Household-check approach inspired by Netflix Plus v5.7 (TGSAN):
 * https://greasyfork.org/scripts/478739-netflix-plus/code?version=1959995
 * Independent userscript; not affiliated with Netflix.
 */
(() => {
    'use strict';

    const VERSION = '1.0.2';
    const TAG = '[Netflix Household Blocker]';
    const page = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    // Keep the existing marker to avoid double wrapping with the old local version.
    const marker = Symbol.for('NetflixHouseholdOnly.installed');
    if (page[marker]) return;

    const keys = { enabled: 'enabled', debug: 'debug', language: 'language' };
    const languages = ['auto', 'en', 'zh-TW'];
    const dictionary = {
        en: {
            title: 'Netflix Household Blocker', on: 'Enabled', off: 'Disabled',
            debugOn: 'On', debugOff: 'Off', none: 'None',
            blockOn: '🟢 Household blocking: ON | Disable',
            blockOff: '⚪ Household blocking: OFF | Enable',
            debugMenuOn: '🟢 Debug: ON | Turn off',
            debugMenuOff: '⚪ Debug: OFF | Turn on',
            statusMenu: '📊 View status', resetMenu: '🔄 Reset tab statistics',
            toggleBlock: 'Toggle household blocking', toggleDebug: 'Toggle debug mode',
            langMenu: '🌐 Language', langAuto: 'Auto',
            langEnglish: 'English', langChinese: '繁體中文',
            langChanged: 'Language updated.', language: 'Language',
            feature: 'Household blocking', debug: 'Debug mode', hook: 'Fetch hook',
            notInstalled: 'Not installed', hookOK: 'Active (wrapped by this script)',
            hookChanged: 'Fetch was replaced or wrapped again; reload to verify.',
            count: 'Blocked requests in this tab', last: 'Last blocked request',
            memory: 'Statistics are stored only in this tab and reset on reload.',
            disclaimer: 'Blocked requests do not indicate server-side household verification results.',
            saveFailed: 'Could not save settings; changes apply to this tab only.',
            saved: 'Effective in this tab immediately. Reload other open tabs to apply.',
            noReplay: 'Completed requests will not be replayed.',
            reset: 'Tab statistics cleared.', blocked: 'Blocked:',
            fetchUnavailable: 'Fetch API unavailable.', hookFailed: 'Fetch hook installation failed.',
            hookUnverified: 'Fetch hook installation could not be verified.',
            menuFailed: 'Menu registration failed.', menuRemoveFailed: 'Menu removal failed.',
            installed: 'Fetch interceptor installed.', installFailed: 'Fetch interceptor not installed.'
        },
        'zh-TW': {
            title: 'Netflix 同戶裝置檢查阻擋器', on: '啟用', off: '停用',
            debugOn: '開啟', debugOff: '關閉', none: '尚無',
            blockOn: '🟢 同戶檢查阻擋：已啟用｜點擊停用',
            blockOff: '⚪ 同戶檢查阻擋：已停用｜點擊啟用',
            debugMenuOn: '🟢 除錯已開啟｜點擊關閉',
            debugMenuOff: '⚪ 除錯已關閉｜點擊開啟',
            statusMenu: '📊 查看運作狀態', resetMenu: '🔄 清空本頁統計',
            toggleBlock: '切換同戶檢查阻擋', toggleDebug: '切換除錯模式',
            langMenu: '🌐 語言', langAuto: '自動',
            langEnglish: 'English', langChinese: '繁體中文',
            langChanged: '語言已更新。', language: '語言',
            feature: '同戶檢查阻擋', debug: '除錯模式', hook: 'Fetch Hook',
            notInstalled: '未安裝', hookOK: '正常（目前由本腳本包裝）',
            hookChanged: 'Fetch 已被其他程式替換或再次包裝，請重新整理確認。',
            count: '本頁阻擋次數', last: '最近阻擋時間',
            memory: '統計僅保留於本頁記憶體，重新整理後歸零。',
            disclaimer: '阻擋次數不代表伺服器端同戶裝置驗證結果。',
            saveFailed: '無法儲存設定；僅本頁生效。',
            saved: '本頁立即生效；其他已開啟分頁請重新整理。',
            noReplay: '已完成的請求不會被重送。',
            reset: '本頁阻擋統計已清空。', blocked: '已阻擋：',
            fetchUnavailable: 'Fetch API 無法使用。', hookFailed: 'Fetch Hook 安裝失敗。',
            hookUnverified: '無法確認 Fetch Hook 是否安裝成功。',
            menuFailed: '選單註冊失敗。', menuRemoveFailed: '選單移除失敗。',
            installed: 'Fetch 攔截器已安裝。', installFailed: 'Fetch 攔截器未安裝。'
        }
    };

    function readSetting(key, fallback) {
        try {
            const value = GM_getValue(key, fallback);
            return typeof value === typeof fallback ? value : fallback;
        } catch { return fallback; }
    }
    let enabled = readSetting(keys.enabled, true);
    let debug = readSetting(keys.debug, false);
    let language = readSetting(keys.language, 'auto');
    if (!languages.includes(language)) language = 'auto';
    function locale() {
        if (language !== 'auto') return language;
        const browserLanguage = String(window.navigator?.language || 'en');
        return /^zh(?:-|$)/i.test(browserLanguage) ? 'zh-TW' : 'en';
    }
    const t = key => dictionary[locale()][key];
    function languageLabel() {
        if (language === 'auto') return `${t('langAuto')} (${locale() === 'zh-TW' ? t('langChinese') : t('langEnglish')})`;
        return language === 'zh-TW' ? t('langChinese') : t('langEnglish');
    }
    function saveSetting(key, value) {
        try { GM_setValue(key, value); return true; }
        catch (error) { console.warn(TAG, t('saveFailed'), error); return false; }
    }
    let count = 0;
    let lastTime = null;
    let menuIds = [];
    let installed = false;
    const log = (...args) => { if (debug) console.info(TAG, ...args); };

    // Core request handling is unchanged from v1.0.1.
    const operations = new Set([
        'CLCSInterstitialPlaybackAndPostPlayback',
        'CLCSInterstitialLolomo'
    ]);
    const originalFetch = page.fetch;
    if (typeof originalFetch !== 'function') {
        console.warn(TAG, t('fetchUnavailable'));
        return;
    }
    function getURL(input) {
        try {
            const value = typeof input === 'string' ? input : input?.url || String(input);
            return new URL(value, page.location.href);
        } catch { return null; }
    }
    function getOperation(body) {
        if (typeof body !== 'string') return null;
        try {
            const payload = JSON.parse(body);
            return payload?.operationName || null;
        } catch { return null; }
    }
    function createResponse(operation) {
        const response = new page.Response(
            JSON.stringify({ data: { 'body.operationName': null } }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
        count += 1;
        lastTime = new Date();
        log(t('blocked'), operation, `(#${count})`);
        return response;
    }
    function wrappedFetch(...args) {
        const context = this;
        const forward = () => Reflect.apply(originalFetch, context, args);
        if (!enabled) return forward();
        const url = getURL(args[0]);
        if (!url) return forward();
        const isNetflix = url.hostname === 'netflix.com' || url.hostname.endsWith('.netflix.com');
        if (!isNetflix || !url.pathname.includes('/graphql')) return forward();
        const input = args[0];
        const options = args[1];
        if (options?.body !== undefined) {
            const operation = getOperation(options.body);
            if (operations.has(operation)) return Promise.resolve(createResponse(operation));
            return forward();
        }
        if (input && typeof input.clone === 'function' && typeof input.text === 'function') {
            let copy;
            try { copy = input.clone(); } catch { return forward(); }
            return copy.text().then(body => {
                const operation = getOperation(body);
                if (enabled && operations.has(operation)) return createResponse(operation);
                return forward();
            }, () => forward());
        }
        return forward();
    }

    function hookStatus() {
        if (!installed) return t('notInstalled');
        return page.fetch === wrappedFetch ? t('hookOK') : t('hookChanged');
    }
    function showStatus() {
        const status = [
            `${t('title')} v${VERSION}`, '',
            `${t('feature')}: ${t(enabled ? 'on' : 'off')}`,
            `${t('debug')}: ${t(debug ? 'debugOn' : 'debugOff')}`,
            `${t('language')}: ${languageLabel()}`,
            `${t('hook')}: ${hookStatus()}`,
            `${t('count')}: ${count}`,
            `${t('last')}: ${lastTime ? lastTime.toLocaleString(locale(), { hour12: false }) : t('none')}`,
            '', t('memory'), t('disclaimer')
        ].join('\n');
        console.info(TAG, status);
        window.alert(status);
    }
    function toggleEnabled() {
        enabled = !enabled;
        const saved = saveSetting(keys.enabled, enabled);
        const message = `${t('feature')}: ${t(enabled ? 'on' : 'off')}`;
        console.info(TAG, message);
        refreshMenu();
        window.alert(`${message}\n${t(saved ? 'saved' : 'saveFailed')}\n${t('noReplay')}`);
    }
    function toggleDebug() {
        debug = !debug;
        const saved = saveSetting(keys.debug, debug);
        const message = `${t('debug')}: ${t(debug ? 'debugOn' : 'debugOff')}`;
        console.info(TAG, message);
        refreshMenu();
        window.alert(`${message}\n${t(saved ? 'saved' : 'saveFailed')}`);
    }
    function cycleLanguage() {
        language = languages[(languages.indexOf(language) + 1) % languages.length];
        const saved = saveSetting(keys.language, language);
        refreshMenu();
        window.alert(`${t('langChanged')} ${languageLabel()}\n${t(saved ? 'saved' : 'saveFailed')}`);
    }
    function resetStats() {
        count = 0;
        lastTime = null;
        console.info(TAG, t('reset'));
        window.alert(t('reset'));
    }
    function refreshMenu() {
        if (typeof GM_registerMenuCommand !== 'function') return;
        const canUnregister = typeof GM_unregisterMenuCommand === 'function';
        if (!canUnregister && menuIds.length) return;
        if (canUnregister) {
            for (const id of menuIds) {
                try { GM_unregisterMenuCommand(id); }
                catch (error) { console.warn(TAG, t('menuRemoveFailed'), error); }
            }
        }
        menuIds = [];
        const entries = [
            [t(canUnregister ? (enabled ? 'blockOn' : 'blockOff') : 'toggleBlock'), toggleEnabled],
            [t(canUnregister ? (debug ? 'debugMenuOn' : 'debugMenuOff') : 'toggleDebug'), toggleDebug],
            [t('statusMenu'), showStatus],
            [t('resetMenu'), resetStats],
            [canUnregister ? `${t('langMenu')}: ${languageLabel()}` : '🌐 Language / 語言', cycleLanguage]
        ];
        for (const [label, callback] of entries) {
            try { menuIds.push(GM_registerMenuCommand(label, callback)); }
            catch (error) { console.warn(TAG, t('menuFailed'), error); }
        }
    }
    try {
        page.fetch = wrappedFetch;
        installed = page.fetch === wrappedFetch;
        if (installed) page[marker] = true;
        else console.warn(TAG, t('hookUnverified'));
    } catch (error) { console.warn(TAG, t('hookFailed'), error); }
    refreshMenu();
    log(`v${VERSION}`, t(installed ? 'installed' : 'installFailed'), `${t('feature')}: ${t(enabled ? 'on' : 'off')}`);
})();