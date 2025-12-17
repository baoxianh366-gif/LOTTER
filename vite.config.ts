import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // 关键修复：设置为相对路径，解决部署后白屏/找不到资源文件的问题
  base: './', 
  define: {
    // 简单的 process.env 垫片，防止旧代码引用报错
    'process.env': {} 
  },
  server: {
    port: 3000
  }
});