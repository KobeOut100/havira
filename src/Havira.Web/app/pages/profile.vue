<script setup lang="ts">
const { user, fullName, initials, logout } = useAuth()
const { bookings, load, clearAll } = useRecentBookings()

useSeoMeta({
  title: '个人中心',
  description: '查看账号信息与最近创建的预订。'
})

onMounted(() => {
  load()
})

const router = useRouter()
</script>

<template>
  <UContainer class="py-10">
    <div class="grid gap-6 lg:grid-cols-[320px_1fr]">
      <UCard>
        <div class="flex flex-col items-center text-center">
          <UAvatar
            :text="initials"
            :alt="fullName"
            size="3xl"
            color="primary"
          />
          <h1 class="mt-4 text-lg font-semibold text-highlighted">
            {{ fullName }}
          </h1>
          <p class="text-sm text-muted">
            {{ user?.email }}
          </p>
          <UBadge
            color="neutral"
            variant="subtle"
            class="mt-3 font-mono text-xs"
          >
            {{ user?.id }}
          </UBadge>
        </div>

        <template #footer>
          <div class="space-y-2">
            <UButton
              to="/"
              block
              color="neutral"
              variant="subtle"
              icon="i-lucide-compass"
            >
              去找公寓
            </UButton>
            <UButton
              block
              color="error"
              variant="soft"
              icon="i-lucide-log-out"
              @click="logout()"
            >
              退出登录
            </UButton>
          </div>
        </template>
      </UCard>

      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-lg font-semibold text-highlighted">
              最近的预订
            </h2>
            <p class="text-sm text-muted">
              仅保存在当前浏览器中；接口只提供按编号查询预订。
            </p>
          </div>
          <UButton
            v-if="bookings.length"
            color="neutral"
            variant="ghost"
            size="sm"
            icon="i-lucide-trash-2"
            @click="clearAll()"
          >
            清空
          </UButton>
        </div>

        <UAlert
          v-if="!bookings.length"
          color="neutral"
          variant="subtle"
          icon="i-lucide-calendar-days"
          title="还没有预订记录"
          description="搜索一家公寓并完成预订后，记录会出现在这里。"
        />

        <UCard
          v-for="item in bookings"
          :key="item.id"
          class="transition hover:ring-primary/40"
        >
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p class="font-medium text-highlighted">
                {{ item.apartmentName }}
              </p>
              <p class="mt-1 text-sm text-muted">
                {{ formatDate(item.startDate) }} → {{ formatDate(item.endDate) }} · {{ nightsBetween(item.startDate, item.endDate) }} 晚
              </p>
            </div>
            <UButton
              color="primary"
              variant="subtle"
              size="sm"
              trailing-icon="i-lucide-arrow-right"
              @click="router.push(`/bookings/${item.id}`)"
            >
              查看详情
            </UButton>
          </div>
        </UCard>
      </div>
    </div>
  </UContainer>
</template>
