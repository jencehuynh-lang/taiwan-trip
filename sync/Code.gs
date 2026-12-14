// Đồng bộ lịch trình Đài Loan giữa 2 điện thoại.
// Dán toàn bộ file này vào https://script.google.com (dự án mới), rồi Triển khai > Ứng dụng web:
//   Thực thi với tư cách: Tôi · Người có quyền truy cập: Bất kỳ ai.
// Dữ liệu nằm trong 1 file JSON trên Google Drive của người triển khai.

const FILE_NAME = 'taiwan-trip-sync.json';

function file_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('fileId');
  if (id) return DriveApp.getFileById(id);
  const f = DriveApp.createFile(FILE_NAME, JSON.stringify({ rev: 0, trip: null }), 'application/json');
  props.setProperty('fileId', f.getId());
  return f;
}
function read_() { return JSON.parse(file_().getBlob().getDataAsString()); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doGet() { return out_(read_()); }

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const body = JSON.parse(e.postData.contents);
    if (!body.trip || !Array.isArray(body.trip.days)) return out_({ error: 'Thiếu dữ liệu lịch trình' });
    const cur = read_();
    if (cur.trip && body.baseRev !== cur.rev) return out_({ conflict: true, rev: cur.rev, trip: cur.trip });
    const next = { rev: cur.rev + 1, at: new Date().toISOString(), trip: body.trip };
    file_().setContent(JSON.stringify(next));
    return out_({ ok: true, rev: next.rev });
  } catch (err) {
    return out_({ error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Chạy hàm này 1 lần trong trình soạn thảo để cấp quyền Google Drive.
function setup() { file_(); }
