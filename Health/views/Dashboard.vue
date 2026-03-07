
<template>
  <div class="space-y-8">
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <el-card v-for="stat in stats" :key="stat.label" shadow="hover" class="!rounded-2xl">
        <template #header>
          <div class="flex justify-between items-center">
            <span class="text-sm font-medium text-slate-500">{{ stat.label }}</span>
            <span class="material-symbols-outlined text-primary">{{ stat.icon }}</span>
          </div>
        </template>
        <div class="text-2xl font-bold dark:text-white">{{ stat.value }}</div>
        <div class="text-xs mt-2 text-emerald-500 font-bold">{{ stat.change }}</div>
      </el-card>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <el-card class="lg:col-span-2 !rounded-2xl">
        <template #header><span class="font-bold">健康报告趋势</span></template>
        <div class="h-64 flex items-end gap-2 px-4">
          <div v-for="h in [40, 60, 45, 90, 65, 80, 50]" 
               :key="h" 
               class="flex-1 bg-primary rounded-t-lg transition-all" 
               :style="{ height: h + '%' }">
          </div>
        </div>
      </el-card>
      
      <el-card class="!rounded-2xl">
        <template #header><span class="font-bold">系统动态</span></template>
        <el-timeline>
          <el-timeline-item timestamp="2分钟前" type="success">系统备份完成</el-timeline-item>
          <el-timeline-item timestamp="1小时前" type="warning">节点 42 电量低</el-timeline-item>
          <el-timeline-item timestamp="3小时前" type="primary">新用户 Elena 注册</el-timeline-item>
        </el-timeline>
      </el-card>
    </div>
  </div>
</template>

<script setup>
const stats = [
  { label: '居民总数', value: '1,240,500', change: '+2.1%', icon: 'person_add' },
  { label: '今日报告', value: '84,230', change: '+5.4%', icon: 'analytics' },
  { label: '异常告警', value: '12', change: '-2.0%', icon: 'warning' },
  { label: '系统状态', value: '99.9%', change: '稳定', icon: 'dns' },
];
</script>
