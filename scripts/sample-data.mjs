// 截图用示例数据：按 SPEC §3 的结构生成约 130 天、带备注的真实感记录
const DAY_MS = 86_400_000;

/** 可复现的伪随机数 */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n) => String(n).padStart(2, '0');
const toLocal = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayAt = (base, offset) => new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset);

const HABITS = [
  { id: 'wake', name: '早起', emoji: '🌅', color: 'mustard', kind: 'check', target: 1, frequency: { type: 'daily' } },
  { id: 'water', name: '喝水', emoji: '💧', color: 'mist', kind: 'count', target: 8, frequency: { type: 'daily' } },
  { id: 'run', name: '跑步', emoji: '🏃', color: 'brick', kind: 'check', target: 1, frequency: { type: 'weekly', times: 3 } },
  { id: 'read', name: '读书', emoji: '📖', color: 'moss', kind: 'check', target: 1, frequency: { type: 'daily' } },
  { id: 'zen', name: '冥想', emoji: '🧘', color: 'lotus', kind: 'check', target: 1, frequency: { type: 'weekdays', days: [1, 3, 5] } },
  { id: 'words', name: '背单词', emoji: '📝', color: 'celadon', kind: 'count', target: 3, frequency: { type: 'weekdays', days: [1, 2, 3, 4, 5] } },
  { id: 'sugar', name: '戒糖', emoji: '🍎', color: 'rose', kind: 'check', target: 1, frequency: { type: 'daily' }, archived: true },
];

const NOTES = {
  read: ['《置身事内》读到地方债那一章', '睡前读了二十页，很安静', '《额尔古纳河右岸》开头太美了', '在地铁上读完一章', '摘抄：人间烟火气，最抚凡人心'],
  run: ['沿河跑了 5 公里，风很大', '配速 6:10，膝盖还好', '下雨，改成跑步机 30 分钟', '和小林一起夜跑'],
  wake: ['六点半醒，看到了日出', '闹钟响了三次才起'],
  zen: ['十分钟呼吸练习，脑子安静了'],
  water: ['开会太多，水喝少了'],
};

/** 每个习惯某天的计数；返回 0 表示未打卡 */
function countFor(habit, offset, weekday, rand, runDays) {
  if (habit.id === 'wake') return offset > -13 || rand() < 0.74 ? 1 : 0;
  if (habit.id === 'water') return offset === 0 ? 5 : Math.floor(3 + rand() * 7);
  if (habit.id === 'run') return runDays.has(offset) ? 1 : 0;
  if (habit.id === 'read') return offset === 0 || rand() < 0.7 ? 1 : 0;
  if (habit.id === 'zen') return offset === 0 ? 0 : [1, 3, 5].includes(weekday) && rand() < 0.82 ? 1 : 0;
  if (habit.id === 'words') return offset === 0 ? 1 : weekday >= 1 && weekday <= 5 ? Math.floor(rand() * 4.2) : 0;
  return rand() < 0.4 ? 1 : 0;
}

/** 跑步：每周随机 2–4 天，本周尚未开始 */
function pickRunDays(today, days, rand) {
  const set = new Set();
  const mondayOffset = -((today.getDay() + 6) % 7);
  for (let w = mondayOffset - 7; w >= -days; w -= 7) {
    const times = rand() < 0.82 ? 3 + Math.floor(rand() * 2) : 2;
    while ([...set].filter((o) => o >= w && o < w + 7).length < times) set.add(w + Math.floor(rand() * 7));
  }
  return set;
}

export function buildSampleData(now = new Date(), days = 130) {
  const rand = rng(20261207);
  const today = dayAt(now, 0);
  const created = new Date(today.getTime() - days * DAY_MS + 9 * 3600_000);
  const runDays = pickRunDays(today, days, rand);
  const habits = HABITS.map((h, i) => ({ archived: false, ...h, order: i, createdAt: created.toISOString() }));
  const entries = [];
  for (const habit of habits) {
    for (let offset = -days; offset <= 0; offset += 1) {
      const date = dayAt(today, offset);
      if (habit.frequency.type === 'weekdays' && !habit.frequency.days.includes(date.getDay())) continue;
      if (habit.archived && offset > -60) continue;
      const count = countFor(habit, offset, date.getDay(), rand, runDays);
      const pool = NOTES[habit.id];
      const note = count > 0 && pool && rand() < 0.16 ? pool[Math.floor(rand() * pool.length)] : undefined;
      const todayNote = offset === 0 && habit.id === 'read' ? '《置身事内》第三章，地方债那一节很精彩' : undefined;
      if (count === 0 && !note && !todayNote) continue;
      const key = toLocal(date);
      const entry = { id: `${habit.id}_${key}`, habitId: habit.id, date: key, count, updatedAt: date.toISOString() };
      entries.push(note || todayNote ? { ...entry, note: todayNote ?? note } : entry);
    }
  }
  const lastBackupAt = new Date(today.getTime() - 20 * DAY_MS).toISOString();
  return { habits, entries, lastBackupAt };
}

/** "当天全部完成"场景：把今天计划中的未归档习惯都打满，并视为刚备份过（不显示提醒条） */
export function withTodayAllDone(data, now = new Date()) {
  const today = dayAt(now, 0);
  const key = toLocal(today);
  const planned = data.habits.filter(
    (h) => !h.archived && (h.frequency.type !== 'weekdays' || h.frequency.days.includes(today.getDay())),
  );
  const rest = data.entries.filter((e) => e.date !== key || !planned.some((h) => h.id === e.habitId));
  const done = planned.map((h) => {
    const prev = data.entries.find((e) => e.habitId === h.id && e.date === key);
    return { ...prev, id: `${h.id}_${key}`, habitId: h.id, date: key, count: h.target, updatedAt: today.toISOString() };
  });
  return { ...data, entries: [...rest, ...done], lastBackupAt: now.toISOString() };
}
