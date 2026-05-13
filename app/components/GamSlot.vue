<script setup lang="ts">
const props = defineProps<{
  slotKey: 'box1' | 'box2'
  background?: string
}>()

const { GAM_SLOTS, defineAndDisplaySlot, destroySlot } = useGam()
const { registerSlot, unregisterSlot } = useAdRefreshController()

const slotConfig = computed(() => GAM_SLOTS[props.slotKey])

onMounted(async () => {
  const slot = await defineAndDisplaySlot(props.slotKey)
  const element = document.getElementById(slotConfig.value.divId)

  if (!slot || !element) return

  registerSlot({
    slotKey: props.slotKey,
    divId: slotConfig.value.divId,
    slot,
    element
  })
})

onBeforeUnmount(() => {
  unregisterSlot(slotConfig.value.divId)
  destroySlot(props.slotKey)
})
</script>

<template>
  <div
    :id="slotConfig.divId"
    class="gam-slot"
    :style="{ background: background || '#eee' }"
  />
</template>

<style scoped>
.gam-slot {
  min-width: 300px;
  min-height: 90px;
  margin: 24px 0;
}
</style>