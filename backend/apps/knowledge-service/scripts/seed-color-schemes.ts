import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { KnowledgeService } from '../src/knowledge/services/knowledge.service';

const colorSchemes = [
  {
    schema: '知小记设计系统 · 配色方案 V1.0',
    theme: '清新蓝绿（默认主题）',
    description: '清新、专注、知性，适合知识学习场景。以靛蓝为主色调，搭配青色为辅助色，营造安静、专业的沉浸式学习氛围。',
    colors: {
      primary: { hex: '#4F46E5', rgba: 'rgba(79, 70, 229, 1)', name: 'Primary · 主色', usage: '按钮、选中状态、重点标记' },
      secondary: { hex: '#06B6D4', rgba: 'rgba(6, 182, 212, 1)', name: 'Secondary · 辅助色', usage: '次级按钮、标签、图标' },
      success: { hex: '#10B981', rgba: 'rgba(16, 185, 129, 1)', name: 'Success · 成功色', usage: '成功状态、通过标识' },
      warning: { hex: '#F59E0B', rgba: 'rgba(245, 158, 11, 1)', name: 'Warning · 警告色', usage: '警告提示、待办事项' },
      error: { hex: '#EF4444', rgba: 'rgba(239, 68, 68, 1)', name: 'Error · 错误色', usage: '错误状态、删除操作' },
    },
    neutrals: {
      background: { hex: '#F8FAFC', rgba: 'rgba(248, 250, 252, 1)', name: 'Background · 背景色', usage: '页面背景' },
      card: { hex: '#FFFFFF', rgba: 'rgba(255, 255, 255, 1)', name: 'Card · 卡片色', usage: '卡片背景' },
      textPrimary: { hex: '#1E293B', rgba: 'rgba(30, 41, 59, 1)', name: 'Text Primary · 文字主色', usage: '标题、正文' },
      textSecondary: { hex: '#64748B', rgba: 'rgba(100, 116, 139, 1)', name: 'Text Secondary · 文字次色', usage: '辅助文字、描述' },
      divider: { hex: '#E2E8F0', rgba: 'rgba(226, 232, 240, 1)', name: 'Divider · 分割线', usage: '分割线、边框' },
      accent: { hex: '#EEF2FF', rgba: 'rgba(238, 242, 255, 1)', name: 'Accent · 强调底色', usage: '背景渐变浅色端' },
    },
    gradients: {
      primaryGradient: { name: '主渐变', css: 'linear-gradient(135deg, #4F46E5 0%, #06B6D4 100%)' },
      backgroundGradient: { name: '背景渐变', css: 'linear-gradient(180deg, #F8FAFC 0%, #EEF2FF 100%)' },
    },
    applicationExamples: {
      buttons: {
        primary: { bg: '#4F46E5', text: '#FFFFFF', label: '主要按钮' },
        success: { bg: '#10B981', text: '#FFFFFF', label: '成功按钮' },
        warning: { bg: '#F59E0B', text: '#FFFFFF', label: '警告按钮' },
      },
      tags: {
        secondaryTag: { bg: '#06B6D4', text: '#FFFFFF', label: '编程语言' },
        primaryTag: { bg: '#4F46E5', text: '#FFFFFF', label: 'JavaScript' },
        successTag: { bg: '#10B981', text: '#FFFFFF', label: '已完成' },
        warningTag: { bg: '#F59E0B', text: '#FFFFFF', label: '待复习' },
      },
      textHierarchy: {
        title: { color: '#1E293B', text: '这是标题文字' },
        description: { color: '#64748B', text: '这是辅助说明文字' },
        divider: { color: '#E2E8F0', text: '分割线' },
      },
    },
    shadows: { cardShadow: '0px 2px 8px rgba(0, 0, 0, 0.06)' },
    meta: { footer: '知小记设计系统 · 配色方案 V1.0 · 清新蓝绿', totalColors: 11, totalGradients: 2 },
    isDefault: true,
  },
  {
    schema: '知小记设计系统 · 配色方案 V1.0',
    theme: '深邃紫靛（深色主题）',
    description: '深邃、专业、沉浸，适合夜间学习和专注模式。以淡紫为明亮主色，搭配紫罗兰辅助色，在暗色背景上营造静谧专注的沉浸式学习体验。',
    colors: {
      primary: { hex: '#818CF8', rgba: 'rgba(129, 140, 248, 1)', name: 'Primary · 主色', usage: '按钮、选中状态、重点标记' },
      secondary: { hex: '#C084FC', rgba: 'rgba(192, 132, 252, 1)', name: 'Secondary · 辅助色', usage: '次级按钮、标签、图标' },
      success: { hex: '#34D399', rgba: 'rgba(52, 211, 153, 1)', name: 'Success · 成功色', usage: '成功状态、通过标识' },
      warning: { hex: '#FBBF24', rgba: 'rgba(251, 191, 36, 1)', name: 'Warning · 警告色', usage: '警告提示、待办事项' },
      error: { hex: '#F87171', rgba: 'rgba(248, 113, 113, 1)', name: 'Error · 错误色', usage: '错误状态、删除操作' },
    },
    neutrals: {
      background: { hex: '#0F172A', rgba: 'rgba(15, 23, 42, 1)', name: 'Background · 背景色', usage: '页面背景' },
      card: { hex: '#1E293B', rgba: 'rgba(30, 41, 59, 1)', name: 'Card · 卡片色', usage: '卡片背景' },
      textPrimary: { hex: '#F1F5F9', rgba: 'rgba(241, 245, 249, 1)', name: 'Text Primary · 文字主色', usage: '标题、正文' },
      textSecondary: { hex: '#94A3B8', rgba: 'rgba(148, 163, 184, 1)', name: 'Text Secondary · 文字次色', usage: '辅助文字、描述' },
      divider: { hex: '#334155', rgba: 'rgba(51, 65, 85, 1)', name: 'Divider · 分割线', usage: '分割线、边框' },
      accent: { hex: '#1E1B4B', rgba: 'rgba(30, 27, 75, 1)', name: 'Accent · 强调底色', usage: '背景渐变深色端' },
    },
    gradients: {
      primaryGradient: { name: '主渐变', css: 'linear-gradient(135deg, #818CF8 0%, #C084FC 100%)' },
      backgroundGradient: { name: '背景渐变', css: 'linear-gradient(180deg, #0F172A 0%, #1E1B4B 100%)' },
    },
    applicationExamples: {
      buttons: {
        primary: { bg: '#818CF8', text: '#0F172A', label: '主要按钮' },
        success: { bg: '#34D399', text: '#0F172A', label: '成功按钮' },
        warning: { bg: '#FBBF24', text: '#0F172A', label: '警告按钮' },
      },
      tags: {
        secondaryTag: { bg: '#C084FC', text: '#0F172A', label: '编程语言' },
        primaryTag: { bg: '#818CF8', text: '#0F172A', label: 'JavaScript' },
        successTag: { bg: '#34D399', text: '#0F172A', label: '已完成' },
        warningTag: { bg: '#FBBF24', text: '#0F172A', label: '待复习' },
      },
      textHierarchy: {
        title: { color: '#F1F5F9', text: '这是标题文字' },
        description: { color: '#94A3B8', text: '这是辅助说明文字' },
        divider: { color: '#334155', text: '分割线' },
      },
    },
    shadows: { cardShadow: '0px 2px 8px rgba(0, 0, 0, 0.2)' },
    meta: { footer: '知小记设计系统 · 配色方案 V1.0 · 深邃紫靛（深色主题）', totalColors: 11, totalGradients: 2 },
    isDefault: false,
  },
  {
    schema: '知小记设计系统 · 配色方案 V1.0',
    theme: '温暖橙黄（活力主题）',
    description: '温暖、活力、亲和，适合轻松学习氛围。以橙红色为主色调，搭配明黄为辅助色，营造温暖积极的学习氛围，激发学习动力。',
    colors: {
      primary: { hex: '#F97316', rgba: 'rgba(249, 115, 22, 1)', name: 'Primary · 主色', usage: '按钮、选中状态、重点标记' },
      secondary: { hex: '#FBBF24', rgba: 'rgba(251, 191, 36, 1)', name: 'Secondary · 辅助色', usage: '次级按钮、标签、图标' },
      success: { hex: '#22C55E', rgba: 'rgba(34, 197, 94, 1)', name: 'Success · 成功色', usage: '成功状态、通过标识' },
      warning: { hex: '#EAB308', rgba: 'rgba(234, 179, 8, 1)', name: 'Warning · 警告色', usage: '警告提示、待办事项' },
      error: { hex: '#DC2626', rgba: 'rgba(220, 38, 38, 1)', name: 'Error · 错误色', usage: '错误状态、删除操作' },
    },
    neutrals: {
      background: { hex: '#FFFBEB', rgba: 'rgba(255, 251, 235, 1)', name: 'Background · 背景色', usage: '页面背景' },
      card: { hex: '#FFFFFF', rgba: 'rgba(255, 255, 255, 1)', name: 'Card · 卡片色', usage: '卡片背景' },
      textPrimary: { hex: '#292524', rgba: 'rgba(41, 37, 36, 1)', name: 'Text Primary · 文字主色', usage: '标题、正文' },
      textSecondary: { hex: '#78716C', rgba: 'rgba(120, 113, 108, 1)', name: 'Text Secondary · 文字次色', usage: '辅助文字、描述' },
      divider: { hex: '#E7E5E4', rgba: 'rgba(231, 229, 228, 1)', name: 'Divider · 分割线', usage: '分割线、边框' },
      accent: { hex: '#FEF3C7', rgba: 'rgba(254, 243, 199, 1)', name: 'Accent · 强调底色', usage: '背景渐变浅色端' },
    },
    gradients: {
      primaryGradient: { name: '主渐变', css: 'linear-gradient(135deg, #F97316 0%, #FBBF24 100%)' },
      backgroundGradient: { name: '背景渐变', css: 'linear-gradient(180deg, #FFFBEB 0%, #FEF3C7 100%)' },
    },
    applicationExamples: {
      buttons: {
        primary: { bg: '#F97316', text: '#FFFFFF', label: '主要按钮' },
        success: { bg: '#22C55E', text: '#FFFFFF', label: '成功按钮' },
        warning: { bg: '#EAB308', text: '#FFFFFF', label: '警告按钮' },
      },
      tags: {
        secondaryTag: { bg: '#FBBF24', text: '#292524', label: '编程语言' },
        primaryTag: { bg: '#F97316', text: '#FFFFFF', label: 'JavaScript' },
        successTag: { bg: '#22C55E', text: '#FFFFFF', label: '已完成' },
        warningTag: { bg: '#EAB308', text: '#292524', label: '待复习' },
      },
      textHierarchy: {
        title: { color: '#292524', text: '这是标题文字' },
        description: { color: '#78716C', text: '这是辅助说明文字' },
        divider: { color: '#E7E5E4', text: '分割线' },
      },
    },
    shadows: { cardShadow: '0px 2px 8px rgba(0, 0, 0, 0.06)' },
    meta: { footer: '知小记设计系统 · 配色方案 V1.0 · 温暖橙黄', totalColors: 11, totalGradients: 2 },
    isDefault: false,
  },
];

async function seed() {
  console.log('\n========== 开始写入配色方案种子数据（V2 完整格式）==========\n');

  const app = await NestFactory.createApplicationContext(AppModule);
  const knowledgeService = app.get(KnowledgeService);

  try {
    for (let i = 0; i < colorSchemes.length; i++) {
      const scheme = colorSchemes[i];
      const created = await knowledgeService.createColorScheme(scheme as any);
      console.log(`  [${i + 1}/${colorSchemes.length}] ✅ ${created.theme}  (${created.id})`);
    }

    console.log(`\n========== 配色方案种子数据写入完成 (${colorSchemes.length} 条) ==========\n`);
  } catch (error: any) {
    console.error('写入失败:', error.message);
    process.exit(1);
  } finally {
    await app.close();
  }
}

seed();
