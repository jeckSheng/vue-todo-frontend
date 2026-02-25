import axios from "axios";
// 1. 必须直接引入 Message，不能用 this.$message
import { Message } from 'element-ui'; 
import router from '@/router'; // 引入路由用于跳转

// 2. 如果用了 proxy 代理，基础路径建议只写 /api
const API_BASE_URL = "/api";

const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
  headers: {
    "Content-Type": "application/json",
  },
});

// 请求拦截器
http.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器
http.interceptors.response.use(
  (response) => {
    const data = response.data;
    // 业务逻辑错误处理 (假设后端 code !== 0 代表失败)
    if (data.code !== 0) {
      Message.error(data?.msg || "请求失败");
      const error = new Error(data.msg || "请求失败");
      error.response = { data };
      return Promise.reject(error); // 抛出错误，防止进入 .then
    }
    return data;
  },
  (error) => {
    // 3. 注意：状态码在 error.response.status
    if (error.response) {
      const status = error.response.status;
      
      if (status === 401) {
        Message.error("登录已过期，请重新登录");
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
        
        // 使用 router 跳转比 window.location.href 更优雅（不会刷新页面）
        router.push("/login");
      } else {
        Message.error(error.response.data?.msg || "服务器开小差了");
      }
    } else {
      Message.error("网络连接异常，请检查后端服务");
    }
    return Promise.reject(error);
  }
);

export default http;