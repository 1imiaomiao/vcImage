<script setup>
defineProps({
  msg: String,
});

const count = ref(0);
</script>

<template>
  <input v-model="count" />
  <h1 class="text-[pink]">{{ msg }}</h1>
</template>
