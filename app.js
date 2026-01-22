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
};


// containers
const canvas = document.querySelector(".canvas");
const Layers_box  = document.querySelector(".layers-container");



// Buttons
const rectangle_btn = document.querySelector(".rectangle-btn");
const Text_box_btn = document.querySelector(".text-box-btn");



LoadState();

// -------------------- Add Text Box --------------------
Text_box_btn.addEventListener("click", () => {
  const elementData = {
    id: crypto.randomUUID(),
    name:`text-box ${state.elements.length + 1}`,
    type: "text-box",
    width: 140,
    height: 80,
      x: Math.random() * (canvas.clientWidth - 140),
    y: Math.random() * (canvas.clientHeight - 80),
    rotation:0,
     zIndex: state.elements.length + 1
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
    name:`rectangle ${state.elements.length + 1}`,
    type: "rectangle",
    width: 140,
    height: 80,
   x: Math.random() * (canvas.clientWidth - 140),
    y: Math.random() * (canvas.clientHeight - 80),
    rotation:0,
    zIndex: state.elements.length + 1
  };
  state.elements.push(elementData);
  RenderElement(elementData);
  SaveState();
});

// -------------------- Render Element --------------------
function RenderElement({ id, type, width, height, x, y,zIndex }) {
  const elem = document.createElement("div");

  elem.dataset.id = id;
  elem.classList.add(type);
  elem.style.width = width + "px";
  elem.style.height = height + "px";
  elem.style.left = x + "px";
  elem.style.top = y + "px";
  elem.style.zIndex = zIndex;
  elem.style.transform = `rotate(${state.elements.find((elem)=> elem.id === id).rotation}deg)`;

  if (type === "text-box") elem.innerText = "Text";

  canvas.appendChild(elem); 
   
  RenderLayers()

  // Select
  elem.addEventListener("click", (e) => {
    e.stopPropagation();
    selectElement(id);
    CreateHandlers(id);
  });

  // Drag start
  elem.addEventListener("mousedown", (e) => {
    if (!elem.classList.contains("selected")) return;

    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
  });
}

// -------------------- Create Resize Handlers --------------------
function CreateHandlers(id) {
  document.querySelectorAll(".handler").forEach(h => h.remove());
  document.querySelectorAll(".rotation-handler").forEach(h => h.remove());
  const directions = ["right", "left", "top", "bottom"];
  const element = document.querySelector(`[data-id="${id}"]`);

   


directions.forEach(dir => {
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
     rotate_handler.innerHTML = `<i class="ri-clockwise-2-line"></i>`

     element.appendChild(rotate_handler);

     rotate_handler.addEventListener("mousedown",startRotation)

}
//------------- Rotation function ---------
function startRotation(e){
     e.stopPropagation();
          isRotating = true
          e.target.classList.add("rotation-handler-grabing");
          let element = e.target.parentElement;
          const id = element.dataset.id;
          const rect = element.getBoundingClientRect();
           centerX = rect.left + rect.width / 2;
  centerY = rect.top + rect.height / 2;

  rotateStartAngle =
    Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);

  const stateElement = state.elements.find(el => el.id === id);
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

    updateElementPosition(state.selectedElement, elem.offsetLeft, elem.offsetTop);
  }

  //Rotation
  if (isRotating && state.selectedElement) {
  const element = document.querySelector(
    `[data-id="${state.selectedElement}"]`
  );

  const angle =
    Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);

  const rotation = elementStartRotation + (angle - rotateStartAngle);

  element.style.transform = `rotate(${rotation}deg)`;

  const el = state.elements.find(e => e.id === state.selectedElement);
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
      parseInt(elem.style.height)
    );
  }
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
  const el = state.elements.find(e => e.id === id);
  if (el) {
    el.width = width;
    el.height = height;
  }
}

function updateElementPosition(id, x, y) {
  const el = state.elements.find(e => e.id === id);
  if (el) {
    el.x = x;
    el.y = y;
  }
}

// -------------------- Select --------------------
function selectElement(id) {
  document.querySelectorAll(".selected").forEach(e => e.classList.remove("selected"));
  document.querySelectorAll(".handler").forEach(h => h.remove());
document.querySelectorAll(".rotation-handler").forEach(r => r.remove());

  state.selectedElement = id;
  document.querySelector(`[data-id="${id}"]`).classList.add("selected");
  
}

// -------------------- Canvas Deselect --------------------
canvas.addEventListener("click", () => {
  state.selectedElement = null;
  document.querySelectorAll(".selected").forEach(e => e.classList.remove("selected"));
  document.querySelectorAll(".handler").forEach(h => h.remove());
    document.querySelectorAll(".rotation-handler").forEach(r => r.remove());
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
      h3.innerText = el.name || el.type;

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
      delete_btn.innerHTML = `<i class="ri-delete-bin-6-line"></i>`

      Controller_box.appendChild(uppward_btn);
      Controller_box.appendChild(downward_btn);
      Controller_box.appendChild(delete_btn);

      // ---------- events ----------
      Layer.addEventListener("click", () => {
        selectElement(el.id);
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

      delete_btn.addEventListener("click",function(e){
        e.stopPropagation();
       deleteElement(el.id);
      })

      

      // ---------- append ----------
      Layer.appendChild(headline);
      Layer.appendChild(Controller_box);
      Layers_box.appendChild(Layer);
    });
}

RenderLayers()

function deleteElement(id) {
  // 1. remove from state
  state.elements = state.elements.filter(el => el.id !== id);

  // 2. remove from canvas DOM
  const domEl = document.querySelector(`[data-id="${id}"]`);
  if (domEl) domEl.remove();

  // 3. reset selection
  if (state.selectedElement === id) {
    state.selectedElement = null;
  }

  // 4. re-render layers only
  RenderLayers();

  // 5. save clean state
  SaveState();
}

function moveLayerUp(id) {
  const sorted = [...state.elements].sort((a, b) => a.zIndex - b.zIndex);
  const index = sorted.findIndex(el => el.id === id);

  if (index === sorted.length - 1) return;

  const current = sorted[index];
  const above = sorted[index + 1];

  [current.zIndex, above.zIndex] = [above.zIndex, current.zIndex];

  applyZIndex();
}

function moveLayerDown(id) {
  const sorted = [...state.elements].sort((a, b) => a.zIndex - b.zIndex);
  const index = sorted.findIndex(el => el.id === id);

  if (index === 0) return;

  const current = sorted[index];
  const below = sorted[index - 1];

  [current.zIndex, below.zIndex] = [below.zIndex, current.zIndex];

  applyZIndex();
}

function applyZIndex() {
  state.elements.forEach(el => {
    const domEl = document.querySelector(`[data-id="${el.id}"]`);
    if (domEl) domEl.style.zIndex = el.zIndex;
  });

  RenderLayers();
  SaveState();
}



// -------------------- Local Storage --------------------
function SaveState() {
  localStorage.setItem("FigmaElements", JSON.stringify(state.elements));
}

function LoadState() {
  const saved = localStorage.getItem("FigmaElements");
  if (!saved) return;

  state.elements = JSON.parse(saved);

 
  canvas.innerHTML = "";

  state.elements.forEach(RenderElement);
}

