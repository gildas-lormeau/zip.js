/* global Blob */

// Locks the entry options of `addFileSystemHandle` / `addFileSystemEntry`, which walk a directory
// handle and add one entry per file and per directory found. The options are documented for the
// call, not for the files it happens to contain, so the directories created along the way must
// carry them exactly like the files do, except for the dates the files get from their own handle.
// The tree is exported and read back, so the check is on the zip file itself rather than on the
// state of the filesystem entries.

import * as zip from "../zip-lib.js";

const FILE_CONTENT = "Lorem ipsum dolor sit amet, consectetuer adipiscing elit.";
const FILE_DATE = new Date("2010-11-12T13:14:16.000Z");
const OPTION_DATE = new Date("2020-01-02T03:04:06.000Z");
const COMMENT = "handle comment";
const DIRECTORY_NAMES = ["root/", "root/sub/"];
const FILE_NAMES = ["root/readme.txt", "root/sub/nested.txt"];

export { test };

async function test() {
	try {
		await testOptions({ comment: COMMENT, lastModDate: OPTION_DATE }, OPTION_DATE);
		await testOptions({ comment: COMMENT }, FILE_DATE);
		await testOptions({ comment: COMMENT, lastModDate: undefined }, FILE_DATE);
		await testOptions({ comment: COMMENT, lastModDate: null }, FILE_DATE);
		await testFilter();
		await testNamelessRoot();
		await testNamelessRootFailure();
	} finally {
		await zip.terminateWorkers();
	}
}

async function testFilter() {
	let zipFs = new zip.ZipFS();
	const visited = [];
	const added = await zipFs.addFileSystemHandle(createSourceHandle(), {
		comment: COMMENT,
		filter: (handle, path) => {
			visited.push(path + ":" + handle.kind);
			return handle.name != "sub";
		}
	});
	if (visited.join() != "root:directory,root/readme.txt:file,root/sub:directory") {
		throw new Error("unexpected visit " + visited.join());
	}
	const entries = await readEntries(await zipFs.exportUint8Array());
	if ([...entries.keys()].sort().join() != "root/,root/readme.txt") {
		throw new Error("unexpected entries " + [...entries.keys()].join());
	}
	if (added.length != 2 || added.some(entry => entry.options.filter !== undefined) || entries.get("root/readme.txt").comment != COMMENT) {
		throw new Error("filter leaked into the entry options");
	}
	zipFs = new zip.ZipFS();
	await zipFs.addFileSystemHandle(createSourceHandle(), { filter: async (handle, path) => handle.kind == "directory" || path == "root/sub/nested.txt" });
	if (!zipFs.find("root/sub/nested.txt") || zipFs.find("root/readme.txt")) {
		throw new Error("file filter failed");
	}
	zipFs = new zip.ZipFS();
	if ((await zipFs.addFileSystemHandle(createSourceHandle(), { filter: () => false })).length || zipFs.children.length) {
		throw new Error("root handle not filtered");
	}
	let caught;
	try {
		await zipFs.addFileSystemHandle(createSourceHandle(), { filter: "root" });
	} catch (error) {
		caught = error;
	}
	if (!caught || caught.message != zip.ERR_INVALID_FUNCTION_OPTION) {
		throw new Error("invalid filter accepted");
	}
}

// The root of the Origin Private File System has an empty name: its content is added to the parent.
async function testNamelessRoot() {
	for (const directoryName of ["", "backup"]) {
		const prefix = directoryName ? directoryName + "/" : "";
		const zipFs = new zip.ZipFS();
		const parent = directoryName ? zipFs.addDirectory(directoryName) : zipFs;
		const visited = [];
		const added = await parent.addFileSystemHandle(createSourceHandle(""), {
			comment: COMMENT,
			filter: (handle, path) => {
				visited.push(path + ":" + handle.kind);
				return true;
			}
		});
		if (visited.join() != ":directory,readme.txt:file,sub:directory,sub/nested.txt:file") {
			throw new Error("unexpected visit of a nameless root " + visited.join());
		}
		if (added.map(entry => entry.getFullname()).join() != ["readme.txt", "sub", "sub/nested.txt"].map(name => prefix + name).join()) {
			throw new Error("unexpected entries added from a nameless root");
		}
		const data = await zipFs.exportUint8Array();
		const names = [...(await readEntries(data)).keys()].sort();
		const expectedNames = [prefix, prefix + "readme.txt", prefix + "sub/", prefix + "sub/nested.txt"].filter(Boolean).sort();
		if (names.join() != expectedNames.join()) {
			throw new Error("expected the entries " + expectedNames.join() + ", got " + names.join());
		}
		const importedFs = new zip.ZipFS();
		await importedFs.importUint8Array(data);
		if (await importedFs.find(prefix + "sub/nested.txt").getText() != FILE_CONTENT) {
			throw new Error("unexpected content from a nameless root");
		}
	}
}

async function testNamelessRootFailure() {
	const zipFs = new zip.ZipFS();
	const existing = zipFs.addText("existing.txt", FILE_CONTENT);
	const message = "unreadable file";
	let caught;
	try {
		await zipFs.addFileSystemHandle(createSourceHandle("", {
			kind: "file",
			name: "unreadable.txt",
			async getFile() {
				throw new Error(message);
			}
		}));
	} catch (error) {
		caught = error;
	}
	if (!caught || caught.message != message || caught.entryName != "unreadable.txt") {
		throw new Error("expected the error of the unreadable file");
	}
	if (zipFs.children.length != 1 || zipFs.children[0] != existing || zipFs.find("readme.txt") || zipFs.find("sub/nested.txt")) {
		throw new Error("a failed call left entries");
	}
}

async function testOptions(options, expectedFileDate) {
	const zipFs = new zip.ZipFS();
	await zipFs.addFileSystemHandle(createSourceHandle(), options);
	const entries = await readEntries(await zipFs.exportUint8Array());
	assertNames(entries);
	for (const name of DIRECTORY_NAMES) {
		assertEntry(entries.get(name), options.lastModDate, name);
	}
	for (const name of FILE_NAMES) {
		assertEntry(entries.get(name), expectedFileDate, name);
	}
}

function assertNames(entries) {
	const names = [...entries.keys()].sort().join(",");
	const expectedNames = [...DIRECTORY_NAMES, ...FILE_NAMES].sort().join(",");
	if (names != expectedNames) {
		throw new Error("expected the entries " + expectedNames + ", got " + names);
	}
}

function assertEntry(entry, expectedDate, name) {
	if (entry.comment != COMMENT) {
		throw new Error("expected the comment \"" + COMMENT + "\" for " + name + ", got \"" + entry.comment + "\"");
	}
	if (expectedDate && entry.lastModDate.getTime() != expectedDate.getTime()) {
		throw new Error("expected the date " + expectedDate.toISOString() + " for " + name +
			", got " + entry.lastModDate.toISOString());
	}
}

async function readEntries(data) {
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(data));
	const entries = new Map();
	for (const entry of await zipReader.getEntries()) {
		entries.set(entry.filename, entry);
	}
	await zipReader.close();
	return entries;
}

// Mock of the read surface used by addFileSystemHandle: `kind`, `name`, `values()` and `getFile()`.
function createSourceHandle(rootName = "root", ...otherHandles) {
	return directoryHandle(rootName, [
		fileHandle("readme.txt"),
		directoryHandle("sub", [fileHandle("nested.txt")]),
		...otherHandles
	]);

	function directoryHandle(name, children) {
		return {
			kind: "directory",
			name,
			async *values() {
				for (const child of children) {
					yield child;
				}
			}
		};
	}

	function fileHandle(name) {
		return {
			kind: "file",
			name,
			async getFile() {
				const blob = new Blob([FILE_CONTENT]);
				return {
					name,
					size: blob.size,
					lastModified: FILE_DATE.getTime(),
					stream: () => blob.stream()
				};
			}
		};
	}
}
