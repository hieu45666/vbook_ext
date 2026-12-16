load("config.js");

function execute(key, page) {
    if (!page) page = "1";
    // Thử endpoint tìm kiếm chuẩn
    let searchUrl = BASE_URL + "/tim-kiem/?tukhoa=" + encodeURIComponent(key) + "&page=" + page;
    let doc = getDoc(searchUrl);

    // Fallback nếu web dùng query ?s= hoặc ?q=
    if (!doc || doc.select("a[href]").size() < 5) {
        searchUrl = BASE_URL + "/?s=" + encodeURIComponent(key) + "&paged=" + page;
        doc = getDoc(searchUrl);
    }

    if (!doc) return Response.error("Lỗi tìm kiếm");

    let data = [];
    let seen = {};
    doc.select(".story-item, .book-item, .novel-item, article, .grid > div").forEach(e => {
        let linkEl = e.select("a[href]").first();
        if (!linkEl) return;

        let href = linkEl.attr("href");
        if (!href || seen[href] || href.indexOf("/chuong-") !== -1 || href.indexOf("/tac-gia/") !== -1) return;

        let nameEl = e.select("h2, h3, .title, .story-title").first();
        let name = nameEl ? nameEl.text().trim() : linkEl.attr("title");
        if (!name) return;

        seen[href] = true;
        let imgEl = e.select("img").first();
        let cover = imgEl ? (imgEl.attr("data-src") || imgEl.attr("src")) : "";

        data.push({
            name: name,
            link: href.startsWith("http") ? href : BASE_URL + (href.startsWith("/") ? "" : "/") + href,
            cover: cover,
            description: "",
            host: BASE_URL
        });
    });

    let next = data.length > 0 ? (parseInt(page) + 1).toString() : null;
    return Response.success(data, next);
}