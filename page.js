// The code on the page: coloured, with a button to copy it.
const WORDS = /(--[^\n]*)|("(?:\\.|[^"\\])*")|\b(local|function|end|if|then|else|elseif|not|return|nil|true|false|and|or)\b|\b(\d+(?:\.\d+)?)\b/g;
for (const pre of document.querySelectorAll("pre")) {
	const code = pre.firstElementChild, text = code.textContent;
	if (!("plain" in pre.dataset)) {
		code.textContent = "";
		let at = 0;
		for (const m of text.matchAll(WORDS)) {
			code.append(text.slice(at, m.index));
			const s = document.createElement("span");
			s.className = m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : "n";
			s.textContent = m[0];
			code.append(s);
			at = m.index + m[0].length;
		}
		code.append(text.slice(at));
	}
	const b = document.createElement("button");
	b.type = "button"; b.className = "copy"; b.textContent = "Copy";
	b.addEventListener("click", async () => {
		try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; }
		catch { getSelection().selectAllChildren(code); b.textContent = "Selected"; }
		setTimeout(() => b.textContent = "Copy", 1600);
	});
	pre.append(b);
	// a line too long for its box is scrolled to with the arrow keys too
	new ResizeObserver(() => { if (code.scrollWidth > code.clientWidth) code.tabIndex = 0; else code.removeAttribute("tabindex"); }).observe(code);
}

// The map at the top: a wide minimap, an addon's own icons on the game's part of it, and the same pins
// given to OpenMap - MiniMap. The picture is 5100 x 3570 units, a unit 2.77 yards.
{
const cv = document.getElementById("demo"), c = cv.getContext("2d"), tip = document.getElementById("tip");
const zoom = document.getElementById("zoom"), on = id => document.getElementById(id).checked, out = document.getElementById("zoomOut"), says = document.getElementById("says");
const YARD = 2.77, STOCK = 233, ME = [1832, 1204];
// from the map's middle to its top edge, in yards: 150 to 2,490, where the picture still fills it
const reach = () => 150 * Math.pow(16.6, zoom.value / 100);
// each zone's map on the picture: left, top, width, height
const MAPS = { 1420: [884, 598, 1652, 1131], 1421: [731, 1413, 1535, 1051], 1422: [1840, 775, 1572, 1076] };
const HERB = "#59d966", ORE = "#ffa040", CHEST = "#ffe066";
const PINS = [
	[1420, .62, .50, HERB, "Silverleaf"], [1420, .565, .60, HERB, "Peacebloom"], [1420, .535, .485, ORE, "Copper Vein"], [1420, .60, .585, HERB, "Silverleaf"],
	[1420, .47, .61, ORE, "Copper Vein"], [1420, .67, .57, CHEST, "Battered Chest"], [1420, .71, .46, HERB, "Peacebloom"], [1420, .43, .52, HERB, "Silverleaf"],
	[1420, .76, .60, ORE, "Copper Vein"], [1420, .38, .47, CHEST, "Battered Chest"], [1420, .33, .60, HERB, "Peacebloom"], [1420, .52, .71, HERB, "Silverleaf"],
	[1421, .47, .22, HERB, "Briarthorn"], [1421, .56, .33, ORE, "Tin Vein"], [1421, .40, .41, HERB, "Mageroyal"], [1422, .32, .57, HERB, "Goldthorn"], [1422, .45, .50, ORE, "Mithril Deposit"], [1422, .56, .62, CHEST, "Solid Chest"]
].map(([m, x, y, colour, title]) => { const r = MAPS[m]; return { x: r[0] + x * r[2], y: r[1] + y * r[3], colour, title }; });
// the road from Brill to the Bulwark, and two areas: a camp's shape and a circle
const ROAD = [[1832,1204],[1865,1200],[1900,1205],[1925,1230],[1948,1250],[1950,1275],[1947,1290],[1990,1290],[2040,1305],[2090,1335],[2125,1360],[2160,1395],[2200,1413],[2250,1410],[2310,1410]];
const AREAS = [
	{ title: "Agamand Mills", colour: "255 158 51", at: [[1590,970],[1720,945],[1775,1010],[1750,1090],[1640,1105],[1575,1050]] },
	{ title: "Silverleaf", colour: "89 217 102", at: Array.from({ length: 48 }, (_, i) => [1912 + Math.cos(i * Math.PI / 24) * 62, 1163 + Math.sin(i * Math.PI / 24) * 62]) }
];
PINS.at(-1).title = "Rare Spawn"; PINS.at(-1).edge = true; PINS.at(-1).colour = "#ff5a4d";
const pics = {};
function pic(src) {
	const p = pics[src] ??= Object.assign(new Image(), { src: "img/" + src, onload: draw });
	return p.complete && p.naturalWidth ? p : null;
}
let shown = [], zones = [];
function draw() {
	const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
	if (!w) return;
	if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
	const yards = reach(), s = h / 2 / (yards / YARD), near = yards <= STOCK;
	c.setTransform(dpr, 0, 0, dpr, 0, 0);
	c.clearRect(0, 0, w, h);
	c.save(); c.translate(w / 2, h / 2); c.scale(s, s); c.translate(-ME[0], -ME[1]);
	const all = pic("map/all.webp"); if (all) c.drawImage(all, 0, 0, 5100, 3570);
	if (s * dpr > .36) for (let i = 2; i < 5; i++) for (let j = 1; j < 4; j++) {
		if (Math.abs((i + .5) * 510 - ME[0]) > w / 2 / s + 256 || Math.abs((j + .5) * 510 - ME[1]) > h / 2 / s + 256) continue;
		const p = pic(`map/${i}_${j}.webp`); if (p) c.drawImage(p, i * 510 - 1, j * 510 - 1, 512, 512);
	}
	c.restore();
	const X = x => w / 2 + (x - ME[0]) * s, Y = y => h / 2 + (y - ME[1]) * s;
	const trace = at => { c.beginPath(); at.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); };
	zones = [];
	if (on("areas")) for (const a of AREAS) {
		trace(a.at); c.closePath();
		c.fillStyle = `rgb(${a.colour} / .27)`; c.fill(); c.strokeStyle = `rgb(${a.colour} / .8)`; c.lineWidth = 2; c.stroke();
		zones.push(a);
	}
	if (on("routes")) {
		trace(ROAD); c.lineJoin = c.lineCap = "round";
		c.strokeStyle = "rgb(13 10 8 / .55)"; c.lineWidth = 6; c.stroke(); c.strokeStyle = "#4fc2f7"; c.lineWidth = 3.5; c.stroke();
	}
	const size = Math.max(9, h * .042);
	let own = 0;
	shown = [];
	for (const p of PINS) {
		const x = w / 2 + (p.x - ME[0]) * s, y = h / 2 + (p.y - ME[1]) * s;
		if (x < size / 2 || x > w - size / 2 || y < size / 2 || y > h - size / 2) {
			if (!p.edge || !on("pins")) continue;
			// (an arrow on the edge, toward it)
			const dx = x - w / 2, dy = y - h / 2, k = Math.min((w / 2 - 14) / Math.abs(dx), (h / 2 - 14) / Math.abs(dy)), ex = w / 2 + dx * k, ey = h / 2 + dy * k;
			c.save(); c.translate(ex, ey); c.rotate(Math.atan2(dy, dx)); c.beginPath(); c.moveTo(11, 0); c.lineTo(-8, -8); c.lineTo(-3, 0); c.lineTo(-8, 8); c.closePath();
			c.fillStyle = p.colour; c.fill(); c.lineWidth = 1.5; c.strokeStyle = "#17130c"; c.stroke(); c.restore();
			shown.push([ex, ey, p]);
			continue;
		}
		// (the game's own minimap: a square in the middle, and only close up)
		const theirs = near && Math.abs(x - w / 2) < h / 2 * .93;
		if (theirs) own++; else if (!on("pins")) continue;
		shown.push([x, y, p]);
		c.beginPath(); c.arc(x, y, size / 2, 0, 7); c.fillStyle = p.colour; c.fill(); c.lineWidth = Math.max(1.5, size * .14); c.strokeStyle = "#17130c"; c.stroke();
	}
	if (near) { c.setLineDash([6, 6]); c.lineWidth = 1.5; c.strokeStyle = "rgb(255 255 255 / .75)"; c.strokeRect((w - h) / 2, 1, h, h - 2); c.setLineDash([]); }
	const me = pic("arrow.webp"); if (me) c.drawImage(me, w / 2 - 13, h / 2 - 13, 26, 26);
	out.textContent = `${(Math.round(yards * 2 / 10) * 10).toLocaleString("en-US")} yards, top to bottom`;
	zoom.setAttribute("aria-valuetext", out.textContent);
	const any = on("pins") || on("routes") || on("areas");
	const words = near
		? "Inside the dashed line is the game's own minimap, with the icons your addon puts there. " + (any ? "What you hand over carries on past it." : "Past it, there's nothing.")
		: any ? "Further out than the game's minimap goes, and it's all still there." : "Further out than the game's minimap goes, your icons have nowhere to show.";
	if (says.textContent !== words) says.textContent = words;
}
zoom.addEventListener("input", () => { tip.hidden = true; draw(); });
for (const id of ["pins", "routes", "areas"]) document.getElementById(id).addEventListener("change", () => { tip.hidden = true; draw(); });
const inside = (at, x, y) => { let yes = false; for (let i = 0, j = at.length - 1; i < at.length; j = i++) { const [a, b] = at[i], [p, q] = at[j]; if ((b > y) !== (q > y) && x < (p - a) * (y - b) / (q - b) + a) yes = !yes; } return yes; };
function point(ev) {
	const r = cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
	const at = shown.filter(p => Math.hypot(p[0] - x, p[1] - y) < 14).sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))[0];
	const u = r.height / 2 / (reach() / YARD);
	const zone = !at && zones.findLast(a => inside(a.at, ME[0] + (x - r.width / 2) / u, ME[1] + (y - r.height / 2) / u));
	tip.hidden = !(at || zone);
	if (tip.hidden) return;
	tip.innerHTML = "<b></b><span></span>"; tip.firstChild.textContent = (at ? at[2] : zone).title; tip.lastChild.textContent = at ? "Your addon's pin" : "Your addon's area";
	const [tx, ty] = at || [x, y];
	tip.style.left = Math.min(tx + 14, r.width - tip.offsetWidth - 4) + "px"; tip.style.top = Math.max(4, ty - tip.offsetHeight - 8) + "px";
}
cv.addEventListener("pointermove", point);
cv.addEventListener("pointerdown", point);
// (a finger lifted leaves it up, till the next tap)
cv.addEventListener("pointerleave", ev => { if (ev.pointerType !== "touch") tip.hidden = true; });
new ResizeObserver(draw).observe(cv);
draw();
}
