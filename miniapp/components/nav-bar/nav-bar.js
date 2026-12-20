Component({
  properties: {
    title: {
      type: String,
      value: ''
    },
    showBack: {
      type: Boolean,
      value: true
    },
    customBack: {
      type: Boolean,
      value: false
    }
  },

  data: {
    statusBarHeight: 44
  },

  lifetimes: {
    attached() {
      var sysInfo = wx.getSystemInfoSync();
      this.setData({
        statusBarHeight: sysInfo.statusBarHeight || 44
      });
    }
  },

  methods: {
    onBackTap() {
      this.triggerEvent('back');
      if (!this.data.customBack) {
        wx.navigateBack({ delta: 1 });
      }
    }
  }
});
