// 設定畫面「上次的設定」：localStorage 讀回來的值的驗證與還原規則
// 瀏覽器（window.SettingsStore）與 Node（module.exports）共用；不碰 DOM，也不直接讀寫 localStorage
(function (root) {
  const KEYS = {
    user: 'wordTest.user',
    test: 'wordTest.test',
    range: 'wordTest.range', // JSON：{"test": "3AAll", "start": 1, "end": 20}
    random: 'wordTest.random',
    tryWord: 'wordTest.tryWord',
    gapSeconds: 'wordTest.autoGapSeconds',
    answerSeconds: 'wordTest.autoAnswerSeconds',
  };

  // 記住的考生仍在 config.json 的名單中才還原，否則不選
  function restoreUser(saved, users) {
    return saved && Array.isArray(users) && users.includes(saved) ? saved : '';
  }

  // 記住的考卷仍可用（或是自訂單字）才還原，否則退回預設考卷
  function restoreTest(saved, availableTests, customKey, defaultTest) {
    if (saved && (saved === customKey || (Array.isArray(availableTests) && availableTests.includes(saved)))) {
      return saved;
    }
    return Array.isArray(availableTests) && availableTests.includes(defaultTest) ? defaultTest : '';
  }

  function serializeRange(test, start, end) {
    return JSON.stringify({ test, start: Number(start), end: Number(end) });
  }

  // 只有記錄的是同一份考卷才還原範圍，並夾在 1～maxNum、起 ≤ 訖；不合法回傳 null（用整份卷）
  function restoreRange(saved, test, maxNum) {
    if (!saved || !(maxNum >= 1)) return null;
    let data;
    try {
      data = JSON.parse(saved);
    } catch (e) {
      return null;
    }
    if (!data || data.test !== test) return null;
    const start = Number(data.start);
    const end = Number(data.end);
    if (!Number.isInteger(start) || !Number.isInteger(end)) return null;
    const clamp = value => Math.min(Math.max(value, 1), maxNum);
    const clampedStart = clamp(start);
    const clampedEnd = clamp(end);
    if (clampedStart > clampedEnd) return null;
    return { start: clampedStart, end: clampedEnd };
  }

  function restoreBoolean(saved) {
    return saved === 'true';
  }

  const api = { KEYS, restoreUser, restoreTest, serializeRange, restoreRange, restoreBoolean };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.SettingsStore = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
