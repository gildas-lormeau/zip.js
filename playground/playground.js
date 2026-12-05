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
const LOOP_NODE_NAMES = ["ForStatement", "WhileStatement", "DoStatement"];
const LOOP_GUARD = "__loopGuard();";
const LOCATION_PATTERN = /main\.js:(\d+)(?::(\d+))?/g;
const DRAFTS_KEY = "zip.js-playground-drafts";
const MAX_DRAFTS = 20;
const DRAFT_SAVE_DELAY = 300;

const examplesSelect = document.getElementById("examples");
const runButton = document.getElementById("run");
const resetButton = document.getElementById("reset");
const shareButton = document.getElementById("share");
const clearButton = document.getElementById("clear");
const statusElement = document.getElementById("status");
const frameContainer = document.getElementById("frame-container");
const consoleElement = document.getElementById("console");
const darkMode = matchMedia("(prefers-color-scheme: dark)");
const narrowScreen = matchMedia("(max-width: 800px)");
const theme = new Compartment();
const wrapping = new Compartment();
const editor = new EditorView({
	parent: document.getElementById("editor"),
	state: EditorState.create({
		extensions: [
			keymap.of([{ key: "Mod-Enter", run: () => run() || true }, indentWithTab]),
			basicSetup,
			javascript(),
			theme.of(getTheme()),
			wrapping.of(getWrapping()),
			EditorView.updateListener.of(update => {
				if (update.docChanged) {
					onCodeChange();
				}
			})
		]
	})
});
let frame, pendingCode, startupTimeout, loaded, runMapping, draftSaveTimeout, loadCount = 0;

darkMode.addEventListener("change", () => editor.dispatch({ effects: theme.reconfigure(getTheme()) }));
narrowScreen.addEventListener("change", () => editor.dispatch({ effects: wrapping.reconfigure(getWrapping()) }));
examplesSelect.append(Object.assign(new Option("Shared code", ""), { disabled: true, hidden: true }), ...EXAMPLES.map(({ id, title }) => new Option(title, id)));
examplesSelect.addEventListener("change", () => location.hash = EXAMPLE_PREFIX + examplesSelect.value);
runButton.addEventListener("click", run);
resetButton.addEventListener("click", reset);
shareButton.addEventListener("click", share);
clearButton.addEventListener("click", clearConsole);
addEventListener("hashchange", loadFromHash);
addEventListener("message", onSandboxMessage);
addEventListener("pagehide", saveDraft);
loadFromHash();

function getTheme() {
	return darkMode.matches ? oneDark : [];
}

function getWrapping() {
	return narrowScreen.matches ? EditorView.lineWrapping : [];
}

async function loadFromHash() {
	const hash = location.hash.slice(1);
	const loadId = ++loadCount;
	try {
		if (hash.startsWith(CODE_PREFIX)) {
			const code = await decode(hash.slice(CODE_PREFIX.length));
			if (loadId == loadCount) {
				const draft = load({ id: null, key: hash, code });
				stop();
				clearConsole();
				setStatus("");
				log("info", draft ?
					"Shared code loaded with your changes. Press Run to run it, or Reset to get the shared code back." :
					"Shared code loaded. Press Run to run it.");
			}
		} else {
			const id = hash.startsWith(EXAMPLE_PREFIX) ? hash.slice(EXAMPLE_PREFIX.length) : "";
			const example = EXAMPLES.find(example => example.id == id) || EXAMPLES[0];
			const response = await fetch("examples/" + example.id + ".js");
			if (!response.ok) {
				throw new Error("The example " + example.id + " cannot be loaded (HTTP " + response.status + ").");
			}
			const code = await response.text();
			if (loadId == loadCount) {
				const draft = load({ id: example.id, key: EXAMPLE_PREFIX + example.id, code });
				run();
				if (draft) {
					log("info", "Your changes are restored. Press Reset to get the original example back.");
				}
			}
		}
	} catch (error) {
		if (loadId == loadCount) {
			clearConsole();
			log("error", error.message);
		}
	}
}

function load(source) {
	saveDraft();
	const draft = getDrafts()[source.key];
	loaded = source;
	examplesSelect.value = source.id || "";
	setCode(draft && draft.code != source.code ? draft.code : source.code);
	return isEdited();
}

function run() {
	stop();
	clearConsole();
	setStatus("Running…");
	const { code, mapping } = addLoopGuards(editor.state);
	pendingCode = code;
	runMapping = mapping;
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

function reset() {
	if (loaded && isEdited() && confirm("Discard your changes?")) {
		setCode(loaded.code);
	}
}

function addLoopGuards(state) {
	const tree = ensureSyntaxTree(state, state.doc.length, 1000);
	const insertions = [];
	let complete = Boolean(tree);
	if (tree) {
		tree.iterate({
			enter: node => {
				if (node.type.isError) {
					complete = false;
				} else if (LOOP_NODE_NAMES.includes(node.name)) {
					const body = node.name == "DoStatement" ? node.node.firstChild.nextSibling : node.node.lastChild;
					if (body && body.name == "Block") {
						insertions.push({ from: body.from + 1, insert: LOOP_GUARD });
					} else if (body) {
						insertions.push({ from: body.from, insert: "{" + LOOP_GUARD }, { from: body.to, insert: "}" });
					}
				}
				return complete;
			}
		});
	}
	if (!complete || !insertions.length) {
		return { code: state.doc.toString() };
	}
	const changes = state.changes(insertions);
	const doc = changes.apply(state.doc);
	return { code: doc.toString(), mapping: { doc, changes: changes.invertedDesc } };
}

function getSandboxDocument() {
	const importMap = JSON.stringify({ imports: { "@zip.js/zip.js": ZIP_JS_URL } });
	return "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">" +
		"<style>body { font-family: system-ui, sans-serif; margin: 12px; }</style>" +
		"<script type=\"importmap\">" + importMap + "</script>" +
		"<script src=\"" + SANDBOX_URL + "\" crossorigin=\"anonymous\"></script></head><body></body></html>";
}

function onSandboxMessage(event) {
	const message = event.data;
	if (frame && event.source == frame.contentWindow && message && typeof message == "object") {
		if (message.type == "ready") {
			clearTimeout(startupTimeout);
			frame.contentWindow.postMessage({ type: "run", code: pendingCode }, "*");
		} else if (message.type == "console") {
			log(message.level, String(message.text), true);
		} else if (message.type == "clear") {
			clearConsole();
		} else if (message.type == "done") {
			setStatus("Done in " + Math.round(message.time) + " ms");
		} else if (message.type == "failed") {
			setStatus("Failed");
			log("error", String(message.error), true);
			const syntaxErrorLocation = message.locateSyntaxError && locateSyntaxError();
			if (syntaxErrorLocation) {
				log("error", syntaxErrorLocation);
			}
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
		return null;
	}
	const line = state.doc.lineAt(position);
	return "The first syntax error is at main.js:" + line.number + ":" + (position - line.from + 1);
}

function toEditorLocation(lineNumber, column, fromRun) {
	const doc = fromRun && runMapping ? runMapping.doc : editor.state.doc;
	if (lineNumber < 1 || lineNumber > doc.lines) {
		return null;
	}
	const line = doc.line(lineNumber);
	let position = Math.min(line.from + Math.max((column || 1) - 1, 0), line.to);
	if (fromRun && runMapping) {
		position = runMapping.changes.mapPos(position);
	}
	const editorDoc = editor.state.doc;
	if (position > editorDoc.length) {
		return null;
	}
	const editorLine = editorDoc.lineAt(position);
	return { position, lineNumber: editorLine.number, column: column ? position - editorLine.from + 1 : null };
}

function goTo(position) {
	editor.dispatch({ selection: { anchor: Math.min(position, editor.state.doc.length) }, scrollIntoView: true });
	editor.focus();
}

async function share() {
	const code = editor.state.doc.toString();
	const hash = isEdited() || !loaded.id ? CODE_PREFIX + await encode(code) : EXAMPLE_PREFIX + loaded.id;
	if (hash != location.hash.slice(1)) {
		saveDraft();
		loaded = { id: loaded.id && !isEdited() ? loaded.id : null, key: hash, code };
		examplesSelect.value = loaded.id || "";
		history.replaceState(null, "", "#" + hash);
		updateResetButton();
	}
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

function onCodeChange() {
	updateResetButton();
	clearTimeout(draftSaveTimeout);
	draftSaveTimeout = setTimeout(saveDraft, DRAFT_SAVE_DELAY);
}

function updateResetButton() {
	resetButton.disabled = !isEdited();
}

function saveDraft() {
	clearTimeout(draftSaveTimeout);
	if (loaded) {
		const drafts = getDrafts();
		if (isEdited()) {
			drafts[loaded.key] = { code: editor.state.doc.toString(), time: Date.now() };
		} else {
			delete drafts[loaded.key];
		}
		const keys = Object.keys(drafts).sort((key1, key2) => drafts[key2].time - drafts[key1].time);
		keys.slice(MAX_DRAFTS).forEach(key => delete drafts[key]);
		try {
			localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
		} catch {
			// ignored
		}
	}
}

function getDrafts() {
	try {
		const drafts = JSON.parse(localStorage.getItem(DRAFTS_KEY));
		return drafts && typeof drafts == "object" ? drafts : {};
	} catch {
		return {};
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

function log(level, text, fromRun) {
	const line = document.createElement("li");
	line.className = level;
	let index = 0;
	for (const match of text.matchAll(LOCATION_PATTERN)) {
		const location = toEditorLocation(Number(match[1]), match[2] && Number(match[2]), fromRun);
		line.append(text.slice(index, match.index));
		if (location) {
			const button = document.createElement("button");
			button.type = "button";
			button.className = "location";
			button.title = "Show in the editor";
			button.textContent = "main.js:" + location.lineNumber + (location.column ? ":" + location.column : "");
			button.addEventListener("click", () => goTo(location.position));
			line.append(button);
		} else {
			line.append(match[0]);
		}
		index = match.index + match[0].length;
	}
	line.append(text.slice(index));
	consoleElement.append(line);
	while (consoleElement.childElementCount > MAX_CONSOLE_LINES) {
		consoleElement.firstElementChild.remove();
	}
	consoleElement.scrollTop = consoleElement.scrollHeight;
}

function clearConsole() {
	consoleElement.replaceChildren();
}
