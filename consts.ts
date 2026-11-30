export class ArtURLs {
    digital: Response[] = []
    penAndInk: Response[] = []
    pixel: Response[] = []
    constructor(digital: Response[], penAndInk: Response[], pixel: Response[]){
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