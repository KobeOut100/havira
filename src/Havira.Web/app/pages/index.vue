<script setup lang="ts">
import type { Apartment } from '#shared/types'

useSeoMeta({
  title: '寻找公寓',
  description: '按日期搜索 Havira 上可预订的公寓。'
})

const today = new Date()
const startDate = ref(toIsoDate(addDays(today, 1)))
const endDate = ref(toIsoDate(addDays(today, 4)))

const requestFetch = useRequestFetch()

const {
  data: apartments,
  status,
  error,
  refresh
} = await useAsyncData('apartments', () => requestFetch<Apartment[]>('/api/apartments', {
  query: { startDate: startDate.value, endDate: endDate.value }
}), { watch: [startDate, endDate] })

const queryError = computed(() => {
  if (!error.value) {
    return ''
  }

  const data = error.value.data as { data?: { name?: string, title?: string }, statusMessage?: string } | undefined

  return data?.data?.name ?? data?.data?.title ?? data?.statusMessage ?? '加载公寓失败，请稍后再试'
})

const PAGE_SIZE = 24
const visibleCount = ref(PAGE_SIZE)
const keyword = ref('')

watch([apartments, keyword], () => {
  visibleCount.value = PAGE_SIZE
})

const filteredApartments = computed(() => {
  const list = apartments.value ?? []
  const term = keyword.value.trim().toLowerCase()

  if (!term) {
    return list
  }

  return list.filter(apartment =>
    apartment.name.toLowerCase().includes(term)
    || apartment.address.city.toLowerCase().includes(term)
    || apartment.address.country.toLowerCase().includes(term))
})

const visibleApartments = computed(() => filteredApartments.value.slice(0, visibleCount.value))
const hasMore = computed(() => visibleCount.value < filteredApartments.value.length)

const bookingApartment = ref<Apartment | null>(null)
const bookingStartDate = ref('')
const bookingEndDate = ref('')
const bookingError = ref('')
const booking = ref(false)

const { remember } = useRecentBookings()

function openBooking(apartment: Apartment): void {
  bookingApartment.value = apartment
  bookingStartDate.value = startDate.value
  bookingEndDate.value = endDate.value
  bookingError.value = ''
  booking.value = true
}

async function confirmBooking(): Promise<void> {
  if (!bookingApartment.value) {
    return
  }

  if (nightsBetween(bookingStartDate.value, bookingEndDate.value) <= 0) {
    bookingError.value = '离店日期需要晚于入住日期'

    return
  }

  bookingError.value = ''

  try {
    const { bookingId } = await requestFetch<{ bookingId: string }>('/api/bookings', {
      method: 'POST',
      body: {
        apartmentId: bookingApartment.value.id,
        startDate: bookingStartDate.value,
        endDate: bookingEndDate.value
      }
    })

    remember({
      id: bookingId,
      apartmentName: bookingApartment.value.name,
      startDate: bookingStartDate.value,
      endDate: bookingEndDate.value,
      createdAt: new Date().toISOString()
    })

    booking.value = false

    await navigateTo(`/bookings/${bookingId}`)
  } catch (bookingFailure) {
    const data = (bookingFailure as { data?: { data?: { name?: string, title?: string }, statusMessage?: string } }).data
    bookingError.value = data?.data?.name ?? data?.data?.title ?? data?.statusMessage ?? '预订失败，请稍后再试'
  }
}

function addressLine(apartment: Apartment): string {
  const { street, city, state, country } = apartment.address

  return [street, city, state, country].filter(Boolean).join('，')
}
</script>

<template>
  <div>
    <section class="border-b border-default bg-elevated/40">
      <UContainer class="py-12 sm:py-16">
        <div class="mx-auto max-w-2xl text-center">
          <UBadge
            variant="subtle"
            color="primary"
            icon="i-lucide-sparkles"
          >
            精选公寓 · 即时确认
          </UBadge>
          <h1 class="mt-4 text-3xl font-bold tracking-tight text-highlighted sm:text-4xl">
            找到下一处安心落脚的地方
          </h1>
          <p class="mt-3 text-base text-muted">
            输入入住与离店日期，浏览当前可预订的公寓，几分钟内完成预订。
          </p>
        </div>

        <div class="mx-auto mt-8 max-w-3xl">
          <UCard class="ring-1 ring-default">
            <div class="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <UFormField label="入住日期">
                <UInput
                  v-model="startDate"
                  type="date"
                  icon="i-lucide-calendar-check"
                  class="w-full"
                />
              </UFormField>
              <UFormField label="离店日期">
                <UInput
                  v-model="endDate"
                  type="date"
                  icon="i-lucide-calendar-x"
                  class="w-full"
                />
              </UFormField>
              <UButton
                icon="i-lucide-search"
                :loading="status === 'pending'"
                size="lg"
                @click="refresh()"
              >
                搜索
              </UButton>
            </div>
          </UCard>
        </div>
      </UContainer>
    </section>

    <UContainer class="py-10">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-xl font-semibold text-highlighted">
            可预订公寓
          </h2>
          <p class="text-sm text-muted">
            {{ formatDate(startDate) }} → {{ formatDate(endDate) }} · {{ nightsBetween(startDate, endDate) }} 晚
          </p>
        </div>
        <div class="flex items-center gap-2">
          <UInput
            v-model="keyword"
            icon="i-lucide-search"
            placeholder="按名称或城市筛选"
            class="w-56"
            size="sm"
          />
          <UBadge
            v-if="filteredApartments.length"
            color="neutral"
            variant="subtle"
          >
            {{ filteredApartments.length }} 个结果
          </UBadge>
        </div>
      </div>

      <UAlert
        v-if="queryError"
        color="error"
        variant="subtle"
        icon="i-lucide-triangle-alert"
        :title="queryError"
      />

      <div
        v-else-if="status === 'pending' && !apartments?.length"
        class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        <USkeleton
          v-for="index in 6"
          :key="index"
          class="h-64 rounded-xl"
        />
      </div>

      <UAlert
        v-else-if="!filteredApartments.length"
        color="neutral"
        variant="subtle"
        icon="i-lucide-calendar-off"
        :title="keyword ? '没有匹配的公寓' : '这段时间没有可预订的公寓'"
        :description="keyword ? '换个关键词试试。' : '试着调整入住或离店日期再搜索一次。'"
      />

      <div
        v-else
        class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        <UCard
          v-for="apartment in visibleApartments"
          :key="apartment.id"
          class="flex flex-col transition hover:ring-primary/40"
        >
          <div class="mb-4 flex items-start justify-between gap-3">
            <div>
              <h3 class="text-base font-semibold text-highlighted">
                {{ apartment.name }}
              </h3>
              <p class="mt-1 flex items-center gap-1.5 text-xs text-muted">
                <UIcon
                  name="i-lucide-map-pin"
                  class="size-3.5"
                />
                {{ addressLine(apartment) }}
              </p>
            </div>
            <UBadge
              color="primary"
              variant="subtle"
              class="shrink-0"
            >
              {{ formatMoney(apartment.price, apartment.currency) }}
            </UBadge>
          </div>

          <p class="line-clamp-3 flex-1 text-sm text-toned">
            {{ apartment.description }}
          </p>

          <template #footer>
            <UButton
              block
              icon="i-lucide-calendar-plus"
              @click="openBooking(apartment)"
            >
              立即预订
            </UButton>
          </template>
        </UCard>
      </div>

      <div
        v-if="hasMore"
        class="mt-8 flex justify-center"
      >
        <UButton
          color="neutral"
          variant="subtle"
          icon="i-lucide-chevrons-down"
          @click="visibleCount += PAGE_SIZE"
        >
          加载更多（还有 {{ filteredApartments.length - visibleCount }} 个）
        </UButton>
      </div>
    </UContainer>

    <UModal
      v-model:open="booking"
      :title="bookingApartment ? `预订 ${bookingApartment.name}` : '预订'"
      description="确认入住日期后即可完成预订。"
    >
      <template #body>
        <div class="space-y-4">
          <UAlert
            v-if="bookingError"
            color="error"
            variant="subtle"
            icon="i-lucide-triangle-alert"
            :title="bookingError"
          />

          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField label="入住日期">
              <UInput
                v-model="bookingStartDate"
                type="date"
                class="w-full"
              />
            </UFormField>
            <UFormField label="离店日期">
              <UInput
                v-model="bookingEndDate"
                type="date"
                class="w-full"
              />
            </UFormField>
          </div>

          <div
            v-if="bookingApartment"
            class="rounded-lg bg-elevated/60 p-4 text-sm"
          >
            <div class="flex items-center justify-between">
              <span class="text-muted">共</span>
              <span class="font-medium text-highlighted">{{ nightsBetween(bookingStartDate, bookingEndDate) }} 晚</span>
            </div>
            <div class="mt-2 flex items-center justify-between">
              <span class="text-muted">房费单价</span>
              <span class="font-medium text-highlighted">{{ formatMoney(bookingApartment.price, bookingApartment.currency) }}</span>
            </div>
            <p class="mt-3 text-xs text-muted">
              清洁费与设施附加费会在预订确认后按公寓规则计算。
            </p>
          </div>
        </div>
      </template>

      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton
            color="neutral"
            variant="ghost"
            @click="booking = false"
          >
            取消
          </UButton>
          <UButton
            icon="i-lucide-check"
            @click="confirmBooking"
          >
            确认预订
          </UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>
