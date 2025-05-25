<template>
  <div class="form-container">
    <div class="form-header">
      <router-link to="/">
        <img src="/logo/logo-light-128.png" class="form-logo" />
      </router-link>
    </div>

    <form class="form-box" @submit.prevent="handleJoin">
      <h2 class="form-title">회원가입</h2>

      <!-- 아이디-->
      <div class="input-group">
        <label for="username" class="input-label">
          <i class="fa-solid fa-user fa-2x"></i>
        </label>

        <div class="input-box">
          <input type="text" id="username" v-model="form.userId" placeholder="아이디" autofocus />
        </div>
      </div>

      <!-- 비밀번호 -->
      <div class="input-group">
        <label for="password" class="input-label">
          <i class="fa-solid fa-lock fa-2x"></i>
        </label>

        <div class="input-box">
          <input type="password" id="password" v-model="form.password" placeholder="비밀번호" />
        </div>
      </div>
      <p v-show="form.password && !validPassword" class="form-error">
        {{ ERROR_MESSAGES.INVALID_PASSWORD }}
      </p>

      <!-- 비밀번호 확인 -->
      <div class="input-group">
        <label for="confirmPassword" class="input-label">
          <i class="fa-solid fa-key fa-2x"></i>
        </label>

        <div class="input-box">
          <input
            type="password"
            id="confirmPassword"
            v-model="form.confirmPassword"
            placeholder="비밀번호 재입력"
          />
        </div>
      </div>
      <!-- 실시간 매칭 결과 -->
      <p v-show="form.confirmPassword && !passwordsMatch" class="form-error">
        {{ ERROR_MESSAGES.PASSWORD_MISMATCH }}
      </p>

      <!-- 이름 -->
      <div class="input-group">
        <label for="name" class="input-label">
          <i class="fa-solid fa-id-card fa-2x"></i>
        </label>

        <div class="input-box">
          <input type="text" id="name" v-model="form.name" placeholder="이름" />
        </div>
      </div>

      <!-- 이메일 -->
      <div class="input-group">
        <label for="email" class="input-label">
          <i class="fa-solid fa-envelope fa-2x"></i>
        </label>

        <div class="input-box">
          <input type="email" id="email" v-model="form.email" placeholder="이메일" />
        </div>
      </div>
      <p v-show="form.email && !validEmail" class="form-error">
        {{ ERROR_MESSAGES.INVALID_EMAIL }}
      </p>

      <!-- 전화번호 -->
      <div class="input-group">
        <label for="phone" class="input-label">
          <i class="fa-solid fa-phone fa-2x"></i>
        </label>

        <div class="input-box">
          <input type="tel" id="phone" v-model="form.phone" placeholder="전화번호" />
        </div>
      </div>
      <p v-show="form.phone && !validPhone" class="form-error">
        {{ ERROR_MESSAGES.INVALID_PHONE }}
      </p>

      <!-- 약관 동의 -->
      <div class="form-agree-multiple">
        <div class="agree-item">
          <label class="agree-label">
            <input type="checkbox" v-model="agreeAll" @change="checkAll" />
            전체 동의
          </label>
        </div>
        <div class="agree-item">
          <label class="agree-label">
            <input type="checkbox" v-model="form.agreeService" />
            (필수) 서비스 이용약관 동의
          </label>
          <button type="button" class="terms-button" @click="open('service')">약관 보기</button>
        </div>
        <div class="agree-item">
          <label class="agree-label">
            <input type="checkbox" v-model="form.agreePrivacy" />
            (필수) 개인정보 수집 및 이용 동의
          </label>
          <button type="button" class="terms-button" @click="open('privacy')">약관 보기</button>
        </div>
      </div>

      <!-- 가입하기 버튼: 비밀번호 매칭 안 되면 비활성화 -->
      <button type="submit" class="form-submit-button" :disabled="!canSubmit">가입하기</button>

      <div class="link-group">
        <router-link :to="{ name: 'Login' }"> 이미 계정이 있으신가요? 로그인 </router-link>
      </div>
    </form>
  </div>
  <!-- 약관 모달 -->
  <TermsModal :visible="show" :title="title" :content="content" @close="close" />
</template>

<script setup>
import { computed, reactive } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { ERROR_MESSAGES } from '@/constants/error'

import TermsModal from '@/components/TermsModal.vue'
import { useTermsModal } from '@/utils/useTermModal'
const { show, title, content, open, close } = useTermsModal()

import { useValidation } from '@/utils/useValidation'
const { isValidPassword, isValidEmail, isValidPhone } = useValidation()

const router = useRouter()

const form = reactive({
  userId: '',
  password: '',
  confirmPassword: '',
  name: '',
  email: '',
  phone: '',
  role: '',
  agreeService: false,
  agreePrivacy: false,
})

const agreeAll = computed(() => form.agreePrivacy && form.agreeService)

// 비밀번호 일치 여부 계산
const passwordsMatch = computed(
  () => form.confirmPassword.length > 0 && form.password === form.confirmPassword,
)
const validPassword = computed(() => isValidPassword(form.password))
const validEmail = computed(() => isValidEmail(form.email))
const validPhone = computed(() => isValidPhone(form.phone))

const isFormValid = computed(() => {
  // eslint-disable-next-line no-unused-vars
  const { role, ...rest } = form
  return Object.values(rest).every((value) => !!value)
})

const canSubmit = computed(
  () => isFormValid.value && validEmail.value && validPhone.value && validPassword.value,
)

// 전체 동의 체크
function checkAll() {
  if (agreeAll.value) {
    form.agreeService = false
    form.agreePrivacy = false
  } else {
    form.agreeService = true
    form.agreePrivacy = true
  }
}

// 회원가입 처리
async function handleJoin() {
  if (!passwordsMatch.value) {
    alert(ERROR_MESSAGES.PASSWORD_MISMATCH)
    return
  }
  if (!agreeAll.value) {
    alert(ERROR_MESSAGES.AGREEMENT_REQUIRED)
    return
  }

  try {
    await axios.post('/api/users', {
      userId: form.userId,
      password: form.password,
      name: form.name,
      email: form.email,
      phone: form.phone,
      role: form.role,
    })
    alert('회원가입이 완료되었습니다!')
    router.push({ name: 'Login' })
  } catch (err) {
    console.error(err)
    alert('회원가입 중 오류가 발생했습니다.')
  }
}
</script>

<style scoped src="@/assets/css/authForm.css"></style>
<style scoped>
/* 약관 동의 */
.form-agree-multiple {
  margin: 12px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 14px;
  color: #374151;
}

.agree-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.agree-label {
  display: flex;
  align-items: center;
  gap: 6px;
}

.terms-button {
  background: none;
  border: none;
  color: #2563eb;
  text-decoration: underline;
  cursor: pointer;
  font-size: 14px;
  padding: 0;
}

.terms-button:hover {
  color: #1d4ed8;
}
</style>
