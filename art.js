// art.ts
var fileName = "";
var path = "art/digital/" + fileName;
var ws;
if (!document.URL.includes("portfolio-website/")) {
  path = "/" + path;
  ws = new WebSocket("/");
  ws.addEventListener("message", (event) => {
    let msg = JSON.parse(event.data);
    let data;
    switch (msg.type) {
      case 1 /* ART_FILES */:
        data = msg.data;
        createImages(data.digital, 0 /* DIGITAL */);
        createImages(data.penAndInk, 2 /* PEN_AND_INK */);
        createImages(data.pixel, 1 /* PIXEL */);
        createImages(data.photoshop, 3 /* PHOTOSHOP */);
        break;
      case 2 /* DESCRIPTIONS */:
        data = msg.data;
        addDescriptions(data.digital, 0 /* DIGITAL */);
        addDescriptions(data.penAndInk, 2 /* PEN_AND_INK */);
        addDescriptions(data.pixel, 1 /* PIXEL */);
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

class ThumbGif {
  filename = "";
  url = "";
  videoUrl = "";
  constructor(filename, url) {
    this.filename = filename;
    this.url = url;
  }
}
var thumbGifs = [];
var ImageCategory;
((ImageCategory) => {
  ImageCategory[ImageCategory["DIGITAL"] = 0] = "DIGITAL";
  ImageCategory[ImageCategory["PIXEL"] = 1] = "PIXEL";
  ImageCategory[ImageCategory["PEN_AND_INK"] = 2] = "PEN_AND_INK";
  ImageCategory[ImageCategory["PHOTOSHOP"] = 3] = "PHOTOSHOP";
})(ImageCategory ||= {});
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
    case 2 /* PEN_AND_INK */:
      source = document.getElementById("pen-and-ink-toggle");
      destination = document.getElementById("pen-and-ink-content");
      penAndInkLength = urlList.length;
      break;
    case 1 /* PIXEL */:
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
  if (!destination) {
    return;
  }
  for (let url of urlList) {
    if (url.indexOf(".gif") != -1 && url.indexOf("_THUMB") != -1) {
      thumbGifs.push(new ThumbGif(url.substring(url.lastIndexOf("/") + 1, url.indexOf(".gif")), url));
    }
  }
  function createImageElement(parent, source) {
    const img = document.createElement("img");
    img.className = "unselectable";
    img.style.width = "max-content";
    img.style.height = "max-content";
    img.style.maxHeight = "400px";
    img.style.maxWidth = "400px";
    parent.append(img);
    img.src = source;
    return img;
  }
  for (let url of urlList) {
    const div = document.createElement("div");
    div.className = "show-modal";
    if (url.includes(".mp4")) {
      const videoName = url.substring(url.lastIndexOf("/") + 1, url.indexOf(".mp4"));
      const video = document.createElement("video");
      video.style.width = "max-content";
      video.style.height = "max-content";
      video.style.maxHeight = "400px";
      video.style.maxWidth = "400px";
      video.muted = true;
      video.controls = false;
      video.autoplay = true;
      video.disablePictureInPicture = true;
      video.loop = true;
      video.tabIndex = -1;
      video.oncontextmenu = () => {
        return false;
      };
      video.addEventListener("focus", (e) => {
        e.stopPropagation();
      });
      const foundGif = thumbGifs.find(({ filename }) => filename.substring(0, filename.indexOf("_THUMB")) == videoName);
      if (foundGif) {
        createImageElement(div, foundGif.url);
        foundGif.videoUrl = url;
      } else {
        div.append(video);
        video.src = url;
      }
    } else if (url.includes("_THUMB")) {
      continue;
    } else {
      createImageElement(div, url);
    }
    div.append(document.createElement("br"));
    const span = document.createElement("span");
    span.textContent = "Description";
    span.className = "image-description";
    div.append(span);
    destination.append(div);
    div.style.paddingTop = "5px";
    div.style.paddingBottom = "5px";
  }
  addModalListeners();
}
function addDescriptions(list, category) {
  let id = getElementIdFromImageCategory(category);
  const descList = document.querySelectorAll(`#${id} .image-description`);
  for (let i = list.length - 1;i >= 0; i--) {
    if (list[i] == "") {
      list.splice(i, 1);
    }
  }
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
    case 2 /* PEN_AND_INK */:
      id = "pen-and-ink-content";
      break;
    case 1 /* PIXEL */:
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
      cat = 2 /* PEN_AND_INK */;
      break;
    case "pixel-content":
      cat = 1 /* PIXEL */;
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
    case 2 /* PEN_AND_INK */:
      len = penAndInkLength;
      break;
    case 1 /* PIXEL */:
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
var modalVideo = document.getElementById("modal-video");
var modalCaption = document.getElementById("modal-caption");
function showModal() {
  modal.style.display = "flex";
  let activeImageCaption = this.lastChild;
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
    case "ArrowUp":
      event.preventDefault();
      if (modalCategory.index != -1) {
        let newIndex = 0;
        const newItem = getCategoryFirstElement(modalCategory.category, -1);
        if (newItem) {
          for (let i = 0;i < modals.length; i++) {
            if (modals[i] == newItem) {
              newIndex = i;
              updateModal(newIndex);
              break;
            }
          }
        }
      }
      break;
    case "ArrowDown":
      event.preventDefault();
      if (modalCategory.index != -1) {
        let newIndex = 0;
        const newItem = getCategoryFirstElement(modalCategory.category, 1);
        if (newItem) {
          for (let i = 0;i < modals.length; i++) {
            if (modals[i] == newItem) {
              newIndex = i;
              updateModal(newIndex);
              break;
            }
          }
        }
      }
      break;
  }
});
function getCategoryFirstElement(category, change) {
  let newCat = category + change;
  if (newCat.valueOf() >= 0 && newCat.valueOf() < Math.trunc(Object.keys(ImageCategory).length / 2)) {
    category = newCat;
  }
  let id = getElementIdFromImageCategory(category);
  let categorySection;
  if (id) {
    categorySection = document.getElementById(id);
    return categorySection.children[3];
  }
}
var modalFileNumber = document.getElementById("modalFileNumber");
var modalDisplayCategories = document.getElementsByClassName("modalCategory");
function updateModal(newIndex = -1) {
  if (newIndex >= 0 && newIndex <= modals.length - 1) {
    modalCategory.imageSource = modals[newIndex].firstChild.src;
    modalCategory.description = modals[newIndex].lastChild.textContent;
    modalCategory.index = newIndex;
    modalCategory.category = getImageCategoryFromElementId(modals[newIndex].parentNode.id);
  }
  const categoryImgs = document.querySelectorAll(`#${getElementIdFromImageCategory(modalCategory.category)} .show-modal`);
  modalCategory.length = categoryImgs.length;
  for (let i = 0;i < modalDisplayCategories.length; i++) {
    modalDisplayCategories[i].style.color = "white";
    modalDisplayCategories[i].textContent = modalDisplayCategories[i].textContent.replaceAll(">", "");
  }
  let categoryIndex = 0;
  for (let i = 0;i < categoryImgs.length; i++) {
    if (categoryImgs[i].lastChild.textContent == modalCategory.description) {
      categoryIndex = i + 1;
    }
  }
  modalFileNumber.textContent = categoryIndex + " / " + modalCategory.length;
  modalImage.src = modalCategory.imageSource;
  modalImage.style.display = "inherit";
  modalVideo.style.display = "none";
  if (modalCategory.imageSource.includes(".mp4")) {
    modalVideo.src = modalCategory.imageSource;
    modalVideo.style.display = "inherit";
    modalImage.style.display = "none";
  } else if (modalCategory.imageSource.includes(".gif")) {
    const gif = thumbGifs.find((thumbGif) => {
      return thumbGif.url == modalCategory.imageSource;
    });
    if (gif) {
      modalVideo.src = gif.videoUrl;
      modalVideo.style.display = "inherit";
      modalImage.style.display = "none";
    }
  }
  modalCaption.textContent = modalCategory.description;
  const displayCategory = modalDisplayCategories[modalCategory.category.valueOf()];
  displayCategory.style.color = "rgb(50, 224, 50)";
  displayCategory.textContent = ">" + displayCategory.textContent;
}
