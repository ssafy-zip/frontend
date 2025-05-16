<template>
  <div class="bbs-detail">
    <button @click="$router.back()" class="back-btn">&larr; 목록으로</button>

    <h2 class="detail-title">{{ post.title }}</h2>

    <div class="detail-meta">
      <span>작성자: {{ post.writerName }}</span>
      <span>작성일: {{ formattedDate }}</span>
      <span>조회수: {{ post.views }}</span>
      <span>추천: {{ post.likes }}</span>
    </div>

    <div class="detail-content" v-html="post.content"></div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'

const route = useRoute()
const router = useRouter()
const post = ref({
  id: null,
  title: '',
  writerName: '',
  createdAt: '',
  views: 0,
  likes: 0,
  content: '',
})

const formattedDate = computed(() => {
  return post.value.createdAt ? new Date(post.value.createdAt).toLocaleString() : ''
})

async function fetchDetail() {
  try {
    const { data } = await axios.get(`/api/boards/${route.params.id}`)
    post.value = {
      id: data.id,
      title: data.title,
      writerName: data.writerName,
      createdAt: data.createdAt, // 이미 String 으로 내려온다고 가정
      views: data.views,
      likes: data.likes,
      content: data.content, // DTO 에 content 필드를 추가하셨다면
    }
  } catch (e) {
    console.error('상세 정보 로드 실패', e)
    router.replace('/bbs')
  }
}

onMounted(fetchDetail)
</script>

<style scoped>
.bbs-detail {
  max-width: 800px;
  margin: 50px auto;
  padding: 0 20px;
}
.back-btn {
  margin-bottom: 20px;
  background: none;
  border: none;
  color: #3b82f6;
  cursor: pointer;
}
.detail-title {
  font-size: 2rem;
  margin-bottom: 10px;
}
.detail-meta {
  font-size: 0.9rem;
  color: #6b7280;
  margin-bottom: 20px;
  display: flex;
  gap: 1rem;
}
.detail-content {
  line-height: 1.6;
}
</style>
