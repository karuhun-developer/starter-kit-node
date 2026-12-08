<script setup lang="ts">
import { LoaderCircle } from "@lucide/vue";
import type { HTMLAttributes } from "vue";
import { Button } from "~/components/atoms/ui/button";
import type { ButtonVariants } from "~/components/atoms/ui/button";
import { cn } from "~/utils/cn";

type Props = {
  variant?: ButtonVariants["variant"];
  size?: ButtonVariants["size"];
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  loading?: boolean;
  block?: boolean;
  class?: HTMLAttributes["class"];
};

const props = withDefaults(defineProps<Props>(), {
  variant: "default",
  size: "default",
  type: "button",
  disabled: false,
  loading: false,
  block: false,
});
</script>

<template>
  <Button
    :variant="props.variant"
    :size="props.size"
    :type="props.type"
    :disabled="props.disabled || props.loading"
    :class="cn(props.block && 'w-full', props.class)"
  >
    <LoaderCircle v-if="props.loading" class="animate-spin" aria-hidden="true" />
    <slot />
  </Button>
</template>
