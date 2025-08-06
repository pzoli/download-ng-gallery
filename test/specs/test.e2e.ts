import { expect } from '@wdio/globals'
import LoginPage from '../pageobjects/login.page.js'
import SecurePage from '../pageobjects/secure.page.js'
import GalleryListPage from '../pageobjects/gallerylist.page.js'
import GalleryPage from '../pageobjects/gallery.page.js'
import logger from '@wdio/logger'
import { mkdirSync, writeFileSync } from "fs";

describe('My Login application', () => {
    const mylog = logger('test.e2e')

    it('should login with valid credentials', async () => {
        await LoginPage.open()
        await new Promise(resolve => setTimeout(resolve, 1000))
        const username = process.env["USER_NAME"]!
        const passwd = process.env["USER_PASSWORD"]!
        await LoginPage.login(username, passwd)
        await new Promise(resolve => setTimeout(resolve, 1000))
        await expect(SecurePage.adminMenu).toBeExisting()
        await GalleryListPage.open()
        await new Promise(resolve => setTimeout(resolve, 1000))
        await expect(GalleryListPage.galleryPageContent).toBeExisting()
        let galleries: {href:string, galleryName:string}[]=[]
        let currentPage = 1;
        let pageCount = Number(await GalleryListPage.getTotalPages)
        while(currentPage <= pageCount) {
            let menu = GalleryListPage.galleryList
            let rows = await menu.$$("tr")
            expect(rows.length).toBeGreaterThan(0)
            for(let row of rows) {
                    let titleCol = $(row).$(".column-title").$("a")
                    let href = await titleCol.getAttribute("href")
                    let galleryName = await titleCol.getText()
                    galleries.push({href:href,galleryName:galleryName})
            }
            await GalleryListPage.nextPage.click()
            currentPage++
        }
        for(let gallery of galleries) {
            try {
                mkdirSync(process.env["IMAGE_PATH"]+gallery.galleryName)
                await new Promise(resolve => setTimeout(resolve, 1000))
                GalleryPage.open("wp-admin/"+gallery.href)
                await new Promise(resolve => setTimeout(resolve, 1000))
                await $("#ngg-manage-images-items-per-page").selectByAttribute('value',"all")
                let images = GalleryPage.galleryImages
                let imgAnchors = await images.$$("tr.iedit td.column-3 a")
                await new Promise(resolve => setTimeout(resolve, 1000))
                for(let imgAnchor of imgAnchors) {
                    try {
                        let href = await imgAnchor.getAttribute("href")
                        let title = await imgAnchor.getAttribute("title")
                        mylog.progress(`Image href: ${href}`)
                        let response = await fetch(href)
                        if (!response.ok) {
                            throw new Error(`HTTP error! status: ${response.status}`)
                        }
                        let buff = await response.arrayBuffer()
                        mylog.progress(`Image ${href} fetched successfully, size: ${buff.byteLength} bytes`)
                        try {
                            writeFileSync(process.env["IMAGE_PATH"]+gallery.galleryName+"/"+title,Buffer.from(buff))
                        } catch (error) {
                            mylog.progress(`Error fetching image href: ${error}`)    
                        }
                    } catch (error) {
                        mylog.progress(`Error fetching image href: ${error}`)
                    }
                }
            } catch (error) {
                mylog.progress(`Error processing row: ${error}`)
            }
        }
        
    })
})

