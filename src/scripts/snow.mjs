export class Snow {
	constructor(x, y, size = 5, speed = 1, color = "white", container = null) {
		// Initialize snow properties
		this.x = x;
		this.y = y;
		this.size = size;
		this.speed = speed;
		this.color = color;
		this.container = container;

		this.containerWidth =
			this.container && this.container instanceof HTMLElement
				? this.container.clientWidth
				: window.innerWidth;
		this.containerHeight =
			this.container && this.container instanceof HTMLElement
				? this.container.clientHeight
				: window.innerHeight;

		this.snowElement = document.createElement("div");
		this.interval = null;
	}

	update() {
		// Update snow position
		this.y += this.speed;
		if (this.y > this.containerHeight) {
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
		this.snowElement.style.left = `${this.x - 20}px`; // -20 for preventing overflow
		this.snowElement.style.top = `${this.y - 20}px`; // -20 for preventing overflow
		this.snowElement.style.width = `${this.size}px`;
		this.snowElement.style.height = `${this.size}px`;
		this.snowElement.style.backgroundColor = `${this.color}`;
		this.snowElement.style.borderRadius = "50%";

		if (this.container && this.container instanceof HTMLElement) {
			if (!this.container.contains(this.snowElement)) {
				this.container.appendChild(this.snowElement);
			}
		} else {
			if (!document.body.contains(this.snowElement)) {
				document.body.appendChild(this.snowElement);
			}
		}
	}

	dispose = () => {
		// Clean up the snow element and stop the animation
		clearInterval(this.interval);
		if (this.snowElement && this.snowElement.parentNode) {
			this.snowElement.parentNode.removeChild(this.snowElement);
		}
		this.reset();
		// console.log("Disposed: ", this.snowElement); // for debugging purpose
	};

	reset = () => {
		this.y = 0; // Reset to top
		this.x = Math.random() * this.containerWidth; // Randomize x position
	};

	// DOM METHODS
	destroyAndRebase() {
		this.snowElement.addEventListener("click", () => {
			this.reset();
		});
	}
}
