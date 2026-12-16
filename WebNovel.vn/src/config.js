let BASE_URL = "https://webnovel.vn";
try {
    if (CONFIG_URL) {
        BASE_URL = CONFIG_URL;
    }
} catch (error) {
}

function getDoc(url) {
    let res = fetch(url, {
        headers: {
            "User-Agent": "Mozilla/5.0 (Linux; Android 13; Redmi K90) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
        }
    });
    if (res.ok) {
        let doc = res.html();
        if (doc && doc.select("body").text().trim().length > 100) {
            return doc;
        }
    }
    // Fallback sang Headless Browser nếu web yêu cầu JS render hoặc vượt Cloudflare
    let browser = Engine.newBrowser();
    browser.setUserAgent(UserAgent.android());
    let doc = browser.launch(url, 15000);
    browser.close();
    return doc;
}