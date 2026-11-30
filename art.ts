import { ArtURLs } from "./consts";

var ART_STORE_URL = "https://y1srumwmhlmocc73.private.blob.vercel-storage.com/";
var fileName = ""//TODO: gitignore/secret list of filenames
var path = "art/digital/" + fileName;
if (!document.URL.includes("portfolio-website/")){
   path = "/" + path
}
const ws = new WebSocket("/art/")

ws.addEventListener("message", (event) => {
    let msg: ArtURLs = JSON.parse(event.data)
    console.log(msg.digital)
    console.log(msg.penAndInk)
    console.log(msg.pixel)
})

const img = <HTMLImageElement>document.getElementById("img")
img.setAttribute("src", path)
img.style.width = "max-content"
img.style.height = "max-content"
img.style.maxWidth = "500px"

const coll = <HTMLCollectionOf<HTMLElement>>document.getElementsByClassName("collapsor");
console.log(coll)
for (let i of coll){
    i.addEventListener("click", () => {
        console.log(i.style.display)
        if (i.style.display === "none"){
            i.style.display = "block"
        }
        else{
            i.style.display = "none"
        }
        var content = <HTMLElement>i.nextElementSibling;
        if (content.style.maxHeight){
            content.style.maxHeight = "";
        } else {
            content.style.maxHeight = content.scrollHeight + "px";
        } 
    })
}