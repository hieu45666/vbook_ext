load("config.js");

function execute() {
    return Response.success([
        { title: "Hệ Thống", input: BASE_URL + "/he-thong/", script: "gen.js" },
        { title: "Tiên Hiệp", input: BASE_URL + "/tien-hiep/", script: "gen.js" },
        { title: "Huyền Huyễn", input: BASE_URL + "/huyen-huyen/", script: "gen.js" },
        { title: "Ngôn Tình", input: BASE_URL + "/ngon-tinh/", script: "gen.js" },
        { title: "Đô Thị", input: BASE_URL + "/do-thi/", script: "gen.js" },
        { title: "Điền Văn", input: BASE_URL + "/dien-van/", script: "gen.js" },
        { title: "Linh Dị", input: BASE_URL + "/linh-di/", script: "gen.js" }
    ]);
}