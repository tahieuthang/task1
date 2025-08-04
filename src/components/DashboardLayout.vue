<template>
  <div class="container">
    <a-button class="add" type="primary" @click="openModal">Add</a-button>
    <a-table
      :columns="columns"
      :data-source="paginateService"
      :pagination="{
        current: currentPage,
        pageSize: pageSize,
        showQuickJumper: true,
        showSizeChanger: true,
        total: servicesData.length,
        onChange: (page, size) => {
          currentPage = page
          pageSize = size
        }
      }"
      row-key="id"
      :bordered="true"
      :customRow="customRow"
    />
    <div v-if="isOpenModal" class="modal-wrapper">
      <div class="overplay" @click="closeModal"></div>
      <div class="modal">
        <FormModal :data="dataService" :isCreate="isCreateMode" @update="getDataServices"/>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import useService from '@/composables/useService'
import  { useCounterStore } from '@/stores/pinia'
import FormModal from '@/components/FormModal.vue'

const stores = useCounterStore()
const servicesData = ref([])
const isOpenModal = computed(() => stores.getIsOpenModal)
const dataService = ref({})
const isCreateMode = ref(true)
const currentPage = ref(1)
const pageSize = ref(4)

const columns = [
  { title: 'Latency Name', dataIndex: 'latency_name', key: 'latency' },
  { title: 'Source Device', dataIndex: 'source_device', key: 'device' },
  { title: 'SLA Number', dataIndex: 'sla_number', key: 'sla' },
]

const getDataServices = async () => {
  const response = await useService().getDataServices()
  if(response) {
    servicesData.value = response
  }
}

const paginateService = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return servicesData.value.slice(start, end)
})

const customRow = (record, index) => {
  return {
    onClick: () => handleRowClick(record, index),
  }
}

const handleRowClick = (record, index) => {
  stores.setIsOpenModal(true)
  dataService.value = record
  isCreateMode.value = false
}
const openModal = () => {
  dataService.value = {}
  isCreateMode.value = true
  stores.setIsOpenModal(true)
}
const closeModal = () => {
  stores.setIsOpenModal(false)
}

onMounted(() => {
  getDataServices()
})
</script>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  gap: 15px;
  width: 100%;
  height: 100vh;
  background: white;
  padding: 30px;
}
.add {
  width: 70px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.a-table-tbody > tr {
  cursor: pointer;
}
.modal-wrapper {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  z-index: 1000;
}

.overplay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 999;
}

.modal {
  position: fixed;
  z-index: 1000;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}
</style>
