// Audits what each build exports against what index.d.ts declares and what the build's own code can throw.
//
// One index.d.ts serves every entry point: package.json maps the same "./index.d.ts" to all of them, so a
// declaration is a promise made by twelve export paths at once, while the value behind it is exported by
// whichever module happens to re-export it. Nothing kept the two in agreement.
//
// ERR_ABORTED was the case that motivated this audit. It is defined in lib/core/options.js and thrown by
// throwIfAborted(), which ZipReader#getData and ZipWriter#add both call, yet only lib/core/zip-fs.js
// re-exported it. A core-build user therefore got an error whose constant the same package's types promised
// and the bundle did not provide, with nothing failing in between.
//
// The rule the audit enforces is the one that case violated: every error message a build can surface to its
// caller is an exported constant of that build. A caller identifies an error by comparing it against something
// the package provides, so a message reachable only by copying its text out of the source is not identifiable
// at all, whether it lost its export like ERR_ABORTED or never had a constant to begin with, as the four
// messages of the ZipFS move and add paths did.
//
// Reachability is read from the module graph rather than from a list, so a constant moving between modules
// re-decides which builds owe it with no list to update. The messages that are deliberately not public are in
// exports-decisions.js with the reason for each, and a reason that stops applying fails too.
//
// The reader and writer fragments, i.e. lib/zip-core-reader.js and lib/zip-core-writer.js, are exempt from
// that rule. They are halves meant to be composed, lib/zip-core-base.js re-exports both plus the io and
// options constants, and no build ships one without the other. Their exports are still required to be
// declared.
//
// The builds are compared against their own source entry point too. The lint job already fails on a dist/
// that does not match the sources, so this is not a staleness check: it catches a build in which an export
// present in the source did not survive bundling.
//
// The promise is checked from the other side as well: every value index.d.ts declares, i.e. a constant, a class
// or a function, is exported by at least one entry point. A declaration that nothing exports compiles in the
// caller's code and fails when it runs. It is what a removed or renamed export leaves behind, and what a type
// written as a value looks like, as `export class CompressionStreamLike` did before it became `export type`.
//
// The "./worker" entry point, i.e. lib/core/web-worker-base.js, registers its message listener as it is
// imported, so reading its exports that way needs a worker scope rather than this one. Its export statements
// are read from its source instead, and tests/types/test-codec-types.ts covers the type of the single function
// it exports.
//
// Run with: npm run test-api-exports

import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { EXEMPT_MODULES, INTERNAL_MESSAGES, LITERAL_MESSAGES } from "./exports-decisions.js";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));

// each row is one surface: the source entry point whose module graph decides what it owes, and the built
// files that must expose exactly what it exposes. A row with no build is an entry point package.json maps
// straight to its source.
const ENTRY_POINTS = [
	{ source: "lib/zip-wasm.js", builds: ["dist/zip.js", "dist/zip.min.js"] },
	{ source: "lib/zip-native.js", builds: ["dist/zip-native.js", "dist/zip-native.min.js"] },
	{ source: "lib/zip-legacy.js", builds: ["dist/zip-legacy.js", "dist/zip-legacy.min.js"] },
	{ source: "lib/zip-core.js", builds: ["dist/zip-core.js", "dist/zip-core.min.js"] },
	{ source: "lib/zip-fs-core.js", builds: ["dist/zip-fs-core.js", "dist/zip-fs-core.min.js"] },
	{ source: "lib/zip-fs-wasm.js", builds: ["dist/zip-fs.js", "dist/zip-fs.min.js", "index.js", "index.cjs", "index.min.js"] },
	{ source: "lib/zip-fs-native.js", builds: ["dist/zip-fs-native.js", "dist/zip-fs-native.min.js", "index-native.js", "index-native.cjs", "index-native.min.js"] },
	{ source: "lib/zip-core-external.js", builds: ["dist/zip-core-external.js", "dist/zip-core-external.min.js"] },
	{ source: "lib/zip-fs-external.js", builds: ["dist/zip-fs-external.js", "dist/zip-fs-external.min.js"] },
	{ source: "lib/zip-fs-core-external.js", builds: ["dist/zip-fs-core-external.js", "dist/zip-fs-core-external.min.js"] },
	{ source: "lib/zip-core-wasm.js", builds: [] },
	{ source: "lib/zip-core-native.js", builds: [] },
	{ source: "lib/zip-core-custom.js", builds: [] },
	{ source: "lib/zip-fs-core-wasm.js", builds: [] },
	{ source: "lib/zip-fs-core-native.js", builds: [] }
];
const FRAGMENTS = [
	"lib/zip-core-reader.js",
	"lib/zip-core-writer.js",
	"lib/zip-mime-types.js"
];
// the codec worker scripts, scanned for the messages they build and never read for exports: they have none,
// and importing one needs a worker scope
const WORKER_ENTRY_POINTS = [
	"lib/core/web-worker-wasm.js",
	"lib/core/web-worker-native.js"
];
const WORKER_API_ENTRY_POINT = "lib/core/web-worker-base.js";
const CONSTANT_NAME = /^(?:ERR|WARNING)_[A-Z0-9_]+$/;
// the first argument of an error, when it is written out rather than computed: a double-quoted literal, or a
// name. A message forwarded from elsewhere, e.g. new Error(error.message || ERROR_EVENT_TYPE), is not a message
// this library authors, so it is left alone
const ERROR_MESSAGE = /new (?:Error|DOMException)\(\s*("(?:[^"\\]|\\.)*"|[A-Za-z_$][\w$]*)/g;
// the reason of an ambiguity or of a warning, i.e. the string ZipReader#warnings deposits and
// ERR_AMBIGUOUS_ARCHIVE carries on its reason property. It is as public as a message and travels the same way,
// as text the caller compares, so it is read from the three helpers that produce it. "mismatched local file
// header (filename)" sat here as a literal, between three siblings that all had a constant
const WARNING_REASON = /(?:throwAmbiguousArchive|reportAmbiguity|addWarning)\(((?:"(?:[^"\\]|\\.)*"|[^)"])*)\)/g;
// a written-out argument of one of those calls, read without splitting on commas: three of the reasons hold a
// parenthesis and one of them could hold a comma too
const ARGUMENT = /"(?:[^"\\]|\\.)*"|[A-Za-z_$][\w$]*/g;

const failures = [];
const usedDecisions = new Set();
const declared = collectDeclarations();
const exportedNames = new Map();
for (const file of [...ENTRY_POINTS.flatMap(({ source, builds }) => [source, ...builds]), ...FRAGMENTS]) {
	exportedNames.set(file, await collectExports(file));
}
exportedNames.set(WORKER_API_ENTRY_POINT, collectExportStatements(WORKER_API_ENTRY_POINT));
const definitions = collectConstantDefinitions();
const publicConstants = new Set([...exportedNames.values()].flatMap(names => [...names]).filter(name => CONSTANT_NAME.test(name)));

checkDeclared();
checkReachableConstants();
checkBuiltMessages();
checkBuildsMatchTheirSource();
checkDeclarationsAreExported();
checkDecisionsStillApply();
summarize();

function collectDeclarations() {
	const source = readFileSync(ROOT + "index.d.ts", "utf8");
	return new Set([...source.matchAll(/^export (?:declare )?(?:const|class|function|let|var) ([A-Za-z_$][\w$]*)/gm)].map(([, name]) => name));
}

// the ESM builds are read by importing them, the UMD and CommonJS ones by running them as a CommonJS module,
// which is the shape their own preamble takes when neither define() nor an ESM loader is present
async function collectExports(file) {
	const names = new Set(Object.keys(await import(pathToFileURL(ROOT + file).href)));
	names.delete("default");
	// node puts "module.exports" on the namespace of a CommonJS module, next to the names it detected
	names.delete("module.exports");
	if (names.size) {
		return names;
	}
	const moduleExports = {};
	new Function("exports", "module", "define", "require", readFileSync(ROOT + file, "utf8"))(moduleExports, { exports: moduleExports }, undefined, undefined);
	return new Set(Object.keys(moduleExports));
}

function collectExportStatements(file) {
	const source = readFileSync(ROOT + file, "utf8");
	return new Set([...source.matchAll(/^export (?:async )?(?:function|class|const|let|var) ([A-Za-z_$][\w$]*)|^export \{([^}]*)\}/gm)]
		.flatMap(([, name, list]) => name ? [name] : list.split(",").map(item => item.trim().split(/\s+as\s+/).pop()).filter(Boolean)));
}

function collectConstantDefinitions() {
	const definitions = new Map();
	const sources = [...ENTRY_POINTS.map(({ source }) => source), ...FRAGMENTS, ...WORKER_ENTRY_POINTS];
	for (const file of new Set(sources.flatMap(source => [...moduleGraph(source)]))) {
		for (const [, name] of readFileSync(ROOT + file, "utf8").matchAll(/^const ((?:ERR|WARNING)_[A-Z0-9_]+) = /gm)) {
			definitions.set(name, file);
		}
	}
	return definitions;
}

function moduleGraph(entryPoint) {
	const visited = new Set();
	visit(entryPoint);
	return visited;

	function visit(file) {
		if (visited.has(file)) {
			return;
		}
		visited.add(file);
		const source = readFileSync(ROOT + file, "utf8");
		for (const [, specifier] of source.matchAll(/(?:^|[\s;}])(?:import|export)[\s\S]*?["']([^"']+)["']/gm)) {
			if (specifier.startsWith(".") && specifier.endsWith(".js")) {
				const resolved = resolve(dirname(ROOT + file), specifier).slice(ROOT.length).replaceAll("\\", "/");
				if (existsSync(ROOT + resolved)) {
					visit(resolved);
				}
			}
		}
	}
}

function checkDeclared() {
	exportedNames.forEach((names, file) => {
		names.forEach(name => {
			if (!declared.has(name)) {
				failures.push(`${file} exports ${name}, which index.d.ts does not declare`);
			}
		});
	});
}

function checkReachableConstants() {
	ENTRY_POINTS.forEach(({ source }) => {
		const graph = moduleGraph(source);
		const exported = exportedNames.get(source);
		publicConstants.forEach(name => {
			if (graph.has(definitions.get(name)) && !exported.has(name)) {
				failures.push(`${source} can throw ${name}, defined in ${definitions.get(name)}, and does not export it`);
			}
		});
	});
}

// every message a build can surface has to be identifiable by the caller, i.e. exported by that same build.
// A message written as a literal is never identifiable, whichever build carries it, so it fails wherever it is
// reached unless exports-decisions.js says why it stays internal.
//
// The worker scripts are scanned too, against the constants the library exports rather than against their own,
// which they do not have: a message a codec worker builds reaches the caller through the worker protocol, which
// forwards its text, so it has to be identifiable exactly as if the main thread had built it
function checkBuiltMessages() {
	ENTRY_POINTS.forEach(({ source }) => checkGraph(source, exportedNames.get(source)));
	WORKER_ENTRY_POINTS.forEach(source => checkGraph(source, publicConstants));

	function checkGraph(source, exported) {
		moduleGraph(source).forEach(file => {
			if (EXEMPT_MODULES[file]) {
				usedDecisions.add(file);
			} else {
				const literals = LITERAL_MESSAGES[file] || {};
				const contents = readFileSync(ROOT + file, "utf8");
				const messages = [...contents.matchAll(ERROR_MESSAGE)].map(([, message]) => message);
				for (const [, args] of contents.matchAll(WARNING_REASON)) {
					messages.push(...args.match(ARGUMENT) || []);
				}
				for (const message of messages) {
					if (message.startsWith("\"")) {
						const text = JSON.parse(message);
						if (literals[text] === undefined) {
							failures.push(`${source} builds the message ${message} in ${file}, which no constant exports`);
						} else {
							usedDecisions.add(`${file} ${text}`);
						}
					} else if (CONSTANT_NAME.test(message) && !exported.has(message)) {
						if (INTERNAL_MESSAGES[message] === undefined) {
							failures.push(`${source} builds ${message}, defined in ${definitions.get(message)}, and does not export it`);
						} else {
							usedDecisions.add(message);
						}
					}
				}
			}
		});
	}
}

function checkDecisionsStillApply() {
	Object.keys(INTERNAL_MESSAGES).forEach(name => {
		if (publicConstants.has(name)) {
			failures.push(`${name} is recorded as internal in exports-decisions.js and is exported`);
		} else if (!usedDecisions.has(name)) {
			failures.push(`${name} is recorded as internal in exports-decisions.js and no build makes it`);
		}
	});
	Object.keys(EXEMPT_MODULES).forEach(file => {
		if (!usedDecisions.has(file)) {
			failures.push(`${file} is recorded as exempt in exports-decisions.js and no build reaches it`);
		}
	});
	Object.entries(LITERAL_MESSAGES).forEach(([file, literals]) => Object.keys(literals).forEach(text => {
		if (!usedDecisions.has(`${file} ${text}`)) {
			failures.push(`${file} is recorded as building "${text}" in exports-decisions.js and does not`);
		}
	}));
}

function checkBuildsMatchTheirSource() {
	ENTRY_POINTS.forEach(({ source, builds }) => {
		const expected = exportedNames.get(source);
		builds.forEach(build => {
			const exported = exportedNames.get(build);
			[...expected].filter(name => !exported.has(name)).forEach(name =>
				failures.push(`${build} does not expose ${name}, which its source ${source} exports`));
			[...exported].filter(name => !expected.has(name)).forEach(name =>
				failures.push(`${build} exposes ${name}, which its source ${source} does not export`));
		});
	});
}

function checkDeclarationsAreExported() {
	const exported = new Set([...exportedNames.values()].flatMap(names => [...names]));
	declared.forEach(name => {
		if (!exported.has(name)) {
			failures.push(`index.d.ts declares ${name} and no entry point exports it`);
		}
	});
}

function summarize() {
	if (failures.length) {
		failures.forEach(failure => console.log(`FAIL ${failure}`));
		console.log(`\n${failures.length} problem(s) in what the builds export`);
		process.exit(1);
	}
	console.log(`${exportedNames.size} builds export only what index.d.ts declares, and every message they build is one of those exports`);
}
