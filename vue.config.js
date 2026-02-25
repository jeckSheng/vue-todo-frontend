const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  transpileDependencies: true,
  devServer: {
    proxy: {
      // 这里的 '/api' 是一个标识，告诉代理服务器：
      // 只要请求路径是以 /api 开头的，就转发到 target 目标服务器
      '/api': {
        target: 'http://loc.todo.com', // 你后端接口的实际地址
        changeOrigin: true,              // 是否跨域
        pathRewrite: {
          '^/api': ''                    // 重写路径：去掉路径中的 /api 
        }
      }
    }
  }
})