<script setup lang="ts">
import ScalingImage from '@/components/image-view/ScalingImage.vue';
const props = defineProps({
  url: {
    type: String,
    default: '',
  },
});
const emit = defineEmits(['close']);

const scalingImageRef = useTemplateRef('scalingImageRef');
</script>

<template>
  <div>
    <teleport to="body" role="dialog">
      <!-- <div> -->
      <!-- mask -->
      <div
        class="fixed top-0 left-0 z-[2025] h-[100vh] w-[100vw] bg-black/70"
      ></div>
      <ImageViewScalingImage
        ref="scalingImageRef"
        class="fixed! top-0 left-0 z-[2025] h-[100vh] w-[100vw] bg-none!"
        :url="props.url"
        @close="emit('close')"
      />
      <div
        class="fixed top-0 z-[2025] flex w-full justify-end gap-[10px] bg-black/20 p-[10px] text-[#fff]"
      >
        <div
          class="flex h-[48px] w-[48px] cursor-pointer items-center justify-center rounded-md hover:bg-black/20"
          @click="emit('close')"
        >
          <Icon name="lucide:circle-x" class="size-5" />
        </div>
        <!-- <div class="cursor-pointer px-[10px] py-[5px] hover:bg-black/20">
          下载
        </div> -->
        <!-- 放大 -->
        <div
          class="flex h-[48px] w-[48px] cursor-pointer items-center justify-center rounded-md hover:bg-black/20"
          @click="scalingImageRef?.handleActions('zoomIn', { zoomRate: 2 })"
        >
          <Icon name="lucide:zoom-in" class="size-5" />
        </div>
        <div
          class="flex h-[48px] w-[48px] cursor-pointer items-center justify-center rounded-md hover:bg-black/20"
          @click="scalingImageRef?.handleActions('zoomOut')"
        >
          <Icon name="lucide:zoom-out" class="size-5" />
        </div>
      </div>
      <!-- </div> -->
    </teleport>
  </div>
</template>
