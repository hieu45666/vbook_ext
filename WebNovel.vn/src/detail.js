load("config.js");

function execute(url) {
    let doc = getDoc(url);
    if (!doc) return Response.error("Không tải được thông tin truyện");

    let bookEl = doc.select(".book-detail").first();
    if (!bookEl) return Response.error("Không tìm thấy dữ liệu truyện");

    // 1. Tên truyện
    let nameEl = bookEl.select("#book-detail-title").first();
    let name = nameEl ? nameEl.text().trim() : "Không rõ tên";

    // 2. Ảnh bìa
    let imgEl = bookEl.select(".book-detail__cover img").first();
    let cover = imgEl ? (imgEl.attr("data-src") || imgEl.attr("src")) : "";
    if (cover && cover.startsWith("//")) cover = "https:" + cover;

    // 3. Tác giả
    let authorEl = bookEl.select(".book-detail__author a").first();
    let author = authorEl ? authorEl.text().trim() : "Đang cập nhật";

    // 4. Trạng thái (Đã Hoàn / Đang Ra)
    let statusEl = bookEl.select(".book-detail__status .status__text").first();
    let statusText = statusEl ? statusEl.text().trim() : "";
    let ongoing = statusText.toLowerCase().indexOf("hoàn") === -1;

    // 5. Thông tin chi tiết bổ sung (Trạng thái, Đánh giá, Số chương, Miễn phí, Chương mới nhất)
    let detailLines = [];
    if (statusText) {
        detailLines.push("Trạng thái: " + statusText);
    }

    let stats = bookEl.select(".book-detail__stats .book-detail__stat");
    stats.forEach(st => {
        let iconCls = st.select(".book-detail__stat-icon").attr("class") || "";
        let val = st.select(".book-detail__stat-text").text().trim();
        if (!val) return;

        if (iconCls.indexOf("icon--star") !== -1) {
            detailLines.push("Đánh giá: " + val + " ★");
        } else if (iconCls.indexOf("icon--document") !== -1) {
            detailLines.push("Số lượng: " + val);
        } else {
            detailLines.push(val);
        }
    });

    let freeEl = bookEl.select(".novel-free").first();
    if (freeEl && freeEl.text().trim()) {
        detailLines.push("Chính sách: " + freeEl.text().trim());
    }

    let latestEl = bookEl.select(".novel-latest").first();
    if (latestEl && latestEl.text().trim()) {
        detailLines.push("Mới nhất: " + latestEl.text().trim());
    }

    // 6. Danh sách thể loại
    let genres = [];
    bookEl.select(".book-detail__genres a.genre").forEach(e => {
        let href = e.attr("href");
        let title = e.text().trim();
        if (!href || !title) return;

        genres.push({
            title: title,
            input: href.startsWith("http") ? href : BASE_URL + (href.startsWith("/") ? "" : "/") + href,
            script: "gen.js"
        });
    });

    // 7. Giới thiệu / Tóm tắt nội dung
    let descEl = doc.select("#panel-summary .book-detail__summary").first();
    let description = descEl ? descEl.html().trim() : "";

    return Response.success({
        name: name,
        cover: cover,
        author: author,
        description: description,
        detail: detailLines.join("<br>"),
        ongoing: ongoing,
        genres: genres,
        host: BASE_URL
    });
}