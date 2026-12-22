// One clipped layer per host (a container element, or the page itself).
// Every snowflake lives inside its layer. The layer has no size while the host is measured, so the snow is never
// counted in the page size, and it is clipped, so the snow can never make the page bigger.
const layers = new Map();

function getLayer(host) {
	let info = layers.get(host);
	if (!info) {
		const layer = document.createElement("div");
		layer.className = "rainsnow-layer";
		Object.assign(layer.style, {
			position: "absolute",
			top: "0",
			left: "0",
			overflow: "hidden",
			pointerEvents: "none",
		});
		info = { host, layer, width: 0, height: 0 };
		layers.set(host, info);
		measureLayer(info);
		window.addEventListener("resize", () => measureLayer(info));
	}
	return info;
}

function measureLayer(info) {
	const { host, layer } = info;
	const isPage = host === document.body;

	if (!layer.parentNode) host.appendChild(layer);

	// a layer with no size take no room, so the host is measured without the snow in it.
	layer.style.width = "0";
	layer.style.height = "0";

	// the layer starts where its host starts (for the page, that can be a few pixels in the corner,
	// e.g. the body margin), so take that gap off the size.

	const origin = layer.getBoundingClientRect();
	let width, height, offX, offY;
	if (isPage) {
		width = Math.max(
			document.body.scrollWidth,
			document.documentElement.scrollWidth,
		);
		height = Math.max(
			document.body.scrollHeight,
			document.documentElement.scrollHeight,
		);
		offX = origin.left + window.scrollX;
		offY = origin.top + window.scrollY;
	} else {
		const box = host.getBoundingClientRect();
		width = host.scrollWidth;
		height = host.scrollHeight;
		offX = origin.left - box.left - host.clientLeft + host.scrollLeft;
		offY = origin.top - box.top - host.clientTop + host.scrollTop;
	}

	info.width = Math.max(0, Math.floor(width - offX));
	info.height = Math.max(0, Math.floor(height - offY));
	layer.style.width = `${info.width}px`;
	layer.style.height = `${info.height}px`;
}

export class Snow {
	constructor(
		x,
		y,
		size = 5,
		speed = 1,
		color = "white",
		container = null,
		{ minSize = null, maxSize = null, randomizeSize = true } = {},
	) {
		// Initialize snow properties
		this.x = x;
		this.y = y;
		this.size = size;
		this.initialSize = size;
		this.sizeRange = { minSize, maxSize };
		this.randomizeSize = randomizeSize;
		this.speed = speed;
		this.color = color;
		this.container = container;
		this.layerInfo = getLayer(container instanceof HTMLElement ? container : document.body);

		this.containerProperty = this.getContainerProperty();
		this.containerWidth = this.containerProperty.containerWidth;
		this.containerHeight = this.containerProperty.containerHeight;

		this.containerResized = false;

		window.addEventListener("resize", () => {
			this.containerResized = true;
		});

		this.snowElement = document.createElement("div");
		this.interval = null;
	}

	update() {
		// check for container resize and resize to new width and height if resized
		if (this.containerResized) {
			this.setContainerProperty();
			// console.log(
			// 	"New Width: ",
			// 	this.containerProperty.containerWidth,
			// 	"New height: ",
			// 	this.containerProperty.containerHeight,
			// ); // for debugging purpose

			this.containerResized = false;
		}

		// Update snow position
		this.y += this.speed;
		if (this.y > this.containerHeight) {
			this.reset();
		}

		if (this.x >= this.containerWidth) {
			// note: The +10 is to prevent horizontal scroll when resized
			this.reset();
		}

		this.draw();
	}

	start() {
		if (this.interval) {
			// clear previous interval
			clearInterval(this.interval);
		}

		// Start the snow animation
		this.interval = setInterval(() => {
			this.update();
		}, 1000 / 60); // 60 FPS
	}

	draw() {
		// Draw snow on the window
		this.snowElement.style.position = "absolute";
		this.snowElement.style.left =
			this.x > 30 ? `${this.x - 30}px` : `${this.x}px`; // -20 for preventing overflow
		this.snowElement.style.top = `${this.y - 20}px`; // -20 for preventing overflow
		this.snowElement.style.width = `${this.size}px`;
		this.snowElement.style.height = `${this.size}px`;
		this.snowElement.style.backgroundColor = `${this.color}`;
		this.snowElement.style.borderRadius = "50%";

		const { host, layer } = this.layerInfo;
		if (!layer.parentNode) host.appendChild(layer);
		if (!layer.contains(this.snowElement)) layer.appendChild(this.snowElement);
	}

	dispose = () => {
		// Clean up the snow element and stop the animation
		clearInterval(this.interval);
		if (this.snowElement && this.snowElement.parentNode) {
			this.snowElement.parentNode.removeChild(this.snowElement);
		}

		const { layer } = this.layerInfo;
		if (!layer.firstChild && layer.parentNode) layer.remove();

		this.reset();
		// console.log("Disposed: ", this.snowElement); // for debugging purpose
	};

	reset = () => {
		this.y = 0; // Reset to top
		this.x = Math.random() * this.containerWidth; // Randomize x position

		if (this.randomizeSize) {
			// change snow size based on the set size range
			if (this.sizeRange.maxSize && this.sizeRange.minSize) {
				this.size =
					Math.random() *
						(this.sizeRange.maxSize - this.sizeRange.minSize) +
					this.sizeRange.minSize; // get random size within the set size range
			} else if (!this.sizeRange.maxSize && this.sizeRange.minSize) {
				// use initial size as the max size.
				this.size =
					Math.random() * this.initialSize + this.sizeRange.minSize;
			} else if (this.sizeRange.maxSize && !this.sizeRange.minSize) {
				// defaulting minimum size to 0
				this.size = Math.random() * this.sizeRange.maxSize;
			} else {
				// size remains constant
				// pass
			}
		}
	};

	// DOM METHODS
	destroyAndRebase() {
		this.snowElement.addEventListener("click", () => {
			this.reset();
		});
	}

	// get container height and width
	getContainerProperty = () => {
		this.containerProperty = this.setContainerProperty();
		return this.containerProperty;
	};

	// get and set container property
	setContainerProperty = () => {
		this.containerWidth = this.layerInfo.width;
		this.containerHeight = this.layerInfo.height;

		this.containerProperty = {
			containerHeight: this.containerHeight,
			containerWidth: this.containerWidth,
		};

		return this.containerProperty;
	};
}
