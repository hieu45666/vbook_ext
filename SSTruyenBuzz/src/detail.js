load('config.js');

function execute(url) {
    // Chuẩn hóa URL sang domain hiện tại nếu người dùng dùng link cũ
    url = url.replace(/https?:\/\/(www\.)?sstruyen\.(com|net|biz)/g, BASE_URL);

    let response = fetch(url);
    if (response.ok) {
        let doc = response.html();

        // 1. Tên truyện
        let name = doc.select('h1[itemprop="name"]').text().trim();

        // 2. Ảnh bìa (ưu tiên ảnh chất lượng rõ, fallback sang data-src)
        let coverImg = doc.select('.aspect-\\[3\\/4\\.1\\] img[itemprop="image"], .rounded-xl[itemprop="image"], img[itemprop="image"]').first();
        let cover = "";
        if (coverImg) {
            cover = coverImg.attr("src") || coverImg.attr("data-src") || "";
        }

        // 3. Tác giả
        let author = doc.select('[itemprop="author"] [itemprop="name"]').text().trim();

        // 4. Thể loại (bóc tách danh sách thẻ gắn tag genre)
        let genres = [];
        let genreElements = doc.select('a[itemprop="genre"]');
        genreElements.forEach(el => {
            let title = el.text().trim();
            let link = el.attr("href");
            if (title) {
                if (link && !link.startsWith("http")) {
                    link = BASE_URL + (link.startsWith("/") ? "" : "/") + link;
                }
                genres.push({
                    title: title,
                    input: link,
                    script: "gen.js"
                });
            }
        });

        // 5. Mô tả truyện (Description)
        let descEl = doc.select('p[itemprop="description"]').first();
        let description = descEl ? descEl.html().trim() : "";

        // 6. Trạng thái ra chương (ongoing): false nếu đã hoàn thành/full, true nếu đang ra/còn tiếp
        let statusText = doc.select('[itemprop="bookFormat"]').text().toLowerCase().trim();
        let isCompleted = statusText.includes("hoàn thành") || statusText.includes("full");
        let ongoing = !isCompleted;
        let chapterNums = doc.select('[itemprop="numberOfPages"]').text().trim();
        let updateTime = doc.select('[itemprop="dateModified"]').text().trim();

        let detailMeta = [];
        if (chapterNums) detailMeta.push("Số chương: " + chapterNums);
        if (updateTime) detailMeta.push("Cập nhật: " + updateTime);
        let detail = detailMeta.join(" • ");

        return Response.success({
            name: name,
            cover: cover,
            author: author,
            description: description,
            detail: detail,
            ongoing: ongoing,
            genres: genres,
            host: BASE_URL
        });
    }

    return Response.error("Không thể tải thông tin truyện.");
}