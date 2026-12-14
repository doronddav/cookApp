export const UNITS = [
	{ id: "", label: "יחידות" },
	{ id: "cup", label: "כוס", plural: "כוסות", icon: "cup" },
	{ id: "tbsp", label: "כף", plural: "כפות", icon: "spoon" },
	{ id: "tsp", label: "כפית", plural: "כפיות", icon: "spoon" },
];

/** Sub-units shown when "יחידות" is selected (amount is typed as a number). */
export const PLAIN_UNITS = [
	{ id: "", label: "יח'" },
	{ id: "g", label: "גרם", plural: "גרם" },
	{ id: "ml", label: 'מ"ל', plural: 'מ"ל' },
];
export const isPlainUnit = (unitId = "") => PLAIN_UNITS.some((u) => u.id === unitId);

export const FRACTIONS = [
	{ value: 0.25, label: "¼" },
	{ value: 1 / 3, label: "⅓" },
	{ value: 0.5, label: "½" },
	{ value: 2 / 3, label: "⅔" },
	{ value: 0.75, label: "¾" },
];

const EPS = 0.02;

export const splitAmount = (amount) => {
	const n = Number(amount);
	if (!Number.isFinite(n) || n <= 0) return { whole: 0, fraction: 0 };
	let whole = Math.floor(n + EPS);
	const rest = n - whole;
	const match = FRACTIONS.find((f) => Math.abs(f.value - rest) < EPS);
	return { whole, fraction: match ? match.value : rest < EPS ? 0 : rest };
};

export const fractionLabel = (value) =>
	FRACTIONS.find((f) => Math.abs(f.value - value) < EPS)?.label;

export const formatAmount = (amount) => {
	const n = Number(amount);
	if (amount === "" || amount === null || amount === undefined || !Number.isFinite(n) || n <= 0)
		return "";
	const { whole, fraction } = splitAmount(n);
	const fl = fraction ? fractionLabel(fraction) : "";
	if (fraction && !fl) return String(Math.round(n * 100) / 100);
	return `${whole || ""}${fl}` || "0";
};

export const unitLabel = (unitId, amount) => {
	const unit = [...UNITS, ...PLAIN_UNITS].find((u) => u.id === unitId);
	if (!unit || !unit.id) return "";
	return Number(amount) > 1 + EPS ? unit.plural : unit.label;
};

// LRI…PDI keeps "1½" in left-to-right order inside Hebrew (RTL) text
const ltr = (s) => (s ? `⁦${s}⁩` : "");

export const formatIngredient = ({ amount, unit } = {}) =>
	[ltr(formatAmount(amount)), unitLabel(unit, amount)].filter(Boolean).join(" ");

/** Normalize a value coming from the form or the server into a number (or "" when empty). */
export const toAmount = (value) => {
	if (value === "" || value === null || value === undefined) return "";
	const n = parseFloat(value);
	return Number.isFinite(n) ? n : "";
};
