import { file } from "bun";
import { ArtURLs, FileCategory, ServerPacket, ServerPacketType } from "./consts";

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

class ThumbGif {
    filename: string = ""
    url: string = ""
    videoUrl: string = ""
    constructor(filename: string, url: string){
        this.filename = filename
        this.url = url
    }
}
let thumbGifs: ThumbGif[] = []

enum ImageCategory{
    DIGITAL,
    PIXEL,
    PEN_AND_INK,
    PHOTOSHOP
}
let digitalLength: number = 0
let penAndInkLength: number = 0
let pixelLength: number = 0
let photoshopLength: number = 0
async function createImages(urlList: string[], category: ImageCategory){
    let destination;
    switch (category){
        case ImageCategory.DIGITAL:
            destination = document.getElementById("digital-content")
            digitalLength = urlList.length
            break
        case ImageCategory.PEN_AND_INK:
            destination = document.getElementById("pen-and-ink-content")
            penAndInkLength = urlList.length
            break
        case ImageCategory.PIXEL:
            destination = document.getElementById("pixel-content")
            pixelLength = urlList.length
            break
        case ImageCategory.PHOTOSHOP:
            destination = document.getElementById("photoshop-content")
            photoshopLength = urlList.length
            break
        default:
            throw new Error("bad image category for images")
    }

    if (!destination) {return}
    for (let url of urlList){
        url = getUrlPathFromImageCategory(category) + url
        if (url.indexOf(".gif") != -1 && url.indexOf("_THUMB") != -1){
            thumbGifs.push(new ThumbGif(url.substring(url.lastIndexOf("/") + 1, url.indexOf(".gif")), url))
        }
    }

    function createImageElement(parent: HTMLElement, source: string): HTMLImageElement{
        const img = <HTMLImageElement>document.createElement("img")
        img.className = "unselectable"
        img.style.width = "max-content"
        img.style.height = "max-content"
        img.style.maxHeight = "400px"
        img.style.maxWidth = "400px"
        parent.append(img)
        img.src = source
        return img;
    }
    console.log("thumbgifs:",thumbGifs)
    for (let url of urlList){
        const div = document.createElement("div")
        div.className = "show-modal"
        url = getUrlPathFromImageCategory(category) + url
        if (url.includes(".mp4")){
            const videoName = url.substring(url.lastIndexOf("/") + 1, url.indexOf(".mp4"))
            const video = <HTMLVideoElement>document.createElement("video")
            video.style.width = "max-content"
            video.style.height = "max-content"
            video.style.maxHeight = "400px"
            video.style.maxWidth = "400px"
            video.muted = true
            video.controls = false
            video.autoplay = true
            video.disablePictureInPicture = true
            video.loop = true
            video.tabIndex = -1
            video.oncontextmenu = () => {return false}
            video.addEventListener("focus", (e) => {
                e.stopPropagation()
            })
    
            const foundGif = thumbGifs.find(({filename}) => filename.substring(0, filename.indexOf("_THUMB")) == videoName)
            if (foundGif){
                console.log("foundgif:",thumbGifs, foundGif)
                createImageElement(div, foundGif.url)
                foundGif.videoUrl = url
            }
            else {
                div.append(video)
                video.src = url //fallback if gif isnt found
                //prevents loading video unless it's needed
            }
        }
        else if (url.includes("_THUMB")) {
            continue
        }
        else {
            createImageElement(div, url)
        }
        
        div.append(document.createElement("br"))
        const span = document.createElement("span")
        span.textContent = "Description"
        span.className = "image-description"
        div.append(span)
        destination.append(div)
        div.style.paddingTop = "5px"
        div.style.paddingBottom = "5px"
        
    }
    addModalListeners()
}

function addDescriptions(list: string[], category: ImageCategory){
    let id: string = getElementIdFromImageCategory(category)
    const descList = <NodeListOf<HTMLElement>>document.querySelectorAll(`#${id} .image-description`)
    for (let i = list.length - 1; i >= 0; i--){
        if (list[i] == ""){
            list.splice(i, 1)
        }
    }
    if (list.length != descList.length){
        throw new Error(`element / desc length mismatch: ${descList.length} vs ${list.length}`)
    }
    for (let i = 0; i < descList.length; i++){
        descList[i].textContent = list[i]
    }
}

function getElementIdFromImageCategory(cat: ImageCategory): string {
    let id: string = ""
    switch(cat){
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
    return id
}

function getUrlPathFromImageCategory(cat: ImageCategory): string {
    let path: string = ""
    switch(cat){
        case ImageCategory.DIGITAL:
            path = "digital/"
            break
        case ImageCategory.PEN_AND_INK:
            path = "pen-and-ink/"
            break
        case ImageCategory.PIXEL:
            path = "pixel/"
            break
        case ImageCategory.PHOTOSHOP:
            path = "photoshop/"
            break
        default:
            throw new Error("bad description category")
    }
    return "/art/" + path
}

function getImageCategoryFromElementId(id: string): ImageCategory {
    let cat: ImageCategory
    switch(id){
        case "digital-content":
            cat = ImageCategory.DIGITAL
            break
        case "pen-and-ink-content":
            cat = ImageCategory.PEN_AND_INK
            break
        case "pixel-content":
            cat = ImageCategory.PIXEL
            break
        case "photoshop-content":
            cat = ImageCategory.PHOTOSHOP
            break
        default:
            throw new Error(`bad id given: ${id}`,)
    }
    return cat
}

function getLengthOfImageCategory(cat: ImageCategory): number{
    let len: number = 0
    switch(cat){
        case ImageCategory.DIGITAL:
            len = digitalLength
            break
        case ImageCategory.PEN_AND_INK:
            len = penAndInkLength
            break
        case ImageCategory.PIXEL:
            len = pixelLength
            break
        case ImageCategory.PHOTOSHOP:
            len = photoshopLength
            break
        default:
            throw new Error("bad image category for length")
    }
    return len
}

class ActiveCategory{
    category: ImageCategory = ImageCategory.DIGITAL
    length: number = 0
    index: number = -1
    imageSource: string = ""
    description: string = ""
    constructor(category: ImageCategory, length: number, imageSource: string, description: string, index: number){
        this.category = category
        this.length = length
        this.index = index
        this.imageSource = imageSource
        this.description = description
    }
}

let modalCategory = new ActiveCategory(ImageCategory.DIGITAL, 0, "", "", -1)
let modals: HTMLCollectionOf<HTMLElement> = <HTMLCollectionOf<HTMLElement>>document.getElementsByClassName("show-modal")

if (modals.length != 0){
    addModalListeners()
}

function addModalListeners() {
    modals = <HTMLCollectionOf<HTMLElement>>document.getElementsByClassName("show-modal")
    for (let i = 0; i < modals.length; i++){
        modals[i].addEventListener("click", () => { modalCategory.index = i; showModal.call(modals[i]) })
    }
}

const modal = (<HTMLDivElement>document.getElementById("modal"))
const modalImage = (<HTMLImageElement>document.getElementById("modal-img"))
const modalVideo = (<HTMLVideoElement>document.getElementById("modal-video"))
const modalCaption = (<HTMLSpanElement>document.getElementById("modal-caption"))
function showModal(this: HTMLElement) {
    modal.style.display = "flex"
    let activeImageCaption = (<HTMLSpanElement>this.lastChild);
    let activeCategoryId = (<HTMLDivElement>(<HTMLDivElement>activeImageCaption.parentNode).parentNode).id
    modalCategory.category = getImageCategoryFromElementId(activeCategoryId) 
    modalCategory.length = getLengthOfImageCategory(getImageCategoryFromElementId(activeCategoryId))
    modalCategory.imageSource = (<HTMLImageElement>this.firstChild).src
    modalCategory.description = activeImageCaption.textContent
    updateModal()
}

const exitModal = (<HTMLDivElement>document.getElementById("exitModal"))
exitModal.addEventListener("click", () => {
    modal.style.display = "none"
    modalCategory.index = -1
    modalCategory.length = 0
    modalCategory.imageSource = ""
    modalCategory.description = ""
    updateModal()
})

const navLeft = <HTMLButtonElement>document.getElementById("navLeft")
const navUp = <HTMLButtonElement>document.getElementById("navUp")
const navDown = <HTMLButtonElement>document.getElementById("navDown")
const navRight = <HTMLButtonElement>document.getElementById("navRight")
navLeft.addEventListener("click", () => {
    ( modalCategory.index != -1 ? updateModal(modalCategory.index - 1) : 0 )
    navLeft.style.removeProperty(":hover")
})
navUp.addEventListener("click", () => {
    changeCategory(-1)
    navUp.style.removeProperty(":hover")
})
navDown.addEventListener("click", () => {
    changeCategory(1)
    navDown.style.removeProperty(":hover")
})
navRight.addEventListener("click", () => {
    ( modalCategory.index != -1 ? updateModal(modalCategory.index + 1) : 0 )
    navRight.style.removeProperty(":hover")
})

document.addEventListener("keydown", (event) => {
    const key = event.key
    switch (key){
        case "ArrowLeft":
            ( modalCategory.index != -1 ? updateModal(modalCategory.index - 1) : 0 )
            break
        case "ArrowRight":
            ( modalCategory.index != -1 ? updateModal(modalCategory.index + 1) : 0 )
            break
        case "ArrowUp":
            event.preventDefault();
            changeCategory(-1)
            break
        case "ArrowDown":
            event.preventDefault();
            changeCategory(1)
            break
    }
})

function changeCategory(changeAmt: number){
    if (modalCategory.index != -1) {
        let newIndex = 0;
        const newItem = getCategoryFirstElement(modalCategory.category, changeAmt)
        if (newItem){
            for (let i = 0; i < modals.length; i++){
                if (modals[i] == newItem){
                    newIndex = i
                    updateModal(newIndex)
                    break
                }
            }
        }
    }
}

function getCategoryFirstElement(category: ImageCategory, change: number){

    let newCat = category + change
    if (newCat.valueOf() >= 0 && newCat.valueOf() < Math.trunc((Object.keys(ImageCategory).length)/2)){
        category = newCat
    }
    let id = getElementIdFromImageCategory(category)
    let categorySection;
    if (id){
        categorySection = <HTMLDivElement>document.getElementById(id)
        return <HTMLDivElement>categorySection.children[3]
    }
}

const modalFileNumber = (<HTMLSpanElement>document.getElementById("modalFileNumber"))
const modalDisplayCategories = <HTMLCollectionOf<HTMLSpanElement>>document.getElementsByClassName("modalCategory")
function updateModal(newIndex: number = -1){
    if (newIndex >= 0 && newIndex <= modals.length - 1){
        modalCategory.imageSource = (<HTMLImageElement>modals[newIndex].firstChild).src
        modalCategory.description = (<HTMLSpanElement>modals[newIndex].lastChild).textContent
        modalCategory.index = newIndex
        modalCategory.category = getImageCategoryFromElementId((<HTMLDivElement>modals[newIndex].parentNode).id)
    }

    const categoryImgs = <NodeListOf<HTMLElement>>document.querySelectorAll(`#${getElementIdFromImageCategory(modalCategory.category)} .show-modal`)
    modalCategory.length = categoryImgs.length

    for (let i = 0; i < modalDisplayCategories.length; i++){
        modalDisplayCategories[i].style.color = "white"
        modalDisplayCategories[i].textContent = modalDisplayCategories[i].textContent.replaceAll(">","")
    }

    let categoryIndex: number = 0
    for (let i = 0; i < categoryImgs.length; i++){
        if ((<HTMLSpanElement>categoryImgs[i].lastChild).textContent == modalCategory.description){
            categoryIndex = i + 1
        }
    }
    
    modalFileNumber.textContent = categoryIndex + " / " + modalCategory.length
    modalImage.src = modalCategory.imageSource;
    modalImage.style.display = "inherit"
    modalVideo.style.display = "none"

    if (modalCategory.imageSource.includes(".mp4")){
        modalVideo.src = modalCategory.imageSource;
        modalVideo.style.display = "inherit"
        modalImage.style.display = "none"
    }
    else if (modalCategory.imageSource.includes(".gif")){
        //const source = <HTMLSourceElement>(<HTMLVideoElement>modals[modalCategory.index].firstChild).children[0];
        const gif = thumbGifs.find((thumbGif) => { return thumbGif.url == new URL(modalCategory.imageSource).pathname})
        console.log(modalCategory, gif)
        if (gif){
            modalVideo.src = gif.videoUrl
            modalVideo.style.display = "inherit"
            modalImage.style.display = "none"
        }
    }
    
    modalCaption.textContent = modalCategory.description;

    const displayCategory = modalDisplayCategories[modalCategory.category.valueOf()]
    displayCategory.style.color = "rgb(50, 224, 50)"
    displayCategory.textContent = ">" + displayCategory.textContent

}
