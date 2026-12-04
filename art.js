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
async function createImages(urlList, category) {
  let destination;
  let source;
  switch (category) {
    case 0 /* DIGITAL */:
      source = document.getElementById("digital-toggle");
      destination = document.getElementById("digital-content");
      break;
    case 1 /* PEN_AND_INK */:
      source = document.getElementById("pen-and-ink-toggle");
      destination = document.getElementById("pen-and-ink-content");
      break;
    case 2 /* PIXEL */:
      source = document.getElementById("pixel-toggle");
      destination = document.getElementById("pixel-content");
      break;
    case 3 /* PHOTOSHOP */:
      source = document.getElementById("photoshop-toggle");
      destination = document.getElementById("photoshop-content");
      break;
    default:
      throw new Error("bad image category");
  }
  for (let url of urlList) {
    if (!destination) {
      return;
    }
    const div = document.createElement("div");
    div.className = "show-modal";
    const img = document.createElement("img");
    img.className = "art";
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
}
function addDescriptions(list, category) {
  let id = "";
  switch (category) {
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
  const descList = document.querySelectorAll(`#${id} .image-description`);
  if (list.length != descList.length) {
    throw new Error(`element / desc length mismatch: ${descList.length} vs ${list.length}`);
  }
  for (let i = 0;i < descList.length; i++) {
    descList[i].textContent = list[i];
  }
}
var modals = document.getElementsByClassName("show-modal");
for (let i of modals) {
  i.addEventListener("click", () => {
    showModal.call(i);
  });
}
var activeImageSource;
var activeImageDescription;
var modal = document.getElementById("modal");
var modalImage = document.getElementById("modal-img");
var modalCaption = document.getElementById("modal-caption");
function showModal() {
  modal.style.display = "flex";
  activeImageSource = this.firstChild.src;
  activeImageDescription = this.lastChild.textContent;
  updateModal();
}
modal.addEventListener("click", () => {
  modal.style.display = "none";
  activeImageSource = "";
  activeImageDescription = "";
  updateModal();
});
function updateModal() {
  modalImage.src = activeImageSource;
  modalCaption.textContent = activeImageDescription;
}
