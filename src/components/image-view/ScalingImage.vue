<script lang="ts" setup>
import type { CSSProperties } from 'vue';

type ImageViewerAction = 'zoomIn' | 'zoomOut' | 'clockwise' | 'anticlockwise';

const props = defineProps({
  url: {
    type: String,
    default: '',
  },
  zoomRate: {
    type: Number,
    default: 0.1,
  },
  minScale: {
    type: Number,
    default: 0.2,
  },
  maxScale: {
    type: Number,
    default: 7,
  },
  displayOperation: {
    type: Boolean,
    default: true,
  },
});
const emit = defineEmits(['load', 'close']);

// const scopeEventListener = effectScope()

// const imgTrans = ref({
//   zoomRate: 1.2,
//   minScale: 0.2,
//   maxScale: 7,
// })
const transform = ref({
  scale: 1,
  deg: 0,
  offsetX: 0,
  offsetY: 0,
  enableTransition: false,
});
const imgRef = ref();
const operateRef = ref();
const loading = ref(true);
const wrapper = ref<HTMLDivElement>();

const imgStyle = computed(() => {
  const { scale, deg, offsetX, offsetY, enableTransition } = transform.value;
  let translateX = offsetX / scale;
  let translateY = offsetY / scale;

  const radian = (deg * Math.PI) / 180;
  const cosRadian = Math.cos(radian);
  const sinRadian = Math.sin(radian);
  translateX = translateX * cosRadian + translateY * sinRadian;
  translateY = translateY * cosRadian - (offsetX / scale) * sinRadian;

  const style: CSSProperties = {
    transform: `scale(${scale}) rotate(${deg}deg) translate(${translateX}px, ${translateY}px)`,
    transition: enableTransition ? 'transform .1s' : '',
  };
  style.maxWidth = style.maxHeight = '100%';
  return style;
});
function changePicturePos(newOffsetX: number, newOffsetY: number) {
  if (!wrapper.value || !imgRef.value) return;
  const { width = 0, height = 0 } =
    wrapper.value?.getBoundingClientRect() ?? {};
  const { width: imgWidth = 0, height: imgHeight = 0 } =
    imgRef.value?.getBoundingClientRect() ?? {};
  const temp = {
    x: Math.floor((width - imgWidth) / 2),
    y: Math.floor((height - imgHeight) / 2),
  };
  transform.value = {
    ...transform.value,
    offsetX: Math.min(
      Math.max(-Math.abs(temp.x), newOffsetX),
      Math.abs(temp.x)
    ),
    offsetY: Math.min(
      Math.max(-Math.abs(temp.y), newOffsetY),
      Math.abs(temp.y)
    ),
  };
}
function handleMouseDown(e: MouseEvent) {
  if (loading.value || e.button !== 0 || !wrapper.value) return;
  transform.value.enableTransition = false;

  const { offsetX, offsetY } = transform.value;
  const startX = e.pageX;
  const startY = e.pageY;

  const dragHandler = (ev: MouseEvent) => {
    // const newOffsetX = offsetX + ev.pageX - startX
    // const newOffsetY = offsetY + ev.pageY - startY
    changePicturePos(offsetX + ev.pageX - startX, offsetY + ev.pageY - startY);
    // transform.value = {
    //   ...transform.value,
    //   offsetX: Math.min(Math.max(-Math.abs(x), newOffsetX), Math.abs(x)),
    //   offsetY: Math.min(Math.max(-Math.abs(y), newOffsetY), Math.abs(y)),
    // }
  };
  const removeMousemove = useEventListener(document, 'mousemove', dragHandler);
  useEventListener(document, 'mouseup', () => {
    removeMousemove();
  });

  e.preventDefault();
}
function handleImgError(e: Event) {
  loading.value = false;
  //   ;(e.target as HTMLImageElement).alt = t('el.image.error')
}
function handleImgLoad() {
  loading.value = false;
  emit('load');
  //   getLimit()
}

function reset() {
  transform.value = {
    scale: 1,
    deg: 0,
    offsetX: 0,
    offsetY: 0,
    enableTransition: false,
  };
}
const mousewheelHandler = (e: WheelEvent) => {
  const delta = e.deltaY || e.deltaX;
  handleActions(delta < 0 ? 'zoomIn' : 'zoomOut');
};
// function registerEventListener() {

//   scopeEventListener.run(() => {
//     useEventListener(document, 'wheel', mousewheelHandler)
//   })
// }
// function unregisterEventListener() {
//   scopeEventListener.stop()
// }
function handleActions(action: ImageViewerAction, options = {}) {
  if (loading.value) return;
  //   const { minScale, maxScale } = imgTrans.value
  const { zoomRate, rotateDeg, enableTransition } = {
    zoomRate: props.zoomRate,
    rotateDeg: 90,
    enableTransition: true,
    ...options,
  };
  switch (action) {
    case 'zoomOut':
      if (transform.value.scale > props.minScale) {
        transform.value.scale = Math.max(
          props.minScale,
          transform.value.scale - zoomRate
        );
        // transform.value.scale = Number.parseFloat(
        //   (transform.value.scale / zoomRate).toFixed(3),
        // )
        transform.value = { ...transform.value, offsetX: 0, offsetY: 0 };
      }
      break;
    case 'zoomIn':
      if (transform.value.scale < props.maxScale) {
        transform.value.scale = Math.min(
          props.maxScale,
          transform.value.scale + zoomRate
        );
      }
      break;
    // case 'clockwise':
    //   transform.value.deg += rotateDeg
    //   break
    // case 'anticlockwise':
    //   transform.value.deg -= rotateDeg
    //   break
  }
  transform.value.enableTransition = enableTransition;
}
const emitClose = (e: MouseEvent) => {
  // click 图片和操作按钮不触发关闭时间
  if (imgRef.value?.contains(e.target as Node)) return;
  if (operateRef.value?.contains(e.target as Node)) return;
  emit('close');
};
// 父元素容器宽高变化，重置缩放比例和位置
useResizeObserver(wrapper, () => {
  reset();
});
// // 点击img之外的任意地方，发送消息
// onClickOutside(imgRef, () => {
//   emit('close')
// })
onMounted(() => {
  // registerEventListener()
  // add tabindex then wrapper can be focusable via Javascript
  // focus wrapper so arrow key can't cause inner scroll behavior underneath
  wrapper.value?.focus?.();
});
// onUnmounted(() => {
//   unregisterEventListener()
// })
defineExpose({
  handleActions,
  reset,
});
</script>

<template>
  <div
    ref="wrapper"
    class="img-viewer transition-transform"
    v-bind="$attrs"
    @wheel.passive="mousewheelHandler"
    @click="emitClose"
  >
    <img
      ref="imgRef"
      :src="props.url"
      :style="imgStyle"
      @load="handleImgLoad"
      @error="handleImgError"
      @mousedown="handleMouseDown"
    />
    <div v-if="loading" class="absolute top-0 left-0 z-[3] flex h-full w-full">
      <div
        class="flex h-full w-full flex-col items-center justify-center gap-3 bg-black/70"
      >
        <Icon name="lucide:loader" class="size-4 animate-spin" />
        加载中...
      </div>
    </div>
    <div
      v-show="displayOperation"
      ref="operateRef"
      class="absolute right-2 bottom-2 flex h-8 items-center justify-center gap-2"
    >
      <div
        class="bg-accent flex h-full items-center gap-2 rounded-md px-2 py-1"
      >
        <button
          class="justify-center flex h-8 w-6 cursor-pointer items-center p-0 border border-[#323448]"
          :disabled="transform.scale <= props.minScale"
          @click="handleActions('zoomOut')"
        >
          +
        </button>
        <div class="h-8 px-2 leading-8 rounded-md bg-[#323448] text-white">
          {{ (transform.scale * 100).toFixed(0) }}%
        </div>
        <button
          class="bg-accent hover:bg-input flex h-8 w-6 cursor-pointer items-center p-0 justify-center"
          :disabled="transform.scale >= props.maxScale"
          @click="handleActions('zoomIn')"
        >
          -
        </button>

        <button
          @click="reset"
          class="h-8 bg-white px-2 flex items-center rounded-md"
        >
          画面重置
        </button>
      </div>
      <slot name="operation"></slot>
    </div>
    <slot></slot>
  </div>
</template>

<style scoped lang="less">
:where(.img-viewer) {
  width: 100%;
  height: 100%;
  overflow: hidden;
  user-select: none;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  cursor: grab;

  // bg
  background-image: linear-gradient(
      45deg,
      #0c1020 25%,
      transparent 25%,
      transparent 75%,
      #0c1020 75%
    ),
    linear-gradient(
      45deg,
      #0c1020 25%,
      transparent 25%,
      transparent 75%,
      #0c1020 75%
    );
  background-size: 18px 18px;
  background-position: 0 0, 9px 9px;
}
</style>
