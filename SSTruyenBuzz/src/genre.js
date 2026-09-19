load('config.js');

function execute() {
    // URL trang danh sách thể loại của website (hoặc trang chủ nếu danh sách thể loại nằm ở sidebar)
    let url = BASE_URL + '/the-loai/tat-ca'; 
    let response = fetch(url);

    if (response.ok) {
        let doc = response.html();
        let genres = [];

        // Lọc theo cấu trúc microdata: thẻ li có itemtype="https://schema.org/Book"
        let elements = doc.select('li[itemtype="https://schema.org/Book"] a');

        elements.forEach(el => {
            let title = el.select('span[itemprop="name"]').text().trim();
            let link = el.attr('href');

            if (title && link) {
                // Đảm bảo link luôn là đường dẫn tuyệt đối kèm domain BASE_URL
                if (!link.startsWith('http')) {
                    link = BASE_URL + (link.startsWith('/') ? '' : '/') + link;
                }

                genres.push({
                    title: title,
                    input: link,
                    script: 'gen.js'
                });
            }
        });

        return Response.success(genres);
    }

    return Response.error("Không thể tải danh sách thể loại.");
}