// @ts-nocheck

const puppeteer = require('puppeteer');
const axios = require('axios');
const fs = require('fs');

const ARMORY_URL = 'https://www.realm667.com/index.php/en/armory-mainmenu-157-97317';
const BESTIARY_URL = 'https://www.realm667.com/index.php/en/beastiary-mainmenu-136-69621';
const FONT_PRESS_URL = 'https://www.realm667.com/index.php/en/font-press';
const ITEM_STORE_URL = 'https://www.realm667.com/index.php/en/item-store-mainmenu-169-61042';
const PROP_STOP_URL = 'https://www.realm667.com/index.php/en/prop-stop-mainmenu-163-64831';
const SFX_SHOPPE_URL = 'https://www.realm667.com/index.php/en/sfx-shoppe-mainmenu-139-58855';
const SOUND_FACTORY_URL = 'https://www.realm667.com/index.php/en/sound-factory-82669';
const TEXTURE_STOCK_URL = 'https://www.realm667.com/index.php/en/texture-stock-mainmenu-152-97360';

const lastElem = (xs) => xs && xs[xs.length - 1];

(async () => {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.goto(TEXTURE_STOCK_URL);
    const links = await page.$$(".list-title a");
    for (const link of links) {
        const linkHref = await link.evaluate(link => link.href);
        console.log(`\nNavigating to ${linkHref}...`);
        const subPage = await browser.newPage();
        // await subPage._client.send('Page.setDownloadBehavior', {
        //     behavior: 'allow',
        //     downloadPath: 'D:\\Code\\scrape667\\downloads',
        // });
        await subPage.goto(linkHref);
        const potentialDownloadLinks = [
            // ...(await subPage.$$(".doclink")),
            ...(await subPage.$$(".download a")),
        ].filter(x => x);
        // const downloadLink =
        //     (lastElem(await subPage.$$(".doclink"))) ||
        //     (await subPage.$(".download a"));
        const downloadUrl = lastElem((
            await Promise.all(
                potentialDownloadLinks.map(potentialDownloadLink =>
                    potentialDownloadLink.evaluate(link => link.href)))
        ).filter(x => x));
        // .replace(/\(.*\)/g, "xxx")
        const downloadTitle = (
            await Promise.all(
                potentialDownloadLinks.map(potentialDownloadLink =>
                    potentialDownloadLink.evaluate(link =>
                        link.textContent
                            // .replace(/\(.*\)/g, "")
                            .replace("archive", "")
                            .replace("default", "")
                            .replace("\n", "")
                            .replace("/", " ")
                            .replace(".zip", "")
                            .trim()
                    )))
        ).join("");
        console.log("downloadTitle = ", downloadTitle);
        // const downloadTitle = await downloadLink.evaluate(link =>
        //     link.textContent
        //         .replace("archive", "")
        //         .replace(".zip", "")
        //         .trim()
        // );
        const filepath = `D:\\Code\\scrape667\\downloads\\${downloadTitle}.zip`;
        if (fs.existsSync(filepath)) {
            console.log(`File '${filepath}' already exists, skipping download...`);
        } else {
            console.log(`Downloading to '${filepath}'...`);
            while (true) {
                try {
                    const response = await axios.get(downloadUrl, {
                        responseType: 'stream',
                        timeout: 10000,
                    });
                    await new Promise(resolve => {
                        const writeStream = fs.createWriteStream(filepath);
                        response.data.pipe(writeStream);
                        writeStream.on('finish', resolve);
                    });
                    break;
                } catch (_) {
                    console.log("Failed download, retrying...");
                }
            }
            // await downloadLink.evaluate(link => link.click());
            // try {
            //     const downloadLink = await subPage.$(".doclink");
            //     await downloadLink.evaluate(link => link.click());
            //     await subPage.waitForTimeout(1000);
            // } catch (_) {
            //     console.log("Selector '.doclink' not found, trying '.download a' instead...");
            //     const downloadLink = await subPage.$(".download a");
            //     await downloadLink.evaluate(link => link.click());
            //     await subPage.waitForTimeout(1000);
            // }
            console.log("Download finished...");
        }
        await subPage.close();
    }
    await browser.close();
})();
