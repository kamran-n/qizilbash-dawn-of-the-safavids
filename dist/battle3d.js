// Original miniature repeated meshes. World units match the simulation plane.
class Battle3D {
  constructor(canvas, labels, b, order) {
    const T = THREE,
      V = T.Vector3,
      scene = new T.Scene(),
      cam = new T.PerspectiveCamera(47, 1, 1, 4500);
    let gl =
      canvas.getContext("webgl2", { alpha: true, antialias: true }) ||
      canvas.getContext("webgl", { alpha: true, antialias: true });
    const gpu = gl
      ? new T.WebGLRenderer({
          canvas,
          context: gl,
          alpha: true,
          antialias: true,
        })
      : null;
    const cpu = !gpu && canvas.getContext("2d");
    this.backend = gpu ? "WebGL" : "Canvas 3D";
    const sky = 0xf6ddb1;
    gpu?.setClearColor(0, 0);
    scene.fog = new T.FogExp2(sky, 0.00041);
    const light = new T.DirectionalLight(0xffedd0, 2.1);
    light.position.set(-3, 5, 2);
    scene.add(light, new T.HemisphereLight(0xfff8ea, 0xc99375, 1.8));
    const material = new T.MeshLambertMaterial({
      vertexColors: true,
      flatShading: true,
      side: T.DoubleSide,
    });
    let verts = [],
      cols = [],
      seed = 124;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const box = new T.BoxGeometry().toNonIndexed(),
      cone = new T.ConeGeometry(0.5, 1, 6).toNonIndexed(),
      ball = new T.IcosahedronGeometry(0.5);
    function shape(g, x, y, z, w, h, d, color, tilt = 0) {
      const a = g.attributes.position.array,
        c = new T.Color(color),
        sn = Math.sin(tilt),
        cs = Math.cos(tilt);
      for (let i = 0; i < a.length; i += 3) {
        let X = a[i] * w,
          Y = a[i + 1] * h;
        verts.push(x + X * cs - Y * sn, y + X * sn + Y * cs, z + a[i + 2] * d);
        cols.push(c.r, c.g, c.b);
      }
    }
    function bake() {
      let geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
      geo.setAttribute("color", new T.Float32BufferAttribute(cols, 3));
      geo.computeVertexNormals();
      let m = new T.Mesh(geo, material);
      scene.add(m);
      verts = [];
      cols = [];
      return m;
    }
    const sc = b.scenario,
      ground = {
        grass: 0x999a53,
        desert: 0xd4a669,
        dry: 0xb4a464,
        highland: 0x88956e,
      }[sc.setting];
    // Flat projected play plane. Relief is shaded into the texture.
    const height = () => 0;
    // Project a seeded, continuous ground texture through the same perspective
    // camera in both backends. Cache stationary views during the simulation.
    const layer = (w, h) => {
      let c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      return c;
    };
    const backdrop = layer(1, 1),
      base = layer(1, 1),
      paint = backdrop.getContext("2d"),
      ctx = base.getContext("2d");
    canvas.before(backdrop);
    backdrop.style.pointerEvents = "none";
    const size = 1536,
      tex = layer(size, size),
      brush = tex.getContext("2d");
    brush.fillStyle = "#" + ground.toString(16);
    brush.fillRect(0, 0, size, size);
    const dry = sc.setting === "desert";
    for (let n of [12, 30, 82, 192, 480, 1536]) {
      const stamp = layer(n, n),
        s = stamp.getContext("2d"),
        pixels = s.createImageData(n, n);
      for (let i = 0; i < pixels.data.length; i += 4) {
        const v = rand(),
          a = n < 100 ? (dry ? [149, 98, 55] : [39, 79, 58]) : [25, 25, 19],
          d = n < 100 ? [246, 202, 124] : [255, 252, 190];
        for (let j = 0; j < 3; j++)
          pixels.data[i + j] = a[j] + (d[j] - a[j]) * v;
        pixels.data[i + 3] = 255;
      }
      s.putImageData(pixels, 0, 0);
      brush.globalAlpha = n < 100 ? 0.4 : n === 1536 ? 0.14 : 0.1;
      brush.drawImage(stamp, 0, 0, size, size);
    }
    brush.globalAlpha = 1;
    for (let t of sc.terrain) {
      const x = t.x + 318,
        z = t.y + 513;
      const g = brush.createRadialGradient(x - 14, z + 12, 0, x, z, t.r * 1.4);
      g.addColorStop(0, t.type === "hill" ? "#fff1b480" : "#183e27aa");
      g.addColorStop(0.66, t.type === "hill" ? "#91683644" : "#35502f66");
      g.addColorStop(1, "transparent");
      brush.fillStyle = g;
      brush.fillRect(x - 150, z - 150, 300, 300);
    }
    for (let i = 0; i < 28000; i++) {
      brush.fillStyle = i % 2 ? "#ffefa84d" : "#3b341d38";
      brush.fillRect(rand() * size, rand() * size, rand() * 4 + 1, 1);
    }
    const pixels = brush.getImageData(0, 0, size, size).data;
    const woods = [];
    function tree(index) {
      let c = layer(104, 148),
        p = c.getContext("2d"),
        slim = index % 3 === 0;
      p.fillStyle = "#58412b";
      p.fillRect(49, 66, 6, 80);
      for (let i = 0; i < 190; i++) {
        let a = rand() * 6.28,
          r = Math.sqrt(rand()),
          x = Math.cos(a) * r * (slim ? 15 : 39),
          y = Math.sin(a) * r * (slim ? 56 : 38);
        p.fillStyle = (
          dry
            ? ["#50462a", "#776930", "#99924a", "#c0af63"]
            : ["#193932", "#2a513d", "#53703f", "#91a35b"]
        )[Math.max(0, Math.min(3, Math.floor(1.45 - (x + y) / 29 + rand())))];
        p.beginPath();
        p.arc(52 + x, 66 + y, 4 + rand() * 8, 0, 7);
        p.fill();
      }
      return c;
    }
    const trees = Array.from({ length: 9 }, (_, i) => tree(i));
    for (let i = 0; i < 90; i++) {
      let x = rand() * 1900 - 500,
        z = rand() * 1350 - 420;
      if (x > -45 && x < 945 && z > -35 && z < 545) continue;
      for (let j = 0; j < 7; j++)
        woods.push([x + rand() * 66, z + rand() * 45, 13 + rand() * 35, i % 9]);
    }
    for (let t of sc.terrain.filter((t) => t.type === "woods"))
      for (let i = 0; i < 28; i++) {
        let a = rand() * 6.28,
          r = Math.sqrt(rand()) * t.r;
        woods.push([
          t.x + Math.sin(a) * r,
          t.y + Math.cos(a) * r,
          10 + rand() * 21,
          i % 9,
        ]);
      }
    const [gx, gz] = Safavid.goals[sc.id];
    let cache = "";
    function landscape() {
      const w = width,
        h = heightPx,
        f = (h * 0.5) / Math.tan((cam.fov * Math.PI) / 360),
        cs = Math.cos(pitch),
        sn = Math.sin(pitch),
        cy = Math.cos(yaw),
        sy = Math.sin(yaw),
        C = cam.position;
      const point = (x, y, z) => {
        let a = x - C.x,
          d = z - C.z,
          l = a * sy + d * cy,
          depth = -cs * l - sn * (y - C.y);
        return [
          w / 2 + ((a * cy - d * sy) * f) / depth,
          h / 2 - (((y - C.y) * cs - l * sn) * f) / depth,
          f / depth,
          depth,
        ];
      };
      function shadow(p, x, z, size) {
        if (p[2] <= 0) return;
        let r = p[2] * size;
        x = p[0] + r * 0.34;
        z = p[1] + r * 0.09;
        ctx.fillStyle = "#25201449";
        ctx.beginPath();
        ctx.ellipse(x, z, r, r * (0.12 + 0.25 * sn), 0.15, 0, 7);
        ctx.fill();
      }
      let key = [w, h, C.x, C.y, C.z, yaw, pitch].join();
      if (cache !== key) {
        cache = key;
        base.width = backdrop.width = w;
        base.height = backdrop.height = h;
        let horizon = Math.max(
          0,
          h * 0.5 - f * Math.tan(pitch) + (f * C.y) / 2400,
        );
        let sky = ctx.createLinearGradient(0, 0, 0, Math.max(1, horizon));
        sky.addColorStop(0, "#80b5cc");
        sky.addColorStop(0.82, "#ffe6be");
        sky.addColorStop(1, "#f7d7a4");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);
        for (let j = 0; j < 4; j++) {
          ctx.fillStyle = ["#b1b6bc", "#919fa8", "#788e93", "#70847a"][j];
          ctx.beginPath();
          ctx.moveTo(0, h);
          for (let i = 0; i <= w; i++) {
            let a = (i - w / 2) / f - yaw + j * 9;
            let ridge =
              0.035 * Math.sin(9 * a) +
              0.019 * Math.sin(21 * a) +
              0.009 * Math.sin(57 * a) +
              0.004 * Math.sin(128 * a) +
              0.002 * Math.sin(421 * a);
            ctx.lineTo(
              i,
              horizon + f * ((j - 3) * 0.039 + ridge * (1 - j * 0.13)),
            );
          }
          ctx.lineTo(w, h);
          ctx.fill();
        }
        const frame = ctx.getImageData(0, 0, w, h),
          data = frame.data;
        for (let y = 0; y < h; y++) {
          const ny = (y - h * 0.5) / f,
            down = sn + ny * cs;
          if (down <= 0) continue;
          let distance = C.y / down;
          if (distance > 2200) continue;
          let depth = distance * (cs - sn * ny),
            dx = (distance * cy) / f,
            dz = (-distance * sy) / f,
            X = C.x - depth * sy - w * 0.5 * dx + 318,
            Z = C.z - depth * cy - w * 0.5 * dz + 513;
          let fog = Math.min(
              1,
              Math.max(0, (distance - C.y * 0.69 - 330) / 1450),
            ),
            fade = Math.min(1, (2200 - distance) / 480);
          for (let x = 0, i = y * w * 4; x < w; x++, i += 4, X += dx, Z += dz) {
            let u = Math.abs(Math.floor(X) % 3072),
              v = Math.abs(Math.floor(Z) % 3072);
            let off =
              4 *
              ((u < size ? u : 3071 - u) + size * (v < size ? v : 3071 - v));
            let k = fade * (1 - fog * 0.72);
            let fu = X - Math.floor(X),
              fv = Z - Math.floor(Z);
            for (let j = 0; j < 3; j++) {
              let t = off + j,
                value = pixels[t];
              if (distance < f && u < 1535 && v < 1535) {
                const low = value + (pixels[t + 4] - value) * fu,
                  high = pixels[t + 6144] * (1 - fu) + pixels[t + 6148] * fu;
                value = low + (high - low) * fv;
              }
              data[i + j] =
                value * k +
                data[i + j] * (1 - fade) +
                (fade - k) * (j === 2 ? 162 : 193);
            }
          }
        }
        ctx.putImageData(frame, 0, 0);
        const sites = woods
          .map(([x, z, s, t]) => [point(x, 0, z), s, t])
          .sort((a, b) => b[0][3] - a[0][3]);
        for (let [p, s, t] of sites) {
          let [x, y, k, d] = p,
            r = k * s;
          if (k <= 0 || d > 2100 || x < -r || x > w + r || y < 0 || y > h + r)
            continue;
          ctx.globalAlpha = Math.min(1, (2100 - d) / 950);
          shadow(p, x, y, s * 0.42);
          ctx.drawImage(trees[t], x - r * 0.35, y - r, r * 0.7, r);
        }
        ctx.globalAlpha = 1;
        for (let i = 0; i < 9; i++) {
          let [x, y, k] = point(90 + i * 69, 0, -52 + Math.sin(i) * 16);
          if (k <= 0) continue;
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(k, k);
          for (let sign of [-1, 1]) {
            ctx.fillStyle = sign < 0 ? "#f8e6bb" : "#bca381";
            ctx.beginPath();
            ctx.moveTo(0, -24);
            ctx.lineTo(sign * 21, 0);
            ctx.lineTo(0, 1);
            ctx.fill();
          }
          ctx.fillStyle = "#614030";
          ctx.fillRect(-4, -9, 8, 10);
          ctx.strokeStyle = "#966349";
          ctx.lineWidth = 0.65;
          ctx.beginPath();
          ctx.moveTo(-12, 0);
          ctx.lineTo(0, -24);
          ctx.lineTo(12, 0);
          ctx.stroke();
          ctx.fillStyle = "#843e2e";
          ctx.fillRect(-1, -29, 1, 6);
          ctx.fillRect(0, -29, 7, 3);
          ctx.restore();
        }
        function circle(r, color, line) {
          ctx.strokeStyle = color;
          ctx.lineWidth = line;
          ctx.beginPath();
          for (let i = 0; i <= 100; i++) {
            let a = (i * Math.PI) / 50,
              p = point(gx + Math.cos(a) * r, 0, gz + Math.sin(a) * r);
            if (p[2] <= 0) return;
            ctx.lineTo(p[0], p[1]);
          }
          ctx.stroke();
        }
        circle(75, "#5938179c", 4);
        circle(75, "#ffe29c", 2);
        ctx.setLineDash([4, 6]);
        circle(69, "#ffefc3", 1);
        ctx.setLineDash([]);
        let [x, y, k] = point(gx, 0, gz);
        if (k > 0) {
          ctx.save();
          ctx.translate(x, y);
          let scale = Math.min(1.6, Math.max(0.68, k));
          ctx.scale(scale, scale);
          ctx.fillStyle = "#ffe09a";
          ctx.fillRect(-1, -35, 2, 35);
          ctx.translate(0, -35);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = "#213239";
          ctx.fillRect(-11, -11, 22, 22);
          ctx.strokeStyle = "#ffe09a";
          ctx.lineWidth = 2;
          ctx.strokeRect(-10, -10, 20, 20);
          ctx.fillStyle = "#ffcb66";
          ctx.fillRect(-4, -4, 8, 8);
          ctx.restore();
        }
      }
      paint.drawImage(base, 0, 0);
      for (let u of b.units.filter(Safavid.active)) {
        let p = point(u.x, 0, u.y);
        if (p[2] <= 0) continue;
        paint.fillStyle = "#281e1740";
        paint.beginPath();
        paint.ellipse(
          p[0] + 4 * p[2],
          p[1],
          30 * p[2],
          (6 + 15 * sn) * p[2],
          0.1,
          0,
          7,
        );
        paint.fill();
      }
    }
    function ring(x, z, r, c, terrain = true) {
      for (let i = 0; i < 48; i++) {
        let a = (i * Math.PI) / 24,
          X = x + r * Math.cos(a),
          Z = z + r * Math.sin(a);
        shape(ball, X, 0.5, Z, 2.4, 0.8, 2.4, c);
      }
    }

    const groups = b.units.map((u, k) => {
      const t = Safavid.TYPES[u.type],
        horse = t.kind === "cavalry",
        coat = u.side ? 0x006363 : 0xb1181c,
        gold = 0xffc25e,
        ink = 0x322332;
      for (let i = 0; i < (t.kind === "artillery" ? 3 : 9); i++) {
        let x = ((i % 3) - 1) * (horse ? 22 : 16) + Math.sin(i * 4) * 2,
          z =
            (Math.floor(i / 3) - 1) * (horse ? 18 : 14) + Math.cos(i * 3) * 1.5,
          y = horse ? 10 : 1;
        let fur = [0x67351e, 0x432425, 0xcaba97, 0x985631][(k + i) % 4];
        shape(
          ball,
          x + 1,
          0.25,
          z,
          horse ? 18 : 9,
          0.45,
          horse ? 9 : 6,
          0x524532,
        );
        if (t.kind === "artillery") {
          shape(box, x, 5, z, 15, 5, 5, ink);
          for (let d of [-4, 4]) shape(ball, x, 4, z + d, 9, 9, 2, 0x6a412a);
          continue;
        }
        if (horse) {
          shape(ball, x, 7, z, 16, 8, 7, fur);
          shape(ball, x + 5, 10, z, 5.5, 10.3, 5, fur, -0.52);
          shape(ball, x + 3.9, 11, z, 2.4, 8, 3, ink, -0.48);
          shape(ball, x + 9.8, 12, z, 4, 3.5, 3.2, fur, -0.6);
          shape(box, x + 9, 12.9, z, 0.45, 4.6, 4.35, ink, -0.55);
          for (let sign of [-1, 1]) {
            shape(cone, x + 7, 15.6, z + sign, 1, 2.4, 1, fur, -0.2);
            shape(ball, x + 8.2, 13.65, z + sign * 1.82, 0.9, 0.8, 0.65, ink);
            shape(
              box,
              x + 5.4,
              12,
              z + sign * 2.3,
              8,
              0.26,
              0.3,
              0xb88d50,
              0.26,
            );
            shape(ball, x + 3, 7, z + sign, 6, 7, 4, fur);
            shape(ball, x - 4, 7, z + sign, 7, 7, 5, fur);
          }
          shape(ball, x + 8, 13, z, 7, 5, 4, fur);
          shape(ball, x - 8, 5, z, 3, 10, 3, ink, -0.36);
          for (let a of [-4, 4])
            for (let d of [-2, 2])
              shape(
                box,
                x + a,
                3.7,
                z + d,
                1.6,
                7.5,
                1.4,
                fur,
                a * d > 0 ? 0.23 : -0.23,
              );
          shape(box, x, 9, z, 7, 3, 7, coat);
          shape(box, x, 7.4, z, 7, 0.55, 7.1, gold);
          shape(ball, x, 10, z, 7, 3, 6, ink);
        }
        for (let d of [-1, 1]) {
          if (horse) {
            shape(
              ball,
              x + 0.9,
              y + 0.5,
              z + 3.45 * d,
              2.6,
              5,
              2.5,
              0x402134,
              0.6,
            );
            shape(
              box,
              x + 1.8,
              y - 2,
              z + 3.7 * d,
              1.45,
              3.7,
              1.5,
              0x40241b,
              -0.17,
            );
            shape(
              ball,
              x + 2.3,
              y - 3.7,
              z + 3.7 * d,
              3.3,
              1.6,
              1.65,
              0x2a1918,
            );
            shape(box, x + 2.1, y - 4.35, z + 3.7 * d, 2.6, 0.25, 1.8, gold);
          } else {
            shape(
              box,
              x + d * 0.55,
              2.6,
              z + d * 1.2,
              1.55,
              5.2,
              1.6,
              ink,
              d * 0.17,
            );
            shape(
              ball,
              x + d * 0.9 + 0.5,
              0.55,
              z + d * 1.2,
              3,
              1.5,
              2,
              0x331b18,
            );
          }
        }
        shape(ball, x, y + 5, z, 5.5, 8, 5.6, coat);
        shape(cone, x, y + 4, z, 7, 7, 7, coat);
        shape(ball, x + 1, y + 8, z, 3, 3, 4, ink);
        shape(ball, x + 2, y + 9, z, 1.3, 1.6, 1.3, 0xbb8254);
        shape(ball, x + 1.45, y + 7.9, z, 1.8, 2.3, 3.3, 0x40291f);
        for (let d of [-1, 1])
          shape(ball, x + 1.73, y + 9.5, z + d * 0.98, 0.54, 0.38, 0.55, ink);
        shape(ball, x + 1.2, y + 5, z - 2.6, 2.5, 5, 2, coat, 0.6);
        shape(box, x, y + 6, z, 4, 1, 4, gold);
        shape(ball, x, y + 9, z, 4, 5, 4, 0xbd8155);
        shape(ball, x, y + 11, z, 6, 3, 6, 0xfff5d8);
        shape(cone, x, y + 13, z, 3, 5, 3, u.side ? ink : 0xcd1516);
        shape(ball, x + 1.8, y + 5.5, z + 2.6, 2.4, 5.8, 2.4, coat, 0.8);
        shape(ball, x + 3.7, y + 4, z + 2, 1.6, 1.7, 1.6, 0xbd8155);
        shape(
          ball,
          x,
          y + 5,
          z - 3,
          5,
          5,
          1.6,
          u.type === "qurchi" ? gold : ink,
        );
        if (t.range > 100) {
          for (let d of [-1, 1])
            shape(box, x + 4, y + 6 + d * 2, z + 2, 0.7, 5, 0.8, ink, d * 0.48);
        } else {
          shape(box, x + 4, y + 9, z + 2, 0.65, 19, 0.7, ink, -0.26);
          shape(cone, x + 6.5, y + 19, z + 2, 1.8, 4, 2, 0xeeeecc, -0.26);
        }
      }
      let troop = bake();
      // Simplify distant miniatures for software projection.
      const tetra = new T.TetrahedronGeometry(0.6);
      for (let i = 0; i < 9; i++) {
        let x = ((i % 3) - 1) * (horse ? 22 : 16) + Math.sin(i * 4) * 2,
          z =
            (Math.floor(i / 3) - 1) * (horse ? 18 : 14) + Math.cos(i * 3) * 1.5,
          y = horse ? 9 : 1;
        if (t.kind === "artillery") {
          if (i < 3) shape(box, x, 5, z, 14, 7, 7, ink);
          continue;
        }
        if (horse) {
          shape(ball, x, 6, z, 17, 11, 8, i % 3 === 0 ? 0xbe956c : 0x4c2719);
          shape(ball, x + 6, 10, z, 5, 10, 5, 0x54271a, -0.53);
          shape(ball, x + 8, 13, z, 7, 4, 4, 0x54271a);
          for (let a of [-4, 4]) shape(box, x + a, 3, z, 2, 6, 3, ink);
        }
        shape(ball, x, y + 5, z, 7, 11, 6, coat);
        shape(ball, x, y + 11, z, 6, 4, 6, 0xffeed0);
        shape(tetra, x, y + 14, z, 4, 6, 4, coat);
        if (t.range < 100) shape(tetra, x + 5, y + 11, z, 1, 21, 1, ink, -0.21);
      }
      let distant = bake();
      shape(box, 0, 18, 0, 1, 39, 1, ink);
      shape(ball, 0, 39, 0, 3, 4, 3, gold);
      shape(box, -8, 31, 0, 16, 11, 1, coat);
      shape(box, -8, 31, 0.01, 6, 6, 1.3, gold, 0.78);
      let flag = bake();
      ring(0, 0, 33, 0xffda52, false);
      let halo = bake();
      let label = document.createElement("div");
      labels.append(label);
      label.innerHTML =
        "<span>" + (u.tribe || t.short) + "</span>" + "<i><b></b></i>";
      return { u, troop, distant, flag, halo, label };
    });
    let yaw,
      pitch,
      range,
      follow,
      width,
      heightPx,
      drag,
      last = 0,
      dirty = true;
    this.overview = () => {
      yaw = -0.12;
      pitch = 0.423;
      range = 880;
      follow = false;
      dirty = true;
    };
    this.overview();
    this.focus = () => {
      follow = true;
      range = 105;
      pitch = 0.248;
      yaw = 0.41;
      dirty = true;
    };
    this.zoom = (f) => {
      range = Math.max(65, Math.min(1450, range * f));
      dirty = true;
    };
    this.orbit = (d) => {
      yaw += d * 0.32;
      dirty = true;
    };
    canvas.onwheel = (e) => {
      e.preventDefault();
      this.zoom(e.deltaY > 0 ? 1.1 : 0.9);
    };
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      drag = [e.clientX, e.clientY, yaw, pitch];
    };
    canvas.onpointermove = (e) => {
      if (!drag) return;
      yaw = drag[2] - (e.clientX - drag[0]) * 0.008;
      pitch = Math.max(
        0.16,
        Math.min(1.5, drag[3] + (e.clientY - drag[1]) * 0.006),
      );
      dirty = true;
    };
    canvas.onpointercancel = () => (drag = null);
    canvas.onpointerup = (e) => {
      if (!drag) return;
      let d = drag;
      drag = null;
      if (Math.hypot(d[0] - e.clientX, d[1] - e.clientY) > 6) return;
      let r = canvas.getBoundingClientRect(),
        x = e.clientX - r.left,
        y = e.clientY - r.top;
      let hit = groups
        .filter((g) => !g.label.hidden && Math.hypot(g.px - x, g.py - y) < 24)
        .sort(
          (a, b) =>
            Math.hypot(a.px - x, a.py - y) - Math.hypot(b.px - x, b.py - y),
        )[0];
      let ray = new T.Raycaster();
      ray.setFromCamera(
        { x: (x / width) * 2 - 1, y: 1 - (y / heightPx) * 2 },
        cam,
      );
      let pt = ray.ray.intersectPlane(new T.Plane(new V(0, 1, 0), 0), new V());
      if (!pt && !hit) return;
      let pos = pt && { x: pt.x, y: pt.z };
      order(
        hit?.u ||
          b.units.find(
            (v) =>
              Safavid.active(v) &&
              pos &&
              Math.hypot(v.x - pos.x, v.y - pos.y) < 24,
          ),
        pos,
        e.shiftKey,
      );
      dirty = true;
    };
    // CPU path projects the same mesh triangles with the Three.js camera.
    const mat = new T.Matrix4(),
      vec = new V(),
      color = new T.Color();
    function software() {
      let ctx = cpu,
        w = canvas.width,
        h = canvas.height,
        faces = [];
      ctx.clearRect(0, 0, w, h);
      scene.updateMatrixWorld();
      for (let mesh of scene.children) {
        if (!mesh.visible || !mesh.geometry) continue;
        mat
          .multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
          .multiply(mesh.matrixWorld);
        let { position: p, color: c, normal: n } = mesh.geometry.attributes;
        for (let i = 0; i < p.count; i += 3) {
          let f = [],
            depth = 0;
          for (let j = 0; j < 3; j++) {
            vec.fromBufferAttribute(p, i + j).applyMatrix4(mat);
            if (vec.z > 1 || vec.z < 0) break;
            f.push((vec.x + 1) * w * 0.5, (1 - vec.y) * h * 0.5);
            depth += vec.z;
          }
          if (
            f.length < 6 ||
            Math.min(f[0], f[2], f[4]) > w ||
            Math.max(f[0], f[2], f[4]) < 0 ||
            Math.min(f[1], f[3], f[5]) > h ||
            Math.max(f[1], f[3], f[5]) < 0
          )
            continue;
          vec.fromBufferAttribute(n, i).transformDirection(mesh.matrixWorld);
          f.push(
            depth,
            color
              .fromBufferAttribute(c, i)
              .multiplyScalar(0.78 + vec.y * 0.3 - vec.x * 0.24 + vec.z * 0.15)
              .getStyle(),
          );
          faces.push(f);
        }
      }
      faces.sort((a, b) => b[6] - a[6]);
      ctx.lineWidth = 0.4;
      for (let f of faces) {
        ctx.fillStyle = ctx.strokeStyle = f[7];
        ctx.beginPath();
        ctx.moveTo(f[0], f[1]);
        ctx.lineTo(f[2], f[3]);
        ctx.lineTo(f[4], f[5]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    let prev = "";
    this.draw = () => {
      let now = performance.now(),
        key = b.selected.join();
      if (
        !dirty &&
        width === canvas.clientWidth &&
        heightPx === canvas.clientHeight &&
        prev === key &&
        (b.paused || now - last < (gpu ? 25 : 72))
      )
        return;
      prev = key;
      last = now;
      dirty = false;
      if (width !== canvas.clientWidth || heightPx !== canvas.clientHeight) {
        width = canvas.clientWidth;
        heightPx = canvas.clientHeight;
        if (!width || !heightPx) return;
        if (gpu) gpu.setSize(width, heightPx, false);
        else {
          canvas.width = width;
          canvas.height = heightPx;
        }
        cam.aspect = width / heightPx;
        cam.updateProjectionMatrix();
      }
      let unit =
          follow &&
          b.units.find((u) => b.selected.includes(u.id) && Safavid.active(u)),
        center = unit
          ? new V(unit.x, height(unit.x, unit.y) + 10, unit.y)
          : new V(450, 0, 296);
      let r = range * (unit ? 1 : Math.max(0.94, 1.5 / cam.aspect));
      cam.position
        .set(
          Math.sin(yaw) * Math.cos(pitch),
          Math.sin(pitch),
          Math.cos(yaw) * Math.cos(pitch),
        )
        .multiplyScalar(r)
        .add(center);
      cam.lookAt(center);
      cam.updateMatrixWorld();
      for (let g of groups) {
        let { u, troop, flag, halo, label } = g,
          sel = b.selected.includes(u.id),
          alive = Safavid.active(u);
        troop.visible = flag.visible = alive;
        halo.visible = alive && sel;
        g.distant.visible = false;
        label.hidden = !alive;
        if (!alive) continue;
        let h = height(u.x, u.y),
          moving = ["advance", "move", "withdraw"].includes(u.mode);
        troop.position.set(
          u.x,
          h + (moving ? Math.abs(Math.sin(b.time * 10 + u.x)) * 1.6 : 0),
          u.y,
        );
        troop.rotation.y = -u.angle;
        g.distant.visible =
          !!cpu &&
          (range > 340 || cam.position.distanceTo(troop.position) > 325);
        troop.visible = !g.distant.visible;
        g.distant.position.copy(troop.position);
        g.distant.rotation.copy(troop.rotation);
        flag.position.copy(troop.position);
        flag.rotation.y = -yaw + 0.2 * Math.sin(b.time * 4);
        halo.position.set(u.x, h, u.y);
        vec.set(u.x, h + 38, u.y).project(cam);
        label.hidden = vec.z > 1 || vec.z < 0;
        label.className =
          "unit-label" + (u.side ? " foe" : "") + (sel ? " selected" : "");
        const t = Safavid.TYPES[u.type];
        label.querySelector("span").textContent =
          width < 630 ||
          b.units.some(
            (v) =>
              v !== u &&
              Safavid.active(v) &&
              Math.hypot(v.x - u.x, v.y - u.y) < 98,
          )
            ? t.icon + (+u.id.slice(1) + 1)
            : u.tribe || t.short;
        label.style.left = (g.px = ((1 + vec.x) * width) / 2) + "px";
        label.style.top = (g.py = ((1 - vec.y) * heightPx) / 2) + "px";
        label.querySelector("b").style.width = (u.hp / u.maxHp) * 100 + "%";
      }
      landscape();
      if (gpu) gpu.render(scene, cam);
      else software();
    };
    this.dispose = () => {
      scene.traverse((m) => m.geometry?.dispose());
      material.dispose();
      gpu?.dispose();
    };
  }
}
