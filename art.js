// art.ts
var fileName = "";
var path = "art/digital/" + fileName;
if (!document.URL.includes("portfolio-website/")) {
  path = "/" + path;
}
var ws = new WebSocket("/art/");
ws.addEventListener("message", (event) => {
  let msg = JSON.parse(event.data);
  console.log(msg.digital);
  console.log(msg.penAndInk);
  console.log(msg.pixel);
});
var img = document.getElementById("img");
img.setAttribute("src", path);
img.style.width = "max-content";
img.style.height = "max-content";
img.style.maxWidth = "500px";
var coll = document.getElementsByClassName("collapsor");
console.log(coll);
for (let i of coll) {
  i.addEventListener("click", () => {
    console.log(i.style.display);
    if (i.style.display === "none") {
      i.style.display = "block";
    } else {
      i.style.display = "none";
    }
    var content = i.nextElementSibling;
    if (content.style.maxHeight) {
      content.style.maxHeight = "";
    } else {
      content.style.maxHeight = content.scrollHeight + "px";
    }
  });
}
