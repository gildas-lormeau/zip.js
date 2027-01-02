// Checks the imports in progress at the same time on one filesystem. ZipFS#import*() replaces the whole tree,
// so the last call wins: an older one which ends later is rejected and must not touch the newer tree, whether
// it succeeds or fails. When all of them fail, the content from before the first one must come back.

import * as zip from "../zip-lib.js";

const PREVIOUS_NAME = "previous.txt";
const FAILURE = new Error("unreadable zip file");

export { test };

async function test() {
	zip.configure({ useWebWorkers: false });
	const first = await createZip(["first-1.txt", "first-2.txt"]);
	const second = await createZip(["second-1.txt", "second-2.txt"]);
	await theLastImportWins(first, second);
	await thePreviousContentComesBack(first, second);
	await anOlderImportCanReplaceAFailedOne(first);
	await aDirectoryImportDoesNotTouchANewTree(first, second);
	await aDirectoryImportIsUndoneInItsOwnTree(first);
	await addedHandlesAreUndoneInTheirOwnTree(first);
}

async function theLastImportWins(first, second) {
	for (const fails of [false, true]) {
		const fs = createFilesystem();
		const gate = createGate();
		const olderImport = captureError(fs.importZip(new GatedReader(first, gate, fails)));
		await fs.importUint8Array(second);
		gate.open();
		const error = await olderImport;
		if (!error || (fails ? error != FAILURE : error.message != zip.ERR_INVALID_FS_ENTRY)) {
			throw new Error("unexpected result of the older import: " + (error && error.message));
		}
		checkTree(fs, ["second-1.txt", "second-2.txt"]);
	}
}

async function thePreviousContentComesBack(first, second) {
	for (const order of [[0, 1, 2], [2, 1, 0], [1, 0, 2], [0, 2, 1]]) {
		const fs = createFilesystem();
		const { root } = fs;
		const gates = [createGate(), createGate(), createGate()];
		const imports = gates.map((gate, index) => captureError(fs.importZip(new GatedReader(index ? second : first, gate, true))));
		for (const index of order) {
			gates[index].open();
			if (await imports[index] != FAILURE) {
				throw new Error("expected the import to fail");
			}
		}
		if (fs.root != root) {
			throw new Error("the previous root was not restored when the imports fail in the order " + order);
		}
		checkTree(fs, [PREVIOUS_NAME]);
	}
}

async function anOlderImportCanReplaceAFailedOne(first) {
	const fs = createFilesystem();
	const gate = createGate();
	const olderImport = fs.importZip(new GatedReader(first, gate));
	if (!await captureError(fs.importUint8Array(new Uint8Array(100)))) {
		throw new Error("expected the newer import to fail");
	}
	gate.open();
	await olderImport;
	checkTree(fs, ["first-1.txt", "first-2.txt"]);
}

// The filter stops the import once it has added an entry, so the number of entries created matches the
// one of the new tree: resetting the counter of ids there used to give the same id to two entries.
async function aDirectoryImportDoesNotTouchANewTree(first, second) {
	const fs = new zip.ZipFS();
	const { directoryImport, gate } = await startDirectoryImport(fs, first);
	await fs.importUint8Array(second);
	gate.open();
	const error = await directoryImport;
	if (!error || error.message != zip.ERR_INVALID_FS_ENTRY) {
		throw new Error("expected the import into a replaced tree to be rejected, got " + (error && error.message));
	}
	fs.addText("added.txt", "");
	checkTree(fs, ["second-1.txt", "second-2.txt", "added.txt"]);
}

async function aDirectoryImportIsUndoneInItsOwnTree(first) {
	const fs = new zip.ZipFS();
	const { directoryImport, gate } = await startDirectoryImport(fs, first);
	const newerGate = createGate();
	const newerImport = captureError(fs.importZip(new GatedReader(first, newerGate, true)));
	gate.open();
	await directoryImport;
	newerGate.open();
	await newerImport;
	checkTree(fs, ["directory"]);
	fs.addText("added.txt", "");
	checkTree(fs, ["directory", "added.txt"]);
}

async function addedHandlesAreUndoneInTheirOwnTree(first) {
	const fs = createFilesystem();
	const reached = createGate();
	const gate = createGate();
	const addition = captureError(fs.addFileSystemHandle({
		kind: "directory",
		name: "added",
		async *values() {
			reached.open();
			await gate.promise;
			yield { kind: "directory", name: "child", async *values() { } };
		}
	}));
	await reached.promise;
	const newerGate = createGate();
	const newerImport = captureError(fs.importZip(new GatedReader(first, newerGate, true)));
	gate.open();
	const error = await addition;
	if (!error || error.message != zip.ERR_INVALID_FS_ENTRY) {
		throw new Error("expected the addition to a replaced tree to be rejected, got " + (error && error.message));
	}
	newerGate.open();
	await newerImport;
	checkTree(fs, [PREVIOUS_NAME]);
}

async function startDirectoryImport(fs, data) {
	const directory = fs.addDirectory("directory");
	const reached = createGate();
	const gate = createGate();
	let visited = 0;
	const directoryImport = captureError(directory.importUint8Array(data, {
		async filter() {
			visited++;
			if (visited == 2) {
				reached.open();
				await gate.promise;
			}
			return true;
		}
	}));
	await reached.promise;
	return { directoryImport, gate };
}

function createFilesystem() {
	const fs = new zip.ZipFS();
	fs.addText(PREVIOUS_NAME, "");
	return fs;
}

async function createZip(names) {
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	for (const name of names) {
		await zipWriter.add(name, new zip.TextReader(name));
	}
	return zipWriter.close();
}

function checkTree(fs, expectedNames) {
	const entries = fs.getChildren({ recursive: true });
	const names = entries.map(entry => entry.getFullname());
	if (names.join() != expectedNames.join()) {
		throw new Error("expected the entries " + expectedNames.join() + ", got " + names.join());
	}
	if (entries.some(entry => fs.getById(entry.id) !== entry || fs.find(entry.getFullname()) !== entry)) {
		throw new Error("an entry cannot be found from its id or its name");
	}
}

function createGate() {
	const gate = {};
	gate.promise = new Promise(resolve => gate.open = resolve);
	return gate;
}

async function captureError(promise) {
	try {
		await promise;
	} catch (error) {
		return error;
	}
}

class GatedReader extends zip.Uint8ArrayReader {

	constructor(data, gate, fails) {
		super(data);
		this.gate = gate;
		this.fails = fails;
	}

	async init() {
		await this.gate.promise;
		if (this.fails) {
			throw FAILURE;
		}
		await super.init();
	}
}
