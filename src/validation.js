export const emptyEmployee = { maNhanVien: '', tenNhanVien: '', chucVu: '', heSoChucVu: '', luongCoBan: '', soGioLamTrongThang: '' };
export function validateEmployee(form) {
  const errors = {};
  const id = Number(form.maNhanVien);
  const coefficient = Number(form.heSoChucVu);
  if (!String(form.maNhanVien).trim() || !Number.isInteger(id) || id < 1 || id > 2147483647) errors.maNhanVien = 'Nhập mã nguyên dương hợp lệ.';
  if (!String(form.tenNhanVien).trim()) errors.tenNhanVien = 'Nhập họ và tên.';
  if (!String(form.chucVu).trim()) errors.chucVu = 'Nhập chức vụ.';
  if (!String(form.heSoChucVu).trim() || !Number.isInteger(coefficient) || coefficient < 1 || coefficient > 2147483647) errors.heSoChucVu = 'Nhập hệ số nguyên dương.';
  for (const [key, label] of [['luongCoBan', 'Lương'], ['soGioLamTrongThang', 'Giờ làm']]) {
    if (!String(form[key]).trim() || !Number.isFinite(Number(form[key])) || Number(form[key]) < 0) errors[key] = label + ' phải là số không âm.';
  }
  return errors;
}
export function toEmployee(form) {
  return {
    maNhanVien: Number(form.maNhanVien), tenNhanVien: form.tenNhanVien.trim(), chucVu: form.chucVu.trim(),
    heSoChucVu: Number(form.heSoChucVu), luongCoBan: Number(form.luongCoBan), soGioLamTrongThang: Number(form.soGioLamTrongThang),
  };
}
