
<template>
  <div class="min-h-screen flex items-center justify-center relative overflow-hidden bg-background-light dark:bg-background-dark">
    <div class="absolute inset-0 z-0">
      <div class="absolute inset-0 bg-gradient-to-br from-primary/40 to-slate-900/60 z-10"></div>
      <div class="w-full h-full bg-center bg-cover" style="background-image: url('https://picsum.photos/seed/coastal/1920/1080')"></div>
    </div>

    <div class="relative z-20 w-full max-w-5xl px-4 flex flex-col md:flex-row shadow-2xl rounded-2xl overflow-hidden bg-white/95 dark:bg-[#1f262e]/95 backdrop-blur-md">
      <div class="hidden md:flex flex-1 bg-primary p-12 flex-col justify-between text-white">
        <div>
          <div class="flex items-center gap-3 mb-8">
            <span class="material-symbols-outlined text-3xl">health_and_safety</span>
            <h1 class="text-2xl font-bold">滨海健康管理</h1>
          </div>
          <h2 class="text-4xl font-extrabold leading-tight">创新赋能医疗<br/>科技守护健康</h2>
        </div>
        <div class="text-sm">© 2024 滨海数字化门户</div>
      </div>

      <div class="flex-1 p-12">
        <h3 class="text-2xl font-black mb-2 dark:text-white">欢迎回来</h3>
        <p class="text-slate-500 mb-8">请输入您的凭据访问系统</p>
        
        <el-form label-position="top">
          <el-form-item label="用户名">
            <el-input v-model="form.username" placeholder="请输入用户名" size="large" />
          </el-form-item>
          <el-form-item label="密码">
            <el-input v-model="form.password" type="password" placeholder="请输入密码" size="large" show-password />
          </el-form-item>
          <el-button type="primary" class="w-full py-6 mt-4" size="large" @click="$emit('login')">
            进入系统
          </el-button>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue';
const form = reactive({ username: '', password: '' });
defineEmits(['login']);
</script>
