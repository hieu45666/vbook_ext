function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "https://sstruyen.pics/danh-sach/truyen-moi", script: "gen.js"},
        { title: "Truyện hot", input: "https://sstruyen.pics/danh-sach/truyen-hot", script: "gen.js"},
        { title: "Truyện full", input: "https://sstruyen.pics/danh-sach/truyen-full", script: "gen.js"}
    ]);
}