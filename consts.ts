export class ArtURLs {
    digital: string[] = []
    penAndInk: string[] = []
    pixel: string[] = []
    constructor(digital: string[], penAndInk: string[], pixel: string[]){
        this.digital = digital
        this.penAndInk = penAndInk
        this.pixel = pixel
    }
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