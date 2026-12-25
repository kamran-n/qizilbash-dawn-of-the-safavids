const assert = require("node:assert/strict"),
  E = require("./dist/engine.js");
function simulate(sc, state, mode = "advance") {
  let b = E.createBattle(sc, state);
  b.paused = false;
  E.order(
    b,
    b.units.filter((u) => !u.side).map((u) => u.id),
    mode,
  );
  for (let i = 0; i < 1810 && !b.finished; i++) E.tick(b, 0.1);
  assert(b.finished);
  return b;
}
let s = E.initial();
assert.equal(s.chapter, 0);
assert(E.action(s, "market").state.supply > s.supply);
assert(E.action(s, "council").state.loyalty > s.loyalty);
assert.equal(E.action({ ...s, gold: 0 }, "market").ok, false);
let prepared = s;
for (const a of ["recruit", "recruit", "train"])
  prepared = E.action(prepared, a).state;
assert.equal(prepared.turns, 3);
assert.equal(E.action(prepared, "market").ok, false);
assert.equal(
  E.createBattle(E.SCENARIOS[0], prepared).units.filter((u) => !u.side).length,
  6,
);
let first = simulate(E.SCENARIOS[0], s);
assert(first.result.win);
let improved = simulate(E.SCENARIOS[0], prepared);
assert(improved.result.win && improved.result.friendly > first.result.friendly);
assert.equal(E.resolve(s, first).chapter, 1);
for (let i = 0; i < 3; i++) {
  let b = simulate(E.SCENARIOS[i], null);
  assert(b.result.win);
  console.log(E.SCENARIOS[i].id, b.result);
}
let loss = simulate(E.SCENARIOS[3], null);
assert(!loss.result.win);
let win = simulate(E.SCENARIOS[3], prepared);
assert(win.result.win);
console.log(
  "Chaldiran without preparation:",
  loss.result,
  "with preparation:",
  win.result,
);
let camp = E.initial();
for (let i = 0; i < 4; i++) {
  if (i === 3) {
    for (const a of ["recruit", "recruit", "train"]) {
      let r = E.action(camp, a);
      assert(r.ok);
      camp = r.state;
    }
  }
  let b = simulate(E.SCENARIOS[i], camp);
  assert(b.result.win);
  camp = E.resolve(camp, b);
}
assert.equal(camp.chapter, 4);
assert.equal(camp.won.length, 4);
assert(camp.events.some((e) => e.text.includes("Tabriz")));
let b = E.createBattle(E.SCENARIOS[0]);
let u = b.units[0];
let x = u.x;
E.order(b, [u.id], "move", { x: x + 100, y: u.y });
E.tick(b, 1);
assert.equal(u.x, x);
b.paused = false;
E.tick(b, 1);
assert(u.x > x);
E.order(b, [u.id], "rally");
let fatigue = u.fatigue;
E.tick(b, 1);
assert(u.fatigue <= fatigue);
console.log("All engine checks passed.");
const old = JSON.parse(JSON.stringify(E.initial()));
let realm = E.action(old, "bazaar", 0).state;
assert.equal(E.action(realm, "tax", 0).ok, false);
assert.equal(E.action(realm, "tax", 1).ok, false);
realm = E.action(realm, "silk").state;
assert.equal(E.income(realm), 90);
assert(!E.action(realm, "envoy").ok);
let earned = E.resolve(realm, simulate(E.SCENARIOS[0], realm));
assert.equal(earned.gold, realm.gold + 150 + 90);
assert.equal(
  E.action(earned, "pasture", 1).state.supply,
  Math.min(100, earned.supply + 18),
);
let pact = E.action(old, "envoy").state;
assert.equal(
  E.createBattle(E.current(pact), pact).units.filter((u) => !u.side).length,
  5,
);
assert.equal(E.action(old, "horsebow").state.recruits[0], "horsebow");
assert.equal(old.gold, 340);
for (let sc of E.SCENARIOS) {
  let battle = E.createBattle(sc);
  battle.paused = false;
  let [x, y, limit] = E.goals[sc.id];
  Object.assign(battle.units[0], { x, y });
  battle.control = [limit - 0.02, 0];
  E.tick(battle, 0.05);
  assert(battle.result.win);
  assert.equal(battle.result.reason, "Objective secured");
}
console.log(
  "Trade, administration, diplomacy, save compatibility and four objectives passed.",
);
