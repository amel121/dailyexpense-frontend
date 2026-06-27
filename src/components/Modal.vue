<template>
  <div class="modal fade" :id="id" tabindex="-1">
    <div class="modal-dialog" :class="size ? `modal-${size}` : ''">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">{{ title }}</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body">
          <slot />
        </div>
        <div class="modal-footer" v-if="$slots.footer">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({ id: String, title: String, size: String })
</script>