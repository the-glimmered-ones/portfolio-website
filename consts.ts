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
}

export class FileList{
    folders: FileCategory[] = []
}