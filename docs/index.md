---
title: 凡的笔记
description: 人、机器与生活——记录研究中的思考，也收集生活里的片段。
---

<script setup>
import { withBase } from 'vitepress'
</script>

# 你好！

## 欢迎来到我的博客！

<div class="hero-cover-wrap">
  <img :src="withBase('/images/fan-notes-cover.jpg')" alt="凡的笔记封面" class="hero-cover-img" />
</div>

> **<mark style="color:blue;">人、机器与生活。</mark>**

这里记录研究中的思考，也收集生活里的片段。欢迎随意翻翻，从一篇笔记开始认识我。

## 关于我

我目前是 NJU AI NLP 组的直博生（博 0），主要研究方向是 <mark style="color:blue;">3D 重建与后训练</mark>。

科研之外，我是南京大学交响乐团的<mark style="color:green;">长号首席</mark>，平时也喜欢弹吉他、踢足球。

写这个博客，除了记录想法，更希望<mark style="color:purple;">认识同频的朋友</mark>。如果这里有你感兴趣的话题，欢迎加我的微信：**`yu15611688879`**。

<div class="quick-nav-pills">
  <a :href="withBase('/writing/')" class="nav-pill primary">进入笔记 →</a>
  <a :href="withBase('/research/')" class="nav-pill">研究方向</a>
  <a :href="withBase('/learning/')" class="nav-pill">课程学习</a>
  <a :href="withBase('/about/')" class="nav-pill">关于写博客</a>
</div>

## 凡 · 档案

| 关键词 | 简介 |
| --- | --- |
| <mark style="color:blue;">研究</mark> | 3D 重建与后训练（NJU AI NLP 组 · 博 0） |
| <mark style="color:green;">音乐</mark> | 长号（南大交响乐团首席）与吉他 |
| <mark style="color:orange;">运动</mark> | 足球 |
| <mark style="color:purple;">写作</mark> | 研究札记、学习反思与个人随笔 |

## 近期文章

<RecentPosts :limit="6" />
