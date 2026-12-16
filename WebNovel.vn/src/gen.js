load("config.js");

function execute(url, page) {
    if (!page) page = "1";
    let targetUrl = page === "1" ? url : url.replace(/\/$/, "") + "/page/" + page + "/";
    // Nếu web dùng query ?page= thì đổi thành:
    if (url.indexOf("?") !== -1) {
        targetUrl = url + "&page=" + page;
    }

    let doc = getDoc(targetUrl);
    if (!doc) return Response.error("Không tải được danh sách truyện");

    let data = [];
    // Bắt linh hoạt các thẻ item truyện phổ biến
    let items = doc.select(".story-item, .book-item, .novel-item, article, .grid > div");
    items.forEach(e => {
        let linkEl = e.select("a[href]").first();
        if (!linkEl) return;

        let href = linkEl.attr("href");
        // Lọc bỏ các link không phải trang truyện (như link tác giả, thể loại, chương)
        if (!href || href.indexOf("/chuong-") !== -1 || href.indexOf("/tac-gia/") !== -1) return;

        let nameEl = e.select("h2, h3, .title, .story-title, .book-title").first();
        let name = nameEl ? nameEl.text().trim() : linkEl.attr("title");
        if (!name) return;

        let imgEl = e.select("img").first();
        let cover = imgEl ? (imgEl.attr("data-src") || imgEl.attr("src")) : "";
        if (cover && cover.startsWith("//")) cover = "https:" + cover;

        let descEl = e.select(".author, .chapter, .latest-chapter, p").first();
        let description = descEl ? descEl.text().trim() : "";

        data.push({
            name: name,
            link: href.startsWith("http") ? href : BASE_URL + (href.startsWith("/") ? "" : "/") + href,
            cover: cover,
            description: description,
            host: BASE_URL
        });
    });

    // Loại bỏ trùng lặp link
    let uniqueData = [];
    let seen = {};
    data.forEach(item => {
        if (!seen[item.link]) {
            seen[item.link] = true;
            uniqueData.push(item);
        }
    });

    let next = (parseInt(page) + 1).toString();
    return Response.success(uniqueData, uniqueData.length > 0 ? next : null);
}