<template>
  <div>
    <div style="padding: 20px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        
        <el-form :inline="true" :model="searchForm" class="demo-form-inline">
          <el-form-item label="标题/内容">
            <el-input v-model="searchForm.keyword" placeholder="标题/内容"></el-input>
          </el-form-item>
          <el-form-item label="任务状态"
                        :label-width="formLabelWidth">
            <el-select v-model="searchForm.status"
                       style="width: 100px; margin-right: 10px;">
              <el-option v-for="item in statusOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value" >
                         <span :style="{color: getStatusColor(item.value)}">
                          <i class="el-icon-circle-check"></i> {{ item.label }}
                        </span>
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadTasks">查询</el-button>
            <el-button type="primary" icon="el-icon-plus" @click="openAddDrawer">添加任务</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 任务列表 -->
      <el-table :data="tasks"
                style="width: 100%; margin-top: 20px;">
        <el-table-column prop="title"
                         label="标题" />
        <el-table-column prop="description"
                         label="描述" />
        <el-table-column prop="status"
                         label="状态">
          <template #default="{ row }">
            <!-- 0=待处理 1=处理中 2=测试中 3=已完成 4=废弃 -->
            <el-tag :type="getTaskStatus(row.status).type">
              {{ getTaskStatus(row.status).text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作"
                         width="280">
          <template #default="{ row }">
            <el-select v-model="row.status"
                       size="mini"
                       @change="updateStatus(row)"
                       style="width: 100px; margin-right: 10px;">
              <el-option v-for="item in statusOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value" >
                         <span :style="{color: getStatusColor(item.value)}">
                          <i class="el-icon-circle-check"></i> {{ item.label }}
                        </span>
              </el-option>
            </el-select>
            <el-button size="mini"
                       type="primary"
                       @click="editTask(row)">修改</el-button>
            <el-button size="mini"
                       type="danger"
                       @click="deleteTask(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-drawer :title="drawerTitle"
               :visible.sync="dialog"
               direction="rtl"
               size="500px"
               :before-close="handleDrawerClose">
      <div class="drawer-content">
        <el-form :model="form" label-position="top">
          <el-form-item label="任务标题" required>
            <el-input
              v-model="form.title"
              placeholder="请输入任务标题"
              prefix-icon="el-icon-edit"
              clearable>
            </el-input>
          </el-form-item>

          <el-form-item label="任务详情" required>
            <el-input
              type="textarea"
              v-model="form.description"
              placeholder="请输入任务详情描述"
              :rows="5"
              maxlength="500"
              show-word-limit>
            </el-input>
          </el-form-item>

          <el-form-item label="任务状态">
            <el-select
              v-model="form.status"
              placeholder="请选择任务状态"
              style="width: 100%;">
              <el-option
                v-for="item in statusOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value">
                <span :style="{color: getStatusColor(item.value)}">
                  <i class="el-icon-circle-check"></i> {{ item.label }}
                </span>
              </el-option>
            </el-select>
          </el-form-item>
        </el-form>

        <div class="drawer-footer">
          <el-button @click="cancelForm" size="medium">
            <i class="el-icon-close"></i> 取消
          </el-button>
          <el-button
            type="primary"
            @click="submitForm"
            :loading="loading"
            size="medium">
            <i class="el-icon-check"></i> {{ loading ? '提交中...' : '确定' }}
          </el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>



<script>
import http from '@/api/http'

export default {
  data() {
    return {
      tasks: [],
      searchForm: {
        keyword: '',
        status: null
      },
      statusOptions: [
        { value: 0, label: '待处理' },
        { value: 1, label: '处理中' },
        { value: 2, label: '测试中' },
        { value: 3, label: '已完成' },
        { value: 4, label: '废弃' }
      ],
      drawerTitle: '添加任务',
      dialog: false,
      loading: false,
      timer: null,
      form: {
        id: null,
        title: '',
        description: '',
        status: 0
      },
      formLabelWidth: '80px',
    }
  },
  async mounted() {
    await this.loadTasks()
  },
  methods: {
    getTaskStatus(status) {
      const statusMap = {
        0: { type: 'info', text: '待处理' },
        1: { type: 'warning', text: '处理中' },
        2: { type: '', text: '测试中' },
        3: { type: 'success', text: '已完成' },
        4: { type: 'danger', text: '废弃' }
      }
      return statusMap[status] || { type: 'info', text: '未知' }
    },
    async loadTasks() {
      const res = await http.get('/tasks', {
        params: {
          keyword: this.searchForm.keyword,
          status: this.searchForm.status
        }
      })
      this.tasks = res.data.list
    },
    openAddDrawer() {
      this.drawerTitle = '添加任务'
      this.form = {
        id: null,
        title: '',
        description: '',
        status: 0
      }
      this.dialog = true
    },
    editTask(task) {
      this.drawerTitle = '编辑任务'
      this.form = {
        id: task.id,
        title: task.title,
        description: task.description,
        status: task.status
      }
      this.dialog = true
    },
    async submitForm() {
      if (!this.form.title.trim() || !this.form.description.trim()) {
        this.$message.error('请填写任务标题和描述')
        return
      }

      this.loading = true
      try {
        if (this.form.id) {
          // 编辑任务
          await http.put(`/tasks/${this.form.id}`, {
            title: this.form.title,
            description: this.form.description,
            status: this.form.status
          })
          this.$message.success('任务修改成功')
        } else {
          // 添加任务
          await http.post('/tasks', {
            title: this.form.title,
            description: this.form.description,
            status: this.form.status
          })
          this.$message.success('任务添加成功')
        }
        await this.loadTasks()
        this.dialog = false
      } finally {
        this.loading = false
      }
    },
    async updateStatus(task) {
      await http.put(`/tasks/status/${task.id}`, {
        status: task.status
      })
      this.$message.success('状态更新成功')
    },
    async deleteTask(id) {
      await http.delete(`/tasks/${id}`)
      await this.loadTasks()
    },
    getStatusColor(status) {
      const colorMap = {
        0: '#909399',  // 待处理 - 灰色
        1: '#E6A23C',  // 处理中 - 橙色
        2: '#409EFF',  // 测试中 - 蓝色
        3: '#67C23A',  // 已完成 - 绿色
        4: '#F56C6C'   // 废弃 - 红色
      }
      return colorMap[status] || '#909399'
    },
    handleDrawerClose() {
      this.$confirm('确定要关闭吗？未保存的内容将丢失', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.cancelForm()
      }).catch(() => {})
    },
    handleClose(done) {
      if (this.loading) {
        return;
      }
      this.$confirm('确定要提交表单吗？')
        .then(() => {
          this.loading = true;
          this.timer = setTimeout(() => {
            done();
            this.submitForm();
          }, 2000);
        })
        .catch(() => {});
    },
    cancelForm() {
      this.loading = false;
      this.dialog = false;
      clearTimeout(this.timer);
    }
  }
}
</script>