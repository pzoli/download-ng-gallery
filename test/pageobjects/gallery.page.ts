import Page from "./page";

class GalleryPage extends Page {

    public get galleryImages() {
        return $("#the-list");
    }

    public async open(url:string) {
        return super.open(url);
    }
}

export default new GalleryPage();