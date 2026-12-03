import index from "../index.html"
import code from "../code.html"
import art from "../art.html"
import about from "../about.html"
import { issueSignedToken, presignUrl } from '@vercel/blob'
import { FileList, ArtURLs, ServerPacket, ServerPacketType, FileCategory } from "../consts";

console.log("server file reached")
//const HOST_NAME = "localhost"
const PORT = 2323
const ART_STORE_URL = "https://y1srumwmhlmocc73.private.blob.vercel-storage.com/"
console.log(PORT)

//https://vercel.com/docs/vercel-blob/using-blob-sdk#read-write-tokens
// async function serveRes(url: string, subfolder: string = ""){
//     let filePath = url.slice(url.indexOf("art/") + ("art/").length)
//     if (subfolder == "digital" || subfolder == "pixel"){
//         const pathStart = filePath.slice(0,filePath.indexOf(subfolder)+ subfolder.length)
//         const pathEnd = filePath.slice(pathStart.length)
//         filePath = pathStart + "-art" + pathEnd
//     }
//     const foundTexture = new URL(ART_STORE_URL + filePath)
//     console.log("url: ", foundTexture.toString())
    
//     // const token = process.env.BLOB_READ_WRITE_TOKEN;
//     // const options = {
//     //     headers: {
//     //         "Authorization": `Bearer ${token}`,
//     //     },
//     // };
 
//     // Server: issue a signed token. `issueSignedToken` calls the Blob
//     // control API, so cache the result and reuse it across requests until it's
//     // near expiry to avoid a network round-trip on every URL you sign.
//     const token = await issueSignedToken({
//     pathname: foundTexture.pathname.slice(1),
//     operations: ['get'],
//     validUntil: Date.now() + 60 * 60 * 1000,
//     });
    
//     // Sign a URL valid for 5 minutes, even though the token is valid for 1 hour.
//     const { presignedUrl } = await presignUrl(token, {
//     operation: 'get',
//     pathname: foundTexture.pathname.slice(1),
//     access: 'private',
//     validUntil: Date.now() + 5 * 60 * 1000,
//     });
    
//     const res = await fetch(presignedUrl);
//     return res;

// }

async function serveAll(digitalFiles: string[], penAndInkFiles: string[], pixelFiles: string[], photoshopFiles: string[]) {
    const digitalURLs: string[] = []
    const penAndInkURLs: string[] = []
    const pixelURLs: string[] = []
    const photoshopURLs: string[] = []

    async function signURL(path: string, subfolder: string) {
        let filePath = subfolder + "/" + path
        if (subfolder == "digital" || subfolder == "pixel"){
            const pathStart = filePath.slice(0,filePath.indexOf(subfolder) + subfolder.length)
            const pathEnd = filePath.slice(pathStart.length)
            filePath = pathStart + "-art" + pathEnd
        }

        const token = await issueSignedToken({
        pathname: filePath,
        operations: ['get'],
        // validUntil: Date.now() + 60 * 60 * 1000,
        });

        // Sign a URL valid for 5 minutes, even though the token is valid for 1 hour.
        const { presignedUrl } = await presignUrl(token, {
        operation: 'get',
        pathname: filePath,
        access: 'private',
        // validUntil: Date.now() + 5 * 60 * 1000,
        });
        //console.log(presignedUrl)

        return presignedUrl;
    }

    //let res = new Response();
    for (let path of digitalFiles){
        digitalURLs.push(await signURL(path, "digital"))
        //res = await fetch(presignedUrl);
    }
    for (let path of penAndInkFiles){
        penAndInkURLs.push(await signURL(path, "pen-and-ink"))
    }
    for (let path of pixelFiles){
        pixelURLs.push(await signURL(path, "pixel"))
    }
    for (let path of photoshopFiles){
        photoshopURLs.push(await signURL(path, "photoshop"))
    }
    
    return new ArtURLs(digitalURLs, penAndInkURLs, pixelURLs, photoshopURLs);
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
        //"/art/*": () => serveAll()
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

                ws.send(JSON.stringify(new ServerPacket(ServerPacketType.ART_FILES, await serveAll(digitalFiles, penAndInkFiles, pixelFiles, photoshopFiles))))
                ws.send(JSON.stringify(new ServerPacket(ServerPacketType.DESCRIPTIONS, new ArtURLs(digitalDescriptions, penAndInkDescriptions, pixelDescriptions, photoshopDescriptions))))

                ws.data.recievedArt = true
            }
        }
    }
})