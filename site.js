// Each page loads only the controls it contains.
function bindSlider(id, draw) {
  const slider = document.getElementById(id);
  if (!slider) return;
  const output = document.querySelector('output[for="' + id + '"]');
  const update = () => { output.textContent = draw(Number(slider.value)); };
  slider.addEventListener("input", update);
  update();
}

bindSlider("tide", level => {
  const canvas = document.querySelector("#coast");
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  ctx.fillStyle = "#204e51";
  ctx.fillRect(0, 0, width, height);
  // Layer curved elevation bands to form an abstract tidal chart.
  const colors = ["#346368", "#497c7c", "#629193", "#83aaa3", "#a8bfb0",
    "#ced0b4", "#ede0ba", "#e4cd9e", "#d8bc8e", "#c8ac83"];
  for (let band = 0; band < 70; band++) {
    const shift = band * 11 - 190 + (level - 50) * 1.2;
    const edge = y => shift + .62 * y + 60 * Math.sin(y / 82 + band / 22)
      + 24 * Math.cos(y / 47 - band / 34) + 8 * Math.sin(y / 23 + band / 18);
    ctx.beginPath();
    ctx.moveTo(width + 400, -5);
    for (let y = -5; y <= height + 5; y += 3) ctx.lineTo(edge(y), y);
    ctx.lineTo(width + 400, height + 5);
    ctx.closePath();
    ctx.fillStyle = colors[Math.min(9, Math.floor(band / 7))];
    ctx.fill();
    ctx.strokeStyle = band % 7 === 0 ? "#344c4760" : "#f9f1d95a";
    ctx.lineWidth = band % 7 === 0 ? 1.4 : .75;
    ctx.stroke();
  }
  return level + "%";
});

function drawLine(ctx, points, color, weight) {
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = weight;
  ctx.stroke();
}

bindSlider("window", size => {
  const ctx = document.querySelector("#wave").getContext("2d");
  ctx.clearRect(0, 0, 640, 240);
  const raw = Array.from({ length: 300 }, (_, i) =>
    125 + 57 * Math.sin(i / 26) + 24 * Math.sin(i * 1.8) + 12 * Math.cos(i * .59));
  const radius = (size - 1) / 2;
  const smooth = raw.map((_, i) => {
    const neighbors = raw.slice(Math.max(0, i - radius), i + radius + 1);
    return neighbors.reduce((sum, n) => sum + n, 0) / neighbors.length;
  });
  const points = data => data.map((y, i) => [8 + i * 2.08, y]);
  drawLine(ctx, points(raw), "#939e98", 1.5);
  drawLine(ctx, points(smooth), "#235e5a", 3);
  return size + " samples";
});

bindSlider("thick", thickness => {
  const ctx = document.querySelector("#bend").getContext("2d");
  ctx.clearRect(0, 0, 640, 240);
  const inertia = 10 * thickness ** 3 / 12;
  const displacement = 100 ** 3 / (3 * 70000 * inertia);
  ctx.fillStyle = "#243d36";
  ctx.fillRect(38, 35, 14, 160);
  drawLine(ctx, [[52, 70], [590, 70]], "#a2aea2", 1);
  const curve = Array.from({ length: 101 }, (_, i) => {
    const t = i / 100;
    return [52 + 538 * t, 70 + displacement * 130 * t ** 2 * (3 - t) / 2];
  });
  drawLine(ctx, curve, "#38756b", thickness * 2);
  return thickness + " mm thick · " + displacement.toFixed(3) + " mm tip deflection";
});

const filters = document.querySelectorAll("[data-filter]");
filters.forEach(button => button.addEventListener("click", () => {
  filters.forEach(other => other.setAttribute("aria-pressed", String(other === button)));
  document.querySelectorAll(".study").forEach(study => {
    study.hidden = button.dataset.filter !== "all" && button.dataset.filter !== study.id;
  });
}));
document.querySelector("#print")?.addEventListener("click", () => window.print());
