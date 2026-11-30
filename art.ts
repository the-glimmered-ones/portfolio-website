import { ArtURLs } from "./consts";

// var ART_STORE_URL = "https://y1srumwmhlmocc73.private.blob.vercel-storage.com/";
var fileName = ""
var path = "art/digital/" + fileName;
let ws: WebSocket;
if (!document.URL.includes("portfolio-website/")){
    path = "/" + path
    ws = new WebSocket("/art/")
    ws.addEventListener("message", (event) => {
        let msg: ArtURLs = JSON.parse(event.data)
        // console.log(msg.digital)
        // console.log(msg.penAndInk)
        // console.log(msg.pixel)
        createImages(msg.digital, ImageCategory.DIGITAL)
        createImages(msg.penAndInk, ImageCategory.PEN_AND_INK)
        createImages(msg.pixel, ImageCategory.PIXEL)
    })
}

// const img = <HTMLElement>document.getElementById("img")
// img.setAttribute("src", path)
// img.style.width = "max-content"
// img.style.height = "max-content"
// img.style.maxWidth = "500px"

const coll: HTMLCollectionOf<HTMLElement> = <HTMLCollectionOf<HTMLElement>>document.getElementsByClassName("collapsible");
for (let i = 0; i < coll.length; i++) {
  coll[i].addEventListener("click", function() {
    this.classList.toggle("active");
    var content = <HTMLElement>this.nextElementSibling;
    if (content.style.maxHeight){
      content.style.maxHeight = "";
    } else {
      content.style.maxHeight = content.scrollHeight + "px";
    }
  });
}

const enum ImageCategory{
    DIGITAL,
    PEN_AND_INK,
    PIXEL
}
async function createImages(urlList: Response[], category: ImageCategory){
    let destination;
    switch (category){
        case ImageCategory.DIGITAL:
            destination = document.getElementById("digital-content")
            break
        case ImageCategory.PEN_AND_INK:
            destination = document.getElementById("pen-and-ink-content")
            break
        case ImageCategory.PIXEL:
            destination = document.getElementById("pixel-content")
            break
        default:
            throw new Error("bad category")
    }

    for (let url of urlList){
        if (!destination) {return}
        // destination.innerHTML += `<div class="show-lightbox">
        //     <img id="img" style="width: 200px; height: 200px;"><br>
        //     <span>Description</span></div>`
        const div = document.createElement("div")
        div.className = "show-lightbox"
        const img = document.createElement("img")
        img.className = "art"
        img.style.width = "max-content"
        img.style.height = "max-content"
        img.style.maxWidth = "500px"
        div.append(img)
        div.append(document.createElement("br"))
        const span = document.createElement("span")
        span.textContent = "Description"
        div.append(span)
        destination.append(div)
        //console.log(await url.blob())
        //img.src = URL.createObjectURL()
        console.log(url.type, URL.createObjectURL(await url.blob()))
    }
}