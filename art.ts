import { ArtURLs, ServerPacket, ServerPacketType } from "./consts";

// var ART_STORE_URL = "https://y1srumwmhlmocc73.private.blob.vercel-storage.com/";
var fileName = ""
var path = "art/digital/" + fileName;
let ws: WebSocket;
if (!document.URL.includes("portfolio-website/")){
    path = "/" + path
    ws = new WebSocket("/art/")
    ws.addEventListener("message", (event) => {
        let msg: ServerPacket = JSON.parse(event.data)
        let data: any
        switch (msg.type){
            case ServerPacketType.ART_FILES:
                data = <ArtURLs> msg.data
                createImages(data.digital, ImageCategory.DIGITAL)
                createImages(data.penAndInk, ImageCategory.PEN_AND_INK)
                createImages(data.pixel, ImageCategory.PIXEL)
                createImages(data.photoshop, ImageCategory.PHOTOSHOP)
                break
            case ServerPacketType.DESCRIPTIONS:
                data = <ArtURLs> msg.data
                addDescriptions(data.digital, ImageCategory.DIGITAL)
                addDescriptions(data.penAndInk, ImageCategory.PEN_AND_INK)
                addDescriptions(data.pixel, ImageCategory.PIXEL)
                addDescriptions(data.photoshop, ImageCategory.PHOTOSHOP)
                break
        }

        
    })
}

const coll: HTMLCollectionOf<HTMLElement> = <HTMLCollectionOf<HTMLElement>>document.getElementsByClassName("collapsible");
for (let i = 0; i < coll.length; i++) {
  coll[i].addEventListener("click", function() {
    this.classList.toggle("active");
    var content = <HTMLElement>this.nextElementSibling;
    if (content.style.maxHeight){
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

const enum ImageCategory{
    DIGITAL,
    PEN_AND_INK,
    PIXEL,
    PHOTOSHOP
}
async function createImages(urlList: string[], category: ImageCategory){
    let destination;
    let source;
    switch (category){
        case ImageCategory.DIGITAL:
            source = document.getElementById("digital-toggle")
            destination = document.getElementById("digital-content")
            break
        case ImageCategory.PEN_AND_INK:
            source = document.getElementById("pen-and-ink-toggle")
            destination = document.getElementById("pen-and-ink-content")
            break
        case ImageCategory.PIXEL:
            source = document.getElementById("pixel-toggle")
            destination = document.getElementById("pixel-content")
            break
        case ImageCategory.PHOTOSHOP:
            source = document.getElementById("photoshop-toggle")
            destination = document.getElementById("photoshop-content")
            break
        default:
            throw new Error("bad image category")
    }

    for (let url of urlList){
        if (!destination) {return}
        const div = document.createElement("div")
        div.className = "show-modal"
        const img = document.createElement("img")
        img.className = "unselectable"
        img.style.width = "max-content"
        img.style.height = "max-content"
        img.style.maxHeight = "400px"
        img.style.maxWidth = "400px"
        div.append(img)
        div.append(document.createElement("br"))
        const span = document.createElement("span")
        span.textContent = "Description"
        span.className = "image-description"
        div.append(span)
        destination.append(div)
        div.style.paddingTop = "5px"
        div.style.paddingBottom = "5px"
        img.src = url
    }
    addModalListeners()
}

function addDescriptions(list: string[], category: ImageCategory){
    let id: string = ""
    switch(category){
        case ImageCategory.DIGITAL:
            id = "digital-content"
            break
        case ImageCategory.PEN_AND_INK:
            id = "pen-and-ink-content"
            break
        case ImageCategory.PIXEL:
            id = "pixel-content"
            break
        case ImageCategory.PHOTOSHOP:
            id = "photoshop-content"
            break
        default:
            throw new Error("bad description category")
    }
    const descList = <NodeListOf<HTMLElement>>document.querySelectorAll(`#${id} .image-description`)
    if (list.length != descList.length){
        throw new Error(`element / desc length mismatch: ${descList.length} vs ${list.length}`)
    }
    for (let i = 0; i < descList.length; i++){
        descList[i].textContent = list[i]
    }
}


let modals: HTMLCollectionOf<HTMLElement>
function addModalListeners() {
    modals = <HTMLCollectionOf<HTMLElement>>document.getElementsByClassName("show-modal")
    for (let i of modals){
        i.addEventListener("click", () => { showModal.call(i) })
    }
}

var activeImageSource: string
var activeImageDescription: string
const modal = (<HTMLDivElement>document.getElementById("modal"))
const modalImage = (<HTMLImageElement>document.getElementById("modal-img"))
const modalCaption = (<HTMLSpanElement>document.getElementById("modal-caption"))
function showModal(this: HTMLElement) {
    modal.style.display = "flex"
    activeImageSource = (<HTMLImageElement>this.firstChild).src;
    activeImageDescription = (<HTMLImageElement>this.lastChild).textContent;
    updateModal()
}

modal.addEventListener("click", () => {
    modal.style.display = "none"
    activeImageSource = ""
    activeImageDescription = ""
    updateModal()
}, {"capture":true})

function updateModal(){
    modalImage.src = activeImageSource;
    modalCaption.textContent = activeImageDescription;
}
