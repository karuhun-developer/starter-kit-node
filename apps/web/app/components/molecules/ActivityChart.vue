<script setup lang="ts">
import { ChartLine } from "@lucide/vue";
import { computed } from "vue";
import type { ActivityPoint } from "~/types/dashboard";

const props = defineProps<{ points: ActivityPoint[] }>();

const width = 720;
const height = 250;
const padding = { top: 24, right: 14, bottom: 36, left: 38 };
const innerWidth = width - padding.left - padding.right;
const innerHeight = height - padding.top - padding.bottom;

const total = computed(() => props.points.reduce((sum, point) => sum + point.total, 0));
const maxValue = computed(() => Math.max(1, ...props.points.map((point) => point.total)));

const totals = computed(() => ({
  login: props.points.reduce((sum, point) => sum + point.login, 0),
  created: props.points.reduce((sum, point) => sum + point.created, 0),
  updated: props.points.reduce((sum, point) => sum + point.updated, 0),
  deleted: props.points.reduce((sum, point) => sum + point.deleted, 0),
}));

const coords = computed(() =>
  props.points.map((point, index) => {
    const step = props.points.length > 1 ? innerWidth / (props.points.length - 1) : 0;
    return {
      ...point,
      x: padding.left + (props.points.length === 1 ? innerWidth / 2 : step * index),
      y: padding.top + innerHeight - (point.total / maxValue.value) * innerHeight,
    };
  }),
);

const baseline = padding.top + innerHeight;

const linePath = computed(() => {
  if (coords.value.length === 0) return "";
  let path = `M${coords.value[0]!.x},${coords.value[0]!.y}`;
  for (let index = 0; index < coords.value.length - 1; index += 1) {
    const current = coords.value[index]!;
    const next = coords.value[index + 1]!;
    const midX = (current.x + next.x) / 2;
    path += ` C${midX},${current.y} ${midX},${next.y} ${next.x},${next.y}`;
  }
  return path;
});

const areaPath = computed(() => {
  if (coords.value.length === 0) return "";
  const first = coords.value[0]!;
  const last = coords.value[coords.value.length - 1]!;
  return `${linePath.value} L${last.x},${baseline} L${first.x},${baseline} Z`;
});

const peak = computed(() =>
  coords.value.reduce(
    (highest, point) => (point.total > highest.total ? point : highest),
    coords.value[0] ?? { x: 0, y: 0, total: 0, label: "" },
  ),
);

const tooltipX = computed(() => Math.min(Math.max(peak.value.x, 62), width - 62));
const tooltipY = computed(() => Math.max(peak.value.y - 40, 30));

const gridLines = computed(() =>
  [1, 0.5, 0].map((ratio) => ({
    y: padding.top + innerHeight - ratio * innerHeight,
    value: Math.round(maxValue.value * ratio),
  })),
);

const legend = computed(() => [
  { label: "Login", value: totals.value.login, color: "var(--color-chart-1)" },
  { label: "Dibuat", value: totals.value.created, color: "var(--color-chart-2)" },
  { label: "Diubah", value: totals.value.updated, color: "var(--color-chart-4)" },
  { label: "Dihapus", value: totals.value.deleted, color: "var(--color-destructive)" },
]);

const summary = computed(() =>
  props.points.map((point) => `${point.label}: ${point.total} aktivitas`).join(", "),
);
</script>

<template>
  <div>
    <div
      v-if="total === 0"
      class="flex min-h-[250px] flex-col items-center justify-center px-6 text-center"
    >
      <span
        class="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground"
      >
        <ChartLine class="size-5" aria-hidden="true" />
      </span>
      <p class="mt-4 text-sm font-medium">Belum ada aktivitas tujuh hari terakhir</p>
      <p class="mt-1 max-w-sm text-sm text-muted-foreground">
        Login dan perubahan pengguna akan tercatat di sini setelah terjadi.
      </p>
    </div>

    <template v-else>
      <div class="flex flex-wrap gap-x-8 gap-y-4">
        <div v-for="item in legend" :key="item.label">
          <div class="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <span
              class="size-2 rounded-full"
              :style="{ backgroundColor: item.color }"
              aria-hidden="true"
            />
            {{ item.label }}
          </div>
          <p class="nums mt-1.5 text-2xl font-semibold">{{ item.value }}</p>
        </div>
      </div>

      <ul class="sr-only">
        <li v-for="point in points" :key="point.key">
          {{ point.label }}: {{ point.total }} aktivitas
        </li>
      </ul>

      <svg
        :viewBox="`0 0 ${width} ${height}`"
        class="mt-4 h-auto w-full"
        role="img"
        :aria-label="`Grafik aktivitas tujuh hari terakhir. ${summary}`"
      >
        <defs>
          <linearGradient id="activity-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--color-chart-2)" stop-opacity="0.22" />
            <stop offset="100%" stop-color="var(--color-chart-2)" stop-opacity="0" />
          </linearGradient>
        </defs>

        <g aria-hidden="true">
          <line
            v-for="line in gridLines"
            :key="line.y"
            :x1="padding.left"
            :y1="line.y"
            :x2="width - padding.right"
            :y2="line.y"
            stroke="var(--color-border)"
          />
          <text
            v-for="line in gridLines"
            :key="`label-${line.y}`"
            :x="padding.left - 10"
            :y="line.y + 3.5"
            fill="var(--color-muted-foreground)"
            font-size="10"
            text-anchor="end"
          >
            {{ line.value }}
          </text>
        </g>

        <path :d="areaPath" fill="url(#activity-area)" />
        <path
          :d="linePath"
          fill="none"
          stroke="var(--color-chart-2)"
          stroke-opacity="0.16"
          stroke-width="8"
          stroke-linecap="round"
        />
        <path
          :d="linePath"
          fill="none"
          stroke="var(--color-chart-2)"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />

        <line
          :x1="peak.x"
          :y1="padding.top"
          :x2="peak.x"
          :y2="baseline"
          stroke="var(--color-chart-2)"
          stroke-opacity="0.3"
          stroke-dasharray="4 6"
        />
        <circle :cx="peak.x" :cy="peak.y" r="9" fill="var(--color-chart-2)" fill-opacity="0.12" />
        <circle :cx="peak.x" :cy="peak.y" r="3.5" fill="var(--color-chart-2)" />

        <g :transform="`translate(${tooltipX}, ${tooltipY})`" aria-hidden="true">
          <rect
            x="-46"
            y="-24"
            width="92"
            height="26"
            rx="6"
            fill="var(--color-popover)"
            stroke="var(--color-border)"
          />
          <text
            x="0"
            y="-7"
            fill="var(--color-popover-foreground)"
            font-size="11"
            font-weight="600"
            text-anchor="middle"
          >
            {{ peak.total }} aktivitas
          </text>
        </g>

        <text
          v-for="point in coords"
          :key="`x-${point.key}`"
          :x="point.x"
          :y="height - 10"
          fill="var(--color-muted-foreground)"
          font-size="10"
          text-anchor="middle"
        >
          {{ point.label }}
        </text>
      </svg>
    </template>
  </div>
</template>
