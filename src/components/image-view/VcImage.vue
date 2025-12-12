<script setup lang="ts">
import imageView from '@/components/image-view/ImageView.vue';
import type { CSSProperties } from 'vue';

let stopWheelListener: (() => void) | undefined;
let stopIntersectionObserver: (() => void) | undefined;
let prevOverflow = '';

const props = withDefaults(
  defineProps<{
    url?: string;
    previewUrl?: string;
    allowPreview?: boolean;
    imgTailwindClassList?: string;
    fit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';
    lazyLoad?: boolean;
  }>(),
  {
    url: '',
    previewUrl: '',
    allowPreview: false,
    imgTailwindClassList: '',
    fit: 'cover',
    lazyLoad: false,
  }
);
const emit = defineEmits<{
  (e: 'load' | 'error'): void;
}>();

const isFullScreen = ref(false);
const loading = ref(false);
const hasError = ref(false);
// 用于懒加载，外部滚动的wheel
// const _scrollContainer = ref<HTMLElement | undefined>(undefined)
const imageUrl = ref<string>('');
const containerRef = ref<HTMLElement | undefined>(undefined);

// const imageUrl = computed(() => {
//   return props.previewUrl || props.url
// })
// 懒加载是否有效
const isManual = computed(() => {
  return props.lazyLoad && 'loading' in HTMLImageElement.prototype;
});
const imageStyle = computed<CSSProperties>(() => {
  const { fit } = props;
  if (fit) {
    return { objectFit: fit };
  }
  return {};
});

const imageStatus = computed<'error' | 'loading' | 'success' | 'empty'>(() => {
  if (!imageUrl.value) return 'empty';
  if (hasError.value) return 'error';
  if (loading.value) return 'loading';
  return 'success';
});
const handleLoad = () => {
  loading.value = false;
  hasError.value = false;
  emit('load');
};

const handleError = () => {
  hasError.value = true;
  loading.value = false;
  emit('error');
};
const wheelHandler = (e: WheelEvent) => {
  if (!e.ctrlKey) return;

  if (e.deltaY < 0) {
    e.preventDefault();
    return false;
  } else if (e.deltaY > 0) {
    e.preventDefault();
    return false;
  }
};

const handleFullScreen = (val: boolean) => {
  isFullScreen.value = val;
  if (val) {
    prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // 滚轮滚动时禁止默认事件
    stopWheelListener = useEventListener('wheel', wheelHandler, {
      passive: false,
    });
  } else {
    stopWheelListener?.();
    document.body.style.overflow = prevOverflow;
  }
};
const loadImage = () => {
  loading.value = true;
  hasError.value = false;
  imageUrl.value = props.previewUrl || props.url;
};
const cleanIntersectionObserver = () => {
  stopIntersectionObserver?.();
  stopIntersectionObserver = undefined;
};

async function addLazyLoadListener() {
  cleanIntersectionObserver();
  const { stop } = useIntersectionObserver(containerRef.value, ([entry]) => {
    if (entry?.isIntersecting) {
      loadImage();
      cleanIntersectionObserver();
    }
  });
  stopIntersectionObserver = stop;
}
watch([() => props.url, () => props.previewUrl], () => {
  if (isManual.value) {
    loading.value = true;
    hasError.value = false;
    // cleanIntersectionObserver()
    addLazyLoadListener();
  } else {
    loadImage();
  }
});
onMounted(() => {
  // isManual判断组件是否开启懒加载
  if (isManual.value) {
    addLazyLoadListener();
  } else {
    loadImage();
  }
});
onUnmounted(() => {
  // 确保组件卸载时清理事件监听
  stopWheelListener?.();
  cleanIntersectionObserver();
  // 恢复 body 样式
  if (prevOverflow) {
    document.body.style.overflow = prevOverflow;
  }
});
defineExpose({
  handleFullScreen,
});
</script>

<template>
  <div ref="containerRef">
    <div class="relative flex h-full w-full justify-center">
      <img
        v-show="imageStatus === 'success'"
        :src="imageUrl"
        class="h-full w-full"
        :class="props.imgTailwindClassList || ''"
        :style="imageStyle"
        @error="handleError"
        @load="handleLoad"
      />
      <!-- loading -->
      <slot v-if="imageStatus === 'loading'" name="loading">
        <div class="absolute top-0 left-0 flex h-full w-full">
          <div
            class="flex h-full w-full flex-col items-center justify-center gap-2 bg-black/70 text-sm"
          >
            <Icon name="lucide:loader" class="size-4 animate-spin" />
            加载中...
          </div>
        </div>
      </slot>
      <!-- error处理 -->
      <slot v-if="imageStatus === 'error'" name="error">
        <div class="absolute top-0 left-0 h-full w-full">
          <div
            class="flex h-full w-full flex-col items-center justify-center gap-2"
          >
            <Icon name="workspace:img" class="size-10" />
            <span>加载失败</span>
          </div>
        </div>
      </slot>
      <!-- empty -->
      <slot v-if="imageStatus === 'empty'" name="empty">
        <!-- <div class="absolute left-0 top-0 h-full w-full">
          <div
            class="flex h-full w-full flex-col items-center justify-center gap-2"
          >
            <Icon name="workspace:img" class="size-10" />
            <span>暂无图片</span>
          </div>
        </div> -->
      </slot>
      <!-- hover -->
      <div
        v-if="!hasError && !loading && $slots.hover"
        class="absolute top-0 left-0 flex h-full w-full cursor-pointer items-center justify-center bg-black/50 text-white opacity-0 hover:opacity-100"
      >
        <slot name="hover" :set-full-screen="handleFullScreen">
          <!-- <div
            class=""
          >
            <span @click="handleFullScreen(true)">watch</span>
          </div> -->
        </slot>
      </div>
      <imageView
        v-if="isFullScreen"
        :url="props.url"
        @close="handleFullScreen(false)"
      />
      <slot></slot>
    </div>
  </div>
</template>
