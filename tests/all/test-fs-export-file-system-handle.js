/* global WritableStream, TextEncoder, TextDecoder */

// Exercises FS#exportFileSystemHandle against an in-memory mock of the File System Access / OPFS
// write surface (no headless runtime exposes OPFS). It builds a small tree, exports it, and checks
// the mock received the exact directory structure and bytes. Both the sequential and concurrent
// strategies are covered.

import * as zip from "../zip-lib.js";

const TEXT_ENCODER = new TextEncoder();
const COMPRESSIBLE_CONTENT = "Lorem ipsum dolor sit amet, consectetuer adipiscing elit.".repeat(200);

export { test };

async function test() {
	await exportTree(false);
	await exportTree(true);
	await exportFilteredTree(false);
	await exportFilteredTree(true);
	await exportImportedTree(false);
	await exportImportedTree(true);
	await exportPassThroughTree({ passThrough: true });
	await exportPassThroughTree({ readerOptions: { passThrough: true } });
	await exportTreeIgnoringPreventClose({ preventClose: true });
	await exportTreeIgnoringPreventClose({ readerOptions: { preventClose: true } });
	await exportTreeIgnoringPreventClose({ preventClose: true, concurrent: true });
	await refusesCompressedPassThrough({ passThrough: "compressed" });
	await refusesCompressedPassThrough({ readerOptions: { passThrough: "compressed" } });
	try {
		await checkExtractionLimit();
		await checkQueuedFailure();
	} finally {
		await zip.terminateWorkers();
		zip.resetConfiguration();
	}
}

async function checkExtractionLimit() {
	const source = new zip.ZipFS();
	for (let index = 0; index < 8; index++) {
		source.addText("folder" + (index % 4) + "/nested/" + index + ".txt", COMPRESSIBLE_CONTENT);
	}
	const fs = new zip.ZipFS();
	await fs.importBlob(await source.exportBlob());
	for (const [concurrent, maxWorkers] of [[false, 2], [true, 1], [true, 2]]) {
		zip.configure({ maxWorkers });
		let active = 0, peak = 0, completed = 0;
		const target = {
			async getDirectoryHandle() {
				return target;
			},
			async getFileHandle() {
				peak = Math.max(peak, ++active);
				return {
					async createWritable() {
						return new WritableStream({
							close() {
								active--;
								completed++;
							}
						});
					}
				};
			}
		};
		await fs.exportFileSystemHandle(target, { concurrent });
		const limit = concurrent ? maxWorkers : 1;
		if (peak != limit || active || completed != 8) {
			throw new Error("expected " + limit + " open files at peak, got " + peak + ", completed " + completed);
		}
		if (fs.getChildren({ recursive: true }).some(entry => entry.reader && entry.reader.data)) {
			throw new Error("extraction retained a temporary blob");
		}
	}
}

async function checkQueuedFailure() {
	zip.configure({ maxWorkers: 1 });
	const fs = new zip.ZipFS();
	fs.addText("first.txt", "first");
	fs.addText("queued.txt", "queued");
	fs.addText("sub/nested.txt", "nested");
	const failure = new Error("failed to open file");
	const opened = [];
	const target = {
		async getDirectoryHandle() {
			return target;
		},
		async getFileHandle(name) {
			opened.push(name);
			throw failure;
		}
	};
	let error;
	try {
		await fs.exportFileSystemHandle(target, { concurrent: true });
	} catch (caught) {
		error = caught;
	}
	if (error !== failure || opened.join() != "first.txt" || error.entryErrors) {
		throw new Error("queued files were opened or masked the original failure");
	}
}

// For this method the top level IS the reader options, so both spellings name the same option and both have
// to refuse the one value the filesystem layer cannot honour: it writes the extracted content of each entry
// into a file handle, and there is nothing on that side to hold bytes that are still deflated
async function refusesCompressedPassThrough(options) {
	const fs = new zip.ZipFS();
	fs.addText("readme.txt", COMPRESSIBLE_CONTENT);
	const target = createMockWriteDirectory();
	let thrownError;
	try {
		await fs.exportFileSystemHandle(target.handle, options);
	} catch (error) {
		thrownError = error;
	}
	if (!thrownError || thrownError.message != zip.ERR_UNSUPPORTED_PASS_THROUGH_VALUE) {
		throw new Error("expected " + JSON.stringify(options) + " to be refused, got " +
			(thrownError ? thrownError.message : "no error"));
	}
}

async function exportTree(concurrent) {
	const fs = new zip.ZipFS();
	fs.addText("readme.txt", "hello world");
	const subDirectory = fs.addDirectory("sub");
	subDirectory.addText("nested.txt", "nested content");
	subDirectory.addDirectory("empty");
	fs.addUint8Array("data.bin", new Uint8Array([1, 2, 3, 4, 5]));

	const target = createMockWriteDirectory();
	const progress = createProgressWatcher("concurrent=" + concurrent);
	const returned = await fs.exportFileSystemHandle(target.handle, Object.assign({ concurrent }, progress.options));
	if (returned !== target.handle) {
		throw new Error("exportFileSystemHandle did not return the target handle");
	}
	progress.assertCompleted(30);

	const files = flatten(target.root);
	assertText(files["readme.txt"], "hello world", "concurrent=" + concurrent);
	assertText(files["sub/nested.txt"], "nested content", "concurrent=" + concurrent);
	if (!bytesEqual(files["data.bin"], new Uint8Array([1, 2, 3, 4, 5]))) {
		throw new Error("data.bin mismatch (concurrent=" + concurrent + ")");
	}
	if (!dirExists(target.root, ["sub", "empty"])) {
		throw new Error("empty directory not created (concurrent=" + concurrent + ")");
	}
}

async function exportFilteredTree(concurrent) {
	const fs = new zip.ZipFS();
	fs.addText("readme.txt", "hello world");
	const subDirectory = fs.addDirectory("sub");
	subDirectory.addText("nested.txt", "nested content");
	subDirectory.addDirectory("empty");
	fs.addUint8Array("data.bin", new Uint8Array([1, 2, 3, 4, 5]));

	const label = "filter concurrent=" + concurrent;
	const visited = [];
	const target = createMockWriteDirectory();
	const progress = createProgressWatcher(label);
	await fs.exportFileSystemHandle(target.handle, Object.assign({
		concurrent,
		filter: entry => {
			visited.push(entry.getFullname());
			return entry.name != "sub" && entry.name != "data.bin";
		}
	}, progress.options));
	progress.assertCompleted(11);
	if (visited.sort().join() != "data.bin,readme.txt,sub") {
		throw new Error("unexpected visit " + visited.join() + " (" + label + ")");
	}
	const files = flatten(target.root);
	assertText(files["readme.txt"], "hello world", label);
	if (Object.keys(files).length != 1 || target.root.entries.has("sub") || target.root.entries.has("data.bin")) {
		throw new Error("filtered entries written (" + label + ")");
	}
	if (fs.getChildren({ recursive: true }).length != 5) {
		throw new Error("tree changed (" + label + ")");
	}
	let caught;
	try {
		await fs.exportFileSystemHandle(createMockWriteDirectory().handle, { filter: 1 });
	} catch (error) {
		caught = error;
	}
	if (!caught || caught.message != zip.ERR_INVALID_FUNCTION_OPTION) {
		throw new Error("invalid filter accepted (" + label + ")");
	}
}

async function exportImportedTree(concurrent) {
	const source = new zip.ZipFS();
	source.addText("compressible.txt", COMPRESSIBLE_CONTENT);
	source.addUint8Array("stored.bin", new Uint8Array([1, 2, 3, 4, 5]), { level: 0 });
	const blob = await source.exportBlob({ level: 9 });
	if (blob.size >= COMPRESSIBLE_CONTENT.length) {
		throw new Error("test archive is not compressed (concurrent=" + concurrent + ")");
	}
	const fs = new zip.ZipFS();
	await fs.importBlob(blob);

	const target = createMockWriteDirectory();
	const progress = createProgressWatcher("concurrent=" + concurrent);
	await fs.exportFileSystemHandle(target.handle, Object.assign({ concurrent }, progress.options));
	progress.assertCompleted(COMPRESSIBLE_CONTENT.length + 5);

	const files = flatten(target.root);
	assertText(files["compressible.txt"], COMPRESSIBLE_CONTENT, "concurrent=" + concurrent);
	if (!bytesEqual(files["stored.bin"], new Uint8Array([1, 2, 3, 4, 5]))) {
		throw new Error("stored.bin mismatch (concurrent=" + concurrent + ")");
	}
}

async function exportPassThroughTree(options) {
	const source = new zip.ZipFS();
	source.addText("compressible.txt", COMPRESSIBLE_CONTENT);
	const blob = await source.exportBlob({ level: 9 });
	const fs = new zip.ZipFS();
	await fs.importBlob(blob);
	const { compressedSize } = fs.getChildByName("compressible.txt").data;

	const target = createMockWriteDirectory();
	const progress = createProgressWatcher(JSON.stringify(options));
	await fs.exportFileSystemHandle(target.handle, Object.assign({}, progress.options, options));
	progress.assertCompleted(compressedSize);

	const files = flatten(target.root);
	if (files["compressible.txt"].length != compressedSize) {
		throw new Error("passThrough did not write the raw compressed data with " + JSON.stringify(options));
	}
}

async function exportTreeIgnoringPreventClose(options) {
	const fs = new zip.ZipFS();
	fs.addText("readme.txt", "hello world");
	fs.addDirectory("sub").addText("nested.txt", "nested content");

	const label = JSON.stringify(options);
	const target = createMockWriteDirectory();
	const progress = createProgressWatcher(label);
	await fs.exportFileSystemHandle(target.handle, Object.assign({}, progress.options, options));
	progress.assertCompleted(25);

	const files = flatten(target.root);
	assertText(files["readme.txt"], "hello world", label);
	assertText(files["sub/nested.txt"], "nested content", label);
}

function createProgressWatcher(label) {
	const starts = [];
	const ends = [];
	const totalSizes = new Set();
	let previousProgress = 0;
	let lastProgress = 0;
	let progressCount = 0;
	return {
		options: {
			onstart: total => starts.push(total),
			onprogress: (progress, totalSize) => {
				if (!starts.length) {
					throw new Error("progress reported before onstart (" + label + ")");
				}
				if (progress < previousProgress || progress > totalSize) {
					throw new Error("inconsistent progress " + progress + "/" + totalSize + " (" + label + ")");
				}
				previousProgress = progress;
				lastProgress = progress;
				totalSizes.add(totalSize);
				progressCount++;
			},
			onend: computedSize => ends.push(computedSize)
		},
		assertCompleted(expectedTotalSize) {
			if (!progressCount) {
				throw new Error("no progress reported (" + label + ")");
			}
			if (totalSizes.size != 1 || !totalSizes.has(expectedTotalSize) || lastProgress != expectedTotalSize) {
				throw new Error("progress stopped at " + lastProgress + " of " + [...totalSizes] +
					", expected " + expectedTotalSize + " (" + label + ")");
			}
			assertSingleEvent(starts, "onstart", expectedTotalSize, label);
			assertSingleEvent(ends, "onend", expectedTotalSize, label);
		}
	};
}

function assertSingleEvent(sizes, name, expectedTotalSize, label) {
	if (sizes.length != 1 || sizes[0] != expectedTotalSize) {
		throw new Error("expected one " + name + " with " + expectedTotalSize + ", got [" + sizes + "] (" + label + ")");
	}
}

function assertText(bytes, expected, label) {
	const text = bytes ? new TextDecoder().decode(bytes) : undefined;
	if (text != expected) {
		throw new Error("expected \"" + expected + "\" got \"" + text + "\" (" + label + ")");
	}
	// ensure the entry compressed/decompressed round-trips, not just that some bytes were written
	if (!bytesEqual(bytes, TEXT_ENCODER.encode(expected))) {
		throw new Error("byte mismatch for \"" + expected + "\"");
	}
}

// Mock of the write surface used by exportFileSystemHandle: getDirectoryHandle / getFileHandle /
// createWritable. Directory nodes have `entries`; file nodes have `bytes`.
function createMockWriteDirectory() {
	const root = { entries: new Map() };
	function makeHandle(node) {
		return {
			async getDirectoryHandle(name, { create } = {}) {
				let child = node.entries.get(name);
				if (!child) {
					if (!create) {
						throw new Error("NotFoundError");
					}
					child = { entries: new Map() };
					node.entries.set(name, child);
				}
				return makeHandle(child);
			},
			async getFileHandle(name, { create } = {}) {
				let child = node.entries.get(name);
				if (!child) {
					if (!create) {
						throw new Error("NotFoundError");
					}
					child = { bytes: new Uint8Array(0) };
					node.entries.set(name, child);
				}
				return {
					async createWritable() {
						const chunks = [];
						return new WritableStream({
							write(chunk) {
								chunks.push(new Uint8Array(chunk));
							},
							close() {
								child.bytes = concatChunks(chunks);
							}
						});
					}
				};
			}
		};
	}
	return { handle: makeHandle(root), root };
}

function flatten(node, prefix = "", out = {}) {
	for (const [name, child] of node.entries) {
		if (child.entries) {
			flatten(child, prefix + name + "/", out);
		} else {
			out[prefix + name] = child.bytes;
		}
	}
	return out;
}

function dirExists(node, path) {
	let current = node;
	for (const name of path) {
		current = current.entries && current.entries.get(name);
		if (!current || !current.entries) {
			return false;
		}
	}
	return true;
}

function concatChunks(chunks) {
	let length = 0;
	for (const chunk of chunks) {
		length += chunk.length;
	}
	const result = new Uint8Array(length);
	let offset = 0;
	for (const chunk of chunks) {
		result.set(chunk, offset);
		offset += chunk.length;
	}
	return result;
}

function bytesEqual(a, b) {
	if (!a || !b || a.length != b.length) {
		return false;
	}
	for (let index = 0; index < a.length; index++) {
		if (a[index] != b[index]) {
			return false;
		}
	}
	return true;
}
