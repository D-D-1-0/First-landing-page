const addSpaceButton = document.getElementById("add-space");
const freeDrawButton = document.getElementById("free-draw");
const finishSpaceButton = document.getElementById("finish-space");
const status = document.getElementById("status");
const floorPlan = document.getElementById("floor-plan");
const drawingLayer = document.getElementById("drawing-layer");
const clearDrawingButton = document.getElementById("clear-drawing");


let drawingMode = null;
let isPointerDown = false;
let points = [];

addSpaceButton.addEventListener("click", () => {
  startDrawing("points");
  status.textContent = "Click around the space to place points.";
});

freeDrawButton.addEventListener("click", () => {
  startDrawing("free");
  status.textContent = "Drag around the space, then click Finish space.";
});

function startDrawing(mode) {
  points = [];
  drawingMode = mode;
  finishSpaceButton.disabled = false;
  drawingLayer.querySelector("#preview")?.remove();
}

floorPlan.addEventListener("click", (event) => {
  if (drawingMode === "points") {
    addPoint(event);
    showPreview();
    return;
  }

  const clickedSpace = event.target.closest(".space-shape");

  document.querySelectorAll(".space-shape.selected").forEach((shape) => {
    shape.classList.remove("selected");
  });

  if (!clickedSpace) {
    status.textContent = "No space selected.";
    return;
  }

  clickedSpace.classList.add("selected");
  status.textContent = "Space selected. Notes and reminders can go here.";
});



floorPlan.addEventListener("pointerdown", (event) => {
  if (drawingMode !== "free") return;

  event.preventDefault();
  isPointerDown = true;
  floorPlan.setPointerCapture(event.pointerId);
  addPoint(event);
  showPreview();
});

floorPlan.addEventListener("pointermove", (event) => {
  if (drawingMode !== "free" || !isPointerDown) return;

  const bounds = floorPlan.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * 100;
  const y = ((event.clientY - bounds.top) / bounds.height) * 100;
  const lastPoint = points[points.length - 1];

  // Ignore very tiny movements so we don't store too many points.
  const distanceInPixels = Math.hypot(
  ((x - lastPoint.x) * bounds.width) / 100,
  ((y - lastPoint.y) * bounds.height) / 100
  );

if (distanceInPixels > 8) {
    points.push({ x, y });
    showPreview();
  }
});

floorPlan.addEventListener("pointerup", () => {
  isPointerDown = false;
});

finishSpaceButton.addEventListener("click", () => {
  if (points.length < 3) {
    status.textContent = "Place at least 3 points to finish a space.";
    return;
  }

  const shape = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
  shape.setAttribute("points", points.map(point => `${point.x},${point.y}`).join(" "));
  shape.setAttribute("class", "space-shape");
  drawingLayer.appendChild(shape);

  drawingLayer.querySelector("#preview")?.remove();
  points = [];
  drawingMode = null;
  finishSpaceButton.disabled = true;
  status.textContent = "Space added. Select a drawing button to add another.";
});

clearDrawingButton.addEventListener("click", () => {
  if (
    drawingLayer.children.length > 0 &&
    !window.confirm("Clear all spaces? This can't be undone.")
  ) {
    return;
  }

  drawingLayer.replaceChildren();
  points = [];
  drawingMode = null;
  isPointerDown = false;
  finishSpaceButton.disabled = true;
  status.textContent = "Drawing cleared.";
});


function addPoint(event) {
  const bounds = floorPlan.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * 100;
  const y = ((event.clientY - bounds.top) / bounds.height) * 100;
  points.push({ x, y });
}

function showPreview() {
  drawingLayer.querySelector("#preview")?.remove();

  const preview = document.createElementNS("http://www.w3.org/2000/svg", "g");
  preview.setAttribute("id", "preview");

  if (points.length >= 2) {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
    line.setAttribute("points", points.map(point => `${point.x},${point.y}`).join(" "));
    line.setAttribute("class", "preview-line");
    preview.appendChild(line);
  }

  if (drawingMode === "points") {
    for (const point of points) {
      const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      dot.setAttribute("cx", point.x);
      dot.setAttribute("cy", point.y);
      dot.setAttribute("r", "0.8");
      dot.setAttribute("class", "preview-dot");
      preview.appendChild(dot);
    }
  }

  drawingLayer.appendChild(preview);
}
