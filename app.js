// -------------------- Global Variables --------------------
let Deleted_element = null;

// -------------------- Dragging variables --------------------
let isDragging = false;
let startX = 0;
let startY = 0;

// -------------------- Resizing variables --------------------
let isResizing = false;
let currentResizer = null;

let resizeStartX = 0;
let resizeStartY = 0;
let resizeStartWidth = 0;
let resizeStartHeight = 0;
let resizeStartLeft = 0;
let resizeStartTop = 0;

// ---------------------Rotation variables --------------------
let isRotating = false;
let currentRotationHandler = null;
let rotateStartAngle = 0;
let elementStartRotation = 0;
let elementCenterX = 0;
let elementCenterY = 0;

// -------------------- Central State --------------------
const state = {
  elements: [],
  selectedElement: null,
  canvasBackground: "#1e1e1e",
};

// containers
const canvas = document.querySelector(".canvas");
const Layers_box = document.querySelector(".layers-container");
const Properties_panel = document.querySelector(".properties-panel");
const text_input_box = document.querySelector(".text-input-box");
const color_code = document.querySelector(".color-code");

// Buttons
const rectangle_btn = document.querySelector(".rectangle-btn");
const Text_box_btn = document.querySelector(".text-box-btn");
const Export_json_btn = document.querySelector(".json-export-btn");
const Export_html_btn = document.querySelector(".html-export-btn");

// inputs
const width_input = document.querySelector(".width-input");
const height_input = document.querySelector(".height-input");
const color_input = document.querySelector(".color-input");
const text_input = document.querySelector(".text-input");
const position_x_input = document.querySelector(".position-x-input");
const position_y_input = document.querySelector(".position-y-input");
const canvas_color_input = document.querySelector(".canvas-color-input");
const canvas_color_code = document.querySelector(".canvas-color-code");

LoadState();

// -------------------- Add Text Box --------------------
Text_box_btn.addEventListener("click", () => {
  const elementData = {
    id: crypto.randomUUID(),
    name: `text-box ${state.elements.length + 1}`,
    type: "text-box",
    width: 140,
    height: 80,

    backgroundColor: "#ffffff",
    x: Math.random() * (canvas.clientWidth - 140),
    y: Math.random() * (canvas.clientHeight - 80),
    rotation: 0,
    zIndex: state.elements.length + 1,
    textContent: "Text",
  };
  state.elements.push(elementData);
  RenderElement(elementData);
  SaveState();
  console.log("text btn clicked");
});

// -------------------- Add Rectangle --------------------
rectangle_btn.addEventListener("click", () => {
  const elementData = {
    id: crypto.randomUUID(),
    name: `rectangle ${state.elements.length + 1}`,
    type: "rectangle",
    width: 140,
    height: 80,
    backgroundColor: "#ffffff",
    x: Math.random() * (canvas.clientWidth - 140),
    y: Math.random() * (canvas.clientHeight - 80),
    rotation: 0,
    zIndex: state.elements.length + 1,
  };
  state.elements.push(elementData);
  RenderElement(elementData);
  SaveState();
});

// -------------------- Render Element --------------------
function RenderElement({
  id,
  type,
  width,
  height,
  backgroundColor,
  x,
  y,
  zIndex,
}) {
  const elem = document.createElement("div");
  const elementDimensions_box = document.createElement("div");
  elementDimensions_box.classList.add("element-dimensions-box");
  const elementDimensions_box_width = document.createElement("h2");
  const elementDimensions_box_height = document.createElement("h2");
  const elementDimensions_box_separator = document.createElement("h2");
  elementDimensions_box_separator.innerText = "×";
  elementDimensions_box_width.innerText = width + "px";
  elementDimensions_box_height.innerText = height + "px";
  elementDimensions_box.appendChild(elementDimensions_box_width);
  elementDimensions_box.appendChild(elementDimensions_box_separator);
  elementDimensions_box.appendChild(elementDimensions_box_height);

  elem.dataset.id = id;
  elem.classList.add(type);
  elem.style.width = width + "px";
  elem.style.height = height + "px";
  elem.style.backgroundColor = backgroundColor;
  elem.style.left = x + "px";
  elem.style.top = y + "px";
  elem.style.zIndex = zIndex;
  elem.style.transform = `rotate(${state.elements.find((elem) => elem.id === id).rotation}deg)`;

  if (type === "text-box") {
    const stateEl = state.elements.find((e) => e.id === id);
    elem.innerText = stateEl.textContent || "Text";
  }

  elem.appendChild(elementDimensions_box);
  elementDimensions_box.style.display = "none";
  canvas.appendChild(elem);

  RenderLayers();

  // Select
  elem.addEventListener("click", (e) => {
    e.stopPropagation();
    selectElement(id);
    CreateHandlers(id);
    Element_properties_panel(id);
  });

  // Drag start
  elem.addEventListener("mousedown", (e) => {
    if (!elem.classList.contains("selected")) return;

    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
  });
}

// --------------- Element properties panel -------------

function Element_properties_panel(id) {
  if (!id) return;

  if (Deleted_element === id) {
    console.log("deleted");

    Properties_panel.style.display = "none";
    return;
  }
  Properties_panel.style.display = "flex";
  const Element = state.elements.find((elem) => elem.id === id);
  text_input_box.style.display = Element.type === "text-box" ? "block" : "none";

  width_input.value = Element.width;
  height_input.value = Element.height;
  position_x_input.value = Element.x;
  position_y_input.value = Element.y;
  const normalizedColor = normalizeColor(Element.backgroundColor);
  color_input.value = normalizedColor;
  color_code.innerText = normalizedColor;
  text_input.value = Element.textContent || "";
  console.log(Element);
}

// --------------------- input event --------------------------

position_x_input.addEventListener("input", () => {
  if (!state.selectedElement) return;
  const el = state.elements.find((e) => e.id === state.selectedElement);
  const domEl = document.querySelector(`[data-id="${state.selectedElement}"]`);
  const value = parseInt(position_x_input.value) || 0;
  el.x = value;
  domEl.style.left = value + "px";
  SaveState();
});
position_y_input.addEventListener("input", () => {
  if (!state.selectedElement) return;
  const el = state.elements.find((e) => e.id === state.selectedElement);
  const domEl = document.querySelector(`[data-id="${state.selectedElement}"]`);
  const value = parseInt(position_y_input.value) || 0;
  el.y = value;
  domEl.style.top = value + "px";
  SaveState();
});

width_input.addEventListener("input", () => {
  if (!state.selectedElement) return;

  const elementDimensions_box = document.querySelector(
    `[data-id="${state.selectedElement}"] .element-dimensions-box`,
  );
  const box_width = elementDimensions_box.children[0];

  const el = state.elements.find((e) => e.id === state.selectedElement);
  const domEl = document.querySelector(`[data-id="${state.selectedElement}"]`);

  const value = Math.max(50, parseInt(width_input.value) || 0);

  el.width = value;
  box_width.innerText = value;
  domEl.style.width = value + "px";

  SaveState();
});

height_input.addEventListener("input", () => {
  if (!state.selectedElement) return;
  const elementDimensions_box = document.querySelector(
    `[data-id="${state.selectedElement}"] .element-dimensions-box`,
  );
  const box_height = elementDimensions_box.children[2];

  const el = state.elements.find((e) => e.id === state.selectedElement);
  const domEl = document.querySelector(`[data-id="${state.selectedElement}"]`);

  const value = Math.max(50, parseInt(height_input.value) || 0);

  el.height = value;
  box_height.innerText = value;
  domEl.style.height = value;

  SaveState();
});
color_input.addEventListener("input", () => {
  if (!state.selectedElement) return;

  const el = state.elements.find((e) => e.id === state.selectedElement);

  const domEl = document.querySelector(`[data-id="${state.selectedElement}"]`);

  const color = color_input.value;

  el.backgroundColor = color_input.value;
  domEl.style.backgroundColor = color_input.value;

  color_code.innerText = color;
  SaveState();
});
text_input.addEventListener("input", () => {
  if (!state.selectedElement) return;
  const el = state.elements.find((e) => e.id === state.selectedElement);

  const domEl = document.querySelector(`[data-id="${state.selectedElement}"]`);
  el.textContent = text_input.value || "Text box";
  domEl.innerText = text_input.value || "Text box";
  SaveState();
  RenderLayers();
});

// ---------------------- color format --------------------------
function normalizeColor(color) {
  // already 6-digit hex
  if (color.startsWith("#") && color.length === 7) {
    return color;
  }

  // short hex → full hex (#fff → #ffffff)
  if (color.startsWith("#") && color.length === 4) {
    return (
      "#" + color[1] + color[1] + color[2] + color[2] + color[3] + color[3]
    );
  }

  // rgb(...) → hex
  if (color.startsWith("rgb")) {
    const rgb = color.match(/\d+/g);
    return (
      "#" + rgb.map((v) => parseInt(v).toString(16).padStart(2, "0")).join("")
    );
  }

  return "#ffffff";
}

// -------------------- Create Resize Handlers --------------------
function CreateHandlers(id) {
  document.querySelectorAll(".handler").forEach((h) => h.remove());
  document.querySelectorAll(".rotation-handler").forEach((h) => h.remove());
  const directions = ["right", "left", "top", "bottom"];
  const element = document.querySelector(`[data-id="${id}"]`);

  directions.forEach((dir) => {
    const handler = document.createElement("div");
    handler.className = `handler ${dir}-handler`;

    handler.addEventListener("mousedown", (e) => {
      e.stopPropagation();
      currentResizer = dir;
      isResizing = true;

      resizeStartX = e.clientX;
      resizeStartY = e.clientY;

      resizeStartWidth = parseInt(element.style.width);
      resizeStartHeight = parseInt(element.style.height);
      resizeStartLeft = parseInt(element.style.left);
      resizeStartTop = parseInt(element.style.top);
    });

    element.appendChild(handler);
  });
  const rotate_handler = document.createElement("div");
  rotate_handler.classList.add("rotation-handler");
  rotate_handler.innerHTML = `<i class="ri-clockwise-2-line"></i>`;

  element.appendChild(rotate_handler);

  rotate_handler.addEventListener("mousedown", startRotation);
}
//------------- Rotation function ---------
function startRotation(e) {
  e.stopPropagation();
  isRotating = true;
  e.target.classList.add("rotation-handler-grabing");
  let element = e.target.parentElement;
  const id = element.dataset.id;
  const rect = element.getBoundingClientRect();
  centerX = rect.left + rect.width / 2;
  centerY = rect.top + rect.height / 2;

  rotateStartAngle =
    Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);

  const stateElement = state.elements.find((el) => el.id === id);
  elementStartRotation = stateElement.rotation || 0;
  console.log(rect);
}

// -------------------- Mouse Move --------------------
canvas.addEventListener("mousemove", (e) => {
  const elem = document.querySelector(`[data-id="${state.selectedElement}"]`);
  if (!elem) return;

  // Drag
  if (isDragging) {
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    elem.style.left = elem.offsetLeft + dx + "px";
    elem.style.top = elem.offsetTop + dy + "px";

    startX = e.clientX;
    startY = e.clientY;

    updateElementPosition(
      state.selectedElement,
      elem.offsetLeft,
      elem.offsetTop,
    );
    position_x_input.value = parseInt(elem.style.left);
    position_y_input.value = parseInt(elem.style.top);
  }

  //Rotation
  if (isRotating && state.selectedElement) {
    const element = document.querySelector(
      `[data-id="${state.selectedElement}"]`,
    );

    const angle =
      Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);

    const rotation = elementStartRotation + (angle - rotateStartAngle);

    element.style.transform = `rotate(${rotation}deg)`;

    const el = state.elements.find((e) => e.id === state.selectedElement);
    if (el) el.rotation = rotation;
  }

  // Resize
  if (isResizing) {
    if (currentResizer === "right") {
      const w = resizeStartWidth + (e.clientX - resizeStartX);
      elem.style.width = Math.max(50, w) + "px";
    }

    if (currentResizer === "left") {
      const dx = e.clientX - resizeStartX;
      const w = resizeStartWidth - dx;
      if (w > 50) {
        elem.style.width = w + "px";
        elem.style.left = resizeStartLeft + dx + "px";
      }
    }

    if (currentResizer === "bottom") {
      const h = resizeStartHeight + (e.clientY - resizeStartY);
      elem.style.height = Math.max(50, h) + "px";
    }

    if (currentResizer === "top") {
      const dy = e.clientY - resizeStartY;
      const h = resizeStartHeight - dy;
      if (h > 50) {
        elem.style.height = h + "px";
        elem.style.top = resizeStartTop + dy + "px";
      }
    }

    updateElementSize(
      state.selectedElement,
      parseInt(elem.style.width),
      parseInt(elem.style.height),
    );
    width_input.value = parseInt(elem.style.width);
    height_input.value = parseInt(elem.style.height);
    position_x_input.value = parseInt(elem.style.left);
    position_y_input.value = parseInt(elem.style.top);
    const box = elem.querySelector(".element-dimensions-box");
    if (box) {
      box.children[0].innerText = parseInt(elem.style.width);
      box.children[2].innerText = parseInt(elem.style.height);
    }
  }
});
// ----------------- canvas color change --------------------
canvas_color_input.addEventListener("input", () => {
  const color = canvas_color_input.value;

  canvas.style.backgroundColor = color;
  state.canvasBackground = color;

  canvas_color_code.innerText = color;
  SaveState();
});

// -------------------- Mouse Up --------------------
canvas.addEventListener("mouseup", () => {
  isDragging = false;
  isResizing = false;
  isRotating = false;
  currentResizer = null;
  SaveState();
});

// -------------------- State Helpers --------------------
function updateElementSize(id, width, height) {
  const el = state.elements.find((e) => e.id === id);
  if (el) {
    el.width = width;
    el.height = height;
  }
}

function updateElementPosition(id, x, y) {
  const el = state.elements.find((e) => e.id === id);
  if (el) {
    el.x = x;
    el.y = y;
  }
}

// -------------------- Select --------------------
function selectElement(id) {
  if (state.selectedElement === id) return;

  document
    .querySelectorAll(".selected")
    .forEach((e) => e.classList.remove("selected"));
  document.querySelectorAll(".handler").forEach((h) => h.remove());
  document.querySelectorAll(".rotation-handler").forEach((r) => r.remove());
  document
    .querySelectorAll(".element-dimensions-box")
    .forEach((b) => (b.style.display = "none"));

  state.selectedElement = id;
  document.querySelector(`[data-id="${id}"]`).classList.add("selected");
  const box = document.querySelector(
    `[data-id="${id}"] .element-dimensions-box`,
  );
  if (box) {
    box.style.display = "flex";
  }
}

// -------------------- Canvas Deselect --------------------
canvas.addEventListener("click", () => {
  state.selectedElement = null;
  Properties_panel.style.display = "none";
  const box = document.querySelectorAll(`.element-dimensions-box`);
  box.forEach((b) => (b.style.display = "none"));

  document
    .querySelectorAll(".selected")
    .forEach((e) => e.classList.remove("selected"));
  document.querySelectorAll(".handler").forEach((h) => h.remove());
  document.querySelectorAll(".rotation-handler").forEach((r) => r.remove());
});

// --------------------- Render Layers -----------------------

function RenderLayers() {
  Layers_box.innerHTML = "";

  [...state.elements]
    .sort((a, b) => b.zIndex - a.zIndex)
    .forEach((el) => {
      const Layer = document.createElement("div");
      Layer.classList.add("layer");

      if (state.selectedElement === el.id) {
        Layer.classList.add("layer-active");
      }

      // ---------- headline ----------
      const headline = document.createElement("div");
      headline.classList.add("headline");

      const shapeLogo = document.createElement("span");
      shapeLogo.innerHTML =
        el.type === "rectangle"
          ? `<i class="ri-rectangle-line"></i>`
          : `<i class="ri-t-box-line"></i>`;

      const h3 = document.createElement("h3");
      h3.innerText = el.textContent || el.type;

      headline.appendChild(shapeLogo);
      headline.appendChild(h3);

      // ---------- controller ----------
      const Controller_box = document.createElement("div");
      Controller_box.classList.add("controller-box");

      const uppward_btn = document.createElement("div");
      uppward_btn.classList.add("uppward-btn");
      uppward_btn.innerHTML = `<i class="ri-arrow-up-s-line"></i>`;

      const downward_btn = document.createElement("div");
      downward_btn.classList.add("downward-btn");
      downward_btn.innerHTML = `<i class="ri-arrow-down-s-line"></i>`;

      const delete_btn = document.createElement("div");
      delete_btn.classList.add("delete-btn");
      delete_btn.innerHTML = `<i class="ri-delete-bin-6-line"></i>`;

      Controller_box.appendChild(uppward_btn);
      Controller_box.appendChild(downward_btn);
      Controller_box.appendChild(delete_btn);

      // ---------- events ----------
      Layer.addEventListener("click", () => {
        selectElement(el.id);
        Element_properties_panel(el.id);
        CreateHandlers(el.id);
        Layer.classList.add("layer-active");
        RenderLayers();
      });

      uppward_btn.addEventListener("click", (e) => {
        e.stopPropagation();
        moveLayerUp(el.id);
      });

      downward_btn.addEventListener("click", (e) => {
        e.stopPropagation();
        moveLayerDown(el.id);
      });

      delete_btn.addEventListener("click", function (e) {
        e.stopPropagation();
        deleteElement(el.id);
      });

      // ---------- append ----------
      Layer.appendChild(headline);
      Layer.appendChild(Controller_box);
      Layers_box.appendChild(Layer);
    });
}

RenderLayers();

function deleteElement(id) {
  Deleted_element = id;
  console.log(Deleted_element);

  // 1. remove from state
  state.elements = state.elements.filter((el) => el.id !== id);

  // 2. remove from canvas DOM
  const domEl = document.querySelector(`[data-id="${id}"]`);
  if (domEl) domEl.remove();

  // 3. reset selection
  if (state.selectedElement === id) {
    state.selectedElement = null;
  }

  // 4. re-render layers only
  RenderLayers();

  Element_properties_panel(id);

  // 5. save clean state
  SaveState();
}

function moveLayerUp(id) {
  const sorted = [...state.elements].sort((a, b) => a.zIndex - b.zIndex);
  const index = sorted.findIndex((el) => el.id === id);

  if (index === sorted.length - 1) return;

  const current = sorted[index];
  const above = sorted[index + 1];

  [current.zIndex, above.zIndex] = [above.zIndex, current.zIndex];

  applyZIndex();
}

function moveLayerDown(id) {
  const sorted = [...state.elements].sort((a, b) => a.zIndex - b.zIndex);
  const index = sorted.findIndex((el) => el.id === id);

  if (index === 0) return;

  const current = sorted[index];
  const below = sorted[index - 1];

  [current.zIndex, below.zIndex] = [below.zIndex, current.zIndex];

  applyZIndex();
}

function applyZIndex() {
  state.elements.forEach((el) => {
    const domEl = document.querySelector(`[data-id="${el.id}"]`);
    if (domEl) domEl.style.zIndex = el.zIndex;
  });

  RenderLayers();
  SaveState();
}

// -------------------- Keyboard Events --------------------

document.addEventListener("keydown", (e) => {
  if (!state.selectedElement) return;

  if (e.key === "Delete") {
    deleteElement(state.selectedElement);
  }
  if (e.key === "ArrowUp") {
    e.preventDefault();
    const el = document.querySelector(`[data-id="${state.selectedElement}"]`);
    el.style.top = el.offsetTop - 10 + "px";
    updateElementPosition(state.selectedElement, el.offsetLeft, el.offsetTop);
    SaveState();
  }
  if (e.key === "ArrowDown") {
    e.preventDefault();
    const el = document.querySelector(`[data-id="${state.selectedElement}"]`);
    el.style.top = el.offsetTop + 10 + "px";
    updateElementPosition(state.selectedElement, el.offsetLeft, el.offsetTop);
    SaveState();
  }
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    const el = document.querySelector(`[data-id="${state.selectedElement}"]`);
    el.style.left = el.offsetLeft - 10 + "px";
    updateElementPosition(state.selectedElement, el.offsetLeft, el.offsetTop);
    SaveState();
  }
  if (e.key === "ArrowRight") {
    e.preventDefault();
    const el = document.querySelector(`[data-id="${state.selectedElement}"]`);
    el.style.left = el.offsetLeft + 10 + "px";
    updateElementPosition(state.selectedElement, el.offsetLeft, el.offsetTop);
    SaveState();
  }
});

// -------------------- Local Storage --------------------
function SaveState() {
  localStorage.setItem(
    "FigmaElements",
    JSON.stringify({
      elements: state.elements,
      canvasBackground: state.canvasBackground,
    }),
  );
}

function LoadState() {
  const saved = localStorage.getItem("FigmaElements");
  if (!saved) return;

  const data = JSON.parse(saved);

  state.elements = data.elements || [];
  state.canvasBackground = data.canvasBackground || "#1e1e1e";

  canvas.style.backgroundColor = state.canvasBackground;

  canvas_color_input.value = state.canvasBackground;
  canvas_color_code.innerText = state.canvasBackground;

  canvas.innerHTML = "";
  state.elements.forEach(RenderElement);
}

// --------------------- Export functions --------------------------

Export_json_btn.addEventListener("click", exportToJSON);
Export_html_btn.addEventListener("click", exportToHTML);

function exportToJSON() {
  const data = {
    elements: state.elements,
  };

  const json = JSON.stringify(data, null, 2);

  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "canvas-design.json";
  a.click();

  URL.revokeObjectURL(url);
}

function generateHTML() {
  const elementsHTML = state.elements
    .sort((a, b) => a.zIndex - b.zIndex)
    .map((el) => {
      const commonStyles = `
        position:absolute;
        left:${el.x}px;
        top:${el.y}px;
        width:${el.width}px;
        height:${el.height}px;
        background:${el.backgroundColor};
        transform:rotate(${el.rotation}deg);
        z-index:${el.zIndex};
        display:flex;
        align-items:center;
        justify-content:center;
        box-sizing:border-box;
      `;

      if (el.type === "text-box") {
        return `
          <div style="${commonStyles}">
            ${el.textContent || "Text"}
          </div>
        `;
      }

      if (el.type === "rectangle") {
        return `
          <div style="${commonStyles}"></div>
        `;
      }

      return "";
    })
    .join("");

  return `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Exported Design</title>
</head>
<body style="margin:0;">
  <div style="
    position:relative;
    width:${canvas.clientWidth}px;
    height:${canvas.clientHeight}px;
    background:${state.canvasBackground};
    overflow:hidden;
  ">
    ${elementsHTML}
  </div>
</body>
</html>
`;
}

function exportToHTML() {
  const html = generateHTML();

  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "canvas-design.html";
  a.click();

  URL.revokeObjectURL(url);
}
