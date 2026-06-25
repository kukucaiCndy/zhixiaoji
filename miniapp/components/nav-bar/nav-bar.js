Component({
  properties: {
    title: {
      type: String,
      value: ''
    },
    showBack: {
      type: Boolean,
      value: true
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
      this.triggerEvent('backtap');
      wx.navigateBack({ delta: 1 });
    }
  }
});
