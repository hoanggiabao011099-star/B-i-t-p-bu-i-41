import { defineConfig } from 'vite';
import { HttpsProxyAgent } from 'https-proxy-agent';

const target = 'https://apitraining.cybersoft.edu.vn';
// Hỗ trợ mạng sử dụng proxy HTTPS đã cấu hình trong biến môi trường.
// Máy không dùng proxy sẽ kết nối bình thường; vẫn xác minh chứng chỉ TLS.
const proxyUrl = process.env.HTTPS_PROXY || process.env.https_proxy;
const host = new URL(target).hostname;
const exclusions = (process.env.NO_PROXY || process.env.no_proxy || '').split(',').map(v => v.trim().toLowerCase());
const skipProxy = exclusions.some(v => v === '*' || v === host || (v.startsWith('.') && host.endsWith(v)));
const agent = proxyUrl && !skipProxy ? new HttpsProxyAgent(proxyUrl) : undefined;
const proxy = {
  '/api/QuanLyNhanVienApi': {
    target,
    changeOrigin: true,
    secure: true,
    ...(agent ? { agent } : {}),
  },
};
export default defineConfig({ server: { proxy }, preview: { proxy } });
