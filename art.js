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
function createImages(urlList, category) {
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
    const div = new HTMLDivElement;
    div.className = "show-lightbox";
    const img = new HTMLImageElement;
    img.className = "art";
    img.style.width = "200px";
    img.style.height = "200px";
    div.append(img);
    div.append(new HTMLBRElement);
    const span = new HTMLSpanElement;
    span.textContent = "Description";
    div.append(span);
    destination.append(div);
    img.src = url;
    console.log(url);
  }
}
