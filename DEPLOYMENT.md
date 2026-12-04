# ANATOMY LEXICON – GitHub Pages
Website tĩnh năm ngôn ngữ, 10 cột chính, xuất từ ChatGPT Space. Phiên bản 2026-12-04: 360 dòng thuật ngữ, 27 dòng chuyên đề, 10 mẫu câu, có Plate 149.
Dữ liệu hiện là bản tham khảo học tập, chưa thẩm định toàn bộ; không được coi là danh pháp chính thức.
## Bật website
Settings > Pages > Build and deployment > Deploy from a branch > main > /docs > Save.
URL dự kiến: https://vtnanh712.github.io/anatomy-lexicon/
## Cập nhật
ChatGPT Space là nơi biên tập. Khi quản trị viên yêu cầu, đọc bản hiện tại, kiểm tra thuật ngữ mới và quyền công bố, đối chiếu ID/bản ghi với docs/data/atlas.json, cập nhật tệp này và docs/version.json, bảo toàn dữ liệu cũ và trạng thái kiểm chứng. Đưa thay đổi lên GitHub qua commit hoặc pull request theo quy trình quản trị. GitHub Pages triển khai lại từ nhánh chính. Không có đồng bộ nền trực tiếp với Space.
## Đóng góp
Tab chụp/chọn ảnh hỗ trợ xem trước. Cấu hình contribution_url trong docs/config.json thành URL biểu mẫu riêng tư khi có. Không đăng hình Netter, thông tin cá nhân, API key lên repository công khai.
## Giới hạn
Không có backend, đăng nhập, đồng bộ tài khoản hay tự động nhận ảnh. Giọng đọc tùy thiết bị. Thuật ngữ chưa được duyệt cần kiểm chứng.

## Quy trình bắt buộc khi có hình Atlas mới
Áp dụng trong cùng lượt xử lý hình ảnh mà quản trị viên gửi vào ChatGPT; không cần yêu cầu lại từng tab.
- Đọc bản Space và JSON GitHub hiện tại trước khi sửa. Trích xuất các nhãn đọc được, chuẩn hóa, kiểm tra trùng, đánh dấu nội dung chưa xác minh; không lưu ảnh Netter vào website.
- Từ điển: cập nhật 10 cột theo đúng header hiện có (English, Kanji/Kana, Hiragana, Romaji, Hangul, Korean Romanization, Hanzi, Pinyin, Hán Việt, Hindi Latin). Giữ thứ tự bản ghi và ID cũ; không ghi đè mục đã kiểm chứng bằng bản nháp.
- Hệ cơ quan và Phân vùng: gắn nhãn ở cấp dòng; các Plate mới nằm trong bộ chọn Plate, không thêm tab cấp cao.
- Từ vựng nền: trích thành tố có giá trị tái sử dụng (tên cấu trúc, vùng, phương hướng, hình thái, động từ mô tả), bổ sung mục mới đủ 10 cột; đối chiếu và loại trùng với dữ liệu nền hiện có.
- Ôn tập Flashcard: đọc trực tiếp các bản ghi đa ngôn ngữ từ Từ điển; kiểm tra Plate mới có trong bộ chọn chủ đề và thuật ngữ mới xuất hiện trong ngân hàng thẻ, không tạo kho thuật ngữ song song.
- Gốc Kanji: bổ sung gốc chữ có giá trị học tập, âm Hán Việt, nghĩa và ví dụ ghép từ lấy từ Plate mới; phân biệt cách đọc Nhật, Hàn, Trung; không suy diễn từ nguyên chưa có căn cứ.
- Mẫu câu: bổ sung 3–5 câu mô tả giải phẫu hoặc hướng dẫn phẫu tích liên quan Plate mới, có tiếng Anh, tiếng Nhật, Hiragana, Romaji, tiếng Việt và Hindi Latin theo cấu trúc hiện có; mở rộng Hàn/Trung nếu có dữ liệu và giao diện tương ứng đã kiểm chứng. Phân biệt câu bổ sung với nhãn nguyên văn của hình.
- Điểm cần nhớ chỉ chứa kiến thức giải phẫu. Không đưa ghi chú ngôn ngữ vào mục này hoặc thêm footer.
- Lưu Space và GitHub trong cùng lượt nếu có quyền truy cập; cập nhật số liệu phiên bản, kiểm tra dữ liệu đọc lại, báo cáo cả 7 tab, số dòng mới, mục trùng, gốc từ, mẫu câu và trạng thái kiểm chứng. Nếu một tab không có mục mới thích hợp, báo rõ đã kiểm tra và không thêm trùng hoặc nội dung giả. Nếu một nền tảng không cập nhật được, báo lỗi và phần đã hoàn thành.
Đây là quy trình được thực hiện khi có yêu cầu/hình ảnh trong cuộc trò chuyện, không phải đồng bộ nền tự động hay dịch vụ nhận ảnh liên tục.

Tab Gốc Kanji hiển thị trực tiếp các dòng của Từ vựng nền; `kanji.rootGlossary` lưu nghĩa thành tố và âm Hán Việt của chữ Kanji. Khi bổ sung từ vựng nền, cập nhật glossary đối với chữ chưa có, không tạo bản sao từ điển. Ví dụ cùng gốc được lấy trực tiếp từ dữ liệu hiện hành theo chuỗi Kanji; chuyên đề 神経 cũ được bảo toàn. Âm Hán Việt của chữ Nhật có thể khác cột Hán Việt theo Hanzi của bản dịch Trung. Đây là phân tích thành tố, không tự suy ra lịch sử từ nguyên.

Tab Mẫu câu dùng `phrases.phraseClassification`, mảng metadata song song với `phrases.phrases`, gồm `systems`, `regions`, `plate`. Khi thêm câu mới, bổ sung metadata cùng chỉ số, giữ nguyên chỉ số câu cũ để bảo toàn dấu sao lưu. Mỗi câu có thể thuộc nhiều hệ/vùng. Câu chưa phân loại hệ nằm trong mục <chưa chọn hệ cơ quan>. Bộ lọc hiển thị đúng thứ tự taxonomy, giữ danh mục rỗng để bổ sung sau.

Tab Ôn tập Flashcard dùng chung taxonomy Hệ cơ quan / Phân vùng và `classification` của từng dòng thuật ngữ. Lọc kết hợp hệ, vùng, Plate/chủ đề và hai trường ngôn ngữ; hỗ trợ mục <chưa chọn hệ cơ quan>, tham chiếu `linkedRows` của Plate và loại trùng English + Kanji sau lọc. Danh mục mới tự lấy từ JSON, không lưu một bộ thẻ song song. Đánh giá chỉ trong phiên, đặt lại khi đổi bộ lọc hoặc mặt thẻ.
