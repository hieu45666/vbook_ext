load('config.js');

function execute(url) {
    // Chuẩn hóa URL sang domain hiện tại nếu dùng link cũ
    url = url.replace(/https?:\/\/(www\.)?sstruyen\.(com|net|biz)/g, BASE_URL);

    let response = fetch(url, {
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        }
    });

    if (response.ok) {
        let doc = response.html();

        // 1. Lấy nội dung chính của chương nằm trong thẻ div.prose
        let contentEl = doc.select('.prose').first();
        
        if (contentEl) {
            // Xóa các thành phần rác nếu có (như quảng cáo, nút bấm thừa trong prose)
            contentEl.select('script, style, iframe').remove();

            let htm = contentEl.html();

            // 2. Làm sạch HTML, chuyển các thẻ br/p thành định dạng đọc truyện chuẩn
            htm = htm
                .replace(/<\/?p[^>]*>/g, "<br>") // Chuyển thẻ p thành br để ngắt dòng đẹp trên app
                .replace(/(<br>\s*)+/g, "<br>") // Gộp nhiều thẻ br liên tiếp thành 1
                .trim();

            return Response.success(htm);
        }
    }

    return Response.error("Không thể tải nội dung chương truyện.");
}