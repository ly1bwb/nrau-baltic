import { filter, sumBy, take } from "lodash-es";
import type { Result } from "./results.data";

/** First contest year in which all scores count towards the country score */
const ALL_SCORES_COUNT_SINCE = 2027;

/** Number of best scores per mode that counted in earlier years */
const BEST_SCORES_COUNT = 10;

/**
 * Sums up the scores of one country in one mode by the rules of the given year.
 * Expects the results to be sorted by score in descending order.
 */
export const getCountryModeScore = (
	countryResults: Result[],
	mode: Result["MODE"],
	year: number,
) => {
	const modeResults = filter(countryResults, { MODE: mode });

	return sumBy(
		year >= ALL_SCORES_COUNT_SINCE
			? modeResults
			: take(modeResults, BEST_SCORES_COUNT),
		"SCORE",
	);
};

export const getCountryScore = (countryResults: Result[], year: number) =>
	getCountryModeScore(countryResults, "CW", year) +
	getCountryModeScore(countryResults, "PH", year);
