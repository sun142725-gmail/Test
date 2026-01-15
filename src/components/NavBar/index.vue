<script setup lang="ts">
import { useDarkMode, useToggleDarkMode } from "@/hooks/useToggleDarkMode";
import { ref } from "vue";
import { setLocale } from "@/locales";

const onClickDarkMode = () => {
  useToggleDarkMode();
};

const showPopover = ref(false);
const langOptions = [
  { text: "简体中文", key: "zh-CN" },
  { text: "English", key: "en-US" },
  { text: "Tiếng Việt", key: "vi-VN" },
  { text: "Español (México)", key: "es-MX" },
  { text: "繁体中文", key: "zh-TW" },
  { text: "日本語", key: "ja-JP" },
  { text: "한국어", key: "ko-KR" }
];
const onSelectLang = action => {
  setLocale(action.key);
};
</script>

<template>
  <van-nav-bar fixed placeholder>
    <template #right>
      <van-popover
        v-model:show="showPopover"
        :actions="langOptions"
        @select="onSelectLang"
        placement="bottom-end"
      >
        <template #reference>
          <svg-icon class="text-[18px] mr-[12px]" name="lang" />
        </template>
      </van-popover>

      <svg-icon
        class="text-[18px]"
        :name="useDarkMode() ? 'light' : 'dark'"
        @click="onClickDarkMode"
      />
    </template>
  </van-nav-bar>
</template>

<style scoped></style>
