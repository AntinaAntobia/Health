
<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <h3 class="text-2xl font-bold dark:text-white">系统审计日志</h3>
      <el-button-group>
        <el-button>导出 PDF</el-button>
        <el-button>导出 Excel</el-button>
      </el-button-group>
    </div>

    <el-card class="!rounded-2xl">
      <el-table :data="logs" stripe>
        <el-table-column prop="timestamp" label="时间" width="180" />
        <el-table-column label="操作人">
          <template #default="scope">
            <span class="font-bold text-primary">{{ scope.row.userId }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="actionType" label="类型" width="120" />
        <el-table-column prop="description" label="详细描述" />
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === '成功' ? 'success' : 'danger'">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
const logs = [
  { timestamp: '2023-10-27 14:30', userId: 'admin_zhang', actionType: '数据修改', description: '更新了患者 #BH-9921 记录', status: '成功' },
  { timestamp: '2023-10-27 14:28', userId: 'dr_li_wei', actionType: '系统登录', description: '登录至后台', status: '成功' },
  { timestamp: '2023-10-27 14:15', userId: '未知用户', actionType: '安全警报', description: '多次尝试登录失败', status: '已拦截' },
];
</script>
