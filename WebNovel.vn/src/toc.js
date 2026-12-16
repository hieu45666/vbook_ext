load("config.js");

function execute(url) {
    let cleanUrl = url.replace(/\/$/, "") + "/";
    let doc = getDoc(cleanUrl);
    if (!doc) return Response.error("Không tải được trang truyện");

    let html = doc.html();
    let list = [];
    let seen = {};

    function parseChapters(docFragment) {
        // Bắt đúng class chapter-item__link từ HTML thực tế
        let links = docFragment.select("a.chapter-item__link");
        if (links.size() === 0) {
            links = docFragment.select("a[href*='/chuong-']");
        }

        links.forEach(e => {
            let href = e.attr("href");
            if (!href || seen[href]) return;

            let cls = e.attr("class") || "";
            if (cls.indexOf("pagination__link") !== -1) return;

            // Ghép chuẩn "Chương X: Tên chương" từ các thẻ span con
            let idxEl = e.select(".chapter-item__index").first();
            let titleEl = e.select(".chapter-item__title").first();
            let chapName = "";

            if (idxEl && titleEl) {
                let idx = idxEl.text().trim();
                let title = titleEl.text().trim();
                chapName = title ? ("Chương " + idx + ": " + title) : ("Chương " + idx);
            } else {
                chapName = e.text().trim();
            }

            if (!chapName) return;
            seen[href] = true;

            if (e.select("svg, .lock, .vip, i[class*='lock']").size() > 0) {
                chapName = "[VIP] " + chapName;
            }

            list.push({
                name: chapName,
                url: href.startsWith("http") ? href : BASE_URL + (href.startsWith("/") ? "" : "/") + href,
                host: BASE_URL
            });
        });
    }

    // 1. Lấy chương Trang 1
    let chapListEl = doc.select("#chapterList").first();
    if (chapListEl) {
        parseChapters(chapListEl);
    }

    // 2. Lấy tổng số trang (maxPage)
    let maxPage = 1;
    let goBtn = doc.select(".pagination__go-btn[data-max]").first();
    if (goBtn) {
        maxPage = parseInt(goBtn.attr("data-max"), 10) || 1;
    } else {
        doc.select(".pagination__link[data-page]").forEach(el => {
            let p = parseInt(el.attr("data-page"), 10);
            if (p && p > maxPage) maxPage = p;
        });
    }

    if (maxPage <= 1) {
        return Response.success(list);
    }

    // 3. Lấy story_id, slug, rootUrl từ script trong trang
    let storyIdMatch = html.match(/story_id\s*=\s*['"]?(\d+)['"]?/);
    let slugMatch = html.match(/slug\s*=\s*['"]([^'"]+)['"]/);
    let rootUrlMatch = html.match(/rootUrl\s*=\s*['"]([^'"]+)['"]/);

    let storyId = storyIdMatch ? storyIdMatch[1] : null;
    let slug = slugMatch ? slugMatch[1] : cleanUrl.replace(/\/$/, "").split("/").pop();
    let ajaxRoot = rootUrlMatch ? rootUrlMatch[1] : (BASE_URL + "/");
    if (!ajaxRoot.endsWith("/")) ajaxRoot += "/";

    // 4. Lặp từ trang 2 đến maxPage
    for (let p = 2; p <= maxPage; p++) {
        let loaded = false;

        if (storyId) {
            let res = fetch(ajaxRoot + "ajax", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
                    "X-Requested-With": "XMLHttpRequest",
                    "Referer": cleanUrl,
                    "User-Agent": "Mozilla/5.0 (Linux; Android 13; Redmi K90) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
                },
                body: {
                    "story_id": storyId,
                    "page": p.toString(),
                    "slug": slug,
                    "type": "list_chapter"
                }
            });

            if (res.ok) {
                try {
                    let json = res.json();
                    if (json && json.chap_list) {
                        parseChapters(Html.parse(json.chap_list));
                        loaded = true;
                    }
                } catch (err) {
                }
            }
        }

        if (!loaded) {
            let pageUrl = ajaxRoot + slug + "/" + p + "/";
            let pageDoc = getDoc(pageUrl);
            if (pageDoc) {
                let pageChapList = pageDoc.select("#chapterList").first();
                if (pageChapList) {
                    parseChapters(pageChapList);
                }
            }
        }
    }

    return Response.success(list);
}