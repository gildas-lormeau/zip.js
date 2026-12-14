import * as zip from "../zip-lib.js";

const ENTRY_COUNT = 3000;

export { test };

async function test() {
	zip.configure({ useWebWorkers: false });
	try {
		await largeFlatImport();
		renameKeepsLookupsAndOrder();
		moveAndRemoveUpdateLookups();
		directChangesStayVisible();
		deepCloneLookups();
		await rollbackRestoresLookups();
	} finally {
		zip.resetConfiguration();
	}
}

async function largeFlatImport() {
	const writer = new zip.ZipWriter(new zip.Uint8ArrayWriter(), { level: 0 });
	for (let index = 0; index < ENTRY_COUNT; index++) {
		await writer.add("folder/" + index + ".txt", new zip.TextReader(String(index)));
	}
	const fs = new zip.ZipFS();
	await fs.importUint8Array(await writer.close());
	const folder = fs.find("folder");
	if (folder.children.length != ENTRY_COUNT) {
		throw new Error("expected " + ENTRY_COUNT + " children, got " + folder.children.length);
	}
	for (let index = 0; index < ENTRY_COUNT; index += 97) {
		const name = index + ".txt";
		if (folder.getChildByName(name) !== folder.children[index] || fs.find("folder/" + name) !== folder.children[index]) {
			throw new Error("lookup of " + name + " failed after a large import");
		}
	}
	expectExists(() => folder.addText("0.txt", "duplicate"));
}

function renameKeepsLookupsAndOrder() {
	const fs = new zip.ZipFS();
	const folder = fs.addDirectory("folder");
	const [first, second, third] = ["a", "b", "c"].map(name => folder.addText(name, name));
	second.rename("renamed");
	if (folder.getChildByName("b") || folder.getChildByName("renamed") !== second || folder.children.indexOf(second) != 1) {
		throw new Error("a rename within a folder must update the lookup and keep the position");
	}
	expectExists(() => third.rename("renamed"));
	first.rename("other/moved");
	const other = fs.find("folder/other");
	if (folder.getChildByName("a") || other.getChildByName("moved") !== first || first.parent !== other) {
		throw new Error("a rename into another folder must update both lookups");
	}
	folder.addText("a", "reused");
	second.name = "assigned";
	if (folder.getChildByName("renamed") || folder.getChildByName("assigned") !== second) {
		throw new Error("assigning the name of an entry must update the lookup");
	}
}

function moveAndRemoveUpdateLookups() {
	const fs = new zip.ZipFS();
	const source = fs.addDirectory("source");
	const target = fs.addDirectory("target");
	const file = source.addText("file", "content");
	fs.move(file, target);
	if (source.getChildByName("file") || target.getChildByName("file") !== file) {
		throw new Error("a move must update both lookups");
	}
	fs.remove(file);
	if (target.getChildByName("file")) {
		throw new Error("a removed entry is still found by name");
	}
	if (target.addText("file", "again").parent !== target) {
		throw new Error("the name of a removed entry must be available again");
	}
}

function directChangesStayVisible() {
	const fs = new zip.ZipFS();
	const folder = fs.addDirectory("folder");
	const kept = folder.addText("kept", "kept");
	const dropped = folder.addText("dropped", "dropped");
	folder.getChildByName("kept");
	folder.children.splice(folder.children.indexOf(dropped), 1);
	if (folder.getChildByName("dropped") || folder.getChildByName("kept") !== kept) {
		throw new Error("an entry spliced out of children is still found by name");
	}
	const clone = kept.clone();
	clone.name = "pushed";
	folder.children.push(clone);
	if (folder.getChildByName("pushed") !== clone) {
		throw new Error("an entry pushed into children is not found by name");
	}
	folder.children = [kept];
	if (folder.getChildByName("pushed") || folder.getChildByName("kept") !== kept) {
		throw new Error("replacing children is not reflected by the lookup");
	}
}

function deepCloneLookups() {
	const fs = new zip.ZipFS();
	const folder = fs.addDirectory("folder");
	folder.addText("one", "1");
	folder.addText("two", "2");
	const clone = folder.clone(true);
	if (clone.getChildByName("two") !== clone.children[1] || clone.getChildByName("two") === folder.children[1]) {
		throw new Error("a deep clone must find its own children by name");
	}
}

async function rollbackRestoresLookups() {
	const fs = new zip.ZipFS();
	const target = fs.addDirectory("target");
	const original = target.addText("file", "original");
	const writer = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await writer.add("file", new zip.TextReader("replacement"));
	await writer.add("stop", new zip.TextReader("stop"));
	const failure = new Error("stop");
	let caught;
	try {
		await target.importUint8Array(await writer.close(), {
			duplicates: "keep-last",
			filter(entry) {
				if (entry.filename == "stop") {
					throw failure;
				}
				return true;
			}
		});
	} catch (error) {
		caught = error;
	}
	if (caught !== failure || target.getChildByName("file") !== original || target.getChildByName("stop")) {
		throw new Error("a rolled-back import must restore the lookup of the replaced entry");
	}
}

function expectExists(operation) {
	let error;
	try {
		operation();
	} catch (caught) {
		error = caught;
	}
	if (!error || error.message != zip.ERR_ENTRY_EXISTS) {
		throw new Error("expected an entry exists error, got " + (error && error.message));
	}
}
