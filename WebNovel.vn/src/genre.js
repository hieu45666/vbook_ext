load("config.js");

function execute() {
    let doc = getDoc(BASE_URL + "/");
    let data = [];

    if (doc) {
        doc.select("#genreMenu a.nav-dropdown__link").forEach(e => {
            let href = e.attr("href");
            let title = e.text().trim();

            // Bỏ qua link rỗng hoặc mục Blog review
            if (!href || !title || href.indexOf("/blog/") !== -1) return;

            data.push({
                title: title,
                input: href.startsWith("http") ? href : BASE_URL + (href.startsWith("/") ? "" : "/") + href,
                script: "gen.js"
            });
        });
    }

    // Fallback danh sách tĩnh đúng theo HTML nếu trang chủ không tải kịp
    if (data.length === 0) {
        data = [
            { title: "Mới Cập Nhật", input: BASE_URL + "/all/", script: "gen.js" },
            { title: "Mới Đăng", input: BASE_URL + "/truyen-moi-dang/", script: "gen.js" },
            { title: "Yêu thích", input: BASE_URL + "/truyen-duoc-yeu-thich-nhat/", script: "gen.js" },
            { title: "Xem Nhiều", input: BASE_URL + "/truyen-duoc-xem-nhieu-nhat/", script: "gen.js" },
            { title: "Truyện Full", input: BASE_URL + "/truyen-full/", script: "gen.js" },
            { title: "Tiên Hiệp", input: BASE_URL + "/tien-hiep/", script: "gen.js" },
            { title: "Kiếm Hiệp", input: BASE_URL + "/kiem-hiep/", script: "gen.js" },
            { title: "Ngôn Tình", input: BASE_URL + "/ngon-tinh/", script: "gen.js" },
            { title: "Xuyên Không", input: BASE_URL + "/xuyen-khong/", script: "gen.js" },
            { title: "Trọng Sinh", input: BASE_URL + "/trong-sinh/", script: "gen.js" },
            { title: "Điền Văn", input: BASE_URL + "/dien-van/", script: "gen.js" },
            { title: "Huyền Huyễn", input: BASE_URL + "/huyen-huyen/", script: "gen.js" },
            { title: "Cổ Đại", input: BASE_URL + "/co-dai/", script: "gen.js" },
            { title: "Hiện Đại", input: BASE_URL + "/hien-dai/", script: "gen.js" },
            { title: "Tổng Tài", input: BASE_URL + "/tong-tai/", script: "gen.js" },
            { title: "Đô Thị", input: BASE_URL + "/do-thi/", script: "gen.js" },
            { title: "Quan Trường", input: BASE_URL + "/quan-truong/", script: "gen.js" },
            { title: "Lịch Sử", input: BASE_URL + "/lich-su/", script: "gen.js" },
            { title: "Thập Niên 60 70 80", input: BASE_URL + "/thap-nien-60-70-80/", script: "gen.js" },
            { title: "Hệ Thống", input: BASE_URL + "/he-thong/", script: "gen.js" },
            { title: "Võng Du", input: BASE_URL + "/vong-du/", script: "gen.js" },
            { title: "Tâm Linh", input: BASE_URL + "/tam-linh/", script: "gen.js" },
            { title: "Kinh Doanh", input: BASE_URL + "/kinh-doanh/", script: "gen.js" },
            { title: "Bản Thân", input: BASE_URL + "/phat-trien-ban-than/", script: "gen.js" },
            { title: "Sách hay dành cho hội viên", input: BASE_URL + "/sach-hay/", script: "gen.js" }
        ];
    }

    return Response.success(data);
}