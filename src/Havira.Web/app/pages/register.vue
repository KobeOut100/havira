<script setup lang="ts">
const { register } = useAuth()

useSeoMeta({
  title: '注册',
  description: '创建 Havira 账号，开始预订公寓。'
})

const state = reactive({
  firstName: '',
  lastName: '',
  email: '',
  password: ''
})
const submitting = ref(false)
const errorMessage = ref('')

async function onSubmit(): Promise<void> {
  errorMessage.value = ''

  if (!state.firstName || !state.lastName || !state.email || !state.password) {
    errorMessage.value = '请填写所有字段'

    return
  }

  if (!state.email.includes('@')) {
    errorMessage.value = '请输入有效的邮箱地址'

    return
  }

  if (state.password.length < 8) {
    errorMessage.value = '密码至少需要 8 位字符'

    return
  }

  submitting.value = true

  try {
    await register({
      firstName: state.firstName,
      lastName: state.lastName,
      email: state.email,
      password: state.password
    })

    await navigateTo('/')
  } catch (error) {
    errorMessage.value = readApiError(error, '注册失败，请稍后再试')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UContainer class="flex min-h-[calc(100svh-16rem)] items-center justify-center py-12">
    <div class="w-full max-w-lg">
      <div class="mb-6 text-center">
        <h1 class="text-2xl font-bold tracking-tight text-highlighted">
          创建账号
        </h1>
        <p class="mt-2 text-sm text-muted">
          注册后即可搜索公寓、预订并评价住宿体验。
        </p>
      </div>

      <UCard>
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

          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="名"
              required
            >
              <UInput
                v-model="state.firstName"
                autocomplete="given-name"
                placeholder="三"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="姓"
              required
            >
              <UInput
                v-model="state.lastName"
                autocomplete="family-name"
                placeholder="张"
                class="w-full"
              />
            </UFormField>
          </div>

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
            hint="至少 8 位字符"
          >
            <UInput
              v-model="state.password"
              type="password"
              autocomplete="new-password"
              icon="i-lucide-lock"
              placeholder="设置一个安全密码"
              class="w-full"
            />
          </UFormField>

          <UButton
            type="submit"
            block
            size="lg"
            :loading="submitting"
            icon="i-lucide-user-plus"
          >
            注册并登录
          </UButton>
        </form>
      </UCard>

      <p class="mt-6 text-center text-sm text-muted">
        已经有账号了？
        <ULink
          to="/login"
          class="font-medium text-primary"
        >
          直接登录
        </ULink>
      </p>
    </div>
  </UContainer>
</template>
