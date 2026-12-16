load("config.js");

function execute(url) {
    let doc = getDoc(url);
    if (!doc) return Response.error("Không tải được nội dung chương");

    // Các selector phổ biến chứa nội dung văn bản truyện
    let contentEl = doc.select("#chapter-content, .chapter-content, .reading-content, .content-chapter, article .content, main article").first();
    
    // Nếu nội dung chương load bằng API sau khi mở trang (CSR)
    if (!contentEl || contentEl.text().trim().length < 50) {
        let browser = Engine.newBrowser();
        browser.setUserAgent(UserAgent.android());
        doc = browser.launch(url, 15000);
        browser.close();
        contentEl = doc.select("#chapter-content, .chapter-content, .reading-content, .content-chapter, article .content, main article").first();
    }

    if (!contentEl) {
        return Response.error("Chương này yêu cầu đăng nhập/mở khóa VIP trên Webnovel.vn hoặc không tìm thấy nội dung.");
    }

    // Xóa các phần tử quảng cáo, nút bấm, script thừa bên trong nội dung
    contentEl.select("script, style, ins, .ads, .advertisement, button, .chapter-nav").remove();

    let htm = contentEl.html();
    // Làm sạch các ký tự rác hoặc khoảng trắng thừa
    htm = htm.replace(/&nbsp;/g, " ");

    return Response.success(htm);
}