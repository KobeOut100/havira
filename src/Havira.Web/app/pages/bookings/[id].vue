<script setup lang="ts">
import type { Booking } from '#shared/types'

const route = useRoute()
const bookingId = computed(() => route.params.id as string)

useSeoMeta({
  title: '预订详情',
  description: '查看预订状态、价格明细并为这次住宿留下评价。'
})

const requestFetch = useRequestFetch()

const {
  data: booking,
  error,
  pending,
  refresh
} = await useAsyncData(
  () => `booking-${bookingId.value}`,
  () => requestFetch<Booking>(`/api/bookings/${bookingId.value}`)
)

const loadError = computed(() => (error.value ? readApiError(error.value, '无法加载这条预订') : ''))

const STATUS_META: Record<number, { label: string, color: 'primary' | 'success' | 'warning' | 'error' | 'neutral' }> = {
  1: { label: '待确认', color: 'primary' },
  2: { label: '已确认', color: 'success' },
  3: { label: '已拒绝', color: 'error' },
  4: { label: '已取消', color: 'neutral' },
  5: { label: '已完成', color: 'success' }
}

const statusMeta = computed(() => (booking.value ? STATUS_META[booking.value.status] ?? { label: `状态 ${booking.value.status}`, color: 'neutral' as const } : null))

const reviewState = reactive({ rating: 5, comment: '' })
const reviewSubmitting = ref(false)
const reviewError = ref('')
const reviewDone = ref(false)

async function submitReview(): Promise<void> {
  reviewError.value = ''

  if (!reviewState.comment.trim()) {
    reviewError.value = '请写下你的入住体验'

    return
  }

  reviewSubmitting.value = true

  try {
    await requestFetch('/api/reviews', {
      method: 'POST',
      body: {
        bookingId: bookingId.value,
        rating: reviewState.rating,
        comment: reviewState.comment
      }
    })

    reviewDone.value = true
    reviewState.comment = ''
  } catch (error) {
    reviewError.value = readApiError(error, '评价提交失败，请稍后再试')
  } finally {
    reviewSubmitting.value = false
  }
}

const ratingOptions = [5, 4, 3, 2, 1].map(value => ({
  label: `${value} 分 · ${['很差', '较差', '一般', '不错', '很棒'][value - 1]}`,
  value
}))

function money(amount: number, currency: string): string {
  return formatMoney(amount, currency)
}
</script>

<template>
  <UContainer class="py-10">
    <UButton
      to="/"
      color="neutral"
      variant="ghost"
      icon="i-lucide-arrow-left"
      class="-ml-2 mb-4"
    >
      返回公寓列表
    </UButton>

    <UAlert
      v-if="loadError"
      color="error"
      variant="subtle"
      icon="i-lucide-triangle-alert"
      :title="loadError"
      :description="`预订编号：${bookingId}`"
    >
      <template #actions>
        <UButton
          color="error"
          variant="subtle"
          @click="refresh()"
        >
          重试
        </UButton>
      </template>
    </UAlert>

    <div
      v-else-if="pending && !booking"
      class="space-y-4"
    >
      <USkeleton class="h-28 rounded-xl" />
      <USkeleton class="h-64 rounded-xl" />
    </div>

    <div
      v-else-if="booking"
      class="space-y-6"
    >
      <UCard>
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-xs uppercase tracking-wide text-muted">
              预订编号
            </p>
            <p class="mt-1 font-mono text-sm text-highlighted">
              {{ booking.id }}
            </p>
            <h1 class="mt-4 text-2xl font-bold tracking-tight text-highlighted">
              {{ formatDate(booking.durationStart) }} → {{ formatDate(booking.durationEnd) }}
            </h1>
            <p class="mt-1 text-sm text-muted">
              {{ nightsBetween(booking.durationStart, booking.durationEnd) }} 晚 · 下单于 {{ formatDate(booking.createdOnUtc) }}
            </p>
          </div>

          <UBadge
            v-if="statusMeta"
            :color="statusMeta.color"
            variant="subtle"
            size="lg"
          >
            {{ statusMeta.label }}
          </UBadge>
        </div>
      </UCard>

      <div class="grid gap-6 lg:grid-cols-2">
        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              价格明细
            </h2>
          </template>

          <dl class="space-y-3 text-sm">
            <div class="flex items-center justify-between">
              <dt class="text-muted">
                房费
              </dt>
              <dd class="font-medium text-highlighted">
                {{ money(booking.priceAmount, booking.priceCurrency) }}
              </dd>
            </div>
            <div class="flex items-center justify-between">
              <dt class="text-muted">
                清洁费
              </dt>
              <dd class="font-medium text-highlighted">
                {{ money(booking.cleaningFeeAmount, booking.cleaningFeeCurrency) }}
              </dd>
            </div>
            <div class="flex items-center justify-between">
              <dt class="text-muted">
                设施附加费
              </dt>
              <dd class="font-medium text-highlighted">
                {{ money(booking.amenitiesUpChargeAmount, booking.amenitiesUpChargeCurrency) }}
              </dd>
            </div>
            <USeparator />
            <div class="flex items-center justify-between text-base">
              <dt class="font-semibold text-highlighted">
                总计
              </dt>
              <dd class="font-bold text-primary">
                {{ money(booking.totalPriceAmount, booking.totalPriceCurrency) }}
              </dd>
            </div>
          </dl>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              为这次住宿留下评价
            </h2>
          </template>

          <UAlert
            v-if="reviewDone"
            color="success"
            variant="subtle"
            icon="i-lucide-check-circle"
            title="评价已提交，谢谢反馈！"
          />

          <UAlert
            v-else-if="booking.status !== 5"
            color="neutral"
            variant="subtle"
            icon="i-lucide-clock"
            title="住宿完成后才能评价"
            description="预订状态变成“已完成”后，就可以在这里留下评价了。"
          />

          <form
            v-else
            class="space-y-4"
            @submit.prevent="submitReview"
          >
            <UAlert
              v-if="reviewError"
              color="error"
              variant="subtle"
              icon="i-lucide-triangle-alert"
              :title="reviewError"
            />

            <UFormField
              label="评分"
              required
            >
              <USelect
                v-model="reviewState.rating"
                :items="ratingOptions"
                value-key="value"
                class="w-full"
              />
            </UFormField>

            <UFormField
              label="评语"
              required
            >
              <UTextarea
                v-model="reviewState.comment"
                :rows="4"
                placeholder="房间、位置、房东沟通……"
                class="w-full"
              />
            </UFormField>

            <UButton
              type="submit"
              :loading="reviewSubmitting"
              icon="i-lucide-send"
            >
              提交评价
            </UButton>
          </form>
        </UCard>
      </div>

      <UAlert
        color="neutral"
        variant="subtle"
        icon="i-lucide-info"
        title="预订编号可以用来分享或联系客服"
        :description="`预约公寓 ID：${booking.apartmentId}`"
      />
    </div>
  </UContainer>
</template>
