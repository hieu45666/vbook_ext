load('config.js');

function execute(url) {
    const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

    // 1. Chuẩn hóa domain
    url = url.replace(
        /https?:\/\/(www\.)?sstruyen\.(com|net|biz)/i,
        BASE_URL
    );

    const slugMatch = url.match(/\/truyen\/([^/?#]+)/i);
    const slug = slugMatch ? slugMatch[1] : "";

    if (!slug) {
        return Response.error("URL không chứa slug truyện hợp lệ.");
    }

    // 2. Tải trang truyện
    const response = fetch(url, {
        headers: {
            "User-Agent": UA
        }
    });

    if (!response.ok) {
        return Response.error("Không thể tải trang truyện.");
    }

    const html = response.text();

    // Hỗ trợ dấu ngoặc kép trong payload RSC:
    // "id":59521 hoặc \"id\":59521
    const Q = '\\\\?"';

    function findNovelId(raw, novelSlug) {
        let id = "";

        // Ưu tiên trường novelId nếu có
        let m = raw.match(
            new RegExp(Q + "novelId" + Q + "\\s*:\\s*(\\d+)")
        );

        if (m) return m[1];

        // Tìm đúng slug trong payload, sau đó kiểm tra vùng lân cận
        const slugPattern = new RegExp(
            Q + "slug" + Q + "\\s*:\\s*" +
            Q + novelSlug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + Q
        );

        const slugMatch = slugPattern.exec(raw);

        if (slugMatch) {
            const pos = slugMatch.index;

            // Chỉ xem vùng lân cận slug, tránh quét toàn trang
            const start = Math.max(0, pos - 1800);
            const end = Math.min(raw.length, pos + 500);
            const context = raw.substring(start, end);

            // Tìm id trong object dữ liệu có chứa slug
            // Ưu tiên trường id xuất hiện trước slug
            const idRegex = new RegExp(
                Q + "id" + Q + "\\s*:\\s*(\\d{4,8})",
                "g"
            );

            let ids = [];
            let match;

            while ((match = idRegex.exec(context)) !== null) {
                ids.push({
                    id: match[1],
                    pos: match.index
                });
            }

            if (ids.length > 0) {
                // ID gần slug nhất thường thuộc object truyện
                ids.sort((a, b) =>
                    Math.abs((start + a.pos) - pos) -
                    Math.abs((start + b.pos) - pos)
                );

                id = ids[0].id;
            }
        }

        return id;
    }

    const novelId = findNovelId(html, slug);

    if (!novelId) {
        return Response.error(
            "Không tìm thấy ID truyện trong payload Next.js/RSC."
        );
    }

    // 3. Gọi API danh sách chương
    const list = [];
    const seen = {};
    let page = 1;
    const limit = 50;
    let totalPages = 1;

    while (page <= totalPages && page <= 100) {
        const apiUrl =
            "https://api.sstruyen.pics/novels/" +
            novelId +
            "/chapters?page=" + page +
            "&keyword=&limit=" + limit +
            "&sort=asc";

        const res = fetch(apiUrl, {
            headers: {
                "Accept": "application/json, text/plain, */*",
                "Origin": BASE_URL,
                "Referer": url,
                "User-Agent": UA
            }
        });

        if (!res.ok) break;

        let json;

        try {
            json = res.json();
        } catch (e) {
            break;
        }

        let chapters = [];

        // --- PHẦN BỐC TÁCH JSON ĐÃ ĐƯỢC VIẾT LẠI CHÍNH XÁC ---
        if (json) {
            // Trường hợp 1: API trả về object chứa mảng chapters (vd: { chapters: [...], total: ... }) hoặc có bọc trong data
            let targetObj = json.chapters ? json.chapters : (json.data && json.data.chapters ? json.data.chapters : null);
            
            if (Array.isArray(targetObj)) {
                chapters = targetObj;
            } else if (json.data && Array.isArray(json.data)) {
                chapters = json.data;
            } else if (Array.isArray(json)) {
                chapters = json;
            }

            // Lấy tổng số trang (totalPages hoặc last_page) từ nhiều vị trí có thể xảy ra trong JSON
            if (json.totalPages) {
                totalPages = parseInt(json.totalPages, 10);
            } else if (json.data && json.data.totalPages) {
                totalPages = parseInt(json.data.totalPages, 10);
            } else if (json.data && json.data.last_page) {
                totalPages = parseInt(json.data.last_page, 10);
            } else if (json.last_page) {
                totalPages = parseInt(json.last_page, 10);
            } else if (json.meta && json.meta.last_page) {
                totalPages = parseInt(json.meta.last_page, 10);
            }
        }
        // ----------------------------------------------------

        if (!chapters || chapters.length === 0) break;

        chapters.forEach(function(item) {
            if (!item || !item.id) return;

            const chapterId = String(item.id);

            // Tránh chương bị lặp giữa các trang
            if (seen[chapterId]) return;
            seen[chapterId] = true;

            const chapSlug =
                item.slug || ("chuong-" + chapterId);

            const chapName =
                item.name ||
                item.title ||
                ("Chương " + (list.length + 1));

            list.push({
                name: chapName,
                url: BASE_URL +
                    "/doc-truyen/" +
                    slug + "-" +
                    chapSlug + "-" +
                    chapterId,
                host: BASE_URL
            });
        });

        // Nếu API không trả về totalPages rõ ràng, tự động ngắt vòng lặp khi số lượng lấy ra ít hơn limit
        if (totalPages === 1 && chapters.length < limit) {
            break;
        }

        page++;
    }

    if (list.length === 0) {
        return Response.error(
            "Đã tìm thấy ID truyện (" + novelId + ") nhưng không tải được danh sách chương."
        );
    }

    return Response.success(list);
}