import index from "../index.html"
import code from "../code.html"
import art from "../art.html"
import about from "../about.html"
import { FileList, ArtURLs, ServerPacket, ServerPacketType, FileCategory } from "../consts";

console.log("server file reached")
//const HOST_NAME = "localhost"
const PORT = 2323
const ART_STORE_URL = "https://y1srumwmhlmocc73.private.blob.vercel-storage.com/"
console.log(PORT)

function serveArtFiles(digitalFiles: string[], penAndInkFiles: string[], pixelFiles: string[], photoshopFiles: string[]) {
    const digitalURLs: string[] = []
    const penAndInkURLs: string[] = []
    const pixelURLs: string[] = []
    const photoshopURLs: string[] = []
    for (let path of digitalFiles){
        digitalURLs.push(path)
    }
    for (let path of penAndInkFiles){
        penAndInkURLs.push(path)
    }
    for (let path of pixelFiles){
        pixelURLs.push(path)
    }
    for (let path of photoshopFiles){
        photoshopURLs.push(path)
    }
    return new ArtURLs(digitalURLs, penAndInkURLs, pixelURLs, photoshopURLs)
}

function fetchFile(url: string){
    console.log(url)
    return Bun.file(url)
}

class Client {
    recievedArt: boolean = false
}

const server = Bun.serve({
    port: PORT,
    routes: {
        "/": index,
        "/index.html": index,
        "/code.html": code,
        "/art.html": art,
        "/about.html": about,
        "/favicon.ico": Bun.file("./favicon.ico"),
        "/art/digital/*": (req) => { let file = Bun.file("." + new URL(req.url).pathname); return new Response(file)},
        "/art/pen-and-ink/*": (req) => { let file = Bun.file("." + new URL(req.url).pathname); return new Response(file)},
        "/art/pixel/*": (req) => { let file = Bun.file("." + new URL(req.url).pathname); return new Response(file)},
        "/art/photoshop/*": (req) => { let file = Bun.file("." + new URL(req.url).pathname); return new Response(file)},
    },
    fetch(req, server){
        if (req.url.includes("/art/") && server.upgrade(req, { data: {recievedArt: false} })) {
            return; // do not return a Response
        }
        //console.log(req.url)
        return new Response("no route assigned for this url", {status: 420})
    },
    websocket: {
        data: {} as Client,
        async open(ws) {
            //console.log(ws.remoteAddress, " connected")
            if (!ws.data.recievedArt) {
                const artFiles = Bun.file("/etc/secrets/art-filenames.json");
                const fileList: FileList = JSON.parse(await artFiles.text())
                const digital = <FileCategory>fileList.folders.find(({name}) => name == "digital")
                const digitalFiles = digital.files
                const digitalDescriptions = digital.descriptions
                const penAndInk = <FileCategory>fileList.folders.find(({name}) => name == "pen-and-ink")
                const penAndInkFiles = penAndInk.files
                const penAndInkDescriptions = penAndInk.descriptions
                const pixel = <FileCategory>fileList.folders.find(({name}) => name == "pixel")
                const pixelFiles = pixel.files
                const pixelDescriptions = pixel.descriptions
                const photoshop = <FileCategory>fileList.folders.find(({name}) => name == "photoshop")
                const photoshopFiles = photoshop.files
                const photoshopDescriptions = photoshop.descriptions
                ws.send(JSON.stringify(new ServerPacket(ServerPacketType.ART_FILES, serveArtFiles(digitalFiles, penAndInkFiles, pixelFiles, photoshopFiles))))
                ws.send(JSON.stringify(new ServerPacket(ServerPacketType.DESCRIPTIONS, new ArtURLs(digitalDescriptions, penAndInkDescriptions, pixelDescriptions, photoshopDescriptions))))

                ws.data.recievedArt = true
            }
        }
    }
})