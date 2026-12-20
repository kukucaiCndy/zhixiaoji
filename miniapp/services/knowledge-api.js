var { knowledge } = require('./api-client');

/** UUID 格式正则 (SDK v0.15.9+ 强制校验，前置拦截避免崩溃) */
var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ========== 分类 API (SDK v0.13.1) ==========

/**
 * 获取分类列表
 * SDK: knowledge.listCategories(status)
 * 返回: Category[] { id, name, icon, description, sortOrder, status }
 */
function listCategories(status) {
  return knowledge.listCategories(status).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 获取分类详情（含科目列表）
 * SDK: knowledge.getCategory(id)
 * 返回: CategoryDetail { ...Category, subjects: SubjectSummary[] }
 * SubjectSummary: { id, name, icon, difficulty, sortOrder, status }
 */
function getCategoryDetail(id) {
  return knowledge.getCategory(id).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

// ========== 科目 API（原知识章节）==========

/**
 * 获取科目列表（按分类筛选）
 * SDK: knowledge.listSubjects(categoryId, status)
 * 返回: Subject[] { id, name, icon, description, categoryId, difficulty, sortOrder, status }
 */
function listKnowledgeChapters(categoryId) {
  if (categoryId && !UUID_RE.test(categoryId)) {
    console.warn('[knowledge-api] listKnowledgeChapters 收到非 UUID categoryId:', categoryId, '— 已跳过');
    return Promise.resolve([]);
  }
  return knowledge.listSubjects(categoryId).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 获取科目详情（含章节列表）
 * SDK: knowledge.getSubject(id)
 * 返回: SubjectDetail { ...Subject, chapters: ChapterSummary[] }
 * ChapterSummary: { id, title, sortOrder, unlockPoints }
 */
function getKnowledgeChapterDetail(id) {
  return knowledge.getSubject(id).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 获取科目详情（带学习进度 + 章节列表，SubjectDetail-L3 使用）
 * SDK v0.15.13: getSubjectWithProgress 已返回完整 chapters（含 chapterStatus + lessons）
 * 无需再调 getSubject，直接使用 progress 数据
 * 返回: SubjectDetail 扩展 {
 *   name, icon, difficulty, unlocked,
 *   chapters: ChapterSummary[] {
 *     id, title, sortOrder,
 *     chapterStatus: 'completed'|'active'|'locked',
 *     unlocked: boolean,
 *     lessonCount, learnedLessons,
 *     lessons: [{ id, title, sortOrder, lessonStatus: 'completed'|'active'|'locked' }]
 *   }
 * }
 */
function getSubjectWithProgress(id) {
  return knowledge.getSubjectWithProgress(id).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

// ========== 章节 API（原小节）==========

/**
 * 获取章节列表（按科目筛选）
 * SDK: knowledge.listChapters(subjectId)
 * 返回: Chapter[] { id, title, description, subjectId, goal, content, sortOrder, unlockPoints }
 */
function listSections(subjectId) {
  if (subjectId && !UUID_RE.test(subjectId)) {
    console.warn('[knowledge-api] listSections 收到非 UUID subjectId:', subjectId, '— 已跳过');
    return Promise.resolve([]);
  }
  return knowledge.listChapters(subjectId).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 获取章节详情（含课程列表）
 * SDK: knowledge.getChapter(id)
 * 返回: ChapterDetail { ...Chapter, lessons: LessonSummary[] }
 * LessonSummary: { id, title, number, sortOrder, unlockPoints }
 */
function getSectionDetail(id) {
  return knowledge.getChapter(id).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

// ========== 课程 API（原小节/新增）==========

/**
 * 获取课程列表（按章节筛选）
 * SDK: knowledge.listLessons(chapterId)
 * 返回: Lesson[] {
 *   id, title, number, chapterId, knowledgePoint, sortOrder,
 *   unlockPoints, htmlUrl, latestHtmlContent,
 *   lessonStatus: 'completed'|'active'|'locked'
 * }
 */
function listLessons(chapterId) {
  return knowledge.listLessons(chapterId).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 获取课程详情
 * SDK: knowledge.getLesson(id)
 * 返回: Lesson { id, title, number, chapterId, knowledgePoint, sortOrder, unlockPoints, htmlUrl, latestHtmlContent }
 */
function getLessonDetail(id) {
  return knowledge.getLesson(id).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 获取课程详情（带导航与收藏状态，LessonContent-L4 使用）
 * SDK v0.15.0: knowledge.getLessonWithProgress(id)
 * 返回: Lesson 扩展 {
 *   articleTitle, contentBlocks: ContentBlock[] {
 *     type: 'heading'|'paragraph'|'code'|'image'|'list',
 *     content, language?, imageUrl?, items?
 *   },
 *   prevLessonId, prevLessonTitle, nextLessonId, nextLessonTitle,
 *   bookmarked
 * }
 */
function getLessonWithProgress(id) {
  return knowledge.getLessonWithProgress(id).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

// ========== 学习统计 / 推荐 / 错题 API (SDK v0.13.4 新增) ==========

/**
 * 获取学习统计（首页数据）
 * SDK: knowledge.getStudyStats()
 * 返回: StudyStats { toLearn, toReview, mastered, accuracy }
 */
function getStudyStats() {
  return knowledge.getStudyStats().then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 获取学习页统计概览
 * SDK: knowledge.getLearnStats()
 * 返回: LearnStats { overallPct, streakDays, thisWeekLessons, quizAccuracy }
 */
function getLearnStats() {
  return knowledge.getLearnStats().then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 分类列表带学习进度
 * SDK: knowledge.listCategoriesWithProgress()
 * 返回: Category[] （含 totalChapters/learnedChapters/progressPercent）
 */
function listCategoriesWithProgress() {
  return knowledge.listCategoriesWithProgress().then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 获取学习进度
 * SDK: knowledge.getStudyProgress()
 */
function getStudyProgress() {
  return knowledge.getStudyProgress().then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 获取推荐内容
 * SDK: knowledge.getRecommendations()
 */
function getRecommendations() {
  return knowledge.getRecommendations().then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 获取错题列表
 * SDK: knowledge.getWrongQuestions(status, category)
 */
function getWrongQuestions(params) {
  var p = params || {};
  return knowledge.getWrongQuestions(p.status, p.category).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

// ========== 学科积分解锁 API (SDK v0.15.11) ==========

/**
 * 通过积分交易解锁学科
 * SDK: knowledge.unlockSubject(subjectId)
 * - 无论 unlockPoints 是 0 还是非零，都必须调用此接口完成积分结算
 * - 已解锁的学科重复调用不会重复扣费
 * @param {string} subjectId - 学科 ID (UUID)
 * @returns 解锁结果 { consumedPoints, balance }
 */
function unlockSubject(subjectId) {
  return knowledge.unlockSubject(subjectId).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

module.exports = {
  listCategories: listCategories,
  listCategoriesWithProgress: listCategoriesWithProgress,
  getCategoryDetail: getCategoryDetail,
  listKnowledgeChapters: listKnowledgeChapters,
  getKnowledgeChapterDetail: getKnowledgeChapterDetail,
  getSubjectWithProgress: getSubjectWithProgress,
  listSections: listSections,
  getSectionDetail: getSectionDetail,
  listLessons: listLessons,
  getLessonDetail: getLessonDetail,
  getLessonWithProgress: getLessonWithProgress,
  getStudyStats: getStudyStats,
  getLearnStats: getLearnStats,
  getStudyProgress: getStudyProgress,
  getRecommendations: getRecommendations,
  getWrongQuestions: getWrongQuestions,
  unlockSubject: unlockSubject
};
