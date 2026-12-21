<script setup lang="ts">
const { user, initials, fullName, logout } = useAuth()
const route = useRoute()

useHead({
  meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
  link: [{ rel: 'icon', href: '/favicon.ico' }],
  titleTemplate: title => (title ? `${title} · Havira` : 'Havira · 公寓预订')
})

const navItems = [
  { label: '寻找公寓', to: '/', icon: 'i-lucide-compass' as const },
  { label: '个人中心', to: '/profile', icon: 'i-lucide-user-round' as const }
]

const userMenuItems = computed(() => [[
  { label: fullName.value, type: 'label' as const },
  { label: user.value?.email ?? '', type: 'label' as const }
], [
  { label: '个人中心', icon: 'i-lucide-user-round', to: '/profile' },
  { label: '退出登录', icon: 'i-lucide-log-out', color: 'error' as const, onSelect: () => logout() }
]])
</script>

<template>
  <UApp>
    <div class="min-h-svh flex flex-col bg-default">
      <header class="sticky top-0 z-20 border-b border-default bg-default/85 backdrop-blur">
        <UContainer class="flex h-16 items-center justify-between gap-4">
          <NuxtLink to="/" class="flex items-center gap-2.5 font-semibold text-highlighted">
            <span class="grid size-9 place-items-center rounded-xl bg-primary text-inverted shadow-sm">
              <UIcon name="i-lucide-building-2" class="size-5" />
            </span>
            <span class="text-lg tracking-tight">Havira</span>
          </NuxtLink>

          <nav class="hidden items-center gap-1 sm:flex">
            <UButton v-for="item in navItems" :key="item.to" :to="item.to" :icon="item.icon"
                     :variant="route.path === item.to ? 'soft' : 'ghost'"
                     :color="route.path === item.to ? 'primary' : 'neutral'">
              {{ item.label }}
            </UButton>
          </nav>

          <div class="flex items-center gap-2">
            <UColorModeButton />

            <UDropdownMenu v-if="user" :items="userMenuItems" :content="{ align: 'end' }">
              <UButton color="neutral" variant="ghost" class="gap-2 px-1.5">
                <UAvatar :alt="fullName" :text="initials" size="sm" color="primary" />
                <span class="hidden text-sm font-medium sm:inline">{{ user.firstName }}</span>
                <UIcon name="i-lucide-chevron-down" class="size-4 text-muted" />
              </UButton>
            </UDropdownMenu>

            <template v-else>
              <UButton to="/login" color="neutral" variant="ghost">
                登录
              </UButton>
              <UButton to="/register">
                免费注册
              </UButton>
            </template>
          </div>
        </UContainer>
      </header>

      <UMain class="flex-1">
        <NuxtPage />
      </UMain>

      <footer class="mt-12 border-t border-default py-6">
        <UContainer class="flex flex-col gap-2 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>Havira · 基于 Clean Architecture 的公寓预订示例</p>
          <p class="flex items-center gap-2">
            <UIcon name="i-lucide-shield-check" class="size-4" />
            Nuxt 4 + Nuxt UI · Aspire 编排
          </p>
        </UContainer>
      </footer>
    </div>
  </UApp>
</template>
