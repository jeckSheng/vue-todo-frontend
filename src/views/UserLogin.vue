<template>
  <div style="width: 400px; margin: 100px auto;">
    <h2 style="text-align: center;">登录</h2>
    <el-form :model="form" ref="loginForm" :rules="loginRules" label-width="80px">
      <el-form-item label="邮箱" prop="email">
        <el-input v-model="form.email" />
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input v-model="form.password" type="password" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="login">登录</el-button>
        <router-link to="/register" style="margin-left: 10px;">注册账号</router-link>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import http from '@/api/http'

export default {
  data() {
    return {
      form: {
        email: '',
        password: ''
      },
      loginRules: {
        email: [
          { required: true, message: '请输入邮箱地址', trigger: 'blur' },
          { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
        ]
      }
    }
  },
  methods: {
    async login() {
      try {
        this.$refs.loginForm.validate(async valid => {
          if (!valid) {
            this.$message.error('请填写正确的登录信息')
            return false
          } else {
            const res = await http.post('/login', this.form)
            localStorage.setItem('authToken', res.data.token)
            this.$message.success('登录成功')
            this.$router.push('/')
          }
        })
      } catch (error) {
        this.$message.error('登录失败：' + (error.response?.data?.error || '未知错误'))
      }
    }
  }
}
</script>