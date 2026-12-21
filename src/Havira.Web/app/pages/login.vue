<script setup lang="ts">
const { login } = useAuth()
const route = useRoute()

useSeoMeta({
  title: '登录',
  description: '登录 Havira，管理你的公寓预订。'
})

const expiredNotice = computed(() => route.query.expired === '1')

const state = reactive({ email: '', password: '' })
const submitting = ref(false)
const errorMessage = ref('')

async function onSubmit(): Promise<void> {
  errorMessage.value = ''

  if (!state.email || !state.password) {
    errorMessage.value = '请输入邮箱和密码'

    return
  }

  submitting.value = true

  try {
    await login({ email: state.email, password: state.password })

    const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
      ? route.query.redirect
      : '/'

    await navigateTo(redirect)
  } catch (error) {
    errorMessage.value = readApiError(error, '登录失败，请检查邮箱和密码')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UContainer class="flex min-h-[calc(100svh-16rem)] items-center justify-center py-12">
    <div class="w-full max-w-md">
      <div class="mb-6 text-center">
        <h1 class="text-2xl font-bold tracking-tight text-highlighted">
          欢迎回来
        </h1>
        <p class="mt-2 text-sm text-muted">
          登录后可搜索公寓并管理预订。
        </p>
      </div>

      <UCard>
        <UAlert
          v-if="expiredNotice"
          class="mb-4"
          color="warning"
          variant="subtle"
          icon="i-lucide-clock"
          title="登录已过期"
          description="访问令牌已失效，请重新登录。"
        />

        <form
          class="space-y-4"
          @submit.prevent="onSubmit"
        >
          <UAlert
            v-if="errorMessage"
            color="error"
            variant="subtle"
            icon="i-lucide-triangle-alert"
            :title="errorMessage"
          />

          <UFormField
            label="邮箱"
            required
          >
            <UInput
              v-model="state.email"
              type="email"
              autocomplete="email"
              icon="i-lucide-mail"
              placeholder="you@example.com"
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="密码"
            required
          >
            <UInput
              v-model="state.password"
              type="password"
              autocomplete="current-password"
              icon="i-lucide-lock"
              placeholder="至少 8 位字符"
              class="w-full"
            />
          </UFormField>

          <UButton
            type="submit"
            block
            size="lg"
            :loading="submitting"
            icon="i-lucide-log-in"
          >
            登录
          </UButton>
        </form>
      </UCard>

      <p class="mt-6 text-center text-sm text-muted">
        还没有账号？
        <ULink
          to="/register"
          class="font-medium text-primary"
        >
          免费注册
        </ULink>
      </p>
    </div>
  </UContainer>
</template>
