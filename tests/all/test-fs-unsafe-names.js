import * as zip from "../zip-lib.js";

const UNSAFE_NAMES = ["..", "../file.txt", "folder/../file.txt", "folder/sub/..", "..\\file.txt", "folder\\..\\file.txt", "folder/..\\file.txt",
	"C:file.txt", "c:", "Z:/file.txt", "folder/C:file.txt", "\\file.txt", "\\\\server\\share", "folder/\\file.txt"];
const SAFE_NAMES = ["a..b.txt", "..hidden", "trailing..", "...", "folder/.../file.txt", "file:name.txt", "1:file.txt", "folder\\file.txt", "folder/sub\\file.txt"];

export { test };

async function test() {
	zip.configure({ useWebWorkers: false });
	try {
		addRejectsParentComponents();
		renameRejectsParentComponents();
		namesWithDotsStayAccepted();
		await tolerantImportIsUnchanged();
	} finally {
		zip.resetConfiguration();
	}
}

function addRejectsParentComponents() {
	const fs = new zip.ZipFS();
	const folder = fs.addDirectory("existing");
	for (const name of UNSAFE_NAMES) {
		expectUnsafe(() => folder.addText(name, "content"), name);
		expectUnsafe(() => folder.addDirectory(name), name);
		expectUnsafe(() => fs.addUint8Array(name, new Uint8Array(1)), name);
	}
	if (folder.children.length || fs.children.length != 1) {
		throw new Error("a rejected name created entries");
	}
}

function renameRejectsParentComponents() {
	const fs = new zip.ZipFS();
	const folder = fs.addDirectory("folder");
	const entry = folder.addText("file.txt", "content");
	const detached = entry.clone();
	for (const name of UNSAFE_NAMES) {
		expectUnsafe(() => entry.rename(name), name);
		expectUnsafe(() => detached.rename(name), name);
	}
	if (entry.name != "file.txt" || entry.parent !== folder || detached.name != "file.txt" || fs.children.length != 1 || folder.children.length != 1) {
		throw new Error("a rejected rename changed the tree");
	}
}

function namesWithDotsStayAccepted() {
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

async function tolerantImportIsUnchanged() {
	const writer = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await writer.add("../outside.txt", new zip.TextReader("content"));
	const data = await writer.close();
	const fs = new zip.ZipFS();
	await fs.importUint8Array(data, { filenameValidation: "tolerant" });
	if (!fs.find("../outside.txt")) {
		throw new Error("a tolerant import must keep accepting any name");
	}
	let error;
	try {
		await new zip.ZipFS().importUint8Array(data);
	} catch (caught) {
		error = caught;
	}
	if (!error || error.message != zip.ERR_UNSAFE_FILENAME) {
		throw new Error("the default import must keep rejecting the name");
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
