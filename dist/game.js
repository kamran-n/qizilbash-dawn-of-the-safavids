(() => {
  "use strict";
  const E = Safavid,
    $ = (s) => document.querySelector(s),
    app = $("#app"),
    modal = $("#modal"),
    modalBody = $("#modalBody");
  let state,
    slot = 1;
  try {
    slot = Number(localStorage.getItem("safavid-slot")) === 2 ? 2 : 1;
  } catch {}
  const key =
    slot === 1 ? "qizilbash-campaign-v1" : "qizilbash-campaign-v1-extra";
  try {
    let saved = JSON.parse(localStorage.getItem(key));
    state =
      saved &&
      saved.version === 1 &&
      Number.isInteger(saved.chapter) &&
      saved.chapter >= 0 &&
      saved.chapter <= 4
        ? saved
        : E.initial();
  } catch {
    state = E.initial();
  }
  let renderer3d = null,
    mode3d = false;
  let camera = { zoom: 1, x: 450, y: 255 };
  let view = "campaign",
    battle = null,
    fromCampaign = false,
    lastFrame = 0,
    frameId = 0,
    uiTime = 0,
    selectedCity = null,
    toastTimer = 0;
  const escape = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (x) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[x],
    );
  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {}
  };
  function toast(s) {
    $("#toast").textContent = s;
    $("#toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 2500);
  }
  function dialog(html) {
    modalBody.innerHTML = html;
    modal.showModal();
  }
  $("#closeModal").onclick = () => modal.close();
  $("#sound").onclick = () =>
    dialog(
      "<h2>Command guide</h2><p><b>Campaign:</b> Spend up to three orders per chapter. Army hires last until victory. Realm assigns one permanent policy per district. Court allows one lasting pact. Prepare the army with a limited treasury; supply, loyalty and recruit strength will affect the next battle.</p><p><b>Battle:</b> tap or click formations in the field or lower cards. Tap terrain to move, tap opposing formation to set a target. Select all or issue a hold, advance, rally or withdrawal order. Press Space or the top control to pause. The battle begins paused. To win, disperse the opposition or accumulate uncontested seconds at the gold marker. Tap the minimap to send selected units. In 3D, drag to orbit, use the camera buttons, and switch back to 2D anytime.</p><p>This is a historically grounded <em>game</em>, not a reconstruction of exact routes, force totals or actions. Results may differ from historical events.</p>",
    );
  function nav(v) {
    if (view === "battle" && battle && !battle.finished) {
      dialog(
        '<h2>Battle in progress</h2><p>Leaving a battle loses its uncommitted result. Your campaign preparations remain saved.</p><button class="primary" id="leave">Leave battle</button>',
      );
      $("#leave").onclick = () => {
        modal.close();
        battle = null;
        show(v);
      };
      return;
    }
    show(v);
  }
  document
    .querySelectorAll("nav button")
    .forEach((b) => (b.onclick = () => nav(b.dataset.view)));
  function show(v) {
    cancelAnimationFrame(frameId);
    if (renderer3d) {
      renderer3d.dispose();
      renderer3d = null;
    }
    mode3d = false;
    view = v;
    document
      .querySelectorAll("nav button")
      .forEach((b) => b.classList.toggle("active", b.dataset.view === v));
    if (v === "campaign") renderCampaign();
    if (v === "scenarios") renderScenarios();
    if (v === "codex") renderCodex();
    if (v === "battle") renderBattle();
    window.scrollTo(0, 0);
  }
  const cities = [
    {
      id: "erz",
      name: "Erzincan",
      x: 182,
      y: 126,
      info: "Assembly region, 1500",
    },
    {
      id: "ard",
      name: "Ardabil",
      x: 391,
      y: 183,
      info: "Safavid spiritual centre",
    },
    {
      id: "shirvan",
      name: "Şirvan",
      x: 467,
      y: 87,
      info: "The 1500 campaign; staged incorporation",
    },
    {
      id: "baku",
      name: "Baku",
      x: 493,
      y: 119,
      info: "Caspian port and fortress",
    },
    {
      id: "sharur",
      name: "Şərur",
      x: 325,
      y: 138,
      info: "The 1501 field engagement",
    },
    { id: "tabriz", name: "Tabriz", x: 350, y: 207, info: "Capital from 1501" },
    {
      id: "chaldiran",
      name: "Çaldıran",
      x: 263,
      y: 191,
      info: "The historically decisive Ottoman victory, 1514",
    },
    {
      id: "baghdad",
      name: "Baghdad",
      x: 285,
      y: 399,
      info: "Captured in 1508 during later expansion",
    },
    {
      id: "isfahan",
      name: "Isfahan",
      x: 478,
      y: 361,
      info: "Central plateau, Safavid expansion in 1503",
    },
    { id: "qazvin", name: "Qazvin", x: 442, y: 254, info: "Central plateau" },
    {
      id: "marv",
      name: "Marv",
      x: 761,
      y: 140,
      info: "The eastern frontier engagement, 1510",
    },
    {
      id: "herat",
      name: "Herat",
      x: 743,
      y: 310,
      info: "Khorasan's political and artistic centre",
    },
    {
      id: "shiraz",
      name: "Shiraz",
      x: 522,
      y: 470,
      info: "Fars, incorporated in the early expansion",
    },
  ];
  const routes = [
    ["erz", "sharur"],
    ["sharur", "ard"],
    ["ard", "shirvan"],
    ["shirvan", "baku"],
    ["sharur", "tabriz"],
    ["tabriz", "chaldiran"],
    ["tabriz", "qazvin"],
    ["qazvin", "isfahan"],
    ["isfahan", "baghdad"],
    ["isfahan", "shiraz"],
    ["qazvin", "marv"],
    ["marv", "herat"],
  ];
  const city = (id) => cities.find((x) => x.id === id);
  let tab = "Army",
    district = 0;
  function mapSvg() {
    const pos = [
      [59, 106],
      [235, 246],
      [163, 69],
      [224, 135],
      [136, 177],
      [172, 291],
      [72, 254],
      [113, 417],
      [412, 410],
      [308, 326],
      [778, 152],
      [738, 344],
      [516, 483],
    ];
    cities.forEach((v, i) => ([v.x, v.y] = pos[i]));
    let goal = state.chapter < 4 ? E.current(state).city : null;
    return (
      `<svg viewBox="0 0 900 570" aria-label="Illustrated campaign routes">${routes.map(([a, b]) => `<path stroke="#63341d" stroke-dasharray="6 5" stroke-width="2.6" fill="none" d="M${city(a).x} ${city(a).y} L${city(b).x} ${city(b).y}"/>`).join("")}</svg>` +
      cities
        .map(
          (v) =>
            `<button data-city="${v.id}" class="pin ${v.id === goal ? "aim" : state.won.includes(v.id) || v.id === "ard" ? "owned" : ""} ${v.id === selectedCity ? "chosen" : ""}" style="left:${v.x / 9}%;top:${v.y / 5.7}%"><i>${v.id === goal ? "⚑" : "◆"}</i><span>${v.name}</span></button>`,
        )
        .join("")
    );
  }
  function renderCampaign() {
    const s = state,
      c = E.current(s),
      done = s.chapter >= 4;
    if (!selectedCity) selectedCity = c.city;
    const sel = city(selectedCity);
    const roster = c.base.concat(
      s.recruits,
      s.treaty === "envoy" ? ["levy"] : [],
    );
    const options = {
      Army: [
        ["recruit", "Qızılbaş cavalry", 90, "Mounted retinue"],
        ["horsebow", "Mounted archers", 95, "Fast ranged formation"],
        ["foot", "Foot archers", 50, "Ranged support"],
        ["levy", "Local retainers", 60, "Foot formation"],
        ["train", "Muster & drill", 65, "+10% strength • up to 25%"],
      ],
      Realm: [
        ["bazaar", "Build a bazaar", 70, "+50 gold per victory"],
        ["pasture", "Secure pastures", 55, "+18 supply now & per victory"],
        ["tax", "Collect an extra levy", 0, "+105 gold • −15 loyalty"],
        ["market", "Buy provisions", 45, "+20 supply"],
        ["rest", "Rest in camp", 35, "+12 supply • +8 loyalty"],
      ],
      Court: [
        ["silk", "Merchant pact", 55, "+40 gold per victory"],
        [
          "envoy",
          "Alliance with local nobles",
          65,
          "+15 loyalty • permanent foot reserve",
        ],
        ["council", "Tribal council", 55, "+17 loyalty"],
      ],
    };
    app.innerHTML = `<div class="shell"><div class="topline"><div><div class="eyebrow">Chapter ${Math.min(4, s.chapter + 1)} of 4　◆　${c.year}</div><h1 class="title">${done ? "The chronicle is complete" : c.title}</h1></div><div class="stats">${[
      ["Treasury", s.gold + " ✧"],
      ["Supply", s.supply + "%"],
      ["Loyalty", s.loyalty + "%"],
      ["Revenue", "+" + E.income(s)],
    ]
      .map(([a, b]) => `<div class="stat"><span>${a}</span><b>${b}</b></div>`)
      .join("")}</div></div>
 <div class="grid"><section class="panel"><div class="atlas">${mapSvg()}</div><div class="place"><b>${sel.name}</b>　${sel.info}</div></section>
 <section class="panel council"><div class="panel-head"><b>War council</b><span class="tag">${3 - s.turns} orders left</span></div>
 ${
   done
     ? '<button id="sandbox">Replay battles</button>'
     : `<div class="side"><div class="eyebrow">Rival • ${c.foe}</div><p>${c.mission}</p>
 <button class="primary march" id="battleStart">Enter battlefield　→</button>
 <div class="tabs">${Object.keys(options)
   .map(
     (k) =>
       `<button data-tab="${k}" class="${tab === k ? "active" : ""}">${k}</button>`,
   )
   .join("")}</div>
 <div class="muted">${
   tab === "Army"
     ? roster.length + " formations • +" + s.readiness + "% strength"
     : tab === "Realm"
       ? `<select aria-label="District" id="district">${E.districts
           .slice(0, s.chapter + 1)
           .map(
             (d, i) =>
               `<option value="${i}" ${district === i ? "selected" : ""}>${d} · ${s.estates?.[i] || "Unassigned"}</option>`,
           )
           .join("")}</select>`
       : s.treaty
         ? (s.treaty === "silk" ? "Merchant pact" : "Alliance with nobles") +
           " in force"
         : "Choose one lasting pact"
 }</div>
 <div class="actions">${options[tab].map(([a, n, cost, desc]) => `<button data-action="${a}" ${!E.action(s, a, district).ok ? "disabled" : ""}><strong>${cost} ✧</strong>${n}<small>${desc}</small></button>`).join("")}</div></div>`
 }
 </section></div>
 <div class="roster">${roster.map((u, i) => `<button data-info="${u}"><i>${E.TYPES[u].icon}</i>${E.TYPES[u].short}<small>${i >= c.base.length ? "Reserve" : E.TYPES[u].role}</small></button>`).join("")}</div>
 <div class="logs">${s.events
   .slice(0, 3)
   .map(
     (e) =>
       `<div class="log"><strong>${e.year} · CHRONICLE</strong>${escape(e.text)}</div>`,
   )
   .join("")}</div>
 <div class="bottom"><button id="slot">Save ${slot} • Switch to ${3 - slot}</button><button id="reset">New campaign</button><button id="chronicleBtn">Historical notes</button><a href="downloads/safavid-source.zip" download>Download source</a></div><p class="muted">Saved on this browser • Alternate campaign with illustrative routes, districts and strengths. Earn revenue after each victory.</p></div>`;
    document.querySelectorAll("[data-tab]").forEach(
      (b) =>
        (b.onclick = () => {
          tab = b.dataset.tab;
          renderCampaign();
        }),
    );
    document.querySelectorAll("[data-info]").forEach(
      (b) =>
        (b.onclick = () => {
          let t = E.TYPES[b.dataset.info];
          dialog(
            `<h2>${t.name}</h2><p>${t.desc}</p>Game strength ${t.hp} • Speed ${t.speed} • Morale ${t.morale}`,
          );
        }),
    );
    if ($("#district"))
      $("#district").onchange = (e) => {
        district = +e.target.value;
        renderCampaign();
      };
    document.querySelectorAll("[data-action]").forEach(
      (b) =>
        (b.onclick = () => {
          let r = E.action(state, b.dataset.action, district);
          if (r.ok) {
            state = r.state;
            save();
            renderCampaign();
            toast(state.events[0].text);
          } else toast(r.reason);
        }),
    );
    document.querySelectorAll("[data-city]").forEach((b) => {
      const f = () => {
        selectedCity = b.dataset.city;
        renderCampaign();
      };
      b.onclick = f;
      b.onkeydown = (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          f();
        }
      };
    });
    $("#chronicleBtn").onclick = () => show("codex");
    $("#slot").onclick = () => {
      try {
        localStorage.setItem("safavid-slot", String(3 - slot));
        location.reload();
      } catch {
        toast("Storage unavailable");
      }
    };
    $("#reset").onclick = () => {
      dialog(
        "<h2>Begin anew?</h2><p>Local campaign progress will be replaced. The historical standalone battles remain available.</p><button id='yesReset' class='primary'>Start a new campaign</button>",
      );
      $("#yesReset").onclick = () => {
        state = E.initial();
        selectedCity = null;
        district = 0;
        tab = "Army";
        save();
        modal.close();
        renderCampaign();
      };
    };
    if (done) $("#sandbox").onclick = () => show("scenarios");
    else $("#battleStart").onclick = () => startBattle(c, true);
  }
  function renderScenarios() {
    app.innerHTML = `<div class="shell"><div class="eyebrow">Historical field scenarios</div><h1 class="title">Four Campaigns. Four Crossroads.</h1><p class="muted">Play an independent battlefield without consuming the campaign treasury. Each has a different period opponent, representative roster and terrain.</p><div class="scenario-grid">${E.SCENARIOS.map((c) => `<article class="scenario"><span class="tag">${c.difficulty}</span><h2>${c.year} · ${c.title}</h2><div class="muted">${c.place} / ${c.foe}</div><p>${c.historical}</p><button class="primary" data-scenario="${c.id}">Play scenario</button></article>`).join("")}</div></div>`;
    document.querySelectorAll("[data-scenario]").forEach(
      (b) =>
        (b.onclick = () =>
          startBattle(
            E.SCENARIOS.find((x) => x.id === b.dataset.scenario),
            false,
          )),
    );
  }
  function renderCodex() {
    let hist = E.SCENARIOS.map(
      (c) =>
        `<article><div class="eyebrow">${c.year}</div><h3>${c.title}</h3><p>${c.historical}</p></article>`,
    ).join("");
    let units = Object.values(E.TYPES)
      .map(
        (t) =>
          `<article><div class="eyebrow">${t.role}</div><h3>${t.icon} ${t.name}</h3><p>${t.desc}</p></article>`,
      )
      .join("");
    app.innerHTML = `<div class="shell"><div class="eyebrow">The historian's desk</div><h1 class="title">Chronicle & Field Manual</h1><div class="banner">Historical grounding: Ismail's early army was predominantly a tribal confederation with mounted fighters. The game names tribal affiliations remembered in the sources (Rumlu, Ustaclu, Afshar, Qajar, Takkalu, Zulqadar and Varsaq); their assignments to individual field formations are illustrative, not claims about exact battlefield order. Later Shah Abbas standing corps are not included. The red-topped twelve-gored Haydari headgear is represented stylistically. No modern national borders, exact battle positions or force counts are claimed. The campaign's economic model, game stats, units and alternate outcomes are abstractions.</div><h2>The founding era</h2><div class="codex-grid">${hist}</div><h2>Army types</h2><div class="codex-grid">${units}</div><h2>Historical references</h2><p class="muted"><a href="https://www.iranicaonline.org/articles/army-iii/" target="_blank" rel="noopener">Encyclopaedia Iranica — Army, Safavid Period</a><br><a href="https://www.iranicaonline.org/articles/esmail-i-safawi/esmail-i-safawi-i-biography/" target="_blank" rel="noopener">Ismail I: Biography</a><br><a href="https://www.iranicaonline.org/articles/safavids/" target="_blank" rel="noopener">Safavid Dynasty</a><br><a href="https://www.iranicaonline.org/articles/chronology-of-iranian-history-part-1/" target="_blank" rel="noopener">Chronology of Iranian History</a><br><a href="https://www.iranicaonline.org/articles/firearms-i-history/" target="_blank" rel="noopener">Firearms: History</a></p><button onclick="document.querySelector('[data-view=campaign]').click()">Back to the campaign</button></div>`;
  }
  function startBattle(sc, camp) {
    fromCampaign = camp;
    battle = E.createBattle(sc, camp ? state : null);
    camera = { zoom: 1, x: 450, y: 255 };
    show("battle");
  }
  function renderBattle() {
    let b = battle,
      sc = b.scenario;
    app.innerHTML = `<div class="shell"><div class="topline"><div><div class="eyebrow">${fromCampaign ? "Campaign" : "Standalone scenario"} · ${sc.year}</div><h1 class="title">${sc.title}</h1><div class="muted">Qızılbaş army vs ${sc.foe} · ${sc.place}</div></div><div class="battle-top"><button id="play" class="primary">Begin battle</button><button id="speed">1× speed</button><button id="all">Select all</button><button id="zoom">Field view</button>${true ? '<button id="pilot">3D battlefield</button>' : ""}<span id="clock" class="tag">00:00</span></div></div><div class="battle-grid"><div class="panel"><div class="panel-head"><b>Field Command</b><span id="fieldStatus">Deployment paused</span></div><div class="battle-canvas-wrap"><canvas id="field" width="900" height="510" aria-label="Interactive battle field"></canvas>${true ? '<div id="worldWrap" class="world-wrap" hidden><canvas id="world" aria-label="Interactive 3D battlefield"></canvas><div id="worldLabels" class="world-labels"></div><div class="camera-tools"><button id="orbitLeft" aria-label="Rotate camera left">↶</button><button id="orbitRight" aria-label="Rotate camera right">↷</button><button id="zoomIn3" aria-label="Zoom in">+</button><button id="zoomOut3" aria-label="Zoom out">−</button><button id="focus3">Follow unit</button><button id="reset3">Overview</button></div><div class="world-hint"> drag to orbit · tap to command</div></div>' : ""}</div><div class="unit-tray" id="tray"></div></div><section class="panel battle-side"><div class="eyebrow" id="battleHeading">Formation command</div><canvas id="mini" width="270" height="115" aria-label="Order movement on minimap"></canvas><div id="goal"></div><h3 id="selectedTitle">Qızılbaş cavalry</h3><p id="selectedInfo" class="muted"></p><div class="command"><button data-order="advance">Advance</button><button data-order="hold">Hold</button><button data-order="rally">Rally</button><button data-order="withdraw">Withdraw</button></div><p class="muted">Tap a friendly formation to select; tap terrain to move or enemy to set its target. Shift-click adds units on desktop.</p><div class="banner" id="battleBrief">${fromCampaign ? "Campaign effects: " + state.supply + "% supply, " + state.loyalty + "% loyalty, +" + state.readiness + "% training strength." : "Independent scenario. Standard formation strength."}</div><h3>Field strength</h3><small>Safavid <b id="fstr"></b></small><div class="bar-meter"><i id="fbar"></i></div><small>${sc.foe} <b id="estr"></b></small><div class="bar-meter enemy"><i id="ebar"></i></div><div id="battleLog" class="muted">No formations dispersed yet.</div></section></div><p class="muted">Game field: earth tones show terrain; red banners represent your army, muted green for opponents. Displayed strength is a game value, not a headcount.</p></div>`;
    $("#mini").onclick = (e) => {
      let r = e.target.getBoundingClientRect();
      formationClick(
        b,
        null,
        {
          x: (900 * (e.clientX - r.left)) / r.width,
          y: (510 * (e.clientY - r.top)) / r.height,
        },
        false,
      );
    };
    $("#play").onclick = () => {
      if (b.finished) return;
      b.paused = !b.paused;
      updateBattleUI();
    };
    $("#speed").onclick = () => {
      b.speed = b.speed === 1 ? 2 : b.speed === 2 ? 4 : 1;
      $("#speed").textContent = b.speed + "× speed";
    };
    $("#zoom").onclick = () => {
      camera.zoom = camera.zoom === 1 ? 1.7 : 1;
      $("#zoom").textContent = camera.zoom === 1 ? "Field view" : "Close view";
      updateBattleUI();
    };
    $("#all").onclick = () => {
      b.selected = b.units
        .filter((u) => u.side === 0 && E.active(u))
        .map((u) => u.id);
      updateBattleUI();
    };
    document.querySelectorAll("[data-order]").forEach(
      (el) =>
        (el.onclick = () => {
          E.order(b, b.selected, el.dataset.order);
          updateBattleUI();
        }),
    );
    {
      init3d(b);
    }
    let field = $("#field");
    field.addEventListener("pointerdown", (e) => {
      const r = field.getBoundingClientRect(),
        p = {
          x:
            (((e.clientX - r.left) / r.width) * 900 - 450) / camera.zoom +
            camera.x,
          y:
            (((e.clientY - r.top) / r.height) * 510 - 255) / camera.zoom +
            camera.y,
        };
      let near = b.units
        .filter(E.active)
        .reduce(
          (best, u) =>
            Math.hypot(u.x - p.x, u.y - p.y) <
            (best ? Math.hypot(best.x - p.x, best.y - p.y) : 38)
              ? u
              : best,
          null,
        );
      if (near && near.side === 0) {
        if (e.shiftKey) {
          b.selected = b.selected.includes(near.id)
            ? b.selected.filter((x) => x !== near.id)
            : b.selected.concat(near.id);
        } else b.selected = [near.id];
      } else if (near) {
        E.order(b, b.selected, "advance", null, near.id);
      } else {
        let chosen = b.units.filter((u) => b.selected.includes(u.id));
        chosen.forEach((u, i) =>
          E.order(b, [u.id], "move", {
            x:
              p.x +
              (chosen.length > 1 ? (i - (chosen.length - 1) / 2) * 11 : 0),
            y: p.y + (chosen.length > 1 ? Math.floor(i / 3) * 28 : 0),
          }),
        );
      }
      updateBattleUI();
    });
    lastFrame = performance.now();
    uiTime = 0;
    updateBattleUI();
    frameId = requestAnimationFrame(loop);
  }

  function formationClick(b, near, p, shift) {
    if (near && near.side === 0) {
      b.selected = shift
        ? b.selected.includes(near.id)
          ? b.selected.filter((x) => x !== near.id)
          : b.selected.concat(near.id)
        : [near.id];
    } else if (near) {
      E.order(b, b.selected, "advance", null, near.id);
    } else if (p) {
      let chosen = b.units.filter((u) => b.selected.includes(u.id));
      chosen.forEach((u, i) =>
        E.order(b, [u.id], "move", {
          x: p.x + (chosen.length > 1 ? (i - (chosen.length - 1) / 2) * 11 : 0),
          y: p.y + (chosen.length > 1 ? Math.floor(i / 3) * 28 : 0),
        }),
      );
    }
    updateBattleUI();
  }
  function set3d(on) {
    mode3d = !!(on && renderer3d);
    $("#field").hidden = mode3d;
    $("#worldWrap").hidden = !mode3d;
    $("#pilot").textContent = mode3d ? "Switch to 2D" : "Switch to 3D";
    $("#zoom").hidden = mode3d;
    $("#fieldStatus").dataset.renderer = mode3d ? "3D" : "2D";
    if (mode3d) renderer3d.draw();
  }
  function init3d(b) {
    try {
      renderer3d = new Battle3D(
        $("#world"),
        $("#worldLabels"),
        b,
        (u, p, shift) => formationClick(b, u, p, shift),
      );
      $("#pilot").onclick = () => set3d(!mode3d);
      $("#orbitLeft").onclick = () => renderer3d.orbit(-1);
      $("#orbitRight").onclick = () => renderer3d.orbit(1);
      $("#zoomIn3").onclick = () => renderer3d.zoom(0.78);
      $("#zoomOut3").onclick = () => renderer3d.zoom(1.28);
      $("#focus3").onclick = () => renderer3d.focus();
      $("#reset3").onclick = () => renderer3d.overview();
      $("#world").addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        if (view === "battle" && mode3d) {
          set3d(false);
          $("#pilot").disabled = true;
          toast("3D context lost. Continue in 2D.");
        }
      });
      set3d(true);
    } catch (e) {
      renderer3d = null;
      mode3d = false;
      $("#worldWrap").hidden = true;
      $("#field").hidden = false;
      $("#pilot").disabled = true;
      $("#pilot").textContent = "3D unavailable";
      console.warn(e);
    }
  }
  function loop(t) {
    if (view !== "battle" || !battle) return;
    let dt = Math.max(0, Math.min(0.35, (t - lastFrame) / 1000)),
      steps = Math.max(1, Math.ceil(dt / 0.06));
    lastFrame = t;
    for (let i = 0; i < battle.speed * steps; i++) E.tick(battle, dt / steps);
    if (mode3d && renderer3d) {
      try {
        renderer3d.draw();
      } catch (e) {
        set3d(false);
        toast("3D unavailable; switched to 2D.");
      }
    } else drawField();
    if (t - uiTime > 180) {
      updateBattleUI();
      uiTime = t;
    }
    if (battle.finished) {
      updateBattleUI();
      finish();
      return;
    }
    frameId = requestAnimationFrame(loop);
  }
  function updateBattleUI() {
    if (!battle || view !== "battle") return;
    let b = battle;
    const [gx, gy, limit, label] = E.goals[b.scenario.id],
      m = $("#mini").getContext("2d");
    m.clearRect(0, 0, 270, 115);
    m.strokeStyle = "#ffdc76";
    m.beginPath();
    m.ellipse(gx * 0.3, gy * 0.225, 22, 17, 0, 0, 7);
    m.stroke();
    for (const u of b.units.filter(E.active)) {
      m.fillStyle = u.side
        ? "#61e1ce"
        : b.selected.includes(u.id)
          ? "#fff"
          : "#ff674c";
      m.fillRect(u.x * 0.3 - 3, u.y * 0.225 - 3, 7, 7);
      if (u.dest) {
        m.fillRect(u.dest.x * 0.3, u.dest.y * 0.225, 3, 3);
      }
    }
    $("#goal").textContent =
      label +
      " • Hold alone " +
      limit +
      "s or rout rivals. You " +
      Math.floor(b.control?.[0] || 0) +
      "s / Rival " +
      Math.floor(b.control?.[1] || 0) +
      "s";
    $("canvas").style.cursor = "crosshair";
    $("#play").textContent = b.finished
      ? "Finished"
      : b.paused
        ? b.time
          ? "Resume"
          : "Begin battle"
        : "Pause";
    $("#play").disabled = b.finished;
    $("#fieldStatus").textContent =
      (mode3d ? (renderer3d?.backend || "3D") + " · " : "") +
      (b.finished
        ? "Finished"
        : b.paused
          ? "Deployment / paused"
          : "Battle in progress");
    $("#clock").textContent =
      String(Math.floor(b.time / 60)).padStart(2, "0") +
      ":" +
      String(Math.floor(b.time % 60)).padStart(2, "0");
    let f = b.units.filter((u) => u.side === 0),
      e = b.units.filter((u) => u.side === 1);
    let strength = (a) =>
      Math.round(
        (a.reduce((n, u) => n + (E.active(u) ? u.hp : 0), 0) /
          a.reduce((n, u) => n + u.maxHp, 0)) *
          100,
      );
    $("#fstr").textContent = strength(f) + "%";
    $("#estr").textContent = strength(e) + "%";
    $("#fbar").style.width = strength(f) + "%";
    $("#ebar").style.width = strength(e) + "%";
    let sel = f.filter((u) => b.selected.includes(u.id) && E.active(u));
    $("#selectedTitle").textContent =
      sel.length === 1
        ? sel[0].tribe
          ? sel[0].tribe + " Qızılbaş"
          : E.TYPES[sel[0].type].name
        : sel.length
          ? sel.length + " formations"
          : "Select a formation";
    $("#selectedInfo").textContent =
      sel.length === 1
        ? "Morale " +
          Math.round(sel[0].morale) +
          "% · fatigue " +
          Math.round(sel[0].fatigue) +
          "% · " +
          sel[0].mode
        : sel.length
          ? "Group order • " + sel[0].mode
          : "Tap a red formation or its card.";
    document
      .querySelectorAll("[data-order]")
      .forEach((x) => (x.disabled = !sel.length || b.finished));
    $("#battleLog").textContent =
      b.events
        .slice(0, 2)
        .map((e) => e.text)
        .join(" ") || "No formations dispersed yet.";
    let tray = $("#tray");
    if (!tray.children.length) {
      tray.innerHTML = f
        .map((u) => {
          let t = E.TYPES[u.type];
          return `<button class="unit ${b.selected.includes(u.id) ? "active" : ""} ${E.active(u) ? "" : "out"}" data-unit="${u.id}" ${E.active(u) ? "" : "disabled"}><b>${t.icon}${Number(u.id.slice(1)) + 1} ${u.tribe || t.short}</b><small>${u.routed ? "Dispersed" : u.mode + " · " + Math.round(u.morale) + "% morale"}</small><div class="meter"><span style="width:${(u.hp / u.maxHp) * 100}%"></span></div><div class="meter morale"><span style="width:${u.morale}%"></span></div></button>`;
        })
        .join("");
      tray.querySelectorAll("[data-unit]").forEach(
        (x) =>
          (x.onclick = (ev) => {
            let u = x.dataset.unit;
            b.selected = ev.shiftKey
              ? b.selected.includes(u)
                ? b.selected.filter((i) => i !== u)
                : b.selected.concat(u)
              : [u];
            updateBattleUI();
          }),
      );
    } else {
      f.forEach((u) => {
        let card = tray.querySelector('[data-unit="' + u.id + '"]');
        if (!card) return;
        card.classList.toggle("active", b.selected.includes(u.id));
        card.classList.toggle("out", !E.active(u));
        card.disabled = !E.active(u);
        card.querySelector("small").textContent = u.routed
          ? "Dispersed"
          : u.mode + " · " + Math.round(u.morale) + "% morale";
        let bars = card.querySelectorAll(".meter span");
        bars[0].style.width = (u.hp / u.maxHp) * 100 + "%";
        bars[1].style.width = u.morale + "%";
      });
    }
  }
  document.addEventListener("keydown", (ev) => {
    if (
      view !== "battle" ||
      !battle ||
      ev.target.tagName === "BUTTON" ||
      modal.open
    )
      return;
    if (ev.code === "Space") {
      ev.preventDefault();
      battle.paused = !battle.paused;
      updateBattleUI();
    }
    if (ev.key === "a") {
      battle.selected = battle.units
        .filter((u) => u.side === 0 && E.active(u))
        .map((u) => u.id);
      updateBattleUI();
    }
  });
  const palette = {
    grass: ["#8f9670", "#65764f"],
    dry: ["#a7996c", "#87754b"],
    desert: ["#bb9d6a", "#9b7e4d"],
    highland: ["#8e967c", "#667759"],
  };
  function drawField() {
    let b = battle,
      canvas = $("#field");
    if (!canvas) return;
    let ctx = canvas.getContext("2d"),
      sc = b.scenario,
      w = 900,
      h = 510;
    let s = b.units.filter((u) => b.selected.includes(u.id) && E.active(u));
    if (camera.zoom > 1 && s.length) {
      camera.x = E.clamp(
        s.reduce((n, u) => n + u.x, 0) / s.length,
        450 / camera.zoom,
        900 - 450 / camera.zoom,
      );
      camera.y = E.clamp(
        s.reduce((n, u) => n + u.y, 0) / s.length,
        255 / camera.zoom,
        510 - 255 / camera.zoom,
      );
    } else {
      camera.x = 450;
      camera.y = 255;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, 900, 510);
    ctx.translate(450, 255);
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(-camera.x, -camera.y);
    let p = palette[sc.setting],
      g = ctx.createLinearGradient(0, 0, 900, 510);
    g.addColorStop(0, p[0]);
    g.addColorStop(1, p[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Terrain texture: deterministic so it doesn't flicker.
    for (let i = 0; i < 360; i++) {
      let x = (i * 91.173) % 900,
        y = (i * 37.291) % 510;
      ctx.strokeStyle = i % 3 === 0 ? "#f0dcb147" : "#3d513450";
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 4 + (i % 6), y - 2);
      ctx.stroke();
    }
    ctx.strokeStyle = "#1e302a55";
    ctx.lineWidth = 1;
    ctx.strokeRect(14, 14, 872, 482);
    ctx.fillStyle = "#18291e66";
    ctx.fillRect(14, 14, 160, 482);
    ctx.fillStyle = "#32453138";
    ctx.fillRect(726, 14, 160, 482);
    for (let q of sc.terrain) {
      if (q.type === "hill") {
        for (let i = 4; i >= 0; i--) {
          ctx.beginPath();
          ctx.ellipse(
            q.x,
            q.y,
            q.r * (1 - i * 0.13),
            q.r * 0.64 * (1 - i * 0.13),
            -0.12,
            0,
            Math.PI * 2,
          );
          ctx.fillStyle = i % 2 ? "#677b5053" : "#c5b78444";
          ctx.fill();
          ctx.strokeStyle = "#675e3d66";
          ctx.stroke();
        }
        ctx.fillStyle = "#302f20b0";
        ctx.font = "11px sans-serif";
        ctx.fillText("High ground", q.x - 30, q.y + 8);
      } else {
        ctx.beginPath();
        ctx.ellipse(q.x, q.y, q.r, q.r * 0.75, 0, 0, 6.28);
        ctx.fillStyle = "#39584072";
        ctx.fill();
        for (let k = 0; k < 20; k++) {
          let a = k * 2.4,
            r = q.r * Math.sqrt(k / 20) * 0.9,
            x = q.x + Math.cos(a) * r,
            y = q.y + Math.sin(a) * r * 0.66;
          ctx.fillStyle = "#4a4631";
          ctx.fillRect(x - 1, y, 3, 10);
          ctx.fillStyle = k % 2 ? "#365842" : "#4b6741";
          ctx.beginPath();
          ctx.ellipse(x, y - 2, 7, 11, 0.3, 0, 6.28);
          ctx.fill();
        }
        ctx.fillStyle = "#e5dcb1";
        ctx.fillText("Wooded area", q.x - 30, q.y + q.r * 0.62);
      }
    }
    ctx.fillStyle = "#ebdcb149";
    ctx.font = "bold 12px Georgia";
    ctx.fillText("SAFAVID FIELD", 21, 32);
    ctx.fillText(sc.foe.toUpperCase(), 730, 32);
    const [gx, gy] = E.goals[sc.id];
    ctx.strokeStyle = "#ffdc76";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(gx, gy, 75, 0, Math.PI * 2);
    ctx.stroke();
    // Commands and brief abstract engagement traces
    for (let u of b.units) {
      if (!E.active(u)) continue;
      let selected = b.selected.includes(u.id) && !u.side;
      if (selected && u.dest) {
        ctx.strokeStyle = "#f5deb1a0";
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(u.x, u.y);
        ctx.lineTo(u.dest.x, u.dest.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(u.dest.x, u.dest.y, 5, 0, 6.28);
        ctx.stroke();
      }
      if (u.lastHit && u.lastHit.until > b.time) {
        ctx.strokeStyle =
          E.TYPES[u.type].range > 100 ? "#fff0bb90" : "#e3c9a06a";
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(u.x, u.y);
        ctx.lineTo(u.lastHit.x, u.lastHit.y);
        ctx.stroke();
      }
    }
    let sorted = [...b.units].sort((a, c) => a.y - c.y);
    for (let u of sorted) {
      if (u.hp <= 0) continue;
      let t = E.TYPES[u.type],
        sel = b.selected.includes(u.id) && u.side === 0,
        base = u.side ? "#455c4c" : "#903a31",
        trim = u.side ? "#dadebd" : "#f3cd8d",
        n = Math.max(1, Math.ceil((u.hp / u.maxHp) * 15));
      ctx.save();
      if (u.routed) ctx.globalAlpha = 0.3;
      ctx.translate(u.x, u.y);
      ctx.fillStyle = sel ? "#f7e1a146" : "#1d201526";
      ctx.beginPath();
      ctx.ellipse(0, 6, 29, 19, 0, 0, 6.28);
      ctx.fill();
      if (sel) {
        ctx.strokeStyle = "#ffeb9c";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.save();
      ctx.rotate(u.angle);
      if (t.kind === "artillery") {
        ctx.fillStyle = "#5c4631";
        ctx.fillRect(-15, -7, 27, 14);
        ctx.fillStyle = "#282c24";
        ctx.fillRect(-4, -3, 24, 6);
        ctx.fillStyle = "#2a241e";
        for (let y of [-9, 9]) {
          ctx.beginPath();
          ctx.arc(-6, y, 5, 0, 6.28);
          ctx.fill();
        }
        ctx.fillStyle = trim;
        ctx.fillRect(-13, -2, 5, 5);
      } else {
        let cols = t.kind === "cavalry" ? 5 : 5,
          step = t.kind === "cavalry" ? 8 : 7;
        for (let i = 0; i < n; i++) {
          let row = Math.floor(i / cols),
            col = i % cols,
            x = (col - 2) * step,
            y = (row - 1) * 9.5;
          ctx.fillStyle = "#252a216b";
          ctx.beginPath();
          ctx.ellipse(x + 2, y + 3, 6, 3.2, 0.22, 0, 6.28);
          ctx.fill();
          if (t.kind === "cavalry") {
            ctx.fillStyle = i % 2 ? "#94704e" : "#654b37";
            ctx.beginPath();
            ctx.ellipse(x, y, 5.3, 3.1, 0, 0, 6.28);
            ctx.fill();
            let gait =
              u.mode === "advance" || u.mode === "move"
                ? Math.sin(b.time * 9 + i) * 1.4
                : 0;
            ctx.strokeStyle = "#4a382b";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(x - 3, y + 1);
            ctx.lineTo(x - 4 + gait, y + 4);
            ctx.moveTo(x + 3, y + 1);
            ctx.lineTo(x + 4 - gait, y + 4);
            ctx.stroke();
            ctx.fillStyle = "#493828";
            ctx.beginPath();
            ctx.ellipse(x + 4, y - 1, 3, 1.5, -0.4, 0, 6.28);
            ctx.fill();
            ctx.fillStyle = "#dfcaa145";
            ctx.fillRect(x - 3, y - 2, 5, 2);
            ctx.fillStyle = base;
            ctx.fillRect(x - 2, y - 5, 4, 5);
            ctx.fillStyle = trim;
            ctx.fillRect(x - 2, y - 5, 1, 4);
          } else {
            ctx.fillStyle = base;
            ctx.fillRect(x - 2, y - 5, 4.5, 6);
            ctx.fillStyle = "#333228";
            ctx.fillRect(x - 2, y + 1, 4, 2);
          }
          ctx.fillStyle = trim;
          ctx.beginPath();
          ctx.arc(x, y - 5.5, 1.7, 0, 6.28);
          ctx.fill();
          if (!u.side) {
            ctx.fillStyle = "#b83e30";
            ctx.fillRect(x - 0.8, y - 9, 1.6, 4);
          }
        }
      }
      ctx.restore();
      ctx.strokeStyle = "#e9d9a9";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-23, 5);
      ctx.lineTo(-23, -25);
      ctx.stroke();
      ctx.fillStyle = base;
      ctx.beginPath();
      ctx.moveTo(-23, -25);
      ctx.lineTo(-3, -21);
      ctx.lineTo(-23, -16);
      ctx.fill();
      ctx.strokeStyle = trim;
      ctx.stroke();
      ctx.fillStyle = "#17231fce";
      ctx.fillRect(-23, 19, 46, 6);
      ctx.fillStyle = base;
      ctx.fillRect(-23, 19, (46 * u.hp) / u.maxHp, 6);
      ctx.fillStyle = "#d6bb74";
      ctx.fillRect(-23, 26, (46 * u.morale) / 100, 2.5);
      ctx.font = "bold 11px system-ui";
      ctx.textAlign = "center";
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#18241c";
      ctx.fillStyle = sel ? "#fff0b3" : "#f4e7ce";
      ctx.strokeText(u.tribe || t.short, 0, -31);
      ctx.fillText(u.tribe || t.short, 0, -31);
      ctx.restore();
    }
  }
  function finish() {
    let b = battle;
    if (!b || b.reported) return;
    b.reported = true;
    let r = b.result;
    if (fromCampaign) {
      state = E.resolve(state, b);
      selectedCity = E.current(state).city;
      save();
    }
    dialog(
      `<div class="eyebrow">Battle debrief · ${b.scenario.year}</div><h2>${r.win ? "Victory on the field" : "Defeat on the field"}</h2><p><b>${r.reason}.</b> You retained ${r.friendly}% of your starting field strength; the opposing army retained ${r.enemy}%. Simulation time: ${r.time} seconds.</p><div class="banner">${b.scenario.historical}</div><p>${fromCampaign ? (r.win ? "Campaign consequences: treasury replenished from the next chapter's game allocation, supply and loyalty adjusted according to the result." : "Campaign consequences: recover and revise your preparations. You have not lost the saved campaign.") : "This independent battle did not change your campaign."}</p><button id="continue" class="primary">${fromCampaign ? "Return to the campaign" : "Choose another battle"}</button>`,
    );
    $("#continue").onclick = () => {
      modal.close();
      battle = null;
      show(fromCampaign ? "campaign" : "scenarios");
    };
  }
  show("campaign");
  window.__safavid = { getState: () => state, getBattle: () => battle };
})();
