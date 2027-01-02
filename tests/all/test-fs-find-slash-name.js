import * as zip from "../zip-lib.js";

const TEXT_CONTENT = "Lorem ipsum dolor sit amet, consectetuer adipiscing elit.";

export { test };

// find(fullname) must locate an entry from its full filename (as returned by getFullname()), whether
// the path was built with addDirectory() or spelled with "/" in the name passed to an add* method.
async function test() {
	zip.configure({ useWebWorkers: false });
	const fs = new zip.ZipFS();

	// a name holding "/" is split into path segments, like the names of an imported zip file
	const flat = fs.addText("dir/file.txt", TEXT_CONTENT);
	if (flat.name != "file.txt" || flat.parent.name != "dir" || !flat.parent.directory) {
		throw new Error("a slashed name must be split into path segments");
	}
	if (flat.getFullname() != "dir/file.txt") {
		throw new Error("unexpected full name for slashed entry");
	}
	if (fs.find("dir/file.txt") != flat) {
		throw new Error("entry added with a '/' in its name could not be found");
	}

	// slashed name nested under a real directory: find must still resolve the full name
	const sub = fs.addDirectory("sub");
	const nested = sub.addText("a/b.txt", TEXT_CONTENT);
	if (nested.getFullname() != "sub/a/b.txt" || fs.find("sub/a/b.txt") != nested) {
		throw new Error("nested entry with a '/' in its name could not be found");
	}

	// the regular path-segment lookup must keep working
	const inner = sub.addText("inner.txt", TEXT_CONTENT);
	if (fs.find("sub") != sub || fs.find("sub/inner.txt") != inner) {
		throw new Error("path-segment lookup regressed");
	}

	// a genuinely missing entry must still return undefined
	if (fs.find("missing/entry.txt") !== undefined) {
		throw new Error("missing entry should not be found");
	}

	// a renamed entry holding "/" in its name is located from its full name as well
	inner.name = "x/y.txt";
	if (inner.getFullname() != "sub/x/y.txt" || fs.find("sub/x/y.txt") != inner || fs.find("sub/x") !== undefined) {
		throw new Error("entry with a '/' in its own name could not be found");
	}

	// looking for missing entries must not depend on the depth of the tree
	fs.addText("d/".repeat(16000) + "deep.txt", TEXT_CONTENT);
	for (let index = 0; index < 100; index++) {
		if (fs.find("missing" + index) !== undefined) {
			throw new Error("missing entry should not be found in a deep tree");
		}
	}

	await zip.terminateWorkers();
}
