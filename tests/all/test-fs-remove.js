import * as zip from "../zip-lib.js";

const TEXT_CONTENT = "Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat.";

export { test };

async function test() {
	zip.configure({ chunkSize: 128, useWebWorkers: true });
	await staleEntriesAfterImport();
	await staleEntriesAfterRollback();
	rootIsNotRemoved();
	const fs = new zip.ZipFS();
	const directory = fs.addDirectory("dir");
	const subDirectory = directory.addDirectory("sub");
	const file = subDirectory.addText("f.txt", TEXT_CONTENT);
	const sibling = fs.addText("sibling.txt", TEXT_CONTENT);
	fs.remove(directory);
	// the removed directory and all its descendants must be unregistered and detached
	if (fs.getById(directory.id) || fs.getById(subDirectory.id) || fs.getById(file.id) ||
		fs.find("dir") || fs.find("dir/sub/f.txt") || directory.parent) {
		throw new Error();
	}
	// other entries must not be affected
	if (fs.getById(sibling.id) != sibling || fs.find("sibling.txt") != sibling) {
		throw new Error();
	}
	fs.remove(sibling);
	if (fs.getById(sibling.id) || fs.find("sibling.txt") || fs.children.length) {
		throw new Error();
	}
	const blob = await fs.exportBlob();
	const zipReader = new zip.ZipReader(new zip.BlobReader(blob));
	const entries = await zipReader.getEntries();
	await zipReader.close();
	await zip.terminateWorkers();
	if (entries.length) {
		throw new Error();
	}
}

async function staleEntriesAfterImport() {
	const fs = new zip.ZipFS();
	const oldRoot = fs.root;
	const oldDirectory = fs.addDirectory("old");
	oldDirectory.addText("child", TEXT_CONTENT);
	const source = new zip.ZipFS();
	source.addDirectory("new").addText("current", TEXT_CONTENT);
	await fs.importBlob(await source.exportBlob());
	const directory = fs.find("new");
	const file = fs.find("new/current");
	if (fs.getById(fs.root.id) !== fs.root || directory.isDescendantOf(oldRoot)) {
		throw new Error("the new root must replace the old root even when their ids match");
	}
	fs.remove(oldDirectory);
	if (fs.getById(directory.id) !== directory || fs.getById(file.id) !== file) {
		throw new Error("removing a stale subtree unregistered current entries");
	}
	assertInvalidMove(fs, oldDirectory, fs.root);
	assertInvalidMove(fs, file, oldDirectory);
	assertInvalidMove(fs, file, source.root);
	if (fs.find("new/current") !== file) {
		throw new Error("a rejected move detached the current file");
	}
	const clone = directory.clone(true);
	clone.rename("copy");
	fs.move(clone, fs.root);
	if (fs.find("copy/current") !== clone.children[0] || fs.getById(clone.children[0].id) !== clone.children[0]) {
		throw new Error("a detached clone must still be movable");
	}
}

function rootIsNotRemoved() {
	const fs = new zip.ZipFS();
	const file = fs.addText("file.txt", TEXT_CONTENT);
	fs.remove(fs.root);
	if (fs.getById(fs.root.id) !== fs.root || fs.getById(file.id) !== file || fs.find("file.txt") !== file) {
		throw new Error("removing the root must be ignored");
	}
}

async function staleEntriesAfterRollback() {
	const source = new zip.ZipFS();
	source.addText("first", TEXT_CONTENT);
	source.addText("second", TEXT_CONTENT);
	const fs = new zip.ZipFS();
	const target = fs.addDirectory("target");
	const failure = new Error("filter rejected");
	let stale;
	try {
		await target.importBlob(await source.exportBlob(), {
			filter(entry) {
				if (entry.filename == "second") {
					stale = target.getChildByName("first");
					throw failure;
				}
				return true;
			}
		});
	} catch (error) {
		if (error !== failure) {
			throw error;
		}
	}
	const current = target.addText("current", TEXT_CONTENT);
	fs.remove(stale);
	if (fs.getById(current.id) !== current) {
		throw new Error("removing a rolled-back entry cleared a reused id");
	}
	assertInvalidMove(fs, stale, target);
}

function assertInvalidMove(fs, entry, destination) {
	try {
		fs.move(entry, destination);
	} catch (error) {
		if (error.message == zip.ERR_INVALID_FS_ENTRY) {
			return;
		}
		throw error;
	}
	throw new Error("expected a stale or foreign entry to be rejected");
}
