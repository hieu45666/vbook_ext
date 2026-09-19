load('config.js');

function execute(key, page) {
    if (!page) page = '1';

    // Xây dựng URL tìm kiếm theo đúng định dạng của sstruyen.pics
    let url = BASE_URL + "/tim-kiem?keyword=" + encodeURIComponent(key) + "&page=" + page;
    let response = fetch(url);

    if (response.ok) {
        let doc = response.html();
        let novelList = [];

        // Duyệt qua danh sách các thẻ truyện dựa trên cấu trúc Microdata itemprop="hasPart" (giống gen.js)
        let elements = doc.select('a[itemprop="hasPart"]');

        elements.forEach(el => {
            // Lấy link truyện
            let link = el.attr("href");
            if (link && !link.startsWith("http")) {
                link = BASE_URL + (link.startsWith("/") ? "" : "/") + link;
            }

            // Tên truyện
            let name = el.select('p[itemprop="name"]').first().text().trim();

            // Ảnh bìa
            let coverImg = el.select('img[itemprop="image"]').first();
            let cover = "";
            if (coverImg) {
                cover = coverImg.attr("src") || coverImg.attr("data-src") || "";
            }

            // Tác giả
            let authorEl = el.select('[itemprop="author"] [itemprop="name"]').first();
            let author = authorEl ? authorEl.text().trim() : "";

            // Trạng thái / Số chương đưa vào mô tả ngắn
            let statusEl = el.select('[itemprop="bookFormat"]').first();
            let chapEl = el.select('[itemprop="dateModified"]').first();
            
            let descParts = [];
            if (statusEl && statusEl.text().trim()) {
                descParts.push(statusEl.text().trim());
            }
            if (chapEl && chapEl.text().trim()) {
                descParts.push(chapEl.text().trim());
            }
            let description = descParts.join(" • ");

            if (name && link) {
                novelList.push({
                    name: name,
                    link: link,
                    cover: cover,
                    description: description,
                    host: BASE_URL
                });
            }
        });

        // Xử lý phân trang tiếp theo (nếu kết quả trả về có items thì tăng page lên 1)
        let next = "";
        if (novelList.length > 0) {
            let nextPageEl = doc.select('a[rel="next"], .pagination .next, a:contains(Trang sau)');
            // Nếu có kết quả và số lượng item đủ lớn hoặc trang web có nút next, tăng page tự động
            if (nextPageEl.length > 0 || novelList.length >= 10) {
                next = (parseInt(page, 10) + 1).toString();
            }
        }

        return Response.success(novelList, next);
    }

    return Response.error("Không thể kết nối đến máy chủ tìm kiếm.");
}