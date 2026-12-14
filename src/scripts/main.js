// import sheet from "../styles/main.css" with { type: "css" };
// document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];

import { Snow } from "./snow.mjs";

const ASSETS = {
	campfireOff: new URL("../assets/images/campfire-off.webp", import.meta.url).href,
	campfireOn: new URL("../assets/images/campfire-on.webp", import.meta.url).href,
	torchIdle: new URL("../assets/images/cursor/torch-idle.webp", import.meta.url).href,
	torchActive: new URL("../assets/images/cursor/torch-active.webp", import.meta.url).href,
	bucketIdle: new URL("../assets/images/cursor/bucket-idle.webp", import.meta.url).href,
	bucketPour: new URL("../assets/images/cursor/bucket-pour.webp", import.meta.url).href,
    // png files - though not currently in use
    torchIdlePng: new URL("../assets/images/cursor/torch-idle.png", import.meta.url).href,
	torchActivePng: new URL("../assets/images/cursor/torch-active.png", import.meta.url).href,
	bucketIdlePng: new URL("../assets/images/cursor/bucket-idle.png", import.meta.url).href,
	bucketPourPng: new URL("../assets/images/cursor/bucket-pour.png", import.meta.url).href,
};

const BASE_OFF = ASSETS.campfireOff;
const BASE_ON = ASSETS.campfireOn;


const snowContainer = document.getElementById("snow-container") ?? null;

// create snow switch button
const snowSwitch = document.createElement("div");
snowSwitch.setAttribute("class", "snow-switch");
document.body.appendChild(snowSwitch);

// set / get snow switch state
if (localStorage.getItem("snowEnabled") === null) {
	localStorage.setItem("snowEnabled", "true");
}

// create snowflakes
const snowflakes = [];

// set snow switch button initial state
snowFlakeIsEnabled() ? start() : snowSwitch.classList.add("active-switch");

// include styles first so the button has it's real size
snowStyles();

// activate snow switcher cursor animation
lightFlameCursorAnimation();

// activate snowflake animation if snow switch is enabled
snowSwitch.addEventListener("click", () => {
	// activate switch
	localStorage.setItem(
		"snowEnabled",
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
	for (let i = 0; i < 100; i++) {
		const size = Math.random() * 3 + 2; // Random size between 2 and 7
		const speed = Math.random() * 0.5 + 1; // Random speed between 1 and 3
		const x =
			Math.random() *
			(snowContainer ? snowContainer.clientWidth : window.innerWidth);
		const y = 0;
		const snowflake = new Snow(x, y, size, speed, "white", snowContainer);
		snowflakes.push(snowflake);
	}
}

function start() {
	if (snowflakes && snowflakes.length > 0)
		snowflakes.forEach((snowflake, i) => {
			setTimeout(() => {
				if (snowFlakeIsEnabled()) snowflake.start();
			}, 2000 * i);
		});
	else (populate(), start());
}

function stop() {
	snowflakes.forEach((snowflake, i) => {
		setTimeout(() => {
			if (!snowFlakeIsEnabled()) {
				snowflake.dispose();
				// console.log("disposing snowflake: ", i, " : ", snowflake);  // for debugging purpose
			}
		}, 500 * i);
	});
}

// HELPER FUNCTIONS
function snowFlakeIsEnabled() {
	if (localStorage.getItem("snowEnabled")) {
		if (localStorage.getItem("snowEnabled") === "true") return true;
		else return false;
	} else {
		return false;
	}
}

function lightFlameCursorAnimation() {
	const sw = snowSwitch;
	const BASE = "images/cursor/"; // relative to js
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
            width: 60px;
            height: 60px;
            background-image: url('${BASE_OFF}');
            background-position: center;
            background-size: cover;
            background-repeat: no-repeat;
            z-index: 9998;
            position: fixed;
            left: 0;
            bottom: 10px;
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
