Page({
  data: {
    theme: 'light',
    statusBarHeight: 44,
    dashes: (function () { var a = []; for (var i = 0; i < 20; i++) a.push(i); return a; })(),
    entries: [
      {
        id: 'random',
        name: '随机练习',
        desc: '无限刷题',
        iconSrc: '/assets/icons/practice/icon-practice-random.png',
        iconBg: '#B5443A',
        route: ''
      },
      {
        id: 'wrong',
        name: '错题本',
        desc: '23道待复习',
        iconSrc: '/assets/icons/practice/icon-practice-wrong.png',
        iconBg: '#E6B566',
        route: '/pages/wrong-questions/wrong-questions'
      },
      {
        id: 'review',
        name: '复习日历',
        desc: '今日有3个',
        iconSrc: '/assets/icons/practice/icon-practice-review.png',
        iconBg: '#9BB89C',
        route: ''
      },
      {
        id: 'exam',
        name: '综合测验',
        desc: '本周剩1次',
        iconSrc: '/assets/icons/practice/icon-practice-exam.png',
        iconBg: '#A8C4D8',
        route: ''
      },
      {
        id: 'subject',
        name: '学科考试',
        desc: '2门可考',
        iconSrc: '/assets/icons/practice/icon-practice-subject.png',
        iconBg: '#B5443A',
        route: ''
      },
      {
        id: 'fixed',
        name: '固定练习',
        desc: '3个科目',
        iconSrc: '/assets/icons/practice/icon-practice-fixed.png',
        iconBg: '#E6B566',
        route: ''
      }
    ]
  },

  onLoad() {
    var sysInfo = wx.getSystemInfoSync();
    this.setData({
      statusBarHeight: sysInfo.statusBarHeight || 44
    });
  },

  onEntryTap(e) {
    var index = e.currentTarget.dataset.index;
    var entry = this.data.entries[index];
    if (!entry || !entry.route) {
      wx.showToast({ title: '即将上线', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: entry.route });
  }
});
