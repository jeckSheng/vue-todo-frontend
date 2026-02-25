<template>
  <div id="app">
    <el-container>
      <el-header>
        <el-button type="text" @click="$router.push('/')">Todo App</el-button>
        <div style="float: right;">
          <el-button v-if="!isLoggedIn" @click="$router.push('/login')">登录</el-button>
          <el-button v-else @click="logout">退出</el-button>
        </div>
      </el-header>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script>
export default {
  computed: {
    isLoggedIn() {
      return !!localStorage.getItem('authToken')
    }
  },
  methods: {
    logout() {
      localStorage.removeItem('authToken')
      this.$router.push('/login')
    }
  }
}
</script>

<style>
html, body, #app {
  height: 100%;
  margin: 0;
}
.el-header {
  background-color: #409EFF;
  color: white;
  line-height: 60px;
}
</style>