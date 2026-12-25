(function (root) {
  "use strict";
  const TYPES = {
    qiz: {
      name: "Qızılbaş cavalry",
      short: "Qızılbaş",
      icon: "♞",
      role: "Mounted retinue",
      hp: 105,
      morale: 92,
      speed: 51,
      range: 35,
      power: 8.5,
      armor: 0.84,
      kind: "cavalry",
      desc: "Tribal mounted contingents, with bows, lances and sabres. The name Qızılbaş denotes affiliation, not a weapon class.",
    },
    qurchi: {
      name: "Qorçu royal guard",
      short: "Qorçu",
      icon: "♜",
      role: "Royal bodyguard",
      hp: 126,
      morale: 100,
      speed: 46,
      range: 36,
      power: 10.3,
      armor: 0.74,
      kind: "cavalry",
      desc: "The shah's personally paid guard, drawn from principal Qızılbaş tribes.",
    },
    horsebow: {
      name: "Mounted archers",
      short: "Horse archers",
      icon: "♞",
      role: "Mobile ranged cavalry",
      hp: 82,
      morale: 83,
      speed: 60,
      range: 142,
      power: 4.2,
      armor: 0.96,
      kind: "cavalry",
      desc: "A gameplay formation representing bow-armed mounted fighters within the tribal cavalry, not a separate documented central corps.",
    },
    foot: {
      name: "Foot archers",
      short: "Foot archers",
      icon: "⌁",
      role: "Supporting foot",
      hp: 70,
      morale: 75,
      speed: 28,
      range: 145,
      power: 4.7,
      armor: 1.08,
      kind: "foot",
      desc: "Generic auxiliary bowmen, a cautious game abstraction. Exact rosters for the early campaigns are uncertain.",
    },
    levy: {
      name: "Local foot retainers",
      short: "Foot retainers",
      icon: "♟",
      role: "Supporting foot",
      hp: 94,
      morale: 76,
      speed: 29,
      range: 31,
      power: 6.8,
      armor: 0.9,
      kind: "foot",
      desc: "An abstract representation of non-tribal supporting forces. Not a claim of a named standing regiment.",
    },
    shirvan: {
      name: "Shirvanshah cavalry",
      short: "Shirvan horse",
      icon: "♞",
      role: "Regional cavalry",
      hp: 92,
      morale: 79,
      speed: 45,
      range: 36,
      power: 7.3,
      armor: 0.89,
      kind: "cavalry",
      desc: "Representative regional mounted troops; exact composition uncertain.",
    },
    aq: {
      name: "Aq Qoyunlu cavalry",
      short: "Aq Qoyunlu",
      icon: "♞",
      role: "Turkmen cavalry",
      hp: 107,
      morale: 82,
      speed: 48,
      range: 36,
      power: 8.2,
      armor: 0.87,
      kind: "cavalry",
      desc: "Mounted formations of Alvand's Turkmen confederation.",
    },
    uz: {
      name: "Uzbek cavalry",
      short: "Uzbek horse",
      icon: "♞",
      role: "Mounted fighters",
      hp: 103,
      morale: 85,
      speed: 52,
      range: 36,
      power: 8.2,
      armor: 0.86,
      kind: "cavalry",
      desc: "Representative horsemen of the Shaybanid polity.",
    },
    uzbow: {
      name: "Uzbek mounted archers",
      short: "Uzbek archers",
      icon: "⌁",
      role: "Mounted ranged",
      hp: 84,
      morale: 82,
      speed: 58,
      range: 138,
      power: 4.5,
      armor: 0.98,
      kind: "cavalry",
      desc: "Representative mounted archery formation.",
    },
    sipahi: {
      name: "Ottoman sipahi",
      short: "Sipahi",
      icon: "♞",
      role: "Ottoman cavalry",
      hp: 110,
      morale: 89,
      speed: 49,
      range: 36,
      power: 8.4,
      armor: 0.84,
      kind: "cavalry",
      desc: "Representative Ottoman mounted force.",
    },
    jan: {
      name: "Janissary infantry",
      short: "Janissaries",
      icon: "♟",
      role: "Standing infantry",
      hp: 100,
      morale: 99,
      speed: 25,
      range: 178,
      power: 8.6,
      armor: 0.82,
      kind: "gun",
      desc: "Ottoman standing infantry equipped with firearms in this scenario; the game abstracts their effect.",
    },
    cannon: {
      name: "Ottoman artillery",
      short: "Artillery",
      icon: "✦",
      role: "Field artillery",
      hp: 65,
      morale: 80,
      speed: 10,
      range: 230,
      power: 12.8,
      armor: 1.1,
      kind: "artillery",
      desc: "Ottoman gun formations. Historical Safavid battlefield artillery is deliberately not supplied in the 1514 chapter.",
    },
  };
  const SCENARIOS = [
    {
      id: "shirvan",
      year: 1500,
      title: "The Road to Shirvan",
      place: "Shirvan • near Jəbani",
      foe: "Shirvanshahs",
      leader: "Farrukh Yasar",
      difficulty: "I · Founding force",
      setting: "grass",
      historical:
        "Ismail's 1500 campaign defeated Farrukh Yasar. Shirvan's incorporation was a later, staged process, not immediate annexation.",
      mission:
        "Win the field and preserve your young confederation. A victory opens the road to Sharur.",
      enemy: ["shirvan", "shirvan", "foot", "levy"],
      base: ["qiz", "qiz", "horsebow", "qurchi"],
      terrain: [
        { x: 430, y: 180, r: 68, type: "hill" },
        { x: 285, y: 420, r: 65, type: "woods" },
        { x: 680, y: 420, r: 70, type: "hill" },
      ],
      city: "shirvan",
    },
    {
      id: "sharur",
      year: 1501,
      title: "The Plain of Sharur",
      place: "Şərur • Aras basin",
      foe: "Aq Qoyunlu",
      leader: "Alvand Mirza",
      difficulty: "II · Rival confederation",
      setting: "dry",
      historical:
        "Ismail defeated Alvand near Sharur in 1501 and proceeded to Tabriz, where Safavid dynastic rule was proclaimed.",
      mission:
        "Defeat Alvand's field army. If you prevail, Tabriz becomes your capital.",
      enemy: ["aq", "aq", "aq", "horsebow", "levy"],
      base: ["qiz", "qiz", "horsebow", "qurchi", "qiz"],
      terrain: [
        { x: 570, y: 120, r: 95, type: "hill" },
        { x: 390, y: 395, r: 58, type: "woods" },
        { x: 650, y: 460, r: 56, type: "hill" },
      ],
      city: "sharur",
    },
    {
      id: "marv",
      year: 1510,
      title: "The Eastern Frontier",
      place: "Marv • Khorasan",
      foe: "Shaybanid Uzbeks",
      leader: "Muhammad Shaybani Khan",
      difficulty: "III · Eastern field army",
      setting: "desert",
      historical:
        "In 1510 Ismail defeated Muhammad Shaybani Khan near Marv, bringing Khorasan under Safavid control. The map compresses intervening campaigns including the conquest of Baghdad in 1508.",
      mission:
        "Win the eastern frontier encounter while keeping your treasury and army viable.",
      enemy: ["uz", "uz", "uzbow", "uzbow", "levy", "uz"],
      base: ["qiz", "qiz", "qurchi", "horsebow", "foot", "qiz"],
      terrain: [
        { x: 350, y: 220, r: 83, type: "hill" },
        { x: 610, y: 445, r: 78, type: "hill" },
        { x: 485, y: 80, r: 55, type: "woods" },
      ],
      city: "marv",
    },
    {
      id: "chaldiran",
      year: 1514,
      title: "The Empire at the Crossroads",
      place: "Çaldıran • northwest",
      foe: "Ottoman Empire",
      leader: "Sultan Selim I",
      difficulty: "IV · Unequal armies",
      setting: "highland",
      historical:
        "The historical outcome was a decisive Ottoman victory. The early Safavid army relied mainly on mounted fighters; organized later gunpowder corps should not be backdated. Any Safavid victory in play is counterfactual.",
      mission:
        "Facing a materially different army, preserve cohesion and try to prevail. The historical result is shown separately from your game.",
      enemy: [
        "sipahi",
        "jan",
        "jan",
        "cannon",
        "sipahi",
        "cannon",
        "jan",
        "sipahi",
      ],
      base: ["qiz", "qiz", "qurchi", "horsebow", "qiz", "foot"],
      terrain: [
        { x: 430, y: 155, r: 64, type: "hill" },
        { x: 360, y: 450, r: 66, type: "woods" },
        { x: 655, y: 415, r: 82, type: "hill" },
      ],
      city: "chaldiran",
    },
  ];
  const initial = () => ({
    version: 1,
    chapter: 0,
    gold: 340,
    supply: 88,
    loyalty: 82,
    recruits: [],
    readiness: 0,
    turns: 0,
    events: [
      {
        year: 1500,
        text: "The Qızılbaş confederation assembles around Ismail. The founding campaign begins.",
      },
    ],
    won: [],
    last: null,
  });
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const current = (s) => SCENARIOS[Math.min(s.chapter, SCENARIOS.length - 1)];
  const districts = ["Ardabil", "Şirvan", "Tabriz", "Khorasan"];
  const income = (s) =>
    Object.values(s.estates || {}).filter((v) => v === "bazaar").length * 50 +
    (s.treaty === "silk" ? 40 : 0);
  const goals = {
    shirvan: [430, 180, 14, "Northern hill"],
    sharur: [390, 395, 15, "Southern grove"],
    marv: [350, 220, 18, "Western ridge"],
    chaldiran: [430, 155, 22, "High pass"],
  };
  function action(s, a, district = 0) {
    let m = JSON.parse(JSON.stringify(s));
    if (m.chapter >= 4)
      return { ok: false, reason: "Campaign complete", state: s };
    let add = (text) => m.events.unshift({ year: current(m).year, text });
    m.estates ||= {};
    if (
      ["bazaar", "pasture", "tax"].includes(a) &&
      (!Number.isInteger(district) ||
        district < 0 ||
        district > m.chapter ||
        m.estates[district])
    )
      return { ok: false, reason: "Choose an unassigned district", state: s };
    if (["silk", "envoy"].includes(a) && m.treaty)
      return { ok: false, reason: "A pact is already in force", state: s };
    let costs = {
      bazaar: 70,
      pasture: 55,
      tax: 0,
      silk: 55,
      envoy: 65,
      horsebow: 95,
      foot: 50,
      levy: 60,
      market: 45,
      council: 55,
      train: 65,
      recruit: 90,
      rest: 35,
    };
    if (!(a in costs) || m.gold < costs[a])
      return { ok: false, reason: "Not enough treasury", state: s };
    if (m.turns >= 3)
      return {
        ok: false,
        reason: "The campaign council has used its three preparations.",
        state: s,
      };
    if (
      ["recruit", "horsebow", "foot", "levy"].includes(a) &&
      m.recruits.length >= 2
    )
      return {
        ok: false,
        reason: "Two additional formations are the limit.",
        state: s,
      };
    m.gold -= costs[a];
    m.turns++;
    if (["bazaar", "pasture", "tax"].includes(a)) {
      m.estates[district] = a;
      if (a === "tax") {
        m.gold += 105;
        m.loyalty = Math.max(0, m.loyalty - 15);
      }
      if (a === "pasture") m.supply = Math.min(100, m.supply + 18);
      add(
        districts[district] +
          " • " +
          {
            tax: "Extra levy collected. Loyalty falls.",
            bazaar: "Bazaar established. Earn 50 per victory.",
            pasture: "Pastures secured. Supply rises now and after victories.",
          }[a],
      );
    }
    if (["silk", "envoy"].includes(a)) {
      m.treaty = a;
      if (a === "envoy") m.loyalty = Math.min(100, m.loyalty + 15);
      add(
        a === "silk"
          ? "Silk merchants agree to share tolls after each victory."
          : "Local notables pledge support. Loyalty rises and a reserve joins each battle.",
      );
    }
    if (["horsebow", "foot", "levy"].includes(a)) {
      m.recruits.push(a);
      add(TYPES[a].name + " join the army.");
    }

    if (a === "market") {
      m.supply = clamp(m.supply + 20, 0, 100);
      add(
        "Merchants provision the army. Higher readiness reduces fatigue in the coming battle.",
      );
    }
    if (a === "council") {
      m.loyalty = clamp(m.loyalty + 17, 0, 100);
      add(
        "The tribal council restores loyalty. Units begin with stronger morale.",
      );
    }
    if (a === "train") {
      m.readiness = clamp(m.readiness + 10, 0, 25);
      add(
        "Muster and drill: larger formation strength in the next engagement.",
      );
    }
    if (a === "recruit") {
      m.recruits.push("qiz");
      add("A mounted contingent joins the field army.");
    }
    if (a === "rest") {
      m.supply = clamp(m.supply + 12, 0, 100);
      m.loyalty = clamp(m.loyalty + 8, 0, 100);
      add("A period of recovery improves supplies and cohesion.");
    }
    return { ok: true, state: m };
  }
  function formation(type, side, idx, boost = 0, loyalty = 82, supply = 88) {
    let t = TYPES[type],
      n = idx;
    let col = Math.floor(n / 4),
      row = n % 4;
    const x = side === 0 ? 148 - col * 60 : 765 + col * 63,
      y = 122 + row * 112;
    let max = t.hp * (1 + boost / 100);
    return {
      id: (side ? "E" : "F") + idx,
      type,
      tribe:
        side === 0 && type === "qiz"
          ? [
              "Rumlu",
              "Ustaclu",
              "Afshar",
              "Qajar",
              "Takkalu",
              "Zulqadar",
              "Varsaq",
              "Ustaclu",
            ][idx % 8]
          : null,
      side,
      x,
      y,
      hp: max,
      maxHp: max,
      morale: clamp(t.morale + (loyalty - 82) * 0.45, 0, 100),
      fatigue: side ? 0 : clamp((100 - supply) * 0.28, 0, 40),
      mode: side ? "advance" : "hold",
      target: null,
      dest: null,
      cd: idx * 0.06,
      routed: false,
      kills: 0,
      angle: side ? Math.PI : 0,
    };
  }
  function createBattle(scenario, state = null) {
    let loyal = state ? state.loyalty : 82,
      supply = state ? state.supply : 88,
      boost = state ? state.readiness : 0;
    let friendly = scenario.base
      .concat(state ? state.recruits : [])
      .concat(state?.treaty === "envoy" ? ["levy"] : [])
      .map((u, i) => formation(u, 0, i, boost, loyal, supply));
    let enemy = scenario.enemy.map((u, i) => formation(u, 1, i, 0, 82, 100));
    return {
      scenario,
      units: friendly.concat(enemy),
      time: 0,
      finished: false,
      result: null,
      paused: true,
      selected: [friendly[0].id],
      speed: 1,
      events: [],
      initialFriendly: friendly.reduce((a, u) => a + u.maxHp, 0),
      initialEnemy: enemy.reduce((a, u) => a + u.maxHp, 0),
    };
  }
  function terrain(b, x, y) {
    return (
      b.scenario.terrain.find((q) => Math.hypot(q.x - x, q.y - y) < q.r)
        ?.type || "plain"
    );
  }
  function active(u) {
    return u.hp > 0 && !u.routed;
  }
  function move(u, p, dt, b) {
    let d = dist(u, p);
    if (d < 2) return false;
    let tr = terrain(b, u.x, u.y),
      slow =
        tr === "woods"
          ? TYPES[u.type].kind === "cavalry"
            ? 0.55
            : 0.8
          : tr === "hill"
            ? 0.86
            : 1;
    let length = Math.min(
      d,
      TYPES[u.type].speed * slow * (1 - u.fatigue / 180) * dt,
    );
    u.angle = Math.atan2(p.y - u.y, p.x - u.x);
    u.x = clamp(u.x + Math.cos(u.angle) * length, 20, 880);
    u.y = clamp(u.y + Math.sin(u.angle) * length, 20, 490);
    u.fatigue = clamp(u.fatigue + dt * 0.35, 0, 100);
    return true;
  }
  function order(b, ids, mode, p = null, target = null) {
    if (b.finished) return false;
    for (let u of b.units) {
      if (!ids.includes(u.id) || u.side !== 0 || !active(u)) continue;
      u.mode = mode;
      u.target = target;
      u.dest = p ? { x: clamp(p.x, 25, 875), y: clamp(p.y, 25, 475) } : null;
      if (mode === "rally") {
        u.dest = null;
        u.target = null;
      }
    }
    return true;
  }
  function tick(b, dt) {
    if (b.paused || b.finished) return;
    b.time += dt;
    const all = b.units;
    const [x, y, limit] = goals[b.scenario.id],
      point = { x, y };
    const zone = all.filter((u) => active(u) && dist(u, point) < 75);
    b.control ||= [0, 0];
    if (zone.length && zone.every((v) => v.side === zone[0].side))
      b.control[zone[0].side] += dt;
    for (let u of all) {
      if (u.hp <= 0) continue;
      if (u.routed) {
        move(u, { x: u.side ? 895 : 5, y: u.y }, dt, b);
        continue;
      }
      let t = TYPES[u.type];
      u.cd = Math.max(0, u.cd - dt);
      let enemies = all.filter((v) => v.side !== u.side && active(v));
      if (!enemies.length) continue;
      let closest = enemies.reduce((a, c) => (dist(u, c) < dist(u, a) ? c : a));
      let target = enemies.find((v) => v.id === u.target) || closest;
      if (u.side === 1) {
        u.mode = "advance";
        u.target = target.id;
        if (
          (u.id === "E0" || (b.control[0] > 2 && u.id === "E1")) &&
          dist(u, closest) > 100
        ) {
          if (dist(u, point) > 40) move(u, point, dt, b);
          continue;
        }
      }
      if (u.mode === "rally") {
        u.morale = clamp(u.morale + dt * 2.6, 0, 100);
        u.fatigue = clamp(u.fatigue - dt * 1.7, 0, 100);
      } else if (u.mode === "hold") {
        u.fatigue = clamp(u.fatigue - dt * 0.4, 0, 100);
      }
      if (u.mode === "move" && u.dest) {
        if (!move(u, u.dest, dt, b)) {
          u.mode = "hold";
          u.dest = null;
        }
      } else if (u.mode === "advance" && dist(u, target) > t.range * 0.83) {
        move(u, target, dt, b);
      } else if (u.mode === "withdraw") {
        move(u, { x: 50, y: u.y }, dt, b);
      }
      // Gameplay-only abstract attribute exchange. No physical ballistics, casualties, or real-world training.
      if (
        u.mode !== "withdraw" &&
        u.mode !== "rally" &&
        dist(u, target) <= t.range &&
        u.cd <= 0
      ) {
        u.cd =
          t.kind === "artillery"
            ? 2.4
            : t.kind === "gun"
              ? 1.8
              : t.range > 100
                ? 1.35
                : 1.03;
        u.angle = Math.atan2(target.y - u.y, target.x - u.x);
        let targetTerrain = terrain(b, target.x, target.y),
          sourceTerrain = terrain(b, u.x, u.y);
        let cover = targetTerrain === "woods" && t.range > 100 ? 0.7 : 1;
        let height = sourceTerrain === "hill" && t.range > 100 ? 1.09 : 1;
        let base =
          t.power *
          (0.4 + (0.6 * u.hp) / u.maxHp) *
          (1 - u.fatigue / 180) *
          TYPES[target.type].armor *
          cover *
          height *
          (target.mode === "hold" ? 0.85 : 1);
        target.hp = clamp(target.hp - base, 0, target.maxHp);
        target.morale = clamp(
          target.morale -
            base * 0.65 -
            (target.hp / target.maxHp < 0.35 ? 2 : 0),
          0,
          100,
        );
        u.lastHit = { x: target.x, y: target.y, until: b.time + 0.15 };
        if (target.hp <= 0 || target.morale <= 15) {
          target.routed = true;
          u.kills++;
          b.events.unshift({
            time: b.time,
            text: TYPES[target.type].short + " lost cohesion.",
          });
          if (b.events.length > 8) b.events.pop();
        }
      }
      // Congestion makes formations separate; not an exact reconstruction of historical formations.
      for (let v of all) {
        if (v === u || v.side !== u.side || !active(v)) continue;
        let d = dist(u, v);
        if (d < 27 && d > 0.1) {
          u.x = clamp(u.x + ((u.x - v.x) / d) * (27 - d) * dt * 2, 18, 882);
          u.y = clamp(u.y + ((u.y - v.y) / d) * (27 - d) * dt * 2, 18, 492);
        }
      }
      if (u.hp / u.maxHp < 0.14 || u.morale < 12) u.routed = true;
    }
    let f = all.filter((u) => u.side === 0 && active(u)),
      e = all.filter((u) => u.side === 1 && active(u));
    const capture = b.control.findIndex((v) => v >= limit);
    if (capture >= 0 || !e.length || !f.length || b.time > 180) {
      b.finished = true;
      b.paused = true;
      let fs = f.reduce((n, u) => n + u.hp, 0) / b.initialFriendly,
        es = e.reduce((n, u) => n + u.hp, 0) / b.initialEnemy;
      b.result = {
        win:
          capture >= 0
            ? capture === 0
            : !!f.length && (!e.length || fs > es + 0.1),
        friendly: Math.round(fs * 100),
        enemy: Math.round(es * 100),
        time: Math.round(b.time),
        reason:
          capture >= 0
            ? "Objective secured"
            : !e.length
              ? "Opposing formations lost cohesion"
              : !f.length
                ? "Your formations lost cohesion"
                : "Time limit: field strength comparison",
      };
    }
  }
  function resolve(s, b) {
    let m = JSON.parse(JSON.stringify(s));
    if (!b.finished || !b.result) return m;
    let r = b.result,
      sc = current(m);
    m.last = { ...r, id: sc.id };
    m.events.unshift({
      year: sc.year,
      text: r.win
        ? sc.title +
          " — game victory. " +
          r.friendly +
          "% field strength retained."
        : sc.title + " — game defeat. You may re-form and try again.",
    });
    if (r.win) {
      m.won.push(sc.id);
      m.gold += income(m);
      if (income(m))
        m.events.unshift({
          year: sc.year,
          text: "Trade revenue +" + income(m) + " gold.",
        });
      m.supply +=
        Object.values(m.estates || {}).filter((x) => x === "pasture").length *
        18;
      m.chapter++;
      m.gold += m.chapter === 2 ? 210 : 150;
      m.supply = clamp(m.supply - 22 + Math.round(r.friendly / 10), 35, 100);
      m.loyalty = clamp(m.loyalty + 5, 0, 100);
      m.recruits = [];
      m.readiness = 0;
      m.turns = 0;
      if (m.chapter === 2) {
        m.events.unshift({
          year: 1501,
          text: "Tabriz becomes capital in this campaign. The next chapter compresses the expansion to Baghdad (1508) and Khorasan.",
        });
        m.gold += 80;
      }
    } else {
      m.gold = Math.max(175, m.gold - 25);
      m.supply = clamp(m.supply + 10, 45, 100);
      m.loyalty = clamp(m.loyalty - 7, 55, 100);
      m.turns = 0;
    }
    return m;
  }
  const api = {
    TYPES,
    goals,
    districts,
    income,
    SCENARIOS,
    initial,
    current,
    action,
    createBattle,
    order,
    tick,
    resolve,
    active,
    terrain,
    clamp,
  };
  if (typeof module !== "undefined") module.exports = api;
  else root.Safavid = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
