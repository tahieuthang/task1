<template>
  <a-form :model="formData" :rules="rules" layout="vertical" class="form-container" @submit.prevent="saveEdit()">
    <a-form-item name="latency_name" label="Latency Name">
      <div v-if="modeEdit">
        <a-input v-model:value="formData.latency_name"/>
      </div>
      <div v-else>
        {{ formData.latency_name }}
      </div>
    </a-form-item>

    <a-form-item name="source_device" label="Source Device">
      <div v-if="modeEdit">
        <a-input v-model:value="formData.source_device" :disabled="isDisabled" />
      </div>
      <div v-else class="value">
        {{ formData.source_device }}
      </div>
    </a-form-item>

    <a-form-item name="sla_number" label="SLA Number">
      <div v-if="modeEdit">
        <a-input v-model:value="formData.sla_number" :disabled="isDisabled" />
      </div>
      <div v-else class="value">
        {{ formData.sla_number }}
      </div>
    </a-form-item>

    <a-form-item name="destination_device" label="Destination Device">
      <div v-if="modeEdit">
        <a-input v-model:value="formData.destination_device" />
      </div>
      <div v-else class="value">
        {{ formData.destination_device }}
      </div>
    </a-form-item>

    <a-form-item name="destination_ip" label="Destination IP">
      <div v-if="modeEdit">
        <a-input v-model:value="formData.destination_ip"/>
      </div>
      <div v-else class="value">
        {{ formData.destination_ip }}
      </div>
    </a-form-item>

    <div class="input-group">
      <a-form-item label="Collect" style="flex: 1">
        <a-input v-if="modeEdit" v-model:value="formData.collect.value" @input="(e) => validateNumber(e, 'collect')"/>
        <span v-else>{{ formData.collect.value }}</span>
      </a-form-item>

      <a-form-item label=" " style="width: 120px">
        <a-select v-if="modeEdit" v-model:value="formData.collect.unit" :options="times"/>
        <span v-else>{{ formData.collect.unit }}</span>
      </a-form-item>
    </div>

    <a-form-item name="trigger" label="Trigger">
      <div v-if="modeEdit">
        <a-switch v-model:checked="formData.trigger" />
      </div>
      <div v-else>
        <a-switch v-model:checked="formData.trigger" disabled/>
      </div>
    </a-form-item>

    <a-form-item name="severity" label="Severity">
      <div v-if="modeEdit">
        <a-select v-model:value="formData.severity" :options="severities" />
      </div>
      <div v-else>
        {{ formData.severity }}
      </div>
    </a-form-item>

    <div class="input-group">
      <a-form-item label="Duration" style="flex: 1">
        <a-input v-if="modeEdit" v-model:value="formData.duration.value" @input="(e) => validateNumber(e, 'duration')"/>
        <span v-else>{{ formData.duration.value }}</span>
      </a-form-item>

      <a-form-item label=" " style="width: 120px">
        <a-select v-if="modeEdit" v-model:value="formData.duration.unit" :options="times"/>
        <span v-else>{{ formData.duration.unit }}</span>
      </a-form-item>
    </div>


    <a-form-item name="threshold" label="Threshold">
      <div v-if="modeEdit" class="input-group">
        <a-input v-model:value="formData.threshold" @input="(e) => validateNumber(e, 'threshold')" />
        <span>ms</span>
      </div>
      <div v-else>
        {{ formData.threshold + ' ' + 'ms' }}
      </div>
    </a-form-item>

    <div class="form-footer" v-show="!modeCreate">
      <a-button danger @click="remove">Delete</a-button>
      <div class="right-buttons">
        <a-button style="margin-right: 8px" @click="nonEdit">Cancel</a-button>
        <a-button type="primary" @click="saveEdit">Confirm</a-button>
      </div>
    </div>
    <div class="form-footer" v-show="modeCreate">
      <a-button @click="createService" type="primary">Add</a-button>
    </div>
  </a-form>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue"
import validator from 'validator'
import useService from '@/composables/useService'
import { useNotify } from '@/utils/useNotify'
import axios from '@/utils/axios';
import  { useCounterStore } from '@/stores/pinia'

const props = defineProps({
  data: {
    type: Object,
    required: true
  },
  isCreate: {
    type: Boolean,
  }
})
defineOptions({
  inheritAttrs: true
})

const stores = useCounterStore()
const emit = defineEmits()
const { notify } = useNotify()
const dataService = ref({})
const modeEdit = ref(false)
const modeCreate = ref(false)
const isDisabled = ref(false)

let defaultData = ref({
  latency_name: '',
  source_device: '',
  sla_number: null,
  destination_device: '',
  destination_ip: '',
  collect: {
    value: '',
    unit: 'Min'
  },
  trigger: true,
  severity: '',
  duration: {
    value: '',
    unit: 'Min'
  },
  threshold: null
})

watch([() => props.data, () => props.isCreate], ([newData, isCreate]) => {
  isDisabled.value = isCreate ? false : true
  modeCreate.value = isCreate ? true : false
  modeEdit.value = isCreate
  dataService.value = isCreate ? { ...defaultData.value } : { ...newData }
}, { immediate: true })

const formData = computed(() => { 
  return dataService.value
})

const times = [
  { label: 'Second', value: 'Second' },
  { label: 'Min', value: 'Min' },
  { label: 'Hour', value: 'Hour' },
]
const severities = [
  { label: 'Critical', value: 'Critical' },
  { label: 'Hashmap', value: 'Hashmap' },
  { label: 'Pendulum', value: 'Pendulum' },
]

const changeMode = () => {
  modeEdit.value = true
}
const nonEdit = () => {
  modeEdit.value = false
}

const validateIp = (rules, value) => {
  if (!value || validator.isIP(value, 4)) {
    return Promise.resolve()
  }
  return Promise.reject('Địa chỉ IP không hợp lệ')
}

const validateNumber = (e, field) => {
  const value = parseFloat(e.target.value)
  if(isNaN(value) || value <= 0) {
    if (field === 'collect') {
      formData.value.collect.value = 0;
    } else if (field === 'duration') {
      formData.value.duration.value = 0;
    } else if (field === 'threshold') {
      formData.value.threshold = 0;
    }
  }
}

const rules = {
  latency_name: [
    { required: true, message: "Vui lòng nhập dữ liệu", trigger: 'blur' }
  ],
  source_device: [
    { required: true, message: "Vui lòng nhập dữ liệu", trigger: 'blur' }
  ],
  sla_number: [
    { required: true, message: "Vui lòng nhập dữ liệu", trigger: 'blur' }
  ],
  destination_device: [
    { required: true, message: "Vui lòng nhập dữ liệu", trigger: 'blur' },
  ],
  destination_ip: [
    { required: true, message: "Vui lòng nhập dữ liệu", trigger: 'blur' },
    { validator: validateIp, trigger: ['blur', 'change'] },
  ],
  collect: [
    { required: true, message: "Vui lòng nhập dữ liệu", trigger: 'blur' },
  ],
  duration: [
    { required: true, message: "Vui lòng nhập dữ liệu", trigger: 'blur' },
  ],
  threshold: [
    { required: true, message: "Vui lòng nhập dữ liệu", trigger: 'blur' },
  ]
}

const saveEdit = async () => {
  const response = await useService().editService(formData.value)
  if(response) {
    modeEdit.value = false
    notify('Chỉnh sửa thành công', 'success')
    emit('update')
  }
}

const remove = async () => {
  const response = await useService().removeService(props.data.id)
  if(response) {
    stores.setIsOpenModal(false)
    notify('Đã xóa Service', 'success')
    emit('update')
  }
}

const createService = async () => {
  const response = await useService().createService(formData.value)
  if(response) {
    stores.setIsOpenModal(false)
    notify('Thên mới Service', 'success')
    emit('update')
  }
}
</script>

<style scoped>
.form-container {
  max-width: 400px;
  margin: auto;
}
.input-group {
  display: flex;
  gap: 10px;
}
.form-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 24px;
}
.right-buttons {
  display: flex;
  justify-content: flex-end;
}
</style>
