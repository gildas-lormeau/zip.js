/* global Blob */

import * as zip from "../zip-lib.js";

const PARENT_NAMES = ["..", "../file.txt", "folder/../file.txt", "folder/sub/..", "..\\file.txt", "folder\\..\\file.txt", "folder/..\\file.txt"];
const ABSOLUTE_NAMES = ["C:file.txt", "c:", "Z:/file.txt", "./C:file.txt", "\\file.txt", "\\\\server\\share"];
const NESTED_NAMES = ["folder/C:file.txt", "folder/\\file.txt", "folder/A:B test.txt"];
const NAMELESS_NAMES = ["", ".", "./", "./.", "/", "///"];
const SAFE_NAMES = ["a..b.txt", "..hidden", "trailing..", "...", "folder/.../file.txt", "file:name.txt", "1:file.txt", "folder\\file.txt", "folder/sub\\file.txt"];

export { test };

async function test() {
	zip.configure({ useWebWorkers: false });
	try {
		addRejectsUnsafeNames();
		addAndRenameRejectNamelessNames();
		renameRejectsUnsafeNames();
		moveRejectsAbsoluteNamesAtTheRoot();
		moveChecksDetachedNames();
		safeNamesStayAccepted();
		await nestedFileSystemNamesStayAccepted();
		await importsFollowFilenameValidation();
		await importsRejectFilesWithoutName();
	} finally {
		zip.resetConfiguration();
	}
}

function addRejectsUnsafeNames() {
	const fs = new zip.ZipFS();
	const folder = fs.addDirectory("existing");
	for (const name of PARENT_NAMES) {
		expectUnsafe(() => folder.addText(name, "content"), name);
		expectUnsafe(() => folder.addDirectory(name), name);
		expectUnsafe(() => fs.addUint8Array(name, new Uint8Array(1)), name);
	}
	for (const name of ABSOLUTE_NAMES) {
		expectUnsafe(() => fs.addText(name, "content"), name);
		expectUnsafe(() => fs.root.addDirectory(name), name);
	}
	if (folder.children.length || fs.children.length != 1) {
		throw new Error("a rejected name created entries");
	}
	ABSOLUTE_NAMES.concat(NESTED_NAMES).forEach((name, index) => folder.addDirectory("nested" + index).addText(name, "content"));
}

function addAndRenameRejectNamelessNames() {
	const fs = new zip.ZipFS();
	const folder = fs.addDirectory("existing");
	const entry = folder.addText("file.txt", "content");
	for (const name of NAMELESS_NAMES) {
		expectUnsafe(() => fs.addText(name, "content"), name);
		expectUnsafe(() => folder.addDirectory(name), name);
		expectUnsafe(() => entry.rename(name), name);
	}
	if (entry.name != "file.txt" || folder.children.length != 1 || fs.children.length != 1) {
		throw new Error("a rejected nameless entry changed the tree");
	}
}

function renameRejectsUnsafeNames() {
	const fs = new zip.ZipFS();
	const folder = fs.addDirectory("folder");
	const nested = folder.addText("file.txt", "content");
	const atRoot = fs.addText("root.txt", "content");
	for (const name of PARENT_NAMES) {
		expectUnsafe(() => nested.rename(name), name);
		expectUnsafe(() => atRoot.rename(name), name);
	}
	for (const name of ABSOLUTE_NAMES) {
		expectUnsafe(() => atRoot.rename(name), name);
	}
	if (nested.name != "file.txt" || atRoot.name != "root.txt" || fs.children.length != 2 || folder.children.length != 1) {
		throw new Error("a rejected rename changed the tree");
	}
	nested.rename("C:file.txt");
	atRoot.rename("sub/C:file.txt");
	if (fs.find("folder/C:file.txt") !== nested || fs.find("sub/C:file.txt") !== atRoot) {
		throw new Error("a nested name starting with a drive letter must be accepted");
	}
}

function moveRejectsAbsoluteNamesAtTheRoot() {
	const fs = new zip.ZipFS();
	const folder = fs.addDirectory("folder");
	const entry = folder.addText("C:file.txt", "content");
	expectUnsafe(() => fs.move(entry, fs.root), "C:file.txt");
	if (entry.parent !== folder) {
		throw new Error("a rejected move changed the tree");
	}
	fs.move(entry, fs.addDirectory("other"));
	if (fs.find("other/C:file.txt") !== entry) {
		throw new Error("moving a nested name between directories must work");
	}
}

function moveChecksDetachedNames() {
	const fs = new zip.ZipFS();
	const folder = fs.addDirectory("folder");
	const clone = fs.root.clone(true);
	for (const destination of [fs.root, folder]) {
		expectUnsafe(() => fs.move(clone, destination), clone.name);
	}
	clone.rename("./C:copy");
	expectUnsafe(() => fs.move(clone, fs.root), clone.name);
	if (clone.parent || fs.getById(clone.id) || fs.children.length != 1 || folder.children.length) {
		throw new Error("a rejected move attached a detached clone");
	}
	clone.rename("copy");
	fs.move(clone, folder);
	if (fs.find("folder/copy/folder") !== clone.children[0]) {
		throw new Error("a named root clone must be movable");
	}
}

function safeNamesStayAccepted() {
	const fs = new zip.ZipFS();
	for (const name of SAFE_NAMES) {
		if (fs.addText(name, "content").getFullname() != name) {
			throw new Error("the name " + name + " should be accepted as-is");
		}
	}
	const entry = fs.find("a..b.txt");
	entry.rename("renamed..txt");
	if (fs.find("renamed..txt") !== entry) {
		throw new Error("renaming to a name holding dots failed");
	}
}

async function nestedFileSystemNamesStayAccepted() {
	const fs = new zip.ZipFS();
	await fs.addFileSystemHandle({
		kind: "directory",
		name: "folder",
		async *values() {
			yield {
				kind: "file",
				name: "A:B test.txt",
				getFile() {
					return Object.assign(new Blob(["content"]), { name: "A:B test.txt" });
				}
			};
		}
	});
	if (!fs.find("folder/A:B test.txt")) {
		throw new Error("a file name holding a colon must be added from a directory");
	}
}

async function importsFollowFilenameValidation() {
	const writer = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	for (const name of ["dir/C:x", "dir/\\x", "dir/x:y.txt"]) {
		await writer.add(name, new zip.TextReader("content"));
	}
	const nestedData = await writer.close();
	const nestedFs = new zip.ZipFS();
	await nestedFs.importUint8Array(nestedData);
	if (nestedFs.find("dir").children.length != 3) {
		throw new Error("the default import must accept names the reader accepts");
	}
	const unsafeWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	for (const name of ["../outside.txt", "C:x", "\\x", "x/..", "dir/a\\..\\b"]) {
		await unsafeWriter.add(name, new zip.TextReader("content"));
	}
	const unsafeData = await unsafeWriter.close();
	const tolerantFs = new zip.ZipFS();
	await tolerantFs.importUint8Array(unsafeData, { filenameValidation: "tolerant" });
	if (!tolerantFs.find("../outside.txt") || !tolerantFs.find("C:x") || !tolerantFs.find("\\x") || !tolerantFs.find("dir/a\\..\\b")) {
		throw new Error("a tolerant import must keep accepting any name");
	}
	const target = tolerantFs.addDirectory("target");
	for (const entry of [tolerantFs.find("dir/a\\..\\b"), tolerantFs.find("..")]) {
		tolerantFs.move(entry, target);
		if (tolerantFs.find("target/" + entry.name) !== entry || tolerantFs.getById(entry.id) !== entry) {
			throw new Error("moving an entry must preserve a name accepted by tolerant import");
		}
	}
	let error;
	try {
		await new zip.ZipFS().importUint8Array(unsafeData);
	} catch (caught) {
		error = caught;
	}
	if (!error || error.message != zip.ERR_UNSAFE_FILENAME) {
		throw new Error("the default import must keep rejecting unsafe names");
	}
}

async function importsRejectFilesWithoutName() {
	for (const name of ["", ".", "./."]) {
		const writer = new zip.ZipWriter(new zip.Uint8ArrayWriter());
		await writer.add("file.txt", new zip.TextReader("content"));
		await writer.add(name, new zip.TextReader("content"));
		const data = await writer.close();
		const fs = new zip.ZipFS();
		let error;
		try {
			await fs.importUint8Array(data);
		} catch (caught) {
			error = caught;
		}
		expectUnsafe(() => {
			throw error;
		}, name);
		if (fs.children.length) {
			throw new Error("a rejected import changed the tree");
		}
		await fs.importUint8Array(data, { filter: ({ filename }) => filename != name });
		if (!fs.find("file.txt")) {
			throw new Error("an entry without name must be skipped by the filter");
		}
	}
}

function expectUnsafe(operation, name) {
	let error;
	try {
		operation();
	} catch (caught) {
		error = caught;
	}
	if (!error || error.message != zip.ERR_UNSAFE_FILENAME || error.filename !== name) {
		throw new Error("expected an unsafe filename error for " + JSON.stringify(name) + ", got " + (error && error.message));
	}
}
