// import apiEndpoints from '../config/apiEndpoints';
import axios from '@/utils/axios';

const useService = () => {
  const getDataServices = async () => {
    const response = await axios.get('/services');
  
    if (response) {
      return response.data
    }
    return null
  }

  const createService = async (formData) => {
    const response = await axios.post('/services/', {
      latency_name: formData.latency_name,
      source_device: formData.source_device,
      sla_number: formData.sla_number,
      destination_device: formData.destination_device,
      destination_ip: formData.destination_ip,
      collect: {
        value: formData.collect.value,
        unit: formData.collect.unit
      },
      trigger: formData.trigger,
      severity: formData.severity,
      duration: {
        value: formData.duration.value,
        unit: formData.duration.unit
      },
      threshold: formData.threshold
    });
    
    if (response.status == 201) {
      return response
    }
    return null
  }

  const editService = async (data) => {
    const response = await axios.patch(`/services/${data.id}`, {
      latency_name: data.latency_name,
      source_device: data.source_device,
      sla_number: data.sla_number,
      destination_device: data.destination_device,
      destination_ip: data.destination_ip,
      collect: {
        value: data.collect.value,
        unit: data.collect.unit
      },
      trigger: data.trigger,
      severity: data.severity,
      duration: {
        value: data.duration.value,
        unit: data.duration.unit
      },
      threshold: data.threshold
    });
    
    if (response.status == 200) {
      return response
    }
    return null
  }

  const removeService = async (id) => {
    const response = await axios.delete(`/services/${id}`);
    if (response.status == 200) {
      return response
    }
    return null
  }

  return { 
    getDataServices,
    createService,
    editService,
    removeService
  }
}
export default useService