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
