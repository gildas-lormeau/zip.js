(() => {
	const MAX_ITEMS = 100;
	const MAX_BYTES = 32;
	const MAX_DEPTH = 3;
	const MAX_STRING = 10000;
	const METHODS = ["log", "info", "warn", "error", "debug", "dir", "table", "trace"];
	const LEVELS = { warn: "warn", error: "error", trace: "error" };
	const SCRIPT_NAME = "main.js";
	const LOOP_TIME_LIMIT = 3000;
	const nativeConsole = {};
	let scriptURL, turnStart, turnPending;
	const turnChannel = new MessageChannel();
	turnChannel.port1.onmessage = () => turnPending = false;
	Object.defineProperty(globalThis, "__loopGuard", {
		value: () => {
			if (!turnPending) {
				turnPending = true;
				turnStart = performance.now();
				turnChannel.port2.postMessage(null);
			} else if (performance.now() - turnStart > LOOP_TIME_LIMIT) {
				throw new RangeError("Potential infinite loop: the page was blocked for more than " + LOOP_TIME_LIMIT / 1000 + " s, the loop was stopped.");
			}
		}
	});

	METHODS.forEach(method => {
		nativeConsole[method] = console[method].bind(console);
		console[method] = (...args) => {
			nativeConsole[method](...args);
			post({ type: "console", level: LEVELS[method] || "log", text: args.map(value => format(value)).join(" ") });
		};
	});
	const nativeClear = console.clear.bind(console);
	console.clear = () => {
		nativeClear();
		post({ type: "clear" });
	};
	addEventListener("error", event => {
		post({ type: "console", level: "error", text: event.error instanceof Error ? "Uncaught " + formatError(event.error, scriptURL && event.filename == scriptURL ? event.lineno : 0) : event.message || "Uncaught error" });
	});
	addEventListener("unhandledrejection", event => {
		post({ type: "console", level: "error", text: "Uncaught (in promise) " + formatError(event.reason) });
	});
	addEventListener("message", async event => {
		if (event.source == parent && event.data && event.data.type == "run" && !scriptURL) {
			scriptURL = URL.createObjectURL(new Blob([event.data.code], { type: "text/javascript" }));
			const start = performance.now();
			try {
				await import(scriptURL);
				post({ type: "done", time: performance.now() - start });
			} catch (error) {
				const locatable = error instanceof Error && error.name == "SyntaxError" && !getFrames(error).length;
				post({ type: "failed", time: performance.now() - start, error: "Uncaught " + formatError(error), locateSyntaxError: locatable });
			}
		}
	});
	post({ type: "ready" });

	function post(message) {
		parent.postMessage(message, "*");
	}

	function formatError(error, lineNumber) {
		if (error instanceof Error) {
			let text = error.name + ": " + hideScriptURL(String(error.message));
			const frames = getFrames(error);
			if (frames.length) {
				text += "\n" + frames.map(frame => "    " + frame).join("\n");
			} else if (lineNumber) {
				text += " (" + SCRIPT_NAME + ":" + lineNumber + ")";
			}
			if (error.cause !== undefined) {
				text += "\n  cause: " + format(error.cause);
			}
			return text;
		}
		return format(error);
	}

	function getFrames(error) {
		return scriptURL ? String(error.stack || "").split("\n").filter(line => line.includes(scriptURL + ":")).map(line => formatFrame(hideScriptURL(line.trim()))) : [];
	}

	function formatFrame(frame) {
		const separatorIndex = frame.indexOf("@");
		if (frame.startsWith("at ") || separatorIndex == -1) {
			return frame;
		}
		const name = frame.slice(0, separatorIndex);
		const location = frame.slice(separatorIndex + 1);
		return name && name != "module code" ? "at " + name + " (" + location + ")" : "at " + location;
	}

	function hideScriptURL(text) {
		return scriptURL ? text.split(scriptURL).join(SCRIPT_NAME) : text;
	}

	function format(value, depth = 0, seen = new Set()) {
		const type = typeof value;
		if (type == "string") {
			const text = value.length > MAX_STRING ? value.slice(0, MAX_STRING) + "… (" + value.length + " characters)" : value;
			return depth > 0 ? JSON.stringify(text) : text;
		}
		if (type == "bigint") {
			return value + "n";
		}
		if (type == "symbol") {
			return value.toString();
		}
		if (type == "function") {
			return /^class[\s{]/.test(Function.prototype.toString.call(value)) ? "[class " + (value.name || "(anonymous)") + "]" : "[Function " + (value.name || "(anonymous)") + "]";
		}
		if (value === null || type != "object") {
			return String(value);
		}
		if (seen.has(value)) {
			return "[Circular]";
		}
		if (value instanceof Error) {
			return formatError(value);
		}
		if (value instanceof Date) {
			return isNaN(value) ? "Invalid Date" : value.toISOString();
		}
		if (value instanceof RegExp || value instanceof URL) {
			return String(value);
		}
		if (value instanceof Promise) {
			return "Promise";
		}
		if (typeof File != "undefined" && value instanceof File) {
			return "File { name: " + JSON.stringify(value.name) + ", size: " + value.size + ", type: " + JSON.stringify(value.type) + " }";
		}
		if (value instanceof Blob) {
			return "Blob { size: " + value.size + ", type: " + JSON.stringify(value.type) + " }";
		}
		if (value instanceof ArrayBuffer) {
			return "ArrayBuffer(" + value.byteLength + ") " + formatBytes(new Uint8Array(value));
		}
		if (ArrayBuffer.isView(value) && !(value instanceof DataView)) {
			return value.constructor.name + "(" + value.length + ") " + formatBytes(value);
		}
		if (typeof Node != "undefined" && value instanceof Node) {
			return value.nodeType == Node.ELEMENT_NODE ? "<" + value.localName + ">" : "[" + value.nodeName + "]";
		}
		if (depth >= MAX_DEPTH) {
			return Array.isArray(value) ? "[Array]" : "[" + getName(value) + "]";
		}
		seen.add(value);
		let text;
		if (Array.isArray(value)) {
			text = "[" + formatItems(value, item => format(item, depth + 1, seen)) + "]";
		} else if (value instanceof Map) {
			text = "Map(" + value.size + ") {" + formatItems(Array.from(value), ([key, item]) => format(key, depth + 1, seen) + " => " + format(item, depth + 1, seen), true) + "}";
		} else if (value instanceof Set) {
			text = "Set(" + value.size + ") {" + formatItems(Array.from(value), item => format(item, depth + 1, seen), true) + "}";
		} else {
			const name = getName(value);
			const keys = Object.keys(value);
			const body = formatItems(keys, key => formatKey(key) + ": " + format(value[key], depth + 1, seen), true);
			text = (name == "Object" ? "" : name + " ") + "{" + body + "}";
		}
		seen.delete(value);
		return text;
	}

	function formatItems(items, formatItem, padded) {
		if (!items.length) {
			return "";
		}
		const shown = items.slice(0, MAX_ITEMS).map(formatItem);
		if (items.length > MAX_ITEMS) {
			shown.push("… " + (items.length - MAX_ITEMS) + " more");
		}
		const text = shown.join(", ");
		return padded ? " " + text + " " : text;
	}

	function formatBytes(bytes) {
		const shown = Array.from(bytes.subarray(0, MAX_BYTES), byte => byte.toString(16).padStart(2, "0"));
		return "[" + shown.join(" ") + (bytes.length > MAX_BYTES ? " … " + (bytes.length - MAX_BYTES) + " more" : "") + "]";
	}

	function formatKey(key) {
		return /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key);
	}

	function getName(value) {
		const prototype = Object.getPrototypeOf(value);
		if (prototype === null) {
			return "Object";
		}
		return (prototype.constructor && prototype.constructor.name) || "Object";
	}
})();
