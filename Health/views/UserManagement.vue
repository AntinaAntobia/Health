
<template>
  <div class="space-y-8">
    <!-- Header Summary -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <el-card shadow="never" class="!rounded-2xl border-none bg-primary/5">
        <div class="flex items-center gap-4">
          <div class="p-3 bg-primary text-white rounded-xl">
            <span class="material-symbols-outlined">shield_person</span>
          </div>
          <div>
            <p class="text-xs font-bold text-primary uppercase tracking-wider">管理员</p>
            <h3 class="text-2xl font-black dark:text-white">12 名</h3>
          </div>
        </div>
      </el-card>
      <el-card shadow="never" class="!rounded-2xl border-none bg-blue-500/5">
        <div class="flex items-center gap-4">
          <div class="p-3 bg-blue-500 text-white rounded-xl">
            <span class="material-symbols-outlined">medical_information</span>
          </div>
          <div>
            <p class="text-xs font-bold text-blue-500 uppercase tracking-wider">健康专员</p>
            <h3 class="text-2xl font-black dark:text-white">45 名</h3>
          </div>
        </div>
      </el-card>
      <el-card shadow="never" class="!rounded-2xl border-none bg-orange-500/5">
        <div class="flex items-center gap-4">
          <div class="p-3 bg-orange-500 text-white rounded-xl">
            <span class="material-symbols-outlined">support_agent</span>
          </div>
          <div>
            <p class="text-xs font-bold text-orange-500 uppercase tracking-wider">支持职员</p>
            <h3 class="text-2xl font-black dark:text-white">28 名</h3>
          </div>
        </div>
      </el-card>
    </div>

    <!-- User Table -->
    <el-card class="!rounded-2xl">
      <template #header>
        <div class="flex justify-between items-center">
          <h4 class="font-bold">系统账户列表</h4>
          <el-button type="primary" @click="showAddUser = true">
            <span class="material-symbols-outlined mr-2">person_add</span>
            新增用户
          </el-button>
        </div>
      </template>

      <el-table :data="users" style="width: 100%">
        <el-table-column label="用户信息" min-width="200">
          <template #default="scope">
            <div class="flex items-center gap-3">
              <el-avatar :size="32" class="!bg-slate-100 !text-slate-600">{{ scope.row.initials }}</el-avatar>
              <div>
                <p class="text-sm font-bold dark:text-white">{{ scope.row.name }}</p>
                <p class="text-[10px] text-slate-500">{{ scope.row.email }}</p>
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="角色角色">
          <template #default="scope">
            <el-tag :type="getRoleTagType(scope.row.role)" effect="light" class="!font-bold">
              {{ scope.row.role }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="状态">
          <template #default="scope">
            <div class="flex items-center gap-2">
              <span class="size-2 rounded-full" :class="scope.row.online ? 'bg-emerald-500' : 'bg-slate-300'"></span>
              <span class="text-xs">{{ scope.row.online ? '在线' : '离线' }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="lastLogin" label="最后活动" />

        <el-table-column label="操作" align="right">
          <template #default="scope">
            <el-dropdown trigger="click">
              <el-button link type="primary">
                <span class="material-symbols-outlined">more_vert</span>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>编辑权限</el-dropdown-item>
                  <el-dropdown-item>重置密码</el-dropdown-item>
                  <el-dropdown-item divided class="!text-red-500">禁用账户</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- Security Settings -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <el-card class="!rounded-2xl">
        <template #header><span class="font-bold">安全策略</span></template>
        <div class="space-y-4">
          <div class="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            <div>
              <p class="text-sm font-bold dark:text-white">双因素认证 (2FA)</p>
              <p class="text-xs text-slate-500">为所有管理员强制开启</p>
            </div>
            <el-switch v-model="security.tfa" />
          </div>
          <div class="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            <div>
              <p class="text-sm font-bold dark:text-white">自动注销</p>
              <p class="text-xs text-slate-500">闲置 15 分钟后自动断开</p>
            </div>
            <el-switch v-model="security.autoLogout" />
          </div>
        </div>
      </el-card>

      <el-card class="!rounded-2xl border-dashed border-2 border-slate-200 bg-transparent shadow-none flex items-center justify-center">
        <div class="text-center py-8">
          <span class="material-symbols-outlined text-4xl text-slate-300 mb-2">admin_panel_settings</span>
          <p class="text-sm text-slate-400 font-medium">更多高级安全设置请联系<br/>滨海市大数据中心</p>
        </div>
      </el-card>
    </div>

    <!-- Add User Dialog -->
    <el-dialog v-model="showAddUser" title="新增系统账户" width="500px">
      <el-form label-position="top">
        <el-form-item label="姓名">
          <el-input v-model="newUser.name" placeholder="输入真实姓名" />
        </el-form-item>
        <el-form-item label="角色分配">
          <el-select v-model="newUser.role" class="w-full">
            <el-option label="管理员" value="管理员" />
            <el-option label="健康专员" value="健康专员" />
            <el-option label="支持职员" value="支持职员" />
          </el-select>
        </el-form-item>
        <el-form-item label="电子邮箱">
          <el-input v-model="newUser.email" placeholder="official@binhai.gov" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddUser = false">取消</el-button>
        <el-button type="primary" @click="addUser">确认创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { ElMessage } from 'element-plus';

const showAddUser = ref(false);

const security = reactive({
  tfa: true,
  autoLogout: false
});

const newUser = reactive({
  name: '',
  role: '健康专员',
  email: ''
});

const users = ref([
  { name: '张劲松', initials: 'JS', email: 'zhang.js@binhai.gov', role: '管理员', online: true, lastLogin: '10分钟前' },
  { name: '李瑞娜', initials: 'RN', email: 'li.rn@binhai.gov', role: '健康专员', online: true, lastLogin: '正在活动' },
  { name: '王凡', initials: 'WF', email: 'wang.f@binhai.gov', role: '支持职员', online: false, lastLogin: '2小时前' },
  { name: '赵大为', initials: 'DW', email: 'zhao.dw@binhai.gov', role: '健康专员', online: true, lastLogin: '正在活动' },
  { name: '孙立', initials: 'SL', email: 'sun.l@binhai.gov', role: '管理员', online: false, lastLogin: '昨天' },
]);

const getRoleTagType = (role) => {
  switch (role) {
    case '管理员': return 'danger';
    case '健康专员': return 'primary';
    case '支持职员': return 'warning';
    default: return 'info';
  }
};

const addUser = () => {
  if (!newUser.name || !newUser.email) {
    ElMessage.warning('请填写完整信息');
    return;
  }
  
  users.value.unshift({
    ...newUser,
    initials: newUser.name.charAt(0).toUpperCase(),
    online: false,
    lastLogin: '从未登录'
  });
  
  ElMessage.success('用户已创建并发送邀请邮件');
  showAddUser.value = false;
  newUser.name = '';
  newUser.email = '';
};
</script>
