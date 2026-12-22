// import sheet from "../styles/main.css" with { type: "css" };
// document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];

import { Snow } from "./snow.mjs";
import { defaultConfig, mergeConfig, readUserConfig } from "./config.mjs";
import { MyDate } from "../utils/date.mjs";

// Defaults live in config.msj. Whatever the site owner sets in (window.rainsnowConfig)
// or a #rainsnow-config JSON tag) overrides them.
runApp(mergeConfig(defaultConfig, readUserConfig()));

function runApp(configData) {
	// rainSnow is the universal switch: false turns everything off
	if (!configData.rainSnow) return;

	// outside the yearly period (if one is set): do nothing
	if (!isInRainSnowPeriod(configData)) return;

	// console.log("snow data: ", configData.snow); // for debugging purpose

	if (typeof configData !== "object") {
		return alert("snowrain is missing config data!");
	}

	const ASSETS = {
		campfireOff: new URL(
			"../assets/images/campfire-off.webp",
			import.meta.url,
		).href,
		campfireOn: new URL(
			"../assets/images/campfire-on.webp",
			import.meta.url,
		).href,
		torchIdle: new URL(
			"../assets/images/cursor/torch-idle.webp",
			import.meta.url,
		).href,
		torchActive: new URL(
			"../assets/images/cursor/torch-active.webp",
			import.meta.url,
		).href,
		bucketIdle: new URL(
			"../assets/images/cursor/bucket-idle.webp",
			import.meta.url,
		).href,
		bucketPour: new URL(
			"../assets/images/cursor/bucket-pour.webp",
			import.meta.url,
		).href,
		// png files - though not currently in use
		torchIdlePng: new URL(
			"../assets/images/cursor/torch-idle.png",
			import.meta.url,
		).href,
		torchActivePng: new URL(
			"../assets/images/cursor/torch-active.png",
			import.meta.url,
		).href,
		bucketIdlePng: new URL(
			"../assets/images/cursor/bucket-idle.png",
			import.meta.url,
		).href,
		bucketPourPng: new URL(
			"../assets/images/cursor/bucket-pour.png",
			import.meta.url,
		).href,
	};

	const BASE_OFF = ASSETS.campfireOff;
	const BASE_ON = ASSETS.campfireOn;

	const snowContainer =
		document.getElementById(configData.containerId) ?? null;

	// create snow switch button
	const snowSwitch = document.createElement("div");
	snowSwitch.setAttribute("class", "snow-switch");
	document.body.appendChild(snowSwitch);

	// set / get snow switch state
	if (localStorage.getItem(configData.storageName) === null) {
		localStorage.setItem(configData.storageName, "true");
	}

	// create snowflakes
	const snowflakes = [];

	// set snow switch button initial state
	snowFlakeIsEnabled() ? start() : snowSwitch.classList.add("active-switch");

	// include styles first so the button has it's real size
	snowStyles();

	// activate snow switcher cursor animation
	lightFlameCursorAnimation();
	// keep the campfire on the visible screen, even on a phone with a page wider than the screen
	keepSwitchOnScreen();

	// activate snowflake animation if snow switch is enabled
	snowSwitch.addEventListener("click", () => {
		// activate switch
		localStorage.setItem(
			configData.storageName,
			snowFlakeIsEnabled() ? "false" : "true",
		);

		// activate snow flakes
		if (snowFlakeIsEnabled()) {
			start();
		} else {
			stop();
		}

		// change button state
		snowSwitch.classList.toggle("active-switch");
	});

	function populate() {
		for (let i = 0; i < configData.snow.amount; i++) {
			const size =
				Math.random() *
					(configData.snow.size.max - configData.snow.size.min) +
				configData.snow.size.min; // Random size between minimum set size and max set size
			const speed =
				Math.random() *
					(configData.snow.speed.max - configData.snow.speed.min) +
				configData.snow.speed.min; // Random speed between minimum set speed and max set speed
			const x =
				configData.snow.posX ??
				Math.random() *
					(snowContainer
						? snowContainer.clientWidth
						: window.innerWidth);
			const y = configData.snow.posY ?? 0;
			const snowflake = new Snow(
				x,
				y,
				size,
				speed,
				configData.snow.color,
				snowContainer,
				{
					minSize: configData.snow.size.min,
					maxSize: configData.snow.size.max,
					randomizeSize: configData.snow.randomizeSize,
				},
			);
			snowflakes.push(snowflake);
		}
	}

	function start() {
		if (snowflakes && snowflakes.length > 0)
			snowflakes.forEach((snowflake, i) => {
				setTimeout(
					() => {
						if (snowFlakeIsEnabled()) snowflake.start();
					},
					configData.snow.revealTiming * 1000 * i,
				);
			});
		else (populate(), start());
	}

	function stop() {
		snowflakes.forEach((snowflake, i) => {
			setTimeout(
				() => {
					if (!snowFlakeIsEnabled()) {
						snowflake.dispose();
						// console.log("disposing snowflake: ", i, " : ", snowflake);  // for debugging purpose
					}
				},
				configData.snow.disposeTiming * 1000 * i,
			);
		});
	}

	// HELPER FUNCTIONS
	function snowFlakeIsEnabled() {
		if (localStorage.getItem(configData.storageName)) {
			if (localStorage.getItem(configData.storageName) === "true")
				return true;
			else return false;
		} else {
			return false;
		}
	}

	function lightFlameCursorAnimation() {
		const sw = snowSwitch;
		const TOOL = 0.66;
		let SIZE = 40,
			K = SIZE / 128;

		// where the tool lands while in use, as a fraction of the button (middle of the wood)
		const WOOD = [0.5, 0.72];

		const cursors = {
			off: {
				idle: { src: ASSETS.torchIdle, hot: [42, 75] },
				press: { src: ASSETS.torchActive, hot: [34, 65] },
			},
			on: {
				idle: { src: ASSETS.bucketIdle, hot: [64, 64] },
				press: { src: ASSETS.bucketPour, hot: [33, 113] },
			},
		};
		Object.values(cursors)
			.flatMap((o) => Object.values(o))
			.forEach((c) => {
				new Image().src = c.src;
			});

		const fx = document.createElement("img");
		fx.alt = "";
		fx.className = "cursor-fx";
		Object.assign(fx.style, {
			position: "fixed", // never affects page size or scrolling
			left: "0",
			top: "0",
			pointerEvents: "none", // clicks pass through to the button
			zIndex: "9999",
			display: "none", // hidden until the mouse is over the button
			willChange: "transform",
		});
		document.body.appendChild(fx);

		let pressed = false,
			snapping = false,
			snapTimer = 0,
			x = 0,
			y = 0,
			shown = "";

		function sizeTool() {
			SIZE = Math.round(sw.offsetWidth * TOOL); // 60 px button gives a 40 px tool
			K = SIZE / 128;
			fx.style.width = fx.style.height = SIZE + "px";
			render();
		}
		sizeTool();
		// requestAnimationFrame(sizeTool); // optional only activate if style is loaded asyncroniousely i.e. if the import style... at the top is used
		window.addEventListener("resize", sizeTool);

		function render() {
			const state = sw.classList.contains("active-switch") ? "on" : "off";
			const c = cursors[state][pressed ? "press" : "idle"];
			const url = c.src;

			if (shown !== url) {
				fx.src = url;
				shown = url;
			}

			let px = x,
				py = y;
			if (pressed) {
				// in use: go to the middle of the wood
				const r = sw.getBoundingClientRect();
				px = r.left + r.width * WOOD[0];
				py = r.top + r.height * WOOD[1];
			}
			fx.style.transition =
				pressed || snapping ? "transform 0.18s ease-out" : "none";
			fx.style.transform = `translate(${px - c.hot[0] * K}px, ${py - c.hot[1] * K}px)`;
		}

		function release() {
			if (!pressed) return;
			pressed = false;
			snapping = true;
			render(); // glide back to the mouse
			clearTimeout(snapTimer);
			snapTimer = setTimeout(() => {
				snapping = false;
				render();
			}, 200);
		}

		sw.addEventListener("pointerenter", (e) => {
			x = e.clientX;
			y = e.clientY;
			fx.style.display = "block";
			render();
		});
		sw.addEventListener("pointermove", (e) => {
			x = e.clientX;
			y = e.clientY;
			render();
		});
		sw.addEventListener("pointerleave", () => {
			pressed = false;
			fx.style.display = "none";
		});
		sw.addEventListener("pointerdown", () => {
			pressed = true;
			render();
		});
		window.addEventListener("pointerup", release);
		window.addEventListener("pointercancel", release);

		new MutationObserver(render).observe(sw, {
			attributes: true,
			attributeFilter: ["class"],
		});
	}

	function snowStyles() {
		const style = document.createElement("style");
		style.textContent = `
            .snow-switch {
                width: ${configData.switch.width};
                height: ${configData.switch.height};
                background-image: url('${BASE_OFF}');
                background-position: center;
                background-size: cover;
                background-repeat: no-repeat;
                z-index: 9998;
                position: fixed;
                left: ${configData.switch.left};
                bottom: ${configData.switch.bottom};
                display: ${configData.switch.display};
                margin: 0;
                /* cursor: url('${ASSETS.torchIdlePng}') 16 28, grab; */
                cursor: none;
            }

            .snow-switch:active {
                /* cursor: url('${ASSETS.torchActivePng}') 13 24, grabbing; */
                cursor: none;
            }

            .active-switch {
                background-image: url('${BASE_ON}');
                /* cursor: url('${ASSETS.bucketIdlePng}') 24 24, grab; */
                cursor: none;
            }

            .active-switch:active {
                /* cursor: url('${ASSETS.bucketPourPng}') 12 42, grabbing; */
                cursor: none;
            }
        `;

		if (!document.head.contains(style)) {
			document.head.appendChild(style);
		}
	}

	// true when no period is set, or when today is inside it.
	// Both rainSnowFrom and rainSnowTo must be set to make a period; otherwise it runs all year.
	function isInRainSnowPeriod({ rainSnowFrom: from, rainSnowTo: to }) {
		if (!from || !to) return true;

		const myDate = new MyDate();
		if (!myDate.isValidDayMonth(from) || !myDate.isValidDayMonth(to)) {
			console.warn(
				`rainsnow: could not read rainSnowFrom ("${from}") or rainSnowTo ("${to}"), so it will run all year.`,
			);
			return true;
		}
		return myDate.isWithinPeriod(from, to);
	}

	// A fixed element sits in the corner of the "layout viewport". On a phone, when the page is wider
	// then the screen, the browswer makes that layout viewport bigger than the screen, so
	// the campfire ends up off the screen. Moving it by the gap between the layout viewport
	// and what is actually visible keeps it in the visible bottom-left corner.
	// On a normal page the gap is 0, so nothing changes.
	function keepSwitchOnScreen() {
		const vv = window.visualViewport;
		if (!vv) return;

		const place = () => {
			const dx = vv.offsetLeft;
			const dy = vv.offsetTop + vv.height - window.innerHeight;
			snowSwitch.style.transform =
				Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5
					? ""
					: `translate(${dx}px, ${dy}px)`;
		};

		place();
		vv.addEventListener("resize", place);
		vv.addEventListener("scroll", place);
		window.addEventListener("resize", place);
		window.addEventListener("scroll", place, { passive: true });
	}
}
