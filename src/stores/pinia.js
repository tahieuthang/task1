import { defineStore } from 'pinia';

export const useCounterStore = defineStore('auth', {
  state: () => ({
    isOpen: false,
  }),
  getters: {
    getIsOpenModal: (state) => state.isOpen,
  },
  actions: {
    setIsOpenModal(value) {
      this.isOpen = value;
    }
  }
});