Component({
  properties: {
    visible: { type: Boolean, value: false },
    title: { type: String, value: '' },
    content: { type: String, value: '' },
    showCancel: { type: Boolean, value: true },
    showConfirm: { type: Boolean, value: true },
    cancelText: { type: String, value: '取消' },
    confirmText: { type: String, value: '确定' },
    confirmType: { type: String, value: 'primary' }, // 'primary' | 'danger'
    maskClosable: { type: Boolean, value: false }
  },

  methods: {
    onConfirm() {
      this.triggerEvent('confirm');
    },

    onCancel() {
      this.triggerEvent('cancel');
    },

    onMaskTap() {
      if (this.data.maskClosable) {
        this.triggerEvent('cancel');
      }
    },

    noop() {}
  }
});
