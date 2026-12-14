/* global AbortController, AbortSignal, Blob */

import * as zip from "../zip-lib.js";

export { test };

async function test() {
	const source = new zip.ZipFS();
	source.addText("one", "first");
	source.addText("two", "second");
	try {
		const data = await source.exportUint8Array();
		await checkListing(data);
		await checkImport(data);
		await checkTraversal();
	} finally {
		await zip.terminateWorkers();
	}
}

async function checkListing(data) {
	const controller = new AbortController();
	const { signal } = controller;
	const reader = new zip.ZipReader(new zip.Uint8ArrayReader(data));
	let visited = 0;
	await expectAbort(reader.getEntries({
		signal,
		onprogress() {
			visited++;
			controller.abort(new Error("stop listing"));
		}
	}), signal);
	if (visited != 1) {
		throw new Error("listing continued after cancellation");
	}
	await expectAbort(new zip.ZipReader(new zip.Uint8ArrayReader(data), { signal }).getEntries(), signal);
	const iteratorController = new AbortController();
	const iterator = reader.getEntriesGenerator({ signal: iteratorController.signal });
	const { value } = await iterator.next();
	iteratorController.abort();
	await expectAbort(iterator.next(), iteratorController.signal);
	if (await value.getData(new zip.TextWriter()) != "first") {
		throw new Error("the listing signal affected a later read");
	}
}

async function checkImport(data) {
	const fs = new zip.ZipFS();
	const original = fs.addText("one", "original");
	const controller = new AbortController();
	const { signal } = controller;
	await expectAbort(fs.root.importUint8Array(data, {
		signal, duplicates: "keep-last",
		async filter(entry) {
			if (entry.filename == "two") {
				controller.abort(new Error("stop filtering"));
				return false;
			}
			return true;
		}
	}), signal);
	await expectAbort(fs.importUint8Array(data, { signal }), signal);
	if (fs.children.length != 1 || fs.find("one") !== original) {
		throw new Error("aborted import did not restore the filesystem");
	}
	const completed = new AbortController();
	let progress = 0;
	await fs.importUint8Array(data, { signal: completed.signal, onprogress: () => progress++ });
	completed.abort();
	if (await fs.find("one").getText() != "first" || progress != 2) {
		throw new Error("the import signal or progress callback affected a later read");
	}
}

async function checkTraversal() {
	const fs = new zip.ZipFS();
	const controller = new AbortController();
	const { signal } = controller;
	const handle = {
		kind: "directory", name: "folder",
		async *values() {
			yield {
				kind: "file", name: "file",
				getFile() {
					controller.abort(new Error("stop traversal"));
					return Object.assign(new Blob([]), { name: "file" });
				}
			};
			throw new Error("continued after cancellation");
		}
	};
	await expectAbort(fs.addFileSystemHandle(handle, { signal }), signal);
	const legacy = new AbortController();
	await expectAbort(fs.addFileSystemEntry({
		isDirectory: true, name: "legacy",
		createReader() {
			throw new Error("traversed an aborted directory");
		}
	}, {
		signal: legacy.signal,
		filter() {
			legacy.abort();
			return true;
		}
	}), legacy.signal);
	if (fs.children.length) {
		throw new Error("aborted traversal left a partial directory");
	}
}

async function expectAbort(operation, signal) {
	let rejected = false, error;
	try {
		await operation;
	} catch (caught) {
		rejected = true;
		error = caught;
	}
	if (!rejected) {
		throw new Error("expected cancellation");
	}
	if (!("reason" in AbortSignal.prototype ? error === signal.reason : error.name == "AbortError")) {
		throw error;
	}
	if (error.entryName !== undefined || error.cause !== undefined) {
		throw new Error("the abort reason was modified");
	}
}
