<script setup lang="ts">
import { use } from "echarts/core";
import { LineChart } from "echarts/charts";
import {
	TitleComponent,
	TooltipComponent,
	LegendComponent,
	ToolboxComponent,
	GridComponent,
} from "echarts/components";
import { SVGRenderer } from "echarts/renderers";
import type { ComposeOption, Payload } from "echarts/core";
import type { LineSeriesOption } from "echarts/charts";
import type {
	TitleComponentOption,
	TooltipComponentOption,
	LegendComponentOption,
	ToolboxComponentOption,
	GridComponentOption,
} from "echarts/components";
import VChart from "vue-echarts";
import { computed } from "vue";
import { useDark } from "@vueuse/core";
import { filter } from "lodash-es";

import { data as results } from "@/results.data.js";
import { COUNTRIES } from "@/regions";
import { getCountryScore } from "@/countryScore";

type EChartsOption = ComposeOption<
	| TitleComponentOption
	| TooltipComponentOption
	| LegendComponentOption
	| ToolboxComponentOption
	| GridComponentOption
	| LineSeriesOption
>;

const props = defineProps<{ stacked?: boolean }>();
const emit = defineEmits<{ highlightYear: [year: number] }>();

use([
	TitleComponent,
	TooltipComponent,
	LegendComponent,
	ToolboxComponent,
	GridComponent,
	LineChart,
	SVGRenderer,
]);

const availableYears = Object.keys(results).map(Number);
const countryScores: LineSeriesOption[] = COUNTRIES.map((country) => ({
	name: country,
	type: "line",
	data: availableYears.map((year) =>
		getCountryScore(filter(results[year], { COUNTRY: country }), year),
	),
}));

const isDark = useDark({ storageKey: "vitepress-theme-appearance" });

const option = computed<EChartsOption>(() => ({
	backgroundColor: "transparent",
	tooltip: {
		trigger: "axis",
		order: "valueDesc",
	},
	legend: {},
	grid: {
		left: "3%",
		right: "4%",
		bottom: "3%",
		containLabel: true,
	},
	xAxis: {
		type: "category",
		boundaryGap: false,
		data: availableYears,
	},
	yAxis: {
		type: "value",
	},
	// Every field is set in both states, because the option is merged
	// (not replaced) so that toggling animates
	series: countryScores.map((series) => ({
		...series,
		stack: props.stacked ? "total" : undefined,
		areaStyle: { opacity: props.stacked ? 0.7 : 0 },
		emphasis: { focus: props.stacked ? "series" : "none" },
	})),
}));

const handleHighlight = (payload: Payload) => {
	const highlightedYear = availableYears[payload.batch?.[0].dataIndex];

	if (highlightedYear) {
		emit("highlightYear", highlightedYear);
	}
};
</script>

<template>
	<div class="h-80 w-full">
		<VChart
			:option="option"
			autoresize
			:theme="isDark ? 'dark' : ''"
			:update-options="{ notMerge: false }"
			@highlight="handleHighlight"
		/>
	</div>
</template>
