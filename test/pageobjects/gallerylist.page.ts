import Page from "./page";

class GalleryListPage extends Page {
    /**
     * define selectors using getter methods
     */
    public get galleryPageContent() {
        return $('#ngg_page_content');
    }

    public get galleryList() {
        return $('#the-list');
    }

    public get getTotalPages() {
        return $(".total-pages").getText()
    }

    public get getCurrentPage() {
        return $("input.current-page").getValue()
    }

    public get nextPage() {
        return $("a.next-page")
    }

    public async open() {
        return super.open('wp-admin/admin.php?page=nggallery-manage-gallery');
    }
}

export default new GalleryListPage();