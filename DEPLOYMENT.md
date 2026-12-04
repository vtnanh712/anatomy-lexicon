# Anatomy Lexicon – triển khai GitHub Pages

Bản thiết lập này tách giao diện và dữ liệu. Kho công khai chỉ chứa dữ liệu được phép công bố và đã được quản trị viên duyệt. Tệp data/atlas.json hiện là mảng rỗng có chủ đích; không phải bản đã đồng bộ 360 dòng trong Space.

## Thiết lập
1. Duyệt pull request, merge vào main.
2. Settings > Pages > Deploy from a branch > main > / (root) > Save.
3. Kiểm tra URL do GitHub Pages cung cấp.

## Cập nhật
ChatGPT Space là nguồn biên tập riêng tư. Đọc bản hiện tại, kiểm tra quyền chia sẻ và trạng thái thẩm định, chỉ xuất các thuật ngữ đã duyệt theo schema mảng topic/group/row của Atlas; giữ ID nhóm và ID bản ghi ổn định. Không tự động thay toàn bộ bằng dữ liệu chưa kiểm duyệt.
Tạo pull request cập nhật data/atlas.json và version.json, đối chiếu với bản trước, quản trị viên merge sau khi duyệt. GitHub Pages triển khai từ nhánh main. Không có API đồng bộ trực tiếp từ Space.
Bật kênh ảnh riêng tư bằng config.json (contribution_url). Không gửi ảnh Netter lên repo công khai. Không lưu API key/token hoặc thông tin cá nhân. 
Bản xuất hiện tại chưa có máy chủ tiếp nhận ảnh, AI xử lý tự động hoặc tài khoản người dùng. Dấu sao lưu cục bộ; phát âm tùy thiết bị.

## Schema
atlas.json: mảng topic, mỗi topic có id, label, title, desc, groups; mỗi group có id, title, headers, rows, multilingual. Bảng đa ngôn ngữ có 8 cột: English, Kanji / Kana, Hiragana, Romaji, Korean (Hangul), Korean Romanization, Chinese (Hanzi), Pinyin. Dữ liệu đặc biệt có thể có schema riêng. Chỉ đưa ghi chú và nguồn được phép công bố; không đưa đường dẫn Space riêng tư hoặc ảnh.
