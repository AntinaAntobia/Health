
<template>
  <div v-if="currentView === 'LOGIN'">
    <Login @login="handleLogin" />
  </div>
  
  <div v-else class="flex h-screen overflow-hidden bg-background-light dark:bg-background-dark">
    <!-- Sidebar -->
    <aside class="w-72 bg-white dark:bg-[#151a21] border-r border-slate-200 dark:border-slate-800 flex flex-col shrink-0">
      <div class="p-6 flex items-center gap-3">
        <div class="bg-primary size-10 rounded-xl flex items-center justify-center text-white">
          <span class="material-symbols-outlined text-2xl">health_and_safety</span>
        </div>
        <div class="flex flex-col">
          <h1 class="text-primary text-lg font-bold leading-tight">滨海健康</h1>
          <p class="text-slate-400 text-[10px] font-bold uppercase tracking-widest">城市管理系统</p>
        </div>
      </div>
      
      <nav class="flex-1 px-4 py-4 flex flex-col gap-2">
        <button
          v-for="item in menuItems"
          :key="item.id"
          @click="currentView = item.id"
          :class="[
            'flex items-center gap-3 px-4 py-3 rounded-xl transition-all',
            currentView === item.id 
              ? 'bg-primary text-white shadow-lg shadow-primary/20' 
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          ]"
        >
          <span class="material-symbols-outlined">{{ item.icon }}</span>
          <span class="text-sm font-semibold">{{ item.label }}</span>
        </button>
      </nav>

      <div class="p-4 border-t border-slate-100 dark:border-slate-800 mt-auto">
        <div class="flex items-center gap-3 p-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
          <img src="https://picsum.photos/seed/admin/100/100" class="size-8 rounded-full" />
          <div class="flex-1 min-w-0">
            <p class="text-xs font-bold truncate dark:text-white">Admin_Zhang</p>
            <p class="text-[10px] text-slate-500 truncate">超级管理员</p>
          </div>
          <button @click="currentView = 'LOGIN'" class="material-symbols-outlined text-slate-400 hover:text-red-500 text-lg">logout</button>
        </div>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 flex flex-col overflow-y-auto relative">
      <header class="sticky top-0 z-30 flex items-center justify-between bg-white/80 dark:bg-[#151a21]/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-8 py-4">
        <div>
          <h2 class="text-slate-900 dark:text-white text-xl font-bold tracking-tight">{{ viewTitle }}</h2>
        </div>
        
        <div class="flex items-center gap-4">
          <el-button @click="toggleDarkMode" circle>
            <span class="material-symbols-outlined text-lg">{{ isDarkMode ? 'light_mode' : 'dark_mode' }}</span>
          </el-button>
          <el-badge is-dot class="item">
            <el-button circle>
              <span class="material-symbols-outlined text-lg">notifications</span>
            </el-button>
          </el-badge>
        </div>
      </header>

      <div class="p-8 max-w-7xl mx-auto w-full">
        <component :is="activeComponent" />
      </div>

      <footer class="mt-auto py-8 text-center border-t border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-[#151a21]/50">
        <p class="text-slate-400 text-xs font-medium">© 2024 滨海市卫生局</p>
      </footer>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, shallowRef } from 'vue';
import Login from './views/Login.vue';
import Dashboard from './views/Dashboard.vue';
import HealthRecords from './views/HealthRecords.vue';
import SystemLogs from './views/SystemLogs.vue';
import UserManagement from './views/UserManagement.vue';

const currentView = ref('LOGIN');
const isDarkMode = ref(false);

const menuItems = [
  { id: 'DASHBOARD', label: '控制台', icon: 'dashboard', component: Dashboard },
  { id: 'HEALTH_RECORDS', label: '健康档案', icon: 'clinical_notes', component: HealthRecords },
  { id: 'SYSTEM_LOGS', label: '系统日志', icon: 'receipt_long', component: SystemLogs },
  { id: 'USER_MANAGEMENT', label: '用户管理', icon: 'group', component: UserManagement },
];

const activeComponent = computed(() => {
  return menuItems.find(i => i.id === currentView.value)?.component || Dashboard;
});

const viewTitle = computed(() => {
  return menuItems.find(i => i.id === currentView.value)?.label || '仪表盘';
});

const handleLogin = () => {
  currentView.value = 'DASHBOARD';
};

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value;
  document.documentElement.classList.toggle('dark');
};
</script>
