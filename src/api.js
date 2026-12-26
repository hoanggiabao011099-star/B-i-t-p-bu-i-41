// Khớp chính xác với Swagger QuanLyNhanVienApi (26/12/2026).
const base = '/api/QuanLyNhanVienApi';
function url(action, key, value) {
  return base + '/' + action + (key ? '?' + new URLSearchParams({ [key]: String(value) }) : '');
}

async function request(path, method = 'GET', body) {
  const response = await fetch(path, {
    method,
    headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const raw = await response.text();
  let data = raw;
  try { data = raw ? JSON.parse(raw) : null; } catch { /* một số phản hồi có dạng văn bản */ }
  if (!response.ok) throw new Error(typeof data === 'string' && data ? data : data?.message || data?.Message || ('Lỗi API HTTP ' + response.status));
  return data;
}
export const realApi = {
  list: async () => {
    const data = await request(url('LayDanhSachNhanVien'));
    if (!Array.isArray(data)) throw new Error('API không trả về danh sách đúng định dạng.');
    return data;
  },
  get: id => request(url('LayThongTinNhanVien', 'maNhanVien', id)),
  add: employee => request(url('ThemNhanVien'), 'POST', employee),
  update: (id, employee) => request(url('CapNhatThongTinNhanVien', 'maNhanVien', id), 'PUT', employee),
  // Lưu ý: Swagger của bài tập gọi query parameter DELETE là maSinhVien.
  remove: id => request(url('XoaNhanVien', 'maSinhVien', id), 'DELETE'),
};

