load('config.js');

function execute(url, page) {
    if (!page) page = '1';
    
    // Xử lý query param phân trang của sstruyen
    let requestUrl = url;
    if (page !== '1') {
        requestUrl = url.includes('?') 
            ? `${url}&page=${page}` 
            : `${url}?page=${page}`;
    }

    let response = fetch(requestUrl);
    if (response.ok) {
        let doc = response.html();
        let novelList = [];

        // Duyệt qua từng thẻ thẻ truyện dựa trên itemprop="hasPart"
        let elements = doc.select('a[itemprop="hasPart"]');

        elements.forEach(el => {
            // Lấy link truyện (nối BASE_URL nếu là relative path)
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

            // Trạng thái / Chương mới nhất để đưa vào description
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
                    author: author,
                    description: description,
                    host: BASE_URL
                });
            }
        });

        // Kiểm tra trang kế tiếp (Next page)
        // Nếu số item cào được rỗng thì dừng phân trang
        let next = "";
        if (novelList.length > 0) {
            // Kiểm tra thẻ phân trang hoặc tăng page tự động nếu trang web có trang sau
            let nextPageEl = doc.select('a[rel="next"], .pagination .next, a:contains(Trang sau)');
            if (nextPageEl.length > 0 || novelList.length >= 20) {
                next = (parseInt(page, 10) + 1).toString();
            }
        }

        return Response.success(novelList, next);
    }

    return Response.error("Không thể kết nối đến máy chủ.");
}