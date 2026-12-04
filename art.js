// art.ts
var fileName = "";
var path = "art/digital/" + fileName;
var ws;
if (!document.URL.includes("portfolio-website/")) {
  path = "/" + path;
  ws = new WebSocket("/art/");
  ws.addEventListener("message", (event) => {
    let msg = JSON.parse(event.data);
    let data;
    switch (msg.type) {
      case 1 /* ART_FILES */:
        data = msg.data;
        createImages(data.digital, 0 /* DIGITAL */);
        createImages(data.penAndInk, 1 /* PEN_AND_INK */);
        createImages(data.pixel, 2 /* PIXEL */);
        createImages(data.photoshop, 3 /* PHOTOSHOP */);
        break;
      case 2 /* DESCRIPTIONS */:
        data = msg.data;
        addDescriptions(data.digital, 0 /* DIGITAL */);
        addDescriptions(data.penAndInk, 1 /* PEN_AND_INK */);
        addDescriptions(data.pixel, 2 /* PIXEL */);
        addDescriptions(data.photoshop, 3 /* PHOTOSHOP */);
        break;
    }
  });
}
var coll = document.getElementsByClassName("collapsible");
for (let i = 0;i < coll.length; i++) {
  coll[i].addEventListener("click", function() {
    this.classList.toggle("active");
    var content = this.nextElementSibling;
    if (content.style.maxHeight) {
      content.style.maxHeight = "";
      content.style.paddingTop = "0";
      content.style.paddingBottom = "0";
    } else {
      content.style.maxHeight = "max-content";
      content.style.paddingTop = "5px";
      content.style.paddingBottom = "5px";
    }
  });
}
var digitalLength = 0;
var penAndInkLength = 0;
var pixelLength = 0;
var photoshopLength = 0;
async function createImages(urlList, category) {
  let destination;
  let source;
  switch (category) {
    case 0 /* DIGITAL */:
      source = document.getElementById("digital-toggle");
      destination = document.getElementById("digital-content");
      digitalLength = urlList.length;
      break;
    case 1 /* PEN_AND_INK */:
      source = document.getElementById("pen-and-ink-toggle");
      destination = document.getElementById("pen-and-ink-content");
      penAndInkLength = urlList.length;
      break;
    case 2 /* PIXEL */:
      source = document.getElementById("pixel-toggle");
      destination = document.getElementById("pixel-content");
      pixelLength = urlList.length;
      break;
    case 3 /* PHOTOSHOP */:
      source = document.getElementById("photoshop-toggle");
      destination = document.getElementById("photoshop-content");
      photoshopLength = urlList.length;
      break;
    default:
      throw new Error("bad image category for images");
  }
  for (let url of urlList) {
    if (!destination) {
      return;
    }
    const div = document.createElement("div");
    div.className = "show-modal";
    const img = document.createElement("img");
    img.className = "unselectable";
    img.style.width = "max-content";
    img.style.height = "max-content";
    img.style.maxHeight = "400px";
    img.style.maxWidth = "400px";
    div.append(img);
    div.append(document.createElement("br"));
    const span = document.createElement("span");
    span.textContent = "Description";
    span.className = "image-description";
    div.append(span);
    destination.append(div);
    div.style.paddingTop = "5px";
    div.style.paddingBottom = "5px";
    img.src = url;
  }
  addModalListeners();
}
function addDescriptions(list, category) {
  let id = getElementIdFromImageCategory(category);
  const descList = document.querySelectorAll(`#${id} .image-description`);
  if (list.length != descList.length) {
    throw new Error(`element / desc length mismatch: ${descList.length} vs ${list.length}`);
  }
  for (let i = 0;i < descList.length; i++) {
    descList[i].textContent = list[i];
  }
}
function getElementIdFromImageCategory(cat) {
  let id = "";
  switch (cat) {
    case 0 /* DIGITAL */:
      id = "digital-content";
      break;
    case 1 /* PEN_AND_INK */:
      id = "pen-and-ink-content";
      break;
    case 2 /* PIXEL */:
      id = "pixel-content";
      break;
    case 3 /* PHOTOSHOP */:
      id = "photoshop-content";
      break;
    default:
      throw new Error("bad description category");
  }
  return id;
}
function getImageCategoryFromElementId(id) {
  let cat;
  switch (id) {
    case "digital-content":
      cat = 0 /* DIGITAL */;
      break;
    case "pen-and-ink-content":
      cat = 1 /* PEN_AND_INK */;
      break;
    case "pixel-content":
      cat = 2 /* PIXEL */;
      break;
    case "photoshop-content":
      cat = 3 /* PHOTOSHOP */;
      break;
    default:
      throw new Error(`bad id given: ${id}`);
  }
  return cat;
}
function getLengthOfImageCategory(cat) {
  let len = 0;
  switch (cat) {
    case 0 /* DIGITAL */:
      len = digitalLength;
      break;
    case 1 /* PEN_AND_INK */:
      len = penAndInkLength;
      break;
    case 2 /* PIXEL */:
      len = pixelLength;
      break;
    case 3 /* PHOTOSHOP */:
      len = photoshopLength;
      break;
    default:
      throw new Error("bad image category for length");
  }
  return len;
}

class ActiveCategory {
  category = 0 /* DIGITAL */;
  length = 0;
  index = -1;
  imageSource = "";
  description = "";
  constructor(category, length, imageSource, description, index) {
    this.category = category;
    this.length = length;
    this.index = index;
    this.imageSource = imageSource;
    this.description = description;
  }
}
var modalCategory = new ActiveCategory(0 /* DIGITAL */, 0, "", "", -1);
var modals = document.getElementsByClassName("show-modal");
if (modals.length != 0) {
  addModalListeners();
}
function addModalListeners() {
  modals = document.getElementsByClassName("show-modal");
  for (let i = 0;i < modals.length; i++) {
    modals[i].addEventListener("click", () => {
      modalCategory.index = i;
      showModal.call(modals[i]);
    });
  }
}
var modal = document.getElementById("modal");
var modalImage = document.getElementById("modal-img");
var modalCaption = document.getElementById("modal-caption");
function showModal() {
  modal.style.display = "flex";
  let activeImageCaption = this.lastChild;
  console.log(activeImageCaption.parentNode.parentNode);
  let activeCategoryId = activeImageCaption.parentNode.parentNode.id;
  modalCategory.category = getImageCategoryFromElementId(activeCategoryId);
  modalCategory.length = getLengthOfImageCategory(getImageCategoryFromElementId(activeCategoryId));
  modalCategory.imageSource = this.firstChild.src;
  modalCategory.description = activeImageCaption.textContent;
  updateModal();
}
modal.addEventListener("click", () => {
  modal.style.display = "none";
  modalCategory.index = -1;
  modalCategory.length = 0;
  modalCategory.imageSource = "";
  modalCategory.description = "";
  updateModal();
}, { capture: true });
document.addEventListener("keydown", (event) => {
  const key = event.key;
  switch (key) {
    case "ArrowLeft":
      modalCategory.index != -1 && updateModal(modalCategory.index - 1);
      break;
    case "ArrowRight":
      modalCategory.index != -1 && updateModal(modalCategory.index + 1);
      break;
  }
});
var modalFileNumber = document.getElementById("modalFileNumber");
function updateModal(newIndex = -1) {
  if (newIndex >= 0 && newIndex <= modals.length - 1) {
    modalCategory.imageSource = modals[newIndex].firstChild.src;
    modalCategory.description = modals[newIndex].lastChild.textContent;
    modalCategory.index = newIndex;
  }
  modalFileNumber.textContent = modalCategory.index.toString() + " / " + modalCategory.length;
  modalImage.src = modalCategory.imageSource;
  modalCaption.textContent = modalCategory.description;
}
