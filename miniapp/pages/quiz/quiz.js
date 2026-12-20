var quizService = require('../../services/quiz-service');
var theme = require('../../utils/theme');

var MODE_LABELS = {
  'daily_challenge': '每日挑战',
  'chapter_practice': '章节练习',
  'wrong_review': '错题重练',
  'comprehensive': '综合测验',
  'subject_exam': '学科考试'
};

var TYPE_LABELS = {
  'single_choice': '单选',
  'multiple_choice': '多选',
  'true_false': '判断'
};

// 限次模式退出提示
var EXIT_CONTENT_LIMITED = '本次答题进度不会保存，且每日挑战机会会被消耗，确定退出吗？';
var EXIT_CONTENT_NORMAL = '退出后本次答题进度不会保存，确定退出吗？';

var LIMITED_MODES = ['daily_challenge', 'comprehensive', 'subject_exam'];

Page({
  data: {
    theme: 'light',
    navTitle: '答题',
    dashes: (function () { var a = []; for (var i = 0; i < 20; i++) a.push(i); return a; })(),
    mode: '',
    sessionId: '',
    questions: [],
    currentIndex: 0,
    currentQuestion: null,
    questionTypeLabel: '单选',
    isMultiple: false,
    selectedIndices: [],
    correctIndices: [],
    optionStates: [],
    feedback: null,
    canConfirm: false,
    exitDialogVisible: false,
    exitDialogContent: '',
    startTime: 0,
    userAnswers: []
  },

  onLoad(options) {
    this.setData({ theme: theme.getEffectiveTheme() });

    var mode = options.mode || 'daily_challenge';
    var sessionId = options.sessionId || '';
    var questionsStr = options.questions || '';

    this.setData({
      mode: mode,
      startTime: Date.now(),
      userAnswers: []
    });

    if (sessionId && questionsStr) {
      // 从首页传入已有 session 数据
      try {
        var questions = JSON.parse(decodeURIComponent(questionsStr));
        this.setData({
          sessionId: sessionId,
          questions: questions,
          navTitle: MODE_LABELS[mode] || '答题'
        });
        this._loadQuestion(0);
      } catch (e) {
        this._startQuiz(mode, options);
      }
    } else {
      this._startQuiz(mode, options);
    }
  },

  onShow() {
    this.setData({ theme: theme.getEffectiveTheme() });
  },

  /** 启动答题会话 */
  _startQuiz(mode, options) {
    var that = this;
    var promise;

    if (mode === 'daily_challenge') {
      promise = quizService.startDailyChallenge();
    } else if (mode === 'chapter_practice') {
      promise = quizService.startChapterPractice(options.chapterId);
    } else if (mode === 'wrong_review') {
      promise = quizService.startWrongReview(options.count ? parseInt(options.count) : undefined);
    } else if (mode === 'comprehensive') {
      promise = quizService.startComprehensive();
    } else if (mode === 'subject_exam') {
      promise = quizService.startSubjectExam(options.subjectId);
    } else {
      wx.showToast({ title: '未知答题模式', icon: 'none' });
      return;
    }

    promise.then(function (data) {
      that.setData({
        sessionId: data.sessionId,
        questions: data.questions || []
      });
      if (that.data.questions.length > 0) {
        that._loadQuestion(0);
      } else {
        wx.showToast({ title: '暂无题目', icon: 'none' });
      }
    }).catch(function (err) {
      console.error('[Quiz] 启动失败:', err);
      wx.showToast({ title: err.message || '启动失败', icon: 'none' });
    });
  },

  /** 加载第 index 题 */
  _loadQuestion(index) {
    var q = this.data.questions[index];
    if (!q) return;

    var states = [];
    for (var i = 0; i < (q.options || []).length; i++) {
      states.push('');
    }

    this.setData({
      currentIndex: index,
      currentQuestion: q,
      isMultiple: q.type === 'multiple_choice',
      selectedIndices: [],
      correctIndices: [],
      optionStates: states,
      feedback: null,
      canConfirm: false,
      navTitle: '第' + (index + 1) + '/' + this.data.questions.length + '题',
      questionTypeLabel: TYPE_LABELS[q.type] || '单选'
    });
  },

  /** 计算各选项状态（未反馈时） */
  _updateOptionStates() {
    var q = this.data.currentQuestion;
    if (!q || !q.options) return;
    var selected = this.data.selectedIndices;
    var states = [];
    for (var i = 0; i < q.options.length; i++) {
      states.push(selected.indexOf(i) !== -1 ? 'selected' : '');
    }
    this.setData({ optionStates: states });
  },

  /** 点击选项 */
  onOptionTap(e) {
    if (this.data.feedback) return; // 反馈期间不可修改
    var index = e.currentTarget.dataset.index;

    if (this.data.isMultiple) {
      // 多选：切换选中/取消
      var indices = this.data.selectedIndices.slice();
      var pos = indices.indexOf(index);
      if (pos === -1) {
        indices.push(index);
      } else {
        indices.splice(pos, 1);
      }
      this.setData({
        selectedIndices: indices,
        canConfirm: indices.length > 0
      });
    } else {
      // 单选：直接选中
      this.setData({
        selectedIndices: [index],
        canConfirm: true
      });
    }
    this._updateOptionStates();
  },

  /** 确认答案 / 下一题 */
  onConfirm() {
    if (this.data.feedback) {
      this._nextQuestion();
      return;
    }
    if (!this.data.canConfirm) return;

    var q = this.data.currentQuestion;
    var selectedIndices = this.data.selectedIndices;
    var correctAnswer = q.correctAnswer;

    // 构造用户答案（按 key 排序后逗号拼接）
    var selectedKeys = selectedIndices.map(function (idx) {
      return q.options[idx].key;
    }).sort();
    var selectedAnswer = selectedKeys.join(',');

    // 正确答案也按逗号分割排序后比较
    var correctKeys = correctAnswer ? correctAnswer.split(',').map(function (s) {
      return s.trim();
    }).sort() : [];
    var isCorrect = selectedKeys.join(',') === correctKeys.join(',');

    // 找到正确答案的 index 数组和文本
    var correctIdxs = [];
    var correctAnswerText = '';
    if (correctKeys.length > 0 && q.options) {
      var texts = [];
      for (var i = 0; i < q.options.length; i++) {
        if (correctKeys.indexOf(q.options[i].key) !== -1) {
          correctIdxs.push(i);
          texts.push(q.options[i].key + '. ' + q.options[i].text);
        }
      }
      correctAnswerText = texts.join('；');
    }

    // 计算反馈后各选项状态
    var states = [];
    for (var j = 0; j < q.options.length; j++) {
      var isCorrectOpt = correctIdxs.indexOf(j) !== -1;
      var isSelectedOpt = selectedIndices.indexOf(j) !== -1;
      if (isCorrectOpt) {
        states.push('correct');
      } else if (isSelectedOpt) {
        states.push('wrong');
      } else {
        states.push('');
      }
    }

    // 记录用户答案
    var answers = this.data.userAnswers.concat([{
      questionId: q.id,
      selectedAnswer: selectedAnswer
    }]);

    this.setData({
      userAnswers: answers,
      feedback: {
        correct: isCorrect,
        correctAnswer: correctAnswer,
        correctAnswerText: correctAnswerText,
        explanation: q.explanation || ''
      },
      correctIndices: correctIdxs,
      optionStates: states
    });
  },

  /** 下一题 */
  _nextQuestion() {
    var nextIdx = this.data.currentIndex + 1;
    if (nextIdx >= this.data.questions.length) {
      this._completeQuiz();
    } else {
      this._loadQuestion(nextIdx);
    }
  },

  /** 完成会话，跳转结果页 */
  _completeQuiz() {
    var that = this;
    var durationSeconds = Math.max(1, Math.round((Date.now() - this.data.startTime) / 1000));

    quizService.complete(this.data.sessionId, this.data.userAnswers, durationSeconds).then(function () {
      that._navigateToResult();
    }).catch(function (err) {
      console.error('[Quiz] 完成会话失败:', err);
      wx.showToast({ title: '提交失败，请重试', icon: 'none' });
    });
  },

  /** 根据模式跳转不同结果页 */
  _navigateToResult() {
    var url;
    if (this.data.mode === 'daily_challenge') {
      url = '/pages/quiz/quiz-challenge-result?sessionId=' + this.data.sessionId;
    } else {
      url = '/pages/quiz/quiz-result?sessionId=' + this.data.sessionId
        + '&mode=' + this.data.mode;
    }
    wx.redirectTo({ url: url });
  },

  /** 返回按钮 — 弹出退出确认 */
  onBack() {
    var isLimited = LIMITED_MODES.indexOf(this.data.mode) !== -1;
    var content = isLimited ? EXIT_CONTENT_LIMITED : EXIT_CONTENT_NORMAL;
    this.setData({
      exitDialogContent: content,
      exitDialogVisible: true
    });
  },

  onExitCancel() {
    this.setData({ exitDialogVisible: false });
  },

  onExitConfirm() {
    this.setData({ exitDialogVisible: false });
    wx.navigateBack({ delta: 1 });
  }
});
