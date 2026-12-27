// 奖励与抽卡券的共享读取/消费接口。
// readHall / snapshot 保持原有语义；下方扩展入馆赠券、全通赠券与抽卡消费。
// 记录仅保存在当前浏览器；'feiyi:tickets' 事件用于同站页面同步显示。
(() => {
  'use strict';
  const halls = {
    jianzhi01: ['learn', 'match', 'create'],
    gule02: ['boat', 'birds', 'horse'],
    tiangong03: ['story', 'lotus', 'dance'],
    chuanxi04: ['spring', 'summer', 'autumn']
  };

  function readHall(id) {
    if (!Object.prototype.hasOwnProperty.call(halls, id)) {
      throw new Error('未知展厅 ' + id);
    }
    const rewardIds = halls[id].map(key => 'feiyi.' + id + '.v1.' + key);
    try {
      const collected = rewardIds.filter(key => localStorage.getItem(key) === '1');
      return { id, available: true, earned: collected.length * 2, rewardIds: collected };
    } catch {
      return { id, available: false, earned: 0, rewardIds: [] };
    }
  }

  function snapshot() {
    const rooms = Object.keys(halls).map(readHall);
    return {
      available: rooms.every(room => room.available),
      earned: rooms.reduce((sum, room) => sum + room.earned, 0),
      completed: rooms.filter(room => room.earned === 6).length,
      rooms
    };
  }

  // 四个小游戏各 6 张 = 24 张，首次进入赠 12 张，共 36 张，对应 36 张非遗卡
  const K_WELCOME = 'feiyi.gacha.v1.welcome12';
  const K_SPENT = 'feiyi.gacha.v1.spent';
  const WELCOME_COUPONS = 12;
  const TOTAL_SUPPLY = 36;

  function get(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function set(key, value) {
    try { localStorage.setItem(key, value); return true; } catch { return false; }
  }
  function emit(delta = 0) {
    try {
      window.dispatchEvent(new CustomEvent('feiyi:tickets', { detail: Object.assign(stateNoClaim(), { delta }) }));
    } catch {}
  }
  function stateNoClaim() {
    const s = snapshot();
    const bonus = get(K_WELCOME) === '1' ? WELCOME_COUPONS : 0;
    const earned = Math.min(TOTAL_SUPPLY, s.earned + bonus);
    const spent = Math.max(0, parseInt(get(K_SPENT) || '0', 10) || 0);
    return {
      available: s.available,
      hallEarned: s.earned,
      bonus,
      earned,
      spent,
      balance: Math.max(0, earned - spent),
      completed: s.completed,
      total: TOTAL_SUPPLY
    };
  }
  function claim() {
    let added = 0;
    if (get(K_WELCOME) !== '1' && set(K_WELCOME, '1')) added += WELCOME_COUPONS;
    // 清理旧口径赠券标记，避免与新 12 张初始赠券叠加
    try {
      localStorage.removeItem('feiyi.gacha.v1.welcome');
      localStorage.removeItem('feiyi.gacha.v1.allhalls');
    } catch {}
    if (added) emit(added);
    return added;
  }
  function state() {
    claim();
    return stateNoClaim();
  }
  function spend(n = 1) {
    const s = state();
    if (!s.available || n <= 0 || s.balance < n) return false;
    if (!set(K_SPENT, String(s.spent + n))) return false;
    emit(n);
    return true;
  }
  function resetSpent() {
    try { localStorage.removeItem(K_SPENT); } catch {}
    emit();
    return true;
  }
  function setSpent(n) {
    const v = Math.max(0, parseInt(n, 10) || 0);
    set(K_SPENT, String(v));
    emit();
    return v;
  }

  window.MuseumRewards = Object.freeze({
    readHall, snapshot, claim, state, spend, resetSpent, setSpent
  });
})();
