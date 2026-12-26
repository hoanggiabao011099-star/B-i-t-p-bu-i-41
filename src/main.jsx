import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, NavLink, Navigate, useNavigate, useParams } from 'react-router-dom';
import { realApi } from './api.js';
import { emptyEmployee, validateEmployee, toEmployee } from './validation.js';
import './style.css';

const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
const number = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
const fields = [
  ['maNhanVien', 'Mã nhân viên', 'number', 'VD: 1004'],
  ['tenNhanVien', 'Họ và tên', 'text', 'VD: Nguyễn Minh Đức'],
  ['chucVu', 'Chức vụ', 'text', 'VD: Nhân viên'],
  ['heSoChucVu', 'Hệ số chức vụ', 'number', 'VD: 1'],
  ['luongCoBan', 'Lương cơ bản (VNĐ)', 'number', 'VD: 8000000'],
  ['soGioLamTrongThang', 'Giờ làm trong tháng', 'number', 'VD: 176'],
];
const display = (value, key) => value == null || value === '' ? '—' : key === 'luongCoBan' ? currency.format(value) : typeof value === 'number' && key !== 'maNhanVien' ? number.format(value) : String(value);
function Alert({ children }) { return children ? <div role="alert" className="alert">{children}</div> : null; }
function PageTitle({ eyebrow, title, children, actions }) {
  return <header className="page-title"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="subtitle">{children}</p></div>{actions}</header>;
}
function Directory({ api }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [pending, setPending] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    api.list().then(data => { if(active) setRows(data); }).catch(e => { if(active) { setError(e.message); setRows([]); } }).finally(() => { if(active) setLoading(false); });
    return () => { active = false; };
  }, [api, revision]);
  const norm = v => String(v ?? '').toLocaleLowerCase('vi').normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd');
  const visible = rows.filter(x => [x.maNhanVien, x.tenNhanVien, x.chucVu].some(v => norm(v).includes(norm(query.trim()))));
  async function remove() {
    setDeleting(true); setError('');
    try { await api.remove(pending.maNhanVien); setPending(null); setRevision(v => v+1); }
    catch (e) { setError(e.message); setPending(null); }
    finally { setDeleting(false); }
  }
  return <>
    <PageTitle eyebrow="DANH MỤC • NHÂN SỰ" title="Quản lý nhân viên" actions={<Link className="button primary" to="/nhan-vien/them">＋ Thêm nhân viên</Link>}>Tra cứu, bổ sung và cập nhật thông tin nhân viên.</PageTitle>
    <section className="stats" aria-label="Thống kê"><div className="stat"><span>Tổng nhân viên</span><strong>{loading ? '…' : number.format(rows.length)}</strong><small>Danh sách hiện tại</small></div><div className="stat"><span>Vị trí công việc</span><strong>{loading ? '…' : new Set(rows.map(r=>r.chucVu).filter(Boolean)).size}</strong><small>Chức vụ khác nhau</small></div><div className="stat"><span>Nguồn dữ liệu</span><strong className="mode-stat">CyberSoft</strong><small>REST API</small></div></section>
    <section className="panel"><div className="panel-head"><div><h2>Danh sách nhân viên</h2><p>{visible.length} kết quả</p></div><div className="tools"><label className="search"><span>⌕</span><input aria-label="Tìm nhân viên" placeholder="Tìm mã, tên, chức vụ…" value={query} onChange={e=>setQuery(e.target.value)}/></label><button className="button secondary" onClick={()=>setRevision(v=>v+1)} disabled={loading}>↻ Làm mới</button></div></div>
      <Alert>{error}</Alert>
      <div className="table-scroll"><table><thead><tr><th>Mã NV</th><th>Họ và tên</th><th>Chức vụ</th><th>Hệ số</th><th>Lương cơ bản</th><th>Giờ làm</th><th>Thao tác</th></tr></thead><tbody>
        {loading ? <tr><td colSpan="7" className="empty">Đang tải dữ liệu…</td></tr> : visible.length === 0 ? <tr><td colSpan="7" className="empty">{error ? 'Không tải được danh sách.' : 'Không có nhân viên phù hợp.'}</td></tr> : visible.map((r,i)=><tr key={r.maNhanVien ?? i}><td><span className="code">{display(r.maNhanVien,'maNhanVien')}</span></td><td className="name">{r.tenNhanVien || '—'}</td><td><span className="pill">{r.chucVu || '—'}</span></td><td>{display(r.heSoChucVu)}</td><td>{display(r.luongCoBan,'luongCoBan')}</td><td>{display(r.soGioLamTrongThang)}</td><td><div className="row-actions"><Link to={'/nhan-vien/' + encodeURIComponent(r.maNhanVien)}>Xem</Link><Link to={'/nhan-vien/' + encodeURIComponent(r.maNhanVien) + '/sua'}>Sửa</Link><button className="text-danger" onClick={()=>setPending(r)}>Xóa</button></div></td></tr>)}
      </tbody></table></div>
    </section>
    {pending && <div className="overlay"><section className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-title"><h2 id="delete-title">Xóa nhân viên?</h2><p>Bạn muốn xóa <b>{pending.tenNhanVien}</b> (mã {pending.maNhanVien})?</p><p className="warning">Chỉ xóa bản ghi thực hành của bạn.</p><div className="form-actions"><button className="button secondary" disabled={deleting} onClick={()=>setPending(null)}>Hủy</button><button className="button danger" disabled={deleting} onClick={remove}>{deleting ? 'Đang xóa…' : 'Xác nhận xóa'}</button></div></section></div>}
  </>;
}
function EmployeeForm({ api, edit=false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({...emptyEmployee});
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(edit);
  const [savedLoading, setSavedLoading] = useState(false);
  const [loaded, setLoaded] = useState(!edit);
  useEffect(()=>{
    let active = true;
    setError(''); setErrors({}); setLoaded(!edit); setLoading(edit);
    if (!edit) { setForm({...emptyEmployee}); return () => {active=false;}; }
    api.get(id).then(data=>{
      if (!data || typeof data !== 'object' || String(data.maNhanVien)!==String(id)) throw new Error('Không tìm thấy nhân viên.');
      if(active){setForm({...emptyEmployee,...Object.fromEntries(fields.map(([k])=>[k,data[k]??'']))});setLoaded(true);}
    }).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[api,edit,id]);
  async function submit(e) {
    e.preventDefault();
    const validation = validateEmployee(form); setErrors(validation);
    if(Object.keys(validation).length) return;
    setSavedLoading(true);setError('');
    try {
      const employee = toEmployee(form);
      if(edit) await api.update(id, employee); else await api.add(employee);
      navigate('/nhan-vien', {replace:true});
    } catch(e) { setError(e.message); } finally {setSavedLoading(false);}
  }
  return <>
    <PageTitle eyebrow="HỒ SƠ • NHÂN SỰ" title={edit ? 'Cập nhật nhân viên' : 'Thêm nhân viên'} actions={<Link className="button secondary" to="/nhan-vien">← Danh sách</Link>}>{edit ? 'Chỉnh sửa thông tin của nhân viên đã chọn.' : 'Nhập thông tin để tạo hồ sơ mới.'}</PageTitle>
    <section className="panel form-panel"><h2>Thông tin nhân viên</h2><p className="hint">Vui lòng điền đầy đủ các trường bên dưới.</p><Alert>{error}</Alert>
      {loading ? <p className="empty">Đang tải hồ sơ…</p> : loaded && <form onSubmit={submit} noValidate><div className="form-grid">{fields.map(([key,label,type,placeholder])=><label key={key} className="field"><span>{label} <b>*</b></span><input type={type} id={key} placeholder={placeholder} step={['luongCoBan','soGioLamTrongThang'].includes(key)?'any':'1'} min={type==='number' ? 0 : undefined} disabled={(edit&&key==='maNhanVien')||savedLoading} value={form[key]} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key]?key+'-error':undefined} onChange={e=>{setForm(f=>({...f,[key]:e.target.value}));setErrors(v=>({...v,[key]:undefined}));}}/>{errors[key]&&<small id={key+'-error'} className="error-text">{errors[key]}</small>}</label>)}</div>
      <div className="form-actions"><Link className="button secondary" to="/nhan-vien">Hủy</Link><button type="submit" className="button primary" disabled={savedLoading}>{savedLoading?'Đang lưu…':edit?'Lưu cập nhật':'Thêm nhân viên'}</button></div></form>}
    </section>
  </>;
}
function EmployeeDetail({ api }) {
  const {id}=useParams();
  const [employee,setEmployee]=useState(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  useEffect(()=>{
    let active=true;setLoading(true);setError('');setEmployee(null);
    api.get(id).then(data=>{if(!data || String(data.maNhanVien)!==String(id)) throw new Error('Không tìm thấy nhân viên.');if(active)setEmployee(data);}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});
    return()=>{active=false;};
  },[api,id]);
  return <><PageTitle eyebrow="HỒ SƠ • CHI TIẾT" title="Thông tin nhân viên" actions={<Link className="button secondary" to="/nhan-vien">← Danh sách</Link>}>Xem chi tiết hồ sơ theo mã nhân viên.</PageTitle><section className="panel form-panel"><Alert>{error}</Alert>{loading?<p className="empty">Đang tải hồ sơ…</p>:employee&&<><h2>{employee.tenNhanVien}</h2><dl className="detail-grid">{fields.map(([key,label])=><div key={key}><dt>{label}</dt><dd>{display(employee[key],key)}</dd></div>)}</dl><div className="form-actions"><Link className="button primary" to={'/nhan-vien/'+encodeURIComponent(id)+'/sua'}>Chỉnh sửa</Link></div></>}</section></>;
}
function App(){
  return <><div className="topbar"><Link className="brand" to="/nhan-vien"><span className="logo">NV</span><span>NHÂN SỰ<small>REACT • BÀI TẬP</small></span></Link><nav aria-label="Điều hướng"><NavLink end to="/nhan-vien">Danh sách</NavLink><NavLink to="/nhan-vien/them">Thêm mới</NavLink></nav></div><main><Routes><Route path="/" element={<Navigate replace to="/nhan-vien"/>}/><Route path="/nhan-vien" element={<Directory api={realApi}/>}/><Route path="/nhan-vien/them" element={<EmployeeForm api={realApi}/>}/><Route path="/nhan-vien/:id" element={<EmployeeDetail api={realApi}/>}/><Route path="/nhan-vien/:id/sua" element={<EmployeeForm api={realApi} edit/>}/><Route path="*" element={<section><h1>Không tìm thấy trang</h1><Link to="/nhan-vien">Về danh sách</Link></section>}/></Routes></main><footer>React Functional Components · React Router · REST API <a href="https://apitraining.cybersoft.edu.vn/swagger/ui/index#/QuanLyNhanVienApi" target="_blank" rel="noreferrer">Swagger ↗</a></footer></>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>);
