import {
	EditorView,
	EditorState,
	Compartment,
	basicSetup,
	javascript,
	keymap,
	indentWithTab,
	oneDark,
	ensureSyntaxTree
} from "./lib/codemirror.min.js";

const EXAMPLES = [
	{ id: "hello-world", title: "Hello world" },
	{ id: "filesystem", title: "Hello world with the filesystem API" },
	{ id: "streams", title: "Hello world with streams" },
	{ id: "concurrent-entries", title: "Adding entries concurrently" },
	{ id: "read-zip-file", title: "Reading a zip file from your computer" },
	{ id: "password", title: "Encrypting with a password" },
	{ id: "progress", title: "Tracking progress" }
];
const ZIP_JS_URL = new URL("lib/index.min.js", import.meta.url).href;
const SANDBOX_URL = new URL("sandbox.js", import.meta.url).href;
const SANDBOX_PERMISSIONS = "allow-scripts allow-downloads allow-modals";
const SANDBOX_STARTUP_TIMEOUT = 10000;
const EXAMPLE_PREFIX = "example=";
const CODE_PREFIX = "code=";
const MAX_CONSOLE_LINES = 1000;

const examplesSelect = document.getElementById("examples");
const runButton = document.getElementById("run");
const shareButton = document.getElementById("share");
const clearButton = document.getElementById("clear");
const statusElement = document.getElementById("status");
const frameContainer = document.getElementById("frame-container");
const consoleElement = document.getElementById("console");
const darkMode = matchMedia("(prefers-color-scheme: dark)");
const theme = new Compartment();
const editor = new EditorView({
	parent: document.getElementById("editor"),
	state: EditorState.create({
		extensions: [
			keymap.of([{ key: "Mod-Enter", run: () => run() || true }, indentWithTab]),
			basicSetup,
			javascript(),
			theme.of(darkMode.matches ? oneDark : [])
		]
	})
});
let frame, pendingCode, startupTimeout, loaded, loadCount = 0;

darkMode.addEventListener("change", () => editor.dispatch({ effects: theme.reconfigure(darkMode.matches ? oneDark : []) }));
examplesSelect.append(Object.assign(new Option("Shared code", ""), { disabled: true, hidden: true }), ...EXAMPLES.map(({ id, title }) => new Option(title, id)));
examplesSelect.addEventListener("change", () => {
	if (isEdited() && !confirm("Discard your changes?")) {
		examplesSelect.value = loaded.id || "";
	} else {
		location.hash = EXAMPLE_PREFIX + examplesSelect.value;
	}
});
runButton.addEventListener("click", run);
shareButton.addEventListener("click", share);
clearButton.addEventListener("click", clearConsole);
addEventListener("hashchange", loadFromHash);
addEventListener("message", onSandboxMessage);
loadFromHash();

async function loadFromHash() {
	const hash = location.hash.slice(1);
	const loadId = ++loadCount;
	try {
		if (hash.startsWith(CODE_PREFIX)) {
			const code = await decode(hash.slice(CODE_PREFIX.length));
			if (loadId != loadCount) {
				return;
			}
			loaded = { id: null, code };
			examplesSelect.value = "";
			setCode(code);
			stop();
			clearConsole();
			log("info", "Shared code loaded. Press Run to run it.");
		} else {
			const id = hash.startsWith(EXAMPLE_PREFIX) ? hash.slice(EXAMPLE_PREFIX.length) : "";
			const example = EXAMPLES.find(example => example.id == id) || EXAMPLES[0];
			const response = await fetch("examples/" + example.id + ".js");
			if (!response.ok) {
				throw new Error("The example " + example.id + " cannot be loaded (HTTP " + response.status + ").");
			}
			const code = await response.text();
			if (loadId != loadCount) {
				return;
			}
			loaded = { id: example.id, code };
			examplesSelect.value = example.id;
			setCode(loaded.code);
			run();
		}
	} catch (error) {
		if (loadId == loadCount) {
			clearConsole();
			log("error", error.message);
		}
	}
}

function run() {
	stop();
	clearConsole();
	setStatus("Running…");
	pendingCode = editor.state.doc.toString();
	frame = document.createElement("iframe");
	frame.title = "Page of the running code";
	frame.setAttribute("sandbox", SANDBOX_PERMISSIONS);
	frame.srcdoc = getSandboxDocument();
	frameContainer.append(frame);
	startupTimeout = setTimeout(() => {
		setStatus("Failed");
		log("error", "The sandbox did not start.");
	}, SANDBOX_STARTUP_TIMEOUT);
}

function stop() {
	clearTimeout(startupTimeout);
	if (frame) {
		frame.remove();
		frame = null;
	}
}

function getSandboxDocument() {
	const importMap = JSON.stringify({ imports: { "@zip.js/zip.js": ZIP_JS_URL } });
	return "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">" +
		"<style>body { font-family: system-ui, sans-serif; margin: 12px; }</style>" +
		"<script type=\"importmap\">" + importMap + "</script>" +
		"<script src=\"" + SANDBOX_URL + "\"></script></head><body></body></html>";
}

function onSandboxMessage(event) {
	const message = event.data;
	if (frame && event.source == frame.contentWindow && message && typeof message == "object") {
		if (message.type == "ready") {
			clearTimeout(startupTimeout);
			frame.contentWindow.postMessage({ type: "run", code: pendingCode }, "*");
		} else if (message.type == "console") {
			log(message.level, String(message.text));
		} else if (message.type == "clear") {
			clearConsole();
		} else if (message.type == "done") {
			setStatus("Done in " + Math.round(message.time) + " ms");
		} else if (message.type == "failed") {
			setStatus("Failed");
			log("error", String(message.error) + (message.locateSyntaxError ? locateSyntaxError() : ""));
		}
	}
}

function locateSyntaxError() {
	const { state } = editor;
	const tree = ensureSyntaxTree(state, state.doc.length, 1000);
	let position = -1;
	if (tree) {
		tree.iterate({
			enter: node => {
				if (position == -1 && node.type.isError) {
					position = node.from;
				}
				return position == -1;
			}
		});
	}
	if (position == -1) {
		return "";
	}
	const line = state.doc.lineAt(position);
	editor.dispatch({ selection: { anchor: position }, scrollIntoView: true });
	return "\n    at main.js:" + line.number + ":" + (position - line.from + 1);
}

async function share() {
	const code = editor.state.doc.toString();
	const hash = isEdited() || !loaded.id ? CODE_PREFIX + await encode(code) : EXAMPLE_PREFIX + loaded.id;
	history.replaceState(null, "", "#" + hash);
	try {
		await navigator.clipboard.writeText(location.href);
		setStatus("Link copied");
	} catch {
		setStatus("Link in the address bar");
	}
}

async function encode(text) {
	const stream = new Blob([text]).stream().pipeThrough(new CompressionStream("deflate-raw"));
	const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
	let binary = "";
	for (let offset = 0; offset < bytes.length; offset += 32768) {
		binary += String.fromCharCode(...bytes.subarray(offset, offset + 32768));
	}
	return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function decode(text) {
	try {
		const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
		const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
		const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
		return await new Response(stream).text();
	} catch {
		throw new Error("The code in this link is damaged.");
	}
}

function isEdited() {
	return Boolean(loaded) && editor.state.doc.toString() != loaded.code;
}

function setCode(code) {
	editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: code } });
}

function setStatus(text) {
	statusElement.textContent = text;
}

function log(level, text) {
	const line = document.createElement("li");
	line.className = level;
	line.textContent = text;
	consoleElement.append(line);
	while (consoleElement.childElementCount > MAX_CONSOLE_LINES) {
		consoleElement.firstElementChild.remove();
	}
	consoleElement.scrollTop = consoleElement.scrollHeight;
}

function clearConsole() {
	consoleElement.replaceChildren();
}
