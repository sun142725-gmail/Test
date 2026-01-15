<template>
  <div class="popup-multi-lang-input">
    <!-- 外层展示用的输入框（只读，点击弹弹窗） -->
    <el-input
      v-model="displayValue"
      placeholder="点击填写多语言名称"
      readonly
      @click="openDialog"
      style="cursor: pointer"
    />

    <!-- 多语言填写弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      title="填写多语言名称"
      width="400px"
      @close="handleDialogClose"
    >
      <!-- 中文输入框 -->
      <el-form-item label="中文" label-width="60px">
        <el-input v-model="localZh" placeholder="请输入中文名称" />
      </el-form-item>
      <!-- 英文输入框 -->
      <el-form-item label="英文" label-width="60px">
        <el-input v-model="localEn" placeholder="请输入英文名称" />
      </el-form-item>
      <!-- 可扩展：新增其他语言输入框（如日文、繁体） -->
      <!-- <el-form-item label="日文" label-width="60px">
        <el-input v-model="localJp" placeholder="请输入日文名称" />
      </el-form-item> -->

      <template #footer>
        <el-button @click="dialogVisible = false">{{ $("取消") }}</el-button>
        <el-button type="primary" @click="handleConfirm">{{
          $("确认")
        }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, watch, defineProps, defineEmits, computed } from "vue";

// 1. 定义 props，接收外部 v-model 传值（{zh: '', en: ''}）
const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({ zh: "", en: "" }),
    validator: val => typeof val === "object" && "zh" in val && "en" in val
  }
});

// 2. 定义 emit，触发值更新
const emit = defineEmits(["update:modelValue"]);

// 3. 内部响应式变量
const dialogVisible = ref(false); // 弹窗显隐
// 内部缓存多语言值（解耦外部 props）
const localZh = ref(props.modelValue.zh);
const localEn = ref(props.modelValue.en);
// 可扩展：其他语言
// const localJp = ref(props.modelValue.jp || '')

// 4. 计算属性：外层输入框展示的拼接值（如「前端开发 | Frontend Developer」）
const displayValue = computed({
  get() {
    const { zh, en } = props.modelValue;
    return zh && en ? `${zh} | ${en}` : "";
  },
  set() {} // 只读，空实现
});

// 5. 监听外部值变化，同步到内部
watch(
  () => props.modelValue,
  newVal => {
    localZh.value = newVal.zh;
    localEn.value = newVal.en;
    // localJp.value = newVal.jp || ''
  },
  { immediate: true }
);

// 6. 打开弹窗
const openDialog = () => {
  dialogVisible.value = true;
  // 每次打开弹窗，重新同步最新值
  localZh.value = props.modelValue.zh;
  localEn.value = props.modelValue.en;
};

// 7. 确认填写，向父组件传递对象值
const handleConfirm = () => {
  const newValue = {
    zh: localZh.value.trim(),
    en: localEn.value.trim()
    // jp: localJp.value.trim() // 扩展其他语言
  };
  emit("update:modelValue", newValue); // 赋值给表单的 postName
  dialogVisible.value = false;
};

// 8. 关闭弹窗，重置内部输入框（可选）
const handleDialogClose = () => {
  localZh.value = props.modelValue.zh;
  localEn.value = props.modelValue.en;
};
</script>

<style scoped>
.popup-multi-lang-input {
  width: 100%;
}
</style>
