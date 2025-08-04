<template>
  <div class="register_wrapper">
    <a-row class="register-container" justify="center" align="middle">
      <a-col :xs=24 :sm=12 :md=8>
        <a-form :model="dataService" :rules="rules" @submit.prevent="saveEdit()">
          <a-form-item name="latency_name" class="form-item">
            <div class="flex-item">
              <label class="label">Latency Name</label>
              <div v-if="modeEdit" class="value">
                <a-input v-model:value="formData.latency_name"/>
              </div>
              <div v-else class="value">
                {{ formData.latency_name }}
              </div>
            </div>
          </a-form-item>

          <a-form-item name="source_device" class="form-item">
            <div class="flex-item">
              <label>Source Device</label>
              <div v-if="modeEdit" class="value">
                <a-input v-model:value="formData.source_device" :disabled="isDisabled" />
              </div>
              <div v-else class="value">
                {{ formData.source_device }}
              </div>
            </div>
          </a-form-item>

          <a-form-item name="sla_number" class="form-item">
            <div class="flex-item">
              <label>SLA Number</label>
              <div v-if="modeEdit" class="value">
                <a-input v-model:value="formData.sla_number" :disabled="isDisabled" />
              </div>
              <div v-else class="value">
                {{ formData.sla_number }}
              </div>
            </div>
          </a-form-item>

          <a-form-item name="destination_device" class="form-item">
            <div class="flex-item">
              <label>Destination Device</label>
              <div v-if="modeEdit" class="value">
                <a-input v-model:value="formData.destination_device" />
              </div>
              <div v-else class="value">
                {{ formData.destination_device }}
              </div>
            </div>
          </a-form-item>

          <a-form-item name="destination_ip" class="form-item">
            <div class="flex-item">
              <label>Destination IP</label>
              <div v-if="modeEdit" class="value">
                <a-input v-model:value="formData.destination_ip"/>
              </div>
              <div v-else class="value">
                {{ formData.destination_ip }}
              </div>
            </div>
          </a-form-item>

          <a-form-item name="collect" class="form-item">
            <div class="flex-item">
              <label>Collect</label>
              <div v-if="modeEdit" class="value">
                <a-input v-model:value="formData.collect.value" @input="(e) => validateNumber(e, 'collect')"/>
                <a-select v-model:value="formData.collect.unit" :options="times" />
              </div>
              <div v-else class="value">
                {{ formData.collect.value + ' ' + formData.collect.unit }}
              </div>
            </div>
          </a-form-item>

          <a-form-item name="trigger" class="form-item">
            <div class="flex-item">
              <label>Trigger</label>
              <div v-if="modeEdit" class="value">
                <a-switch v-model:checked="formData.trigger" />
              </div>
              <div v-else class="value">
                <a-switch v-model:checked="formData.trigger" disabled/>
              </div>
            </div>
          </a-form-item>

          <a-form-item name="severity" class="form-item">
            <div class="flex-item">
              <label>Severity</label>
              <div v-if="modeEdit" class="value">
                <a-select v-model:value="formData.severity" :options="severities" />
              </div>
              <div v-else class="value">
                {{ formData.severity }}
              </div>
            </div>
          </a-form-item>

          <a-form-item name="duration" class="form-item">
            <div class="flex-item">
              <label>Duration</label>
              <div v-if="modeEdit" class="value">
                <a-input v-model:value="formData.duration.value" @input="(e) => validateNumber(e, 'duration')" />
                <a-select v-model:value="formData.duration.unit" :options="times" />
              </div>
              <div v-else class="value">
                {{ formData.duration.value + ' ' + formData.duration.unit }}
              </div>
            </div>
          </a-form-item>

          <a-form-item name="threshold" class="form-item">
            <div class="flex-item">
              <label>Threshold</label>
              <div v-if="modeEdit" class="value">
                <a-input v-model:value="formData.threshold" @input="(e) => validateNumber(e, 'threshold')" />
                <span>ms</span>
              </div>
              <div v-else class="value">
                {{ formData.threshold + ' ' + 'ms' }}
              </div>
            </div>
          </a-form-item>
          <div v-show="!modeCreate">
            <a-form-item v-if="!modeEdit">
              <a-button @click="changeMode" type="primary">Edit</a-button>
            </a-form-item>
            <a-form-item v-else class="form-btn">
              <div class="button-group-left">
                <a-button @click="remove" type="default">Delete</a-button>
              </div>
              <div class="button-group-right">
                <a-button @click="nonEdit" type="default">Cancel</a-button>
                <a-button type="primary" htmlType="submit">Confirm</a-button>
              </div>
            </a-form-item>
          </div>
          <a-form-item v-show="modeCreate">
            <a-button @click="createService" type="primary">Add</a-button>
          </a-form-item>
        </a-form>
      </a-col>
    </a-row>
  </div>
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
console.log(props.data);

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
.register-container .ant-col {
  justify-content: flex-start !important;
  padding-top: 50px;
}
.register_wrapper {
  width: 100%;
  width: 500px;
  background: #fff;
  
  padding: 58px;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}
/* .ant-form .ant-form-item .ant-button {
  display: flex;
  justify-content: center;
} */
.ant-row {
  display: inline;
}
.flex-item {
  display: flex;
  align-items: center;
  justify-content: flex-start;
}
.flex-item label {
  flex: 0 0 140px;
  display: flex;
  justify-content: flex-start;
}
.value {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 200px;
}
.value .ant-input {
  flex: 1;
  width: 280px;
}
.value .ant-select {
  flex: 1;
  width: 280px;
  min-width: 90px;
}
.flex-item .value {
  flex: 2;
}
.form-btn {
  display: flex;
  justify-content: space-between;
  align-items: center; /* Căn giữa theo chiều dọc */
}

.button-group-left {
  display: flex;
}

.button-group-right {
  display: flex;
  gap: 10px; /* Khoảng cách giữa Cancel và Confirm */
}

.form-add {
  display: flex;
  justify-content: center; /* Căn giữa nút Add */
  margin-top: 16px; /* Khoảng cách nếu cần */
}
</style>
