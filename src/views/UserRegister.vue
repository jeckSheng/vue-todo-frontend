<template>
  <div style="width: 400px; margin: 100px auto;">
    <h2 style="text-align: center;">注册</h2>
    <el-form :model="form" ref="registerForm" :rules="registerRules" label-width="80px">
      <el-form-item label="邮箱" prop="email">
        <el-input v-model="form.email" />
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input v-model="form.password" type="password" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="register">注册</el-button>
        <router-link to="/login" style="margin-left: 10px;">返回登录</router-link>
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
      registerRules: {
        email: [
          {required: true, message: "请输入邮箱地址", trigger: 'blur'},
          {type: 'email', message: "请输入正确的邮箱地址", trigger: 'blur'}
        ],
        password: [
          {required: true, message: "请输入密码", trigger: 'blur'},
          {min: 6, message: "密码长度不能少于6位", trigger: 'blur'}
        ]
      }
    }
  },
  methods: {
    async register() {
      try {
        this.$refs.registerForm.validate(async valid => {
          if (!valid) {
            this.$message.error('请填写正确的注册信息')
            return false
          } else {
            await http.post('/register', this.form)
            this.$message.success('注册成功，请登录')
            this.$router.push('/login')
          }
        })

      } catch (error) {
        this.$message.error('注册失败：' + (error.response?.data?.error || '未知错误'))
      }
    }
  }
}
</script>