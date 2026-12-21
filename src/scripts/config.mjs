// Default settings for rainsnow
// Anything a site owner does not set falls back to these values.
// Override them with window.rainsnowConfig or a <script id="rainsnow-config"> JSON tag.
export const defaultConfig = {
	rainSnow: true, // a universal switch to turn on/off all features.
	// NOTE: Both from and to must be set to have a duration of running,
	// if just one from both is set, then it runs forever, onless turned of by rainSnow set to false
	rainSnowFrom: "1 December", // can be null (runs forever), set to start the running period.
	rainSnowTo: "29 February", // can be null (runs forever), set to end the running period.
	containerId: "snow-container",
	storageName: "snowEnabled",
	snow: {
		amount: 100,
		size: { min: 0, max: 5 },
		randomizeSize: true, // use size to randomize snow size each time it reapears on the screen
		speed: { min: 0.5, max: 1.8 },
		color: "white",
		posX: null,
		posY: null,
		revealTiming: 2,
		disposeTiming: 0.5,
	},
	switch: {
		width: "60px",
		height: "60px",
		left: "10px",
		bottom: "10px",
		display: "flex",
	},
};

function isPlainObject(value) {
	return value != null && typeof value === "object" && !Array.isArray(value);
}

// Deep-merge `extra` over `base` without changing either. Nested object are merged,
// so setting only `snow.amount` keeps every other snow setting at its default.
export function mergeConfig(base, extra) {
	const merged = { ...base };
	if (!isPlainObject(extra)) return merged;

	for (const key of Object.keys(extra)) {
		if (key === "__proto__" || key === "constructor" || key === "prototype")
			continue; // skip key of these types i.e. __proto__, constructor & prototype
		merged[key] =
			isPlainObject(base[key]) && isPlainObject(extra[key])
				? mergeConfig(base[key], extra[key])
				: extra[key];
	}
	return merged;
}

// Read the site owner's settings: window.rainsnowConfig first,
// then a <script type="application/json" id="rainsnow-config"> tag.
export function readUserConfig() {
	if (isPlainObject(window.rainsnowConfig)) return window.rainsnowConfig;

	const tag = document.getElementById("rainsnow-config");
	if (tag) {
		try {
			return JSON.parse(tag.textContent);
		} catch (err) {
			console.warn(
				"rainsnow: could not read #rainsnow-config, using default.",
				err,
			);
		}
	}
	return {};
}
