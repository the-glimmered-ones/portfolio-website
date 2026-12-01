// art.ts
var fileName = "";
var path = "art/digital/" + fileName;
var ws;
if (!document.URL.includes("portfolio-website/")) {
  path = "/" + path;
  ws = new WebSocket("/art/");
  ws.addEventListener("message", (event) => {
    let msg = JSON.parse(event.data);
    createImages(msg.digital, 0 /* DIGITAL */);
    createImages(msg.penAndInk, 1 /* PEN_AND_INK */);
    createImages(msg.pixel, 2 /* PIXEL */);
  });
}
var coll = document.getElementsByClassName("collapsible");
for (let i = 0;i < coll.length; i++) {
  coll[i].addEventListener("click", function() {
    this.classList.toggle("active");
    var content = this.nextElementSibling;
    if (content.style.maxHeight) {
      content.style.maxHeight = "";
    } else {
      content.style.maxHeight = content.scrollHeight + "px";
    }
  });
}
async function createImages(urlList, category) {
  let destination;
  switch (category) {
    case 0 /* DIGITAL */:
      destination = document.getElementById("digital-content");
      break;
    case 1 /* PEN_AND_INK */:
      destination = document.getElementById("pen-and-ink-content");
      break;
    case 2 /* PIXEL */:
      destination = document.getElementById("pixel-content");
      break;
    default:
      throw new Error("bad category");
  }
  for (let url of urlList) {
    if (!destination) {
      return;
    }
    const div = document.createElement("div");
    div.className = "show-lightbox";
    const img = document.createElement("img");
    img.className = "art";
    img.style.width = "max-content";
    img.style.height = "max-content";
    img.style.maxHeight = "400px";
    div.append(img);
    div.append(document.createElement("br"));
    const span = document.createElement("span");
    span.textContent = "Description";
    div.append(span);
    destination.append(div);
    img.src = url;
  }
}
