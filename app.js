/* 星际手记 · HTML / CSS / JS 三文件版（UTF-8）
 * 无 npm、无框架、无构建。VS Code 用 Live Server 打开 index.html。
 * 代码分区：1 行星资料；2 二维画布；3 手势计算；4 MediaPipe Worker；
 *           5 摄像头控制；6 页面交互。
 * MediaPipe Tasks Vision 0.10.14 / Google，Apache-2.0，运行时下载。
 * https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js
 */
(() => {
"use strict";
// 1. 行星资料
// Reference: https://nssdc.gsfc.nasa.gov/planetary/factsheet/
// Diameters are equatorial; distances and periods are rounded for a learning exhibit.
const PLANETS = [
  {
    id: "mercury",
    name: "水星",
    en: "MERCURY",
    type: "类地行星",
    color: "#b7ada3",
    texture: "mercury",
    radius: 0.36,
    orbit: 5.1,
    period: 88,
    phase: 2.4,
    tilt: 0.034,
    diameter: "4,879",
    distance: "0.39",
    year: "88",
    yearUnit: "地球日",
    rotation: "58.6",
    rotationUnit: "地球日",
    description:
      "太阳最近的邻居，也是八大行星中最小的一颗。灰色表面遍布撞击坑，像一本记录早期太阳系碰撞历史的石质日记。",
    fact: "几乎没有能保存热量的大气层，让水星的昼夜温差格外巨大。靠近太阳，并不意味着它是最热的行星。",
    notes:
      "观察示意图中的陨石坑，想象小天体不断撞击的早期太阳系。水星只有稀薄的外逸层，不能像地球大气那样调节温度。",
    question:
      "水星绕太阳一圈只需约 88 个地球日。这里的一年，甚至比一个太阳日还短。",
  },
  {
    id: "venus",
    name: "金星",
    en: "VENUS",
    type: "类地行星",
    color: "#e5c38a",
    texture: "venus_atmosphere",
    radius: 0.59,
    orbit: 7.4,
    period: 224.7,
    phase: 5.5,
    tilt: 177.4,
    diameter: "12,104",
    distance: "0.72",
    year: "224.7",
    yearUnit: "地球日",
    rotation: "243",
    rotationUnit: "地球日",
    description:
      "厚厚的云层包裹着这颗与地球大小相近的行星。浓密的二氧化碳大气形成强烈温室效应，使它成为太阳系中最热的行星。",
    fact: "金星的自转方向与多数行星相反，而且转得非常慢：自转一周所需的时间，比公转一周还长。",
    notes:
      "二维图示用条带表现云层，并不展示真实地形。想看清云层下的地形，科学家需要借助雷达。",
    question:
      "相似的大小，截然不同的环境。对比地球和金星，思考大气如何改变一颗行星的命运。",
  },
  {
    id: "earth",
    name: "地球",
    en: "EARTH",
    type: "类地行星 · 我们的家园",
    color: "#6aa7d4",
    texture: "earth_daymap",
    radius: 0.63,
    orbit: 10,
    period: 365.2,
    phase: 0.8,
    tilt: 23.4,
    diameter: "12,756",
    distance: "1.00",
    year: "365.2",
    yearUnit: "地球日",
    rotation: "23.9",
    rotationUnit: "小时",
    description:
      "蔚蓝海洋、陆地与大气共同构成了我们的家园。地球是目前已知唯一存在生命的星球，也是一切星际好奇心的起点。",
    fact: "地球的自转轴倾斜约 23.4°。它与绕太阳的公转共同带来四季，而不是地球离太阳的远近决定了季节。",
    notes:
      "放大查看蓝色海洋与绿色陆地的示意形状。此处是二维插画，不是精确地图或实时卫星画面。",
    question:
      "一个天文单位（AU）约等于地球到太阳的平均距离，即 1.496 亿千米。它是衡量太阳系距离的常用尺子。",
  },
  {
    id: "mars",
    name: "火星",
    en: "MARS",
    type: "类地行星",
    color: "#d98868",
    texture: "mars",
    radius: 0.47,
    orbit: 13,
    period: 687,
    phase: 3.1,
    tilt: 25.2,
    diameter: "6,792",
    distance: "1.52",
    year: "687",
    yearUnit: "地球日",
    rotation: "24.6",
    rotationUnit: "小时",
    description:
      "红色尘土覆盖的岩石世界。表面的铁氧化物赋予火星醒目的颜色；巨大的火山与峡谷，记录着这颗星球复杂的地质过去。",
    fact: "火星的一天与地球十分接近，约为 24.6 小时。但它的一年约相当于地球的 1.88 年。",
    notes:
      "火星拥有太阳系中著名的巨型火山——奥林匹斯山。古老河道等地貌也提示，它的过去可能曾有液态水活动。",
    question:
      "如果在火星上过生日，你会等得更久。观察它的轨道位置，比较内侧行星与外侧行星的公转周期。",
  },
  {
    id: "jupiter",
    name: "木星",
    en: "JUPITER",
    type: "气态巨行星",
    color: "#cfb494",
    texture: "jupiter",
    radius: 1.55,
    orbit: 18,
    period: 4331,
    phase: 5.8,
    tilt: 3.1,
    diameter: "142,984",
    distance: "5.20",
    year: "11.9",
    yearUnit: "地球年",
    rotation: "9.9",
    rotationUnit: "小时",
    description:
      "太阳系中最大的行星。明暗相间的云带环绕这颗气态巨行星，巨大的风暴在大气中旋转，构成不断变化的壮阔景象。",
    fact: "木星虽巨大，自转却很快，不到 10 小时就能转一圈。著名的大红斑是一场持续已久的巨大风暴。",
    notes:
      "近观木星，留意平行的云带与大红斑。这里没有像地球那样可供站立的固体表面，看到的是大气层的上部。",
    question:
      "木星的赤道直径约为地球的 11 倍。本展览为了方便比较，近观模式会把不同星球调整到相近的显示大小。",
  },
  {
    id: "saturn",
    name: "土星",
    en: "SATURN",
    type: "气态巨行星",
    color: "#dec792",
    texture: "saturn",
    radius: 1.3,
    orbit: 24,
    period: 10747,
    phase: 2.2,
    tilt: 26.7,
    diameter: "120,536",
    distance: "9.57",
    year: "29.4",
    yearUnit: "地球年",
    rotation: "10.7",
    rotationUnit: "小时",
    description:
      "被明亮光环环抱的气态巨行星。星环不是一块完整的圆盘，而是由无数冰与岩石颗粒组成，在轨道上共同绕土星运行。",
    fact: "土星的平均密度比水还低。它也并非唯一拥有星环的行星，只是它的环系格外醒目。",
    notes:
      "二维图示以椭圆表现土星环。真实星环相对宽度极薄，主要由冰与岩石颗粒组成。",
    question: "除了土星，木星、天王星和海王星也有星环，只是远不如土星环醒目。",
  },
  {
    id: "uranus",
    name: "天王星",
    en: "URANUS",
    type: "冰巨行星",
    color: "#a5d8df",
    texture: "uranus",
    radius: 0.95,
    orbit: 30,
    period: 30589,
    phase: 4.15,
    tilt: 97.8,
    diameter: "51,118",
    distance: "19.16",
    year: "83.7",
    yearUnit: "地球年",
    rotation: "17.2",
    rotationUnit: "小时",
    description:
      "一颗带着淡蓝绿色调的冰巨行星。大气中的甲烷吸收部分红光，参与塑造了它柔和的颜色。它的自转姿态尤其独特。",
    fact: "天王星的自转轴倾斜约 98°，几乎是“躺着”绕太阳运行。这种姿态带来极端而漫长的季节。",
    notes:
      "冰巨行星这一名称指向内部物质组成，并不表示它是一个冻结的冰球。其深层环境具有极高的压力和温度。",
    question:
      "从地球出发，阳光到达天王星所在距离还要走得更远。用 AU 对比它与地球的平均日距。",
  },
  {
    id: "neptune",
    name: "海王星",
    en: "NEPTUNE",
    type: "冰巨行星",
    color: "#628edb",
    texture: "neptune",
    radius: 0.92,
    orbit: 37,
    period: 59800,
    phase: 0.25,
    tilt: 28.3,
    diameter: "49,528",
    distance: "30.18",
    year: "163.7",
    yearUnit: "地球年",
    rotation: "16.1",
    rotationUnit: "小时",
    description:
      "八大行星中距离太阳最远的一颗。遥远、寒冷的蓝色世界，大气却并不平静，强烈的风在云层之间奔行。",
    fact: "海王星的发现与数学预测密切相关。天文学家研究天王星轨道的偏差，推测了这颗未知行星的位置。",
    notes:
      "这里的蓝色为示意配色；行星照片的颜色会受到处理方法与观测条件影响。海王星并非太阳系的边界。",
    question:
      "在海王星之外，还有柯伊伯带等遥远区域。完成八颗行星的旅程，太阳系的故事仍然没有结束。",
  },
];
const SYSTEM = {
  id: "system",
  name: "太阳系",
  en: "THE SOLAR SYSTEM",
  type: "我们的宇宙邻里",
  description:
    "一颗恒星，八颗行星，以及无数等待被发现的故事。在这片由太阳引力维系的星际邻里中，开启一段属于你的探索。",
  fact: "太阳是一颗恒星。八大行星围绕它运行，而小行星、彗星与矮行星，也共同组成了丰富的太阳系。",
  notes:
    "内侧的水星、金星、地球和火星是岩石世界；更远处是木星与土星这两颗气态巨行星，以及天王星与海王星这两颗冰巨行星。",
  question:
    "真实太阳系极其空旷。为了让你同时看见所有行星，本展览压缩了轨道间距、放大了行星，并调整了运动速度。",
};


// 2. 二维画布
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const orbitRadius = (i) => 54 + i * 32;
class SolarScene {
  constructor(host, { onSelect, onZoom }) {
    this.host = host;
    this.onSelect = onSelect;
    this.onZoom = onZoom;
    this.zoom = this.targetZoom = 1;
    this.focus = null;
    this.labelsVisible = true;
    this.labelNodes = [];
    this.speed = 1;
    this.paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.pan = { x: 0, y: 0 };
    this.pointers = new Map();
    this.hitAreas = [];
    this.angles = PLANETS.map((p) => p.phase);
    this.time = 0;
    this.canvas = document.createElement("canvas");
    this.ctx = this.canvas.getContext("2d");
    if (!this.ctx) throw new Error("Canvas 2D is unavailable");
    host.appendChild(this.canvas);
    this.canvas.setAttribute("aria-hidden", "true");
    let seed = 2048;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    this.stars = Array.from({ length: 150 }, () => ({
      x: random(),
      y: random(),
      r: random() > 0.95 ? 1.5 : 0.7,
      a: 0.2 + random() * 0.5,
    }));
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(host);
    this.resize();
    this.bindPointer();
    this.lastTime = performance.now();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }
  resize() {
    const r = this.host.getBoundingClientRect();
    this.width = r.width;
    this.height = r.height;
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(r.width * this.dpr);
    this.canvas.height = Math.round(r.height * this.dpr);
    this.canvas.style.width = r.width + "px";
    this.canvas.style.height = r.height + "px";
  }
  setFocus(index) {
    this.focus = index;
    this.reset();
  }
  setZoom(value) {
    this.targetZoom = clamp(value, 0.42, 4.8);
    this.onZoom(this.targetZoom);
  }
  panBy(dx, dy) {
    this.pan.x = clamp(
      this.pan.x + dx * this.width,
      -this.width * 1.8,
      this.width * 1.8,
    );
    this.pan.y = clamp(
      this.pan.y + dy * this.height,
      -this.height * 1.8,
      this.height * 1.8,
    );
  }
  reset() {
    this.pan = { x: 0, y: 0 };
    this.zoom = this.targetZoom = 1;
    this.onZoom(1);
  }
  centerView() {
    this.pan = { x: 0, y: 0 };
  }
  toWorld(x, y) {
    const r = this.host.getBoundingClientRect();
    return { x: x - r.left, y: y - r.top };
  }
  pick(x, y) {
    if (this.focus !== null) return;
    const p = this.toWorld(x, y);
    let best = null,
      bestDistance = Infinity;
    for (const a of this.hitAreas) {
      const d = Math.hypot(p.x - a.x, p.y - a.y);
      if (d <= Math.max(18, a.r + 6) && d < bestDistance) {
        best = a.i;
        bestDistance = d;
      }
    }
    if (best !== null) this.onSelect(best);
  }
  bindPointer() {
    const c = this.canvas;
    c.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      c.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pointers.size === 1) {
        this.start = { x: e.clientX, y: e.clientY };
        this.moved = false;
      } else this.moved = true;
      this.pinch = null;
    });
    c.addEventListener("pointermove", (e) => {
      const old = this.pointers.get(e.pointerId);
      if (!old) return;
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()],
          distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (this.pinch)
          this.setZoom((this.pinch.zoom * distance) / this.pinch.distance);
        else
          this.pinch = {
            distance: Math.max(distance, 1),
            zoom: this.targetZoom,
          };
        this.moved = true;
      } else {
        this.panBy(
          (e.clientX - old.x) / this.width,
          (e.clientY - old.y) / this.height,
        );
        if (Math.hypot(e.clientX - this.start.x, e.clientY - this.start.y) > 5)
          this.moved = true;
      }
    });
    const end = (e) => {
      if (!this.moved && this.pointers.size === 1 && e.type === "pointerup")
        this.pick(e.clientX, e.clientY);
      this.pointers.delete(e.pointerId);
      this.pinch = null;
      this.moved = true;
    };
    c.addEventListener("pointerup", end);
    c.addEventListener("pointercancel", end);
    c.addEventListener("lostpointercapture", end);
    c.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        this.setZoom(this.targetZoom * Math.exp(-e.deltaY * 0.001));
      },
      { passive: false },
    );
  }
  circle(x, y, r, fill, stroke) {
    const c = this.ctx;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  planet(p, x, y, r) {
    const c = this.ctx;
    c.save();
    c.translate(x, y);
    if (p.id === "saturn") {
      c.save();
      c.rotate(-0.35);
      c.strokeStyle = "#cab78b";
      c.lineWidth = Math.max(2, r * 0.22);
      c.beginPath();
      c.ellipse(0, 0, r * 1.65, r * 0.48, 0, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }
    this.circle(0, 0, r, p.color);
    c.save();
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.clip();
    if (p.id === "earth") {
      c.fillStyle = "#74c7b0";
      for (const polygon of [
        [
          [-0.8, -0.6],
          [-0.3, -0.78],
          [0.02, -0.45],
          [-0.2, -0.2],
          [-0.55, -0.04],
          [-0.65, 0.2],
          [-0.9, -0.05],
        ],
        [
          [0.05, -0.3],
          [0.35, -0.55],
          [0.95, -0.35],
          [0.85, 0.02],
          [0.4, 0.14],
          [0.2, 0.55],
          [-0.05, 0.2],
        ],
        [
          [-0.45, 0.13],
          [-0.13, 0.3],
          [-0.25, 0.82],
          [-0.5, 0.55],
        ],
        [
          [0.57, 0.42],
          [0.84, 0.34],
          [0.97, 0.7],
          [0.55, 0.7],
        ],
      ]) {
        c.beginPath();
        polygon.forEach(([px, py], i) =>
          i ? c.lineTo(px * r, py * r) : c.moveTo(px * r, py * r),
        );
        c.closePath();
        c.fill();
      }
      c.strokeStyle = "#d1f4ed88";
      c.lineWidth = Math.max(1, r * 0.05);
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.ellipse(
          (i - 1) * r * 0.3,
          (i - 1) * r * 0.45,
          r * 0.36,
          r * 0.08,
          -0.12,
          0,
          Math.PI,
        );
        c.stroke();
      }
    } else if (
      ["jupiter", "saturn", "venus", "neptune", "uranus"].includes(p.id)
    ) {
      const colors = {
        jupiter: ["#a97757", "#f1d3aa", "#b88d6f"],
        saturn: ["#bdaa7d", "#eedcb2", "#cfb98d"],
        venus: ["#cba368", "#f1d5a6", "#d4ad79"],
        neptune: ["#4066bd", "#88acf0", "#537bd0"],
        uranus: ["#95c9cd", "#bde6e3", "#8dbcc5"],
      }[p.id];
      for (let i = 0; i < 8; i++) {
        c.fillStyle = colors[i % 3];
        c.globalAlpha = 0.65;
        c.fillRect(-r, -r + i * r * 0.26, r * 2, r * (i % 2 ? 0.12 : 0.2));
      }
      c.globalAlpha = 1;
      if (p.id === "jupiter") {
        c.fillStyle = "#b9654b";
        c.beginPath();
        c.ellipse(r * 0.25, r * 0.32, r * 0.25, r * 0.12, -0.1, 0, Math.PI * 2);
        c.fill();
      }
    } else {
      c.fillStyle = p.id === "mars" ? "#9e5345" : "#827d78";
      for (let i = 0; i < 9; i++) {
        const a = i * 2.399,
          rad = r * (0.22 + 0.055 * i);
        this.circle(
          Math.cos(a) * rad,
          Math.sin(a) * rad,
          r * (0.06 + (i % 3) * 0.035),
          c.fillStyle,
        );
      }
    }
    c.restore();
    c.lineWidth = Math.max(1, r * 0.008);
    this.circle(0, 0, r, null, "#dce8f03d");
    if (p.id === "saturn") {
      c.save();
      c.rotate(-0.35);
      c.strokeStyle = "#e0ce9e";
      c.lineWidth = Math.max(2, r * 0.17);
      c.beginPath();
      c.ellipse(0, 0, r * 1.65, r * 0.48, 0, 0, Math.PI);
      c.stroke();
      c.restore();
    }
    c.restore();
  }
  draw() {
    const c = this.ctx,
      w = this.width,
      h = this.height;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    for (const s of this.stars) {
      c.globalAlpha = s.a;
      this.circle(s.x * w, s.y * h, s.r, "#c6d6e6");
    }
    c.globalAlpha = 1;
    const cx = w * 0.5 + this.pan.x,
      cy = h * 0.55 + this.pan.y;
    this.hitAreas = [];
    if (this.focus === null) {
      const scale = Math.min((w - 90) / 600, (h - 120) / 600) * this.zoom;
      for (let i = 0; i < 8; i++) {
        const radius = orbitRadius(i) * scale;
        c.lineWidth = 1;
        c.setLineDash(i === 2 ? [4, 5] : []);
        this.circle(cx, cy, radius, null, i === 2 ? "#89e7dc55" : "#91acc329");
      }
      c.setLineDash([]);
      const sr = Math.max(8, 19 * scale);
      this.circle(cx, cy, sr * 1.4, null, "#e8bb6140");
      this.circle(cx, cy, sr, "#f2c768");
      c.fillStyle = "#f1d5a0";
      c.font = "12px system-ui";
      c.textAlign = "center";
      if (this.labelsVisible) c.fillText("太阳", cx, cy + sr + 17);
      PLANETS.forEach((p, i) => {
        const radius = orbitRadius(i) * scale,
          x = cx + Math.cos(this.angles[i]) * radius,
          y = cy + Math.sin(this.angles[i]) * radius,
          r = Math.max(4, [6, 9, 10, 8, 18, 15, 12, 12][i] * scale);
        this.planet(p, x, y, r);
        this.hitAreas.push({ i, x, y, r });
        if (this.labelsVisible) {
          const side = x >= cx ? 1 : -1;
          c.textAlign = side > 0 ? "left" : "right";
          c.font = '12px "Microsoft YaHei",system-ui';
          c.fillStyle = "#b9ccdb";
          c.fillText(
            p.name,
            x + side * (r + (i === 5 ? r * 0.7 : 0) + 7),
            y + 4,
          );
        }
      });
    } else {
      const p = PLANETS[this.focus],
        r = Math.min(w * 0.23, h * 0.22, 135) * this.zoom;
      c.lineWidth = 1;
      c.setLineDash([3, 8]);
      this.circle(cx, cy, r * (p.id === "saturn" ? 2 : 1.4), null, "#89e7dc25");
      c.setLineDash([]);
      this.planet(p, cx, cy, r);
      if (this.labelsVisible) {
        c.fillStyle = "#b6d4d9";
        c.textAlign = "center";
        c.font = "13px system-ui";
        c.fillText(
          p.name + " · 2D 平面示意",
          cx,
          cy + r * (p.id === "saturn" ? 1.2 : 1.4) + 28,
        );
      }
    }
  }
  loop(now) {
    requestAnimationFrame(this.loop);
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    if (document.hidden) return;
    this.zoom += (this.targetZoom - this.zoom) * Math.min(1, dt * 10);
    if (!this.paused) {
      this.time += dt;
      this.angles = this.angles.map(
        (a, i) =>
          a +
          dt * 0.07 * Math.pow(365.2 / PLANETS[i].period, 0.42) * this.speed,
      );
    }
    this.draw();
  }
}


// 3. 手势计算
// Pure gesture interpretation, separate from camera/UI to make it testable.
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
class GestureInterpreter {
  constructor() {
    this.reset();
  }
  reset() {
    this.mode = "none";
    this.baseSpan = null;
    this.baseZoom = 1;
    this.previous = null;
    this.pinched = false;
    this.pointer = null;
  }
  update(hands, zoom) {
    if (!hands.length) {
      this.reset();
      return { mode: "none" };
    }
    if (hands.length > 1) {
      const span = distance(hands[0][9], hands[1][9]);
      if (this.mode !== "zoom") {
        this.baseSpan = Math.max(0.08, span);
        this.baseZoom = zoom;
      }
      this.mode = "zoom";
      this.previous = null;
      this.pinched = false;
      this.pointer = null;
      return {
        mode: "zoom",
        zoom: clamp((this.baseZoom * span) / this.baseSpan, 0.42, 4.8),
      };
    }
    const hand = hands[0],
      palm = Math.max(0.035, distance(hand[0], hand[9])),
      ratio = distance(hand[4], hand[8]) / palm;
    this.pinched = ratio < (this.pinched ? 0.46 : 0.3);
    if (this.pinched) {
      const point = {
        x: 1 - (hand[4].x + hand[8].x) / 2,
        y: (hand[4].y + hand[8].y) / 2,
      };
      const previous = this.mode === "pan" ? this.previous : null;
      this.previous = point;
      this.mode = "pan";
      this.baseSpan = null;
      this.pointer = null;
      return {
        mode: "pan",
        dx: previous ? point.x - previous.x : 0,
        dy: previous ? point.y - previous.y : 0,
      };
    }
    const next = {
      x: clamp((1 - hand[8].x - 0.12) / 0.76, 0, 1),
      y: clamp((hand[8].y - 0.08) / 0.78, 0, 1),
    };
    if (this.mode !== "point" || !this.pointer) this.pointer = next;
    else
      this.pointer = {
        x: this.pointer.x + (next.x - this.pointer.x) * 0.38,
        y: this.pointer.y + (next.y - this.pointer.y) * 0.38,
      };
    this.mode = "point";
    this.baseSpan = null;
    this.previous = null;
    return { mode: "point", ...this.pointer };
  }
}


// 4. MediaPipe 工作线程。只下载库与模型，摄像头画面不上传。
function mediaPipeWorker() {
  self.exports = {};
  let model;
  const roots = [
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14",
    "https://unpkg.com/@mediapipe/tasks-vision@0.10.14",
  ];
  const modelURL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
  async function getBytes(url, timeout = 25000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error("HTTP " + response.status);
      return await response.arrayBuffer();
    } finally { clearTimeout(timer); }
  }
  self.onmessage = async ({ data }) => {
    try {
      if (data.type === "init") {
        self.postMessage({ type: "status", message: "下载 MediaPipe 识别库…" });
        let root, code;
        for (const candidate of roots) {
          try { code = await getBytes(candidate + "/vision_bundle.cjs", 12000); root = candidate; break; }
          catch (error) { /* 主 CDN 不可达时使用备用地址。 */ }
        }
        if (!root) throw new Error("识别库下载失败，请检查 jsDelivr 或 unpkg 网络连接。");
        // CJS 构建在私有 Worker 的 exports 命名空间中加载。
        const scriptURL = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
        try { importScripts(scriptURL); } finally { URL.revokeObjectURL(scriptURL); }
        const { FilesetResolver, HandLandmarker } = self.exports;
        const fileset = await FilesetResolver.forVisionTasks(root + "/wasm");
        self.postMessage({ type: "status", message: "下载手部模型（首次较慢）…" });
        let modelBytes;
        try { modelBytes = await getBytes(modelURL, 35000); }
        catch (error) { throw new Error("手部模型下载失败，请检查 storage.googleapis.com 的网络连接。"); }
        self.postMessage({ type: "status", message: "初始化 MediaPipe…" });
        model = await HandLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetBuffer: new Uint8Array(modelBytes), delegate: "CPU" },
          canvas: new OffscreenCanvas(1, 1),
          runningMode: "VIDEO", numHands: 2,
          minHandDetectionConfidence: 0.6,
          minHandPresenceConfidence: 0.6,
          minTrackingConfidence: 0.6,
        });
        self.postMessage({ type: "ready" });
      } else if (data.type === "frame") {
        try {
          if (!model) throw new Error("模型尚未就绪");
          const result = model.detectForVideo(data.bitmap, data.timestamp);
          self.postMessage({ type: "result", landmarks: result.landmarks });
        } finally { data.bitmap.close(); }
      }
    } catch (error) {
      self.postMessage({ type: "error", message: error.message || String(error) });
    }
  };
}


// 5. 摄像头控制
const $ = (id) => document.getElementById(id);
const CONNECTIONS = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [13, 17],
  [0, 17],
  [17, 18],
  [18, 19],
  [19, 20],
];
class HandController {
  constructor(scene, notify) {
    this.scene = scene;
    this.notify = notify;
    this.video = $("webcam");
    this.canvas = $("handCanvas");
    this.context = this.canvas.getContext("2d");
    this.cursor = $("handCursor");
    this.interpreter = new GestureInterpreter();
    this.active = false;
    this.starting = false;
    this.token = 0;
    this.worker = null;
    this.stream = null;
    this.raf = 0;
    this.hover = null;
    this.hoverStart = 0;
    this.cooldown = 0;
    this.lastVideoTime = -1;
    this.lastSent = 0;
    this.busy = false;
    this.initReject = null;
    $("cameraBtn").addEventListener("click", () =>
      this.active || this.starting ? this.stop() : this.start(),
    );
    $("stopCameraBtn").addEventListener("click", () => this.stop());
    window.addEventListener("pagehide", () => this.stop());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && (this.active || this.starting)) {
        this.stop();
        this.notify("已暂停摄像头。返回后可点击按钮重新开启。");
      }
    });
  }
  status(text) {
    $("gestureState").textContent = text;
  }
  async start() {
    if (this.starting || this.active) return;
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      this.notify(
        "摄像头需要 HTTPS 或 localhost。请通过 VS Code 的 Live Server 打开，或使用 Cloudflare 的 HTTPS 地址。",
        9000,
      );
      return;
    }
    if (
      !window.Worker ||
      !window.OffscreenCanvas ||
      !window.createImageBitmap
    ) {
      this.notify(
        "当前浏览器缺少手势识别所需功能，请使用较新的 Chrome 或 Edge。鼠标与触屏仍可使用。",
        9000,
      );
      return;
    }
    this.starting = true;
    const token = ++this.token;
    $("cameraPanel").hidden = false;
    $("cameraBtn").querySelector("span").textContent = "取消开启";
    this.status("等待摄像头授权");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 24, max: 30 },
        },
        audio: false,
      });
      if (token !== this.token) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      this.stream = stream;
      this.video.srcObject = stream;
      stream.getVideoTracks().forEach((t) =>
        t.addEventListener("ended", () => {
          if (this.active || this.starting) {
            this.stop();
            this.notify("摄像头连接已结束，可重新开启。");
          }
        }),
      );
      await this.video.play();
      if (token !== this.token) return;
      this.canvas.width = this.video.videoWidth || 640;
      this.canvas.height = this.video.videoHeight || 480;
      this.video.parentElement.style.aspectRatio = `${this.canvas.width}/${this.canvas.height}`;
      this.status("加载识别模型…");
      this.workerURL = URL.createObjectURL(new Blob(
        ["(" + mediaPipeWorker.toString() + ")();"], { type: "text/javascript" }
      ));
      this.worker = new Worker(this.workerURL);
      await new Promise((resolve, reject) => {
        this.initReject = reject;
        const timeout = setTimeout(
          () =>
            reject(new Error("MediaPipe 加载超时，请检查识别库和模型的网络连接。")),
          90000,
        );
        this.initTimer = timeout;
        this.worker.onmessage = ({ data }) => {
          if (data.type === "status") {
            this.status(data.message);
          } else if (data.type === "ready") {
            clearTimeout(timeout);
            this.initReject = null;
            resolve();
          } else if (data.type === "error") {
            clearTimeout(timeout);
            if (this.starting) reject(new Error(data.message));
            else this.fail(new Error(data.message));
          } else if (data.type === "result") {
            this.busy = false;
            this.process(data.landmarks);
          }
        };
        this.worker.onerror = (e) => {
          clearTimeout(timeout);
          const err = new Error(e.message || "手势模块未能启动");
          if (this.starting) reject(err);
          else this.fail(err);
        };
        this.worker.postMessage({ type: "init" });
      });
      if (token !== this.token) return;
      this.starting = false;
      this.active = true;
      this.busy = false;
      this.lastVideoTime = -1;
      this.interpreter.reset();
      $("cameraBtn").querySelector("span").textContent = "关闭手势探索";
      $("cameraBtn").setAttribute("aria-pressed", "true");
      $("systemStatus").textContent = "手势系统已连接";
      this.status("请将双手放入画面");
      $("interactionHint").textContent =
        "双手开合缩放 · 单手捏合拖动 · 食指悬停选择";
      this.tick();
    } catch (e) {
      if (token !== this.token) return;
      this.fail(e);
    }
  }
  fail(e) {
    const map = {
      NotAllowedError:
        "摄像头权限未获允许。请在地址栏的网站权限中允许摄像头，再重试。",
      NotFoundError: "未找到摄像头，请连接摄像头后重试。",
      NotReadableError: "摄像头无法读取，可能被其他应用占用。",
      SecurityError: "浏览器阻止了摄像头访问，请使用 HTTPS 或 localhost。",
      OverconstrainedError: "当前摄像头不支持请求的参数。请尝试其他摄像头。",
    };
    this.stop();
    this.notify(
      map[e.name] ||
        "手势识别失败：" + (e.message || "请检查网络与浏览器支持。").slice(0, 220),
      10000,
    );
    console.error("Hand tracking:", e);
  }
  stop() {
    this.token++;
    this.active = false;
    this.starting = false;
    cancelAnimationFrame(this.raf);
    clearTimeout(this.initTimer);
    if (this.initReject) {
      this.initReject(new Error("cancelled"));
      this.initReject = null;
    }
    this.worker?.terminate();
    this.worker = null;
    if (this.workerURL) URL.revokeObjectURL(this.workerURL);
    this.workerURL = null;
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.video.pause();
    this.video.srcObject = null;
    this.busy = false;
    this.interpreter.reset();
    this.clearHover();
    this.cursor.hidden = true;
    $("cameraPanel").hidden = true;
    $("cameraBtn").querySelector("span").textContent = "开启手势探索";
    $("cameraBtn").setAttribute("aria-pressed", "false");
    $("systemStatus").textContent = "观测系统就绪";
    $("handCount").textContent = "等待手部";
    $("interactionHint").innerHTML =
      "<span>↔</span> 拖动画布 <i>·</i> 滚轮缩放 <i>·</i> 点击行星探索";
    this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
  tick() {
    if (!this.active) return;
    this.raf = requestAnimationFrame(() => this.tick());
    const now = performance.now();
    if (this.busy && now - this.lastSent > 10000) {
      this.fail(new Error("推理响应超时"));
      return;
    }
    if (
      this.busy ||
      this.video.readyState < 2 ||
      this.video.currentTime === this.lastVideoTime ||
      now - this.lastSent < 65
    )
      return;
    this.busy = true;
    this.lastVideoTime = this.video.currentTime;
    this.lastSent = now;
    const token = this.token;
    createImageBitmap(this.video, {
      resizeWidth: 480,
      resizeHeight: Math.round((480 * this.canvas.height) / this.canvas.width),
    })
      .then((bitmap) => {
        if (!this.active || token !== this.token) {
          bitmap.close();
          return;
        }
        this.worker.postMessage({ type: "frame", bitmap, timestamp: now }, [
          bitmap,
        ]);
      })
      .catch((e) => {
        if (token === this.token) this.fail(e);
      });
  }
  process(hands) {
    if (!this.active) return;
    this.draw(hands);
    $("handCount").textContent = hands.length
      ? `${hands.length} 只手 · 已追踪`
      : "未检测到手";
    const action = this.interpreter.update(hands, this.scene.targetZoom);
    const dialogOpen = !!document.querySelector("dialog[open]");
    if (action.mode === "zoom") {
      this.cursor.hidden = true;
      this.clearHover();
      if (!dialogOpen)
        this.scene.setZoom(
          this.scene.targetZoom + (action.zoom - this.scene.targetZoom) * 0.35,
        );
      this.status("双手缩放");
    } else if (action.mode === "pan") {
      this.cursor.hidden = true;
      this.clearHover();
      if (!dialogOpen) this.scene.panBy(action.dx, action.dy);
      this.status("捏合拖动");
    } else if (action.mode === "point") {
      this.cursor.hidden = false;
      const x = action.x * innerWidth,
        y = action.y * innerHeight;
      this.cursor.style.left = x + "px";
      this.cursor.style.top = y + "px";
      this.status("食指悬停选择");
      this.dwell(x, y);
    } else {
      this.cursor.hidden = true;
      this.clearHover();
      this.status("请把手放入画面");
    }
  }
  draw(hands) {
    const x = this.context,
      w = this.canvas.width,
      h = this.canvas.height;
    x.clearRect(0, 0, w, h);
    x.lineWidth = 2.5;
    x.strokeStyle = "#89e7dc";
    for (const points of hands) {
      x.beginPath();
      for (const [a, b] of CONNECTIONS) {
        x.moveTo(points[a].x * w, points[a].y * h);
        x.lineTo(points[b].x * w, points[b].y * h);
      }
      x.stroke();
      points.forEach((p, i) => {
        x.beginPath();
        x.arc(p.x * w, p.y * h, i === 4 || i === 8 ? 5 : 3.2, 0, Math.PI * 2);
        x.fillStyle = i === 4 || i === 8 ? "#ffd99b" : "#b9fff2";
        x.fill();
      });
    }
  }
  clearHover() {
    this.hover?.classList.remove("dwell-hover");
    this.hover = null;
    this.hoverStart = 0;
    this.cursor.querySelector("svg").style.strokeDashoffset = "119.4";
  }
  dwell(x, y) {
    const now = performance.now();
    const hit = document.elementFromPoint(x, y)?.closest("[data-dwell]");
    if (!hit || hit.disabled) {
      this.clearHover();
      return;
    }
    if (this.hover !== hit) {
      this.clearHover();
      this.hover = hit;
      hit.classList.add("dwell-hover");
      this.hoverStart = now;
    }
    if (now < this.cooldown) {
      this.hoverStart = now;
      return;
    }
    const progress = Math.min(1, (now - this.hoverStart) / 1200);
    this.cursor.querySelector("svg").style.strokeDashoffset =
      119.4 * (1 - progress);
    if (progress === 1) {
      this.cooldown = now + 1600;
      hit.click();
      this.clearHover();
    }
  }
}


// 6. 页面交互
let selected = null,
  tab = "overview",
  scene = null,
  toastTimer;
function notify(message, duration = 5000) {
  $("toast").textContent = message;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").hidden = true), duration);
}
function renderInfo() {
  const p = selected === null ? SYSTEM : PLANETS[selected];
  $("archiveNumber").textContent =
    selected === null
      ? "SYS — 00"
      : "OBJ — " + String(selected + 1).padStart(2, "0");
  $("planetCategory").textContent = p.type;
  $("planetName").textContent = p.name;
  $("planetEnglish").textContent = p.en;
  $("planetDescription").textContent =
    tab === "overview" ? p.description : p.notes;
  $("planetFact").textContent = tab === "overview" ? p.fact : p.question;
  const stats =
    selected === null
      ? [
          ["中心恒星", "太阳", "SUN"],
          ["主要行星", "8", "颗"],
          ["行星类型", "3", "类"],
          ["我们的位置", "第 3", "轨道"],
        ]
      : [
          ["赤道直径", p.diameter, "km"],
          ["平均日距", p.distance, "AU"],
          ["公转周期", p.year, p.yearUnit],
          ["自转周期", p.rotation, p.rotationUnit],
        ];
  $("planetStats").innerHTML = stats
    .map(
      ([label, value, unit]) =>
        `<div><div class="stat-label">${label}</div><div class="stat-number">${value}<small>${unit}</small></div></div>`,
    )
    .join("");
  $("exploreBtn").innerHTML =
    selected === null
      ? "近观地球 "
      : "下一站 · " + PLANETS[(selected + 1) % 8].name + " ";
  $("overviewTab").setAttribute("aria-selected", String(tab === "overview"));
  $("factsTab").setAttribute("aria-selected", String(tab === "facts"));
  $("tabContent").setAttribute(
    "aria-labelledby",
    tab === "overview" ? "overviewTab" : "factsTab",
  );
}
function select(index) {
  selected = index;
  scene?.setFocus(index);
  renderInfo();
  document
    .querySelectorAll(".planet-card")
    .forEach((b, i) => b.setAttribute("aria-pressed", String(i === index)));
  $("overviewBtn").classList.toggle("active", index === null);
  $("topViewBtn").classList.remove("active");
  $("sceneTitle").textContent =
    index === null
      ? "把宇宙，握在手中。"
      : PLANETS[index].name + "，近一点看。";
  $("sceneSubtitle").textContent =
    index === null
      ? "从一颗星球出发，发现我们的太阳系。"
      : "拖动画布、放大图示，了解这颗行星。";
  $("viewLabel").textContent =
    index === null
      ? "SOL SYSTEM / 2D 平面观测"
      : PLANETS[index].en + " / 2D 行星特写";
}
$("planetDock").innerHTML = PLANETS.map(
  (p, i) =>
    `<button class="planet-card" data-dwell data-index="${i}" aria-pressed="false" aria-label="近观${p.name}"><span class="planet-thumbnail ${p.id}" style="background-color:${p.color}"></span><span><strong>${p.name}</strong><small>${p.en}</small></span></button>`,
).join("");
$("planetDock").addEventListener("click", (e) => {
  const b = e.target.closest("[data-index]");
  if (b) select(Number(b.dataset.index));
});
$("overviewBtn").addEventListener("click", () => select(null));
$("topViewBtn").addEventListener("click", () => {
  scene?.centerView();
  $("topViewBtn").classList.add("active");
  $("overviewBtn").classList.remove("active");
});
$("resetBtn").addEventListener("click", () => {
  scene?.reset();
  $("topViewBtn").classList.remove("active");
  $("overviewBtn").classList.toggle("active", selected === null);
});
$("zoomInBtn").addEventListener("click", () =>
  scene?.setZoom(scene.targetZoom * 1.25),
);
$("zoomOutBtn").addEventListener("click", () =>
  scene?.setZoom(scene.targetZoom / 1.25),
);
$("exploreBtn").addEventListener("click", () =>
  select(selected === null ? 2 : (selected + 1) % 8),
);
$("overviewTab").addEventListener("click", () => {
  tab = "overview";
  renderInfo();
});
$("factsTab").addEventListener("click", () => {
  tab = "facts";
  renderInfo();
});
function updatePause() {
  if (!scene) return;
  $("pauseBtn").setAttribute("aria-pressed", String(scene.paused));
  $("pauseBtn").innerHTML = scene.paused
    ? "▷ <span>继续运行</span>"
    : "Ⅱ <span>暂停运行</span>";
}
$("pauseBtn").addEventListener("click", () => {
  if (scene) {
    scene.paused = !scene.paused;
    updatePause();
  }
});
$("speedSelect").addEventListener("change", (e) => {
  if (scene) scene.speed = Number(e.target.value);
});
$("labelsBtn").addEventListener("click", () => {
  if (!scene) return;
  scene.labelsVisible = !scene.labelsVisible;
  scene.labelNodes.forEach(
    (n) => (n.hidden = !scene.labelsVisible || selected !== null),
  );
  $("labelsBtn").setAttribute("aria-pressed", String(scene.labelsVisible));
  $("labelsBtn").innerHTML =
    "标签 <span>" + (scene.labelsVisible ? "开" : "关") + "</span>";
});
$("helpBtn").addEventListener("click", () => $("helpDialog").showModal());
$("sourceBtn").addEventListener("click", () => $("sourcesDialog").showModal());
document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.querySelectorAll("[data-close]").forEach((b) => {
    b.dataset.dwell = "";
    b.addEventListener("click", () => dialog.close());
  });
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        dialog.close();
    }
  });
});
document.addEventListener("keydown", (e) => {
  if (
    e.target.closest("button,input,select,textarea,a") ||
    document.querySelector("dialog[open]")
  )
    return;
  if (/^[1-8]$/.test(e.key)) select(Number(e.key) - 1);
  else if (e.key === "0") select(null);
  else if (e.code === "Space") {
    e.preventDefault();
    $("pauseBtn").click();
  } else if (e.key === "+" || e.key === "=") $("zoomInBtn").click();
  else if (e.key === "-") $("zoomOutBtn").click();
  else if (e.key.toLowerCase() === "r") $("resetBtn").click();
});
renderInfo();
try {
  scene = new SolarScene($("scene"), {
    onSelect: select,
    onZoom: (z) => ($("zoomValue").textContent = z.toFixed(2) + "×"),
    onError: (message) => notify(message, 10000),
  });
  new HandController(scene, notify);
  $("sceneLoading").hidden = true;
  updatePause();
} catch (e) {
  console.error(e);
  $("sceneLoading").innerHTML =
    "<p>二维画布未能启动。<br>请使用支持 Canvas 2D 的浏览器。<br>本地运行请使用 VS Code 的 Live Server。</p>";
  $("cameraBtn").disabled = true;
  $("systemStatus").textContent = "二维画布不可用 · 仍可阅读行星资料";
}

if (location.protocol === "file:") {
  notify("页面可直接预览；使用摄像头请在 VS Code 中右键 index.html → Open with Live Server。", 12000);
}
})();
