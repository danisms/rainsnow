const MONTHS = [
	"january",
	"february",
	"march",
	"april",
	"may",
	"june",
	"july",
	"august",
	"september",
	"october",
	"november",
	"december",
];

// The most days each month can have. February is 29 so "29 February" is accepted.
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

// "1 December", "1st December", "1st of December"
const DAY_FIRST = /^(\d{1,2})(?:st|nd|rd|th)? (?:of )?([a-z]+)$/;
// "December 1", "Dec 1st"
const MONTH_FIRST = /^([a-z]+) (\d{1,2})(?:st|nd|rd|th)?$/;

/**
 * Turn a day and a month into ONE number that sorts in calendar order:
 * month * 100 + day, counting January as 0.
 * e.g. 25 March -> 225, 1 December -> 1101.
 *
 * Comparing one number is what makes "later in the year" work. The month
 * decides first, and the day only matters when both dates are in the same month.
 * (Comparing day and month separately, with &&, gets this wrong.)
 */
function keyFromDate(date) {
	return date.getMonth() * 100 + date.getDate();
}

/** "Dec", "sept" and "December" all give the month number (0 to 11), or -1. */
function monthIndex(word) {
	if (word.length < 3) return -1;
	return MONTHS.findIndex((name) => name.startsWith(word));
}

/**
 * Turn a text like '1 December' or 'Dec 1st' into the same sortable number.
 * Returns null if the text is not a real day and month (e.g. '31 April').
 * The year is not part of the text and is ignored.
 */
function keyFromString(dateStr) {
	if (typeof dateStr !== "string") return null;

	const text = dateStr
		.toLowerCase()
		.replace(/[.,]/g, " ")
		.replace(/\s+/g, " ")
		.trim();

	let dayText, monthText, match;
	if ((match = text.match(DAY_FIRST))) {
		[, dayText, monthText] = match;
	} else if ((match = text.match(MONTH_FIRST))) {
		[, monthText, dayText] = match;
	} else {
		return null;
	}

	const month = monthIndex(monthText);
	const day = Number(dayText);
	if (month === -1 || day < 1 || day > DAYS_IN_MONTH[month]) return null;

	return month * 100 + day;
}

/**
 * Compares a day and month such as '1 December' with today's day and month.
 * The year is ignored, so '5 January' counts as EARLIER than '16 December'.
 *
 * Accepted formats: '1 December', '1st December', '1st of December',
 * 'December 1', 'Dec 1st', '1 dec' (any letter case).
 * Anything else, or a date that does not exist like '31 April', returns false.
 *
 * Every method takes an optional second argument `now` (a Date), which is
 * only useful for testing. It defaults to the current date and time.
 */
export class MyDate {
	constructor() {}

	/**
	 * Check if the string is the current day and month of now,
	 * or if it's greater than it - true | otherwise it return false
	 * dateStr: A string date to compare with now e.g '1 December'
	 * return: true | false (boolean)
	 */
	isInOrGreaterThanCurrentDayMonth(dateStr, now = new Date()) {
		const key = keyFromString(dateStr);
		return key !== null && key >= keyFromDate(now);
	}

	/**
	 * Check if the string is the current day and month of now,
	 * or if it's less than it - true | otherwise it return false
	 * dateStr: A string date to compare with now e.g '1 December'
	 * return: true | false (boolean)
	 */
	isInOrLessThanCurrentDayMonth(dateStr, now = new Date()) {
		const key = keyFromString(dateStr);
		return key !== null && key <= keyFromDate(now);
	}

	/**
	 * Check if the string is the current day and month of now,
	 * dateStr: A string date to compare with now e.g '1 December'
	 * return: true | false (boolean)
	 */
	isCurrentDayMonth(dateStr, now = new Date()) {
		const key = keyFromString(dateStr);
		return key !== null && key === keyFromDate(now);
	}

	/**
	 * Check if the string is greater than the current day and month of now,
	 * dateStr: A string date to compare with now e.g '1 December'
	 * return: true | false (boolean)
	 */
	isGreaterThanCurrentDayMonth(dateStr, now = new Date()) {
		const key = keyFromString(dateStr);
		return key !== null && key > keyFromDate(now);
	}

	/**
	 * Check if the string is less than the current day and month of now,
	 * dateStr: A string date to compare with now e.g '1 December'
	 * return: true | false (boolean)
	 */
	isLessThanCurrentDayMonth(dateStr, now = new Date()) {
		const key = keyFromString(dateStr);
		return key !== null && key < keyFromDate(now);
	}

	/**
	 * Check if the string is a real day and month in a supported format,
	 * dateStr: e.g '1 December'. '31 April' and 'Febuary' are not valid.
	 * return: true | false (boolean)
	 */
	isValidDayMonth(dateStr) {
		return keyFromString(dateStr) !== null;
	}

	/**
	 * Check if now falls inside a period that repeats every year,
	 * both the first and the last day are included.
	 * Works for a period inside one year ('1 March' to '15 April') and for a
	 * period that crosses New Year ('1 December' to '29 February').
	 * fromStr, toStr: e.g '1 December'. Returns false if either cannot be read,
	 * so check them with isValidDayMonth() first.
	 * return: true | false (boolean)
	 */
	isWithinPeriod(fromStr, toStr, now = new Date()) {
		const from = keyFromString(fromStr);
		const to = keyFromString(toStr);
		if (from === null || to === null) return false;

		const today = keyFromDate(now);

		// from <= to: an ordinary range. from > to: it wraps around New Year,
		// so today is inside if it is after the start OR before the end.
		return from <= to
			? today >= from && today <= to
			: today >= from || today <= to;
	}
}
