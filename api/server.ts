import index from "../index.html"
import code from "../code.html"
import art from "../art.html"
import about from "../about.html"
import { issueSignedToken, presignUrl } from '@vercel/blob'
import { FileList, ArtURLs, ServerPacket, ServerPacketType, FileCategory } from "../consts";
import { BunFile } from "bun"

console.log("server file reached")
//const HOST_NAME = "localhost"
const PORT = 2323
const ART_STORE_URL = "https://y1srumwmhlmocc73.private.blob.vercel-storage.com/"
console.log(PORT)

// async function serveAll(digitalFiles: string[], penAndInkFiles: string[], pixelFiles: string[], photoshopFiles: string[]) {
//     const digitalURLs: BunFile[] = []
//     const penAndInkURLs: BunFile[] = []
//     const pixelURLs: BunFile[] = []
//     const photoshopURLs: BunFile[] = []

//     // async function signURL(path: string, subfolder: string) {
//     //     let filePath = subfolder + "/" + path
//     //     if (subfolder == "digital" || subfolder == "pixel"){
//     //         const pathStart = filePath.slice(0,filePath.indexOf(subfolder) + subfolder.length)
//     //         const pathEnd = filePath.slice(pathStart.length)
//     //         filePath = pathStart + "-art" + pathEnd
//     //     }

//     //     const token = await issueSignedToken({
//     //     pathname: filePath,
//     //     operations: ['get'],
//     //     // validUntil: Date.now() + 60 * 60 * 1000,
//     //     });

//     //     // Sign a URL valid for 5 minutes, even though the token is valid for 1 hour.
//     //     const { presignedUrl } = await presignUrl(token, {
//     //     operation: 'get',
//     //     pathname: filePath,
//     //     access: 'private',
//     //     // validUntil: Date.now() + 5 * 60 * 1000,
//     //     });
//     //     //console.log(presignedUrl)

//     //     return presignedUrl;
//     // }

//     //let res = new Response();
    // for (let path of digitalFiles){
    //     digitalURLs.push(await Bun.file(path))
    //     //res = await fetch(presignedUrl);
    // }
    // for (let path of penAndInkFiles){
    //     penAndInkURLs.push(await Bun.file(path))
    // }
    // for (let path of pixelFiles){
    //     pixelURLs.push(await Bun.file(path))
    // }
    // for (let path of photoshopFiles){
    //     photoshopURLs.push(await Bun.file(path))
    // }
    
//     return new ArtURLs(JSON.stringify(digitalURLs), penAndInkURLs, pixelURLs, photoshopURLs);
// }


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
    //hostname: HOST_NAME,
    routes: {
        "/": index,
        "/index.html": index,
        "/code.html": code,
        "/art.html": art,
        "/about.html": about,
        "/favicon.ico": Bun.file("./favicon.ico"),
        // "/art/digital/*": ({url}) => {return serveRes(url, "digital")},
        // "/art/pen-and-ink/*": ({url}) => {return serveRes(url, "pen-and-ink/")},
        // "/art/pixel/*": ({url}) => {return serveRes(url, "pixel")},
        //"/art/": new Response(""),
        "/art/digital/*": async (req) => { let file = Bun.file("." + new URL(req.url).pathname).image(); return new Response(await file.blob())},
        "/art/pen-and-ink/*": async (req) => { let file = Bun.file("." + new URL(req.url).pathname).image(); return new Response(await file.blob())},
        "/art/pixel/*": async (req) => { let file = Bun.file("." + new URL(req.url).pathname).image(); return new Response(await file.blob())},
        "/art/photoshop/*": async (req) => { let file = Bun.file("." + new URL(req.url).pathname).image(); return new Response(await file.blob())},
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
                console.log("sent")
                ws.send(JSON.stringify(new ServerPacket(ServerPacketType.DESCRIPTIONS, new ArtURLs(digitalDescriptions, penAndInkDescriptions, pixelDescriptions, photoshopDescriptions))))

                ws.data.recievedArt = true
            }
        }
    }
})