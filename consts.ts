import { BunFile } from "bun"
export class ArtURLs {
    digital: string[] = []
    penAndInk: string[] = []
    pixel: string[] = []
    photoshop: string[] = []
    constructor(digital: string[], penAndInk: string[], pixel: string[], photoshop: string[]){
        this.digital = digital
        this.penAndInk = penAndInk
        this.pixel = pixel
        this.photoshop = photoshop
    }
}

export class ArtFiles {
    digitalFiles: BunFile[] = []
    penAndInkFiles: BunFile[] = []
    pixelFiles: BunFile[] = []
    photoshopFiles: BunFile[] = []
}

export class FileCategory{
    "name": string
    "files": string[]
    "descriptions": string[]
}

export class FileList{
    folders: FileCategory[] = []
}

export enum ServerPacketType {
    NONE,
    ART_FILES,
    DESCRIPTIONS
}

export class ServerPacket {
    type: ServerPacketType = ServerPacketType.NONE
    data: any
    constructor(type: ServerPacketType, data: any){
        this.type = type
        this.data = data
    }
}