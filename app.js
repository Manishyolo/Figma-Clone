let isDragging = false;
let startX = 0;
let startY = 0;

//centeral state
const state = {
  elements: [],
  selectedElement: null,
};

const canvas = document.querySelector(".canvas");

//btns
const rectangle_btn = document.querySelector(".rectangle-btn");
const Text_box_btn = document.querySelector(".text-box-btn");
const LayerContainer = document.querySelector(".layers-box")



LoadState();

Text_box_btn.addEventListener("click", function () {
  const elementData = {
    id: crypto.randomUUID(),
    type: "text-box",
    width: 140,
    height: 80,
    x: Math.random() * (canvas.clientWidth - 140),
    y: Math.random() * (canvas.clientHeight - 80),
  };
  state.elements.push(elementData);
  RenderElement(elementData);
  SaveState();
});

rectangle_btn.addEventListener("click", function () {
  const elementData = {
    id: crypto.randomUUID(),
    type: "rectangle",
    width: 140,
    height: 80,
    x: Math.random() * (canvas.clientWidth - 140),
    y: Math.random() * (canvas.clientHeight - 80),
  };
  state.elements.push(elementData);
  RenderElement(elementData);
  SaveState();
});

function RenderElement({ id, type, width, height, x, y }) {

   
  const elem = document.createElement("div");

  elem.dataset.id = id;
  elem.classList.add(type === "rectangle" ? "rectangle" : "text-box");
  elem.style.width = width + "px";
  elem.style.height = height + "px";
  elem.style.left = x + "px";
  elem.style.top = y + "px";

  if (type === "text-box") {
    elem.innerText = "Text";
  }

  canvas.appendChild(elem);

  elem.addEventListener("click", function (e) {
    e.stopPropagation();
    selectElement(e.target.dataset.id);
    CreateHandlers(e.target.dataset.id)
  });

  elem.addEventListener("mousedown", function (e) {
    if (!elem.classList.contains("selected")) return;

    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;

    console.log(startX, startY);
  });

  
}

function CreateHandlers(id){
  
     document.querySelectorAll(".right-handler").forEach((elem)=>{
          elem.classList.remove("right-handler");
     })
     document.querySelectorAll(".left-handler").forEach((elem)=>{
          elem.classList.remove("left-handler");
     })
     document.querySelectorAll(".top-handler").forEach((elem)=>{
          elem.classList.remove("top-handler");
     })
     document.querySelectorAll(".bottom-handler").forEach((elem)=>{
          elem.classList.remove("bottom-handler");
     })

   let element = document.querySelector(`[data-id="${id}"]`);
   console.log(element);
   let righthandler = document.createElement("div");
   let lefthandler = document.createElement("div");
   let tophandler = document.createElement("div");
   let bottomhandler = document.createElement("div");

     
     righthandler.classList.add("right-handler");
      lefthandler.classList.add("left-handler");
      tophandler.classList.add("top-handler");
      bottomhandler.classList.add("bottom-handler");

     element.appendChild(righthandler);
     element.appendChild(lefthandler);
     element.appendChild(tophandler);
     element.appendChild(bottomhandler);
}

document.addEventListener("mousemove", function (e) {
  if (!isDragging || !state.selectedElement) return;

  const elem = document.querySelector(`[data-id="${state.selectedElement}"]`);

  console.log("akakkakak", state.selectedElement);
  const dx = e.clientX - startX;
  const dy = e.clientY - startY;

  const newX = elem.offsetLeft + dx;
  const newY = elem.offsetTop + dy;

  elem.style.left = newX + "px";
  elem.style.top = newY + "px";

  startX = e.clientX;
  startY = e.clientY;

  updateElementPosition(state.selectedElement, newX, newY);
});
document.addEventListener("mouseup", function () {
  if (!isDragging) return;

  isDragging = false;
  SaveState();
});
function updateElementPosition(id, x, y) {
  const element = state.elements.find(el => el.id === id);
  if (!element) return;

  element.x = x;
  element.y = y;
}


function selectElement(id) {
  document.querySelectorAll(".selected").forEach((element) => {
    element.classList.remove("selected");
  });
  state.selectedElement = id;

  const elem = document.querySelector(`[data-id="${id}"]`);
  elem.classList.add("selected");
  console.log(state.selectedElement);
  
}

canvas.addEventListener("click", function () {
  state.selectedElement = null;
  document.querySelectorAll(".selected").forEach((elem) => {
    elem.classList.remove("selected");
  });
   document.querySelectorAll(".right-handler").forEach((elem)=>{
          elem.classList.remove("right-handler");
     })
    document.querySelectorAll(".left-handler").forEach((elem)=>{
          elem.classList.remove("left-handler");
     })
     document.querySelectorAll(".top-handler").forEach((elem)=>{
          elem.classList.remove("top-handler");
     })
     document.querySelectorAll(".bottom-handler").forEach((elem)=>{
          elem.classList.remove("bottom-handler");
     })
});

function SaveState() {
  localStorage.setItem("FigmaElements", JSON.stringify(state.elements));
}
function LoadState() {
    
  const savedElements = localStorage.getItem("FigmaElements");
  if (!savedElements) return;

  const elements = JSON.parse(savedElements);

  state.elements = elements;
  console.log(elements);
  elements.forEach((elem) => {
    RenderElement(elem);
  });
}
console.log(state.elements);

