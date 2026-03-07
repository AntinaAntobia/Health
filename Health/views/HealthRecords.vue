
<template>
  <div class="space-y-6">
    <div class="flex justify-between items-end">
      <div>
        <h3 class="text-2xl font-bold dark:text-white">健康档案概览</h3>
        <p class="text-sm text-slate-500">管理滨海市居民的实时健康档案</p>
      </div>
      <el-button type="primary" size="large">
        <span class="material-symbols-outlined mr-2">add</span>
        添加档案
      </el-button>
    </div>

    <el-card class="!rounded-2xl">
      <el-table :data="residents" style="width: 100%" @row-click="handleRowClick">
        <el-table-column prop="id" label="编号" width="150" />
        <el-table-column label="姓名">
          <template #default="scope">
            <div class="flex items-center gap-2">
              <el-avatar :size="24">{{ scope.row.initials }}</el-avatar>
              <span class="font-bold">{{ scope.row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">{{ scope.row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastUpdate" label="最后更新" />
        <el-table-column label="操作" align="right">
          <template #default>
            <el-button link type="primary">编辑</el-button>
            <el-button link type="danger">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- Detail Drawer -->
    <el-drawer v-model="showDrawer" title="居民详细档案" size="450px">
      <div v-if="selectedResident" class="space-y-6 p-4">
        <div class="flex items-center gap-4 mb-8">
           <el-avatar :size="64" class="!bg-primary/10 !text-primary">{{ selectedResident.initials }}</el-avatar>
           <div>
             <h4 class="text-xl font-bold">{{ selectedResident.name }}</h4>
             <p class="text-slate-500">{{ selectedResident.id }}</p>
           </div>
        </div>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="目前状态">
             <el-tag :type="getStatusType(selectedResident.status)">{{ selectedResident.status }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="血型">O型</el-descriptions-item>
          <el-descriptions-item label="过敏史">无</el-descriptions-item>
        </el-descriptions>
        <div class="pt-4">
          <el-button type="primary" class="w-full">打印健康报告</el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const showDrawer = ref(false);
const selectedResident = ref(null);

const residents = [
  { id: 'BH-2023-0842', name: '李正华', initials: 'LZ', status: '健康', lastUpdate: '2023-11-24' },
  { id: 'BH-2023-1095', name: '陈云', initials: 'CY', status: '预警', lastUpdate: '2023-11-20' },
  { id: 'BH-2023-0122', name: '王树人', initials: 'WS', status: '危险', lastUpdate: '2023-11-25' },
  { id: 'BH-2023-2201', name: '张美丽', initials: 'ZM', status: '健康', lastUpdate: '2023-11-21' },
];

const getStatusType = (status) => {
  if (status === '健康') return 'success';
  if (status === '预警') return 'warning';
  return 'danger';
};

const handleRowClick = (row) => {
  selectedResident.value = row;
  showDrawer.value = true;
};
</script>
