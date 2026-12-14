/* global Blob, TextEncoder */

import * as zip from "../zip-lib.js";

const TEXT_CONTENT = "Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod.";
const BINARY_CONTENT = new Uint8Array(4096).fill(65);
const LAST_MOD_DATE = new Date(Date.UTC(2024, 4, 6, 7, 8, 9));
const PRE_EPOCH_DATE = new Date(Date.UTC(1900, 0, 1));

export { test };

async function test() {
	try {
		await testStoredEntries();
		await testTextContentSize();
		await testNestedTree();
		await testSlashedNames();
		await testImplicitDirectoryLayout();
		await testReplacedContent();
		await testEntryOptions();
		await testExtraFields();
		await testLocalMetadata();
		await testEncrypted();
		await testRelativePath();
		await testPassThrough();
		await testUsdz();
		await testUndeterminedSize();
		await testStoredWhenNoDeflate();
		await testNoReaderCreated();
	} finally {
		zip.resetConfiguration();
		await zip.terminateWorkers();
	}
}

// an entry asking for compression is stored when no deflate implementation is reachable, so its size is
// determinable then: the same call throws on a platform carrying deflate and returns an exact size on one
// that does not
async function testStoredWhenNoDeflate() {
	await assertUndeterminedSize(root => root.addText("text.txt", TEXT_CONTENT), {});
	zip.configure({ CompressionStream: null, CompressionStreamFallback: null, useCompressionStream: false, useWebWorkers: false });
	try {
		await assertExportedSize(root => {
			root.addText("text.txt", TEXT_CONTENT);
			root.addUint8Array("binary.bin", BINARY_CONTENT);
		}, {});
	} finally {
		zip.resetConfiguration();
	}
}

async function testStoredEntries() {
	await assertExportedSize(root => {
		root.addText("text.txt", TEXT_CONTENT);
		root.addUint8Array("empty.bin", new Uint8Array(0));
		root.addUint8Array("binary.bin", BINARY_CONTENT);
		root.addText("café-日本語.txt", TEXT_CONTENT);
	}, { level: 0 });
}

async function testTextContentSize() {
	for (const text of ["ascii only", "café", "日本語", "😀 emoji", "\uD800 lone surrogate", "\uDC00", ""]) {
		await assertExportedSize(root => {
			const entry = root.addText("text.txt", text);
			if (entry.uncompressedSize != new Blob([text]).size) {
				throw new Error();
			}
		}, { level: 0 });
	}
	await assertExportedSize(root => {
		root.addText("a.txt", "café");
		root.addData64URI("b.txt", "data:text/plain;base64,Y2Fmw6k=");
		root.addBlob("c.txt", new Blob(["café"]));
	}, { level: 0 });
}

async function testNestedTree() {
	await assertExportedSize(root => {
		const directory = root.addDirectory("docs");
		directory.addText("readme.txt", TEXT_CONTENT);
		directory.addDirectory("img").addUint8Array("logo.png", BINARY_CONTENT);
		root.addUint8Array("root.bin", BINARY_CONTENT);
	}, { level: 0 });
}

// a name holding "/" builds the same tree as addDirectory(), except that the directories it creates
// are implicit and are not written, so the prediction must count them the same way the export does
// The buffered export defers the entries of a directory behind the write of that directory, so their
// physical order is only settled at write time. An implicit directory is never written, so it defers
// nothing and the order stays determined: a name holding "/" must not make the size unpredictable.
async function testImplicitDirectoryLayout() {
	await assertExportedSize(root => {
		root.addText("a/b.txt", TEXT_CONTENT);
		root.addText("a/c.txt", TEXT_CONTENT);
		root.addUint8Array("d/e.bin", BINARY_CONTENT);
	}, { level: 0, usdz: true });
	await assertUndeterminedSize(root => {
		const directory = root.addDirectory("docs");
		directory.addText("readme.txt", TEXT_CONTENT);
		root.addUint8Array("root.bin", BINARY_CONTENT);
	}, { level: 0, usdz: true });
}

async function testSlashedNames() {
	await assertExportedSize(root => {
		root.addText("docs/readme.txt", TEXT_CONTENT);
		root.addUint8Array("docs/img/logo.png", BINARY_CONTENT);
		root.addText("a/b/c/deep.txt", TEXT_CONTENT);
		root.addUint8Array("root.bin", BINARY_CONTENT);
	}, { level: 0 });
	await assertExportedSize(root => {
		root.addDirectory("docs/img");
		root.addUint8Array("docs/img/logo.png", BINARY_CONTENT);
	}, { level: 0 });
}

// the size of an entry follows its content, including when the content replaces bytes imported as-is
async function testReplacedContent() {
	const source = new zip.ZipFS();
	source.root.addText("compressed.txt", TEXT_CONTENT.repeat(50));
	const deflated = await source.exportBlob({ level: 9 });
	const zipFs = new zip.ZipFS();
	await zipFs.importBlob(deflated, { passThrough: true });
	zipFs.find("compressed.txt").replaceText(TEXT_CONTENT);
	const options = { level: 0 };
	const predictedSize = await zipFs.getExportedSize(options);
	const blob = await zipFs.exportBlob(options);
	if (blob.size != predictedSize) {
		throw new Error();
	}
}

async function testEntryOptions() {
	await assertExportedSize(root => {
		root.addUint8Array("plain.bin", BINARY_CONTENT, { lastModDate: LAST_MOD_DATE });
		root.addUint8Array("dated.bin", BINARY_CONTENT, { lastAccessDate: LAST_MOD_DATE, creationDate: LAST_MOD_DATE });
		root.addUint8Array("old.bin", BINARY_CONTENT, { lastModDate: PRE_EPOCH_DATE });
		root.addUint8Array("owned.bin", BINARY_CONTENT, { uid: 501, gid: 20 });
		root.addUint8Array("noted.bin", BINARY_CONTENT, { comment: "a comment" });
		root.addUint8Array("nodd.bin", BINARY_CONTENT, { dataDescriptor: false });
	}, { level: 0 });
	await assertExportedSize(root => root.addText("text.txt", TEXT_CONTENT), { level: 0, zip64: true });
	await assertExportedSize(root => root.addText("text.txt", TEXT_CONTENT), { level: 0, extendedTimestamp: false });
	await assertExportedSize(root => root.addText("text.txt", TEXT_CONTENT), { level: 0, bufferedWrite: false });
	await assertExportedSize(root => root.addText("text.txt", TEXT_CONTENT), { level: 0, offset: 1024 });
	await assertExportedSize(root => root.addText("text.txt", TEXT_CONTENT), { level: 0, offset: 4 * 1024 * 1024 * 1024 });
	// a single entry has no other order to be written in, past 4GB or not
	await assertExportedSize(root => root.addText("text.txt", TEXT_CONTENT), { level: 0, offset: 4 * 1024 * 1024 * 1024, keepOrder: false });
	await assertExportedSize(root => root.addText("text.txt", TEXT_CONTENT), { level: 0, globalComment: new TextEncoder().encode("a global comment") });
}

async function testLocalMetadata() {
	const ids = new Uint8Array([245, 1, 20, 0]);
	const times = new Uint8Array([6, 1, 0, 0, 0, 2, 0, 0, 0]);
	for (const localExtraField of [new Map([[0x7855, ids]]), new Map([[0x5455, times]])]) {
		const source = new zip.ZipFS();
		source.addText("file.txt", TEXT_CONTENT, { localExtraField, extendedTimestamp: false });
		source.addText("skip.txt", TEXT_CONTENT);
		const bytes = await source.exportUint8Array({ level: 0 });
		const header = new DataView(bytes.buffer, bytes.byteOffset);
		const dataOffset = 30 + header.getUint16(26, true) + header.getUint16(28, true);
		for (const options of [{ level: 0 }, { readerOptions: { passThrough: true } }]) {
			options.filter = entry => entry.name != "skip.txt";
			let predicting = false;
			class HeaderReader extends zip.Uint8ArrayReader {
				readUint8Array(index, length) {
					if (predicting && index + length > dataOffset) {
						throw new Error("the prediction read beyond the local header");
					}
					return super.readUint8Array(index, length);
				}
			}
			const fs = new zip.ZipFS();
			await fs.importZip(new HeaderReader(bytes));
			predicting = true;
			const predicted = await fs.getExportedSize(options);
			predicting = false;
			if (fs.children[0].reader || fs.children[0].data.localDirectory) {
				throw new Error("the prediction changed the imported entry");
			}
			const actual = (await fs.exportUint8Array(options)).length;
			if (actual != predicted || await fs.getExportedSize(options) != actual) {
				throw new Error("local metadata: predicted " + predicted + " bytes, wrote " + actual);
			}
		}
	}
}

async function testExtraFields() {
	await assertExportedSize(root => root.addText("text.txt", TEXT_CONTENT), { level: 0, ntfsTimestamp: true });
	await assertExportedSize(root => root.addText("text.txt", TEXT_CONTENT), { level: 0, useUnicodeFileNames: false });
	await assertExportedSize(root => root.addText("café.txt", TEXT_CONTENT), { level: 0, useUnicodeFileNames: false });
	await assertExportedSize(root => root.addText("text.txt", TEXT_CONTENT), {
		level: 0,
		localExtraField: new Map([[64768, new Uint8Array(6).fill(1)]])
	});
	await assertExportedSize(root => root.addText("text.txt", TEXT_CONTENT), {
		level: 0,
		extraField: new Map([[64769, new Uint8Array(10).fill(2)]])
	});
	await assertExportedSize(root => root.addText("café.txt", TEXT_CONTENT), {
		level: 0,
		encodeText: text => new TextEncoder().encode(text.normalize("NFD"))
	});
}

async function testUsdz() {
	await assertExportedSize(root => {
		root.addUint8Array("a.bin", BINARY_CONTENT);
		root.addUint8Array("b.bin", new Uint8Array(37).fill(66));
	}, { level: 0, usdz: true });
	await assertExportedSize(root => {
		const directory = root.addDirectory("docs");
		directory.addUint8Array("readme.bin", BINARY_CONTENT);
		directory.addDirectory("img").addUint8Array("logo.bin", BINARY_CONTENT);
		root.addUint8Array("root.bin", new Uint8Array(7).fill(66));
	}, { level: 0, usdz: true, bufferedWrite: false });
	// directories have no reader to initialize, so they used to win the lock chain and be written
	// before the files added before them, moving the usdz alignment padding
	await assertExportedSize(root => {
		root.addUint8Array("a.bin", new Uint8Array(37).fill(66));
		root.addDirectory("d1");
		root.addUint8Array("b.bin", new Uint8Array(7).fill(66));
		root.addDirectory("d2");
	}, { level: 0, usdz: true });
	// the alignment padding of a lone entry is determined, there is no other order to write it in
	await assertExportedSize(root => root.addText("text.txt", TEXT_CONTENT), { level: 0, usdz: true, keepOrder: false });
	await assertExportedSize(() => { }, { level: 0, usdz: true, keepOrder: false });
}

async function testEncrypted() {
	for (const options of [
		{ password: "password" },
		{ password: "password", encryptionStrength: 1 },
		{ password: "password", zipCrypto: true }
	]) {
		await assertExportedSize(root => {
			root.addText("text.txt", TEXT_CONTENT);
			root.addUint8Array("binary.bin", BINARY_CONTENT);
		}, Object.assign({ level: 0 }, options));
	}
}

async function testRelativePath() {
	const zipFs = new zip.ZipFS();
	const directory = zipFs.root.addDirectory("wrapper");
	directory.addText("a.txt", TEXT_CONTENT);
	directory.addUint8Array("b.bin", BINARY_CONTENT);
	const options = { level: 0, relativePath: true };
	const predictedSize = await directory.getExportedSize(options);
	const blob = await directory.exportBlob(options);
	if (blob.size != predictedSize) {
		throw new Error();
	}
}

async function testPassThrough() {
	for (const sourceOptions of [
		{ level: 9 },
		{ level: 9, password: "password" },
		{ level: 9, password: "password", zipCrypto: true }
	]) {
		const source = new zip.ZipFS();
		source.root.addText("compressed.txt", TEXT_CONTENT.repeat(50));
		source.root.addUint8Array("stored.bin", BINARY_CONTENT, { level: 0 });
		const deflated = await source.exportBlob(sourceOptions);
		const zipFs = new zip.ZipFS();
		await zipFs.importBlob(deflated, { passThrough: true });
		const options = { passThrough: true };
		const predictedSize = await zipFs.getExportedSize(options);
		const blob = await zipFs.exportBlob(options);
		if (blob.size != predictedSize) {
			throw new Error();
		}
	}
}

async function testUndeterminedSize() {
	await assertUndeterminedSize(root => root.addText("text.txt", TEXT_CONTENT), {});
	await assertUndeterminedSize(root => root.addText("text.txt", TEXT_CONTENT), { compressionMethod: 8 });
	await assertUndeterminedSize(root => root.addReadable("stream.txt", new Blob([TEXT_CONTENT]).stream()), { level: 0 });
	await assertUndeterminedSize(root => {
		const zipFs = new zip.ZipFS();
		zipFs.root.addReadable("stream.txt", new Blob([TEXT_CONTENT]).stream());
		const clonedEntry = zipFs.root.children[0].clone();
		clonedEntry.parent = root;
		root.children.push(clonedEntry);
	}, { level: 0 });
	await assertUndeterminedSize(root => root.addText("text.txt", TEXT_CONTENT), {
		level: 0,
		signCentralDirectory: () => new Uint8Array(64)
	});
	await assertUndeterminedSize(root => {
		root.addDirectory("docs").addText("readme.txt", TEXT_CONTENT);
		root.addText("root.txt", TEXT_CONTENT);
	}, { level: 0, usdz: true });
	await assertUndeterminedSize(root => {
		root.addText("text.txt", TEXT_CONTENT, { keepOrder: false });
		root.addText("other.txt", TEXT_CONTENT, { keepOrder: false });
	}, { level: 0, usdz: true });
	await assertUndeterminedSize(root => {
		root.addText("text.txt", TEXT_CONTENT, { keepOrder: false });
		root.addText("other.txt", TEXT_CONTENT);
	}, { level: 0, usdz: true });
	await testOrderDependentZip64Offsets();
}

async function testOrderDependentZip64Offsets() {
	const GiB = 1024 * 1024 * 1024;
	const options = { level: 0, dataDescriptor: false, extendedTimestamp: false };
	function build(root, sizes) {
		sizes.forEach((size, indexSize) => {
			const entry = root.addReadable("entry" + indexSize + ".bin", new Blob([]).stream());
			entry.reader = { size };
		});
	}
	const orderDependentSizes = [1.5 * GiB, 1024, 3 * GiB];
	const zipFsUnordered = new zip.ZipFS();
	build(zipFsUnordered.root, orderDependentSizes);
	let errorMessage;
	try {
		await zipFsUnordered.getExportedSize(Object.assign({ keepOrder: false }, options));
	} catch (error) {
		errorMessage = error.message;
	}
	if (errorMessage != zip.ERR_UNDETERMINED_SIZE) {
		throw new Error();
	}
	const zipFsOrdered = new zip.ZipFS();
	build(zipFsOrdered.root, orderDependentSizes);
	if (!(await zipFsOrdered.getExportedSize(Object.assign({ bufferedWrite: false }, options)) > 4 * GiB)) {
		throw new Error();
	}
	const zipFsSmall = new zip.ZipFS();
	build(zipFsSmall.root, [1024, 2048]);
	if (!(await zipFsSmall.getExportedSize(Object.assign({ keepOrder: false }, options)) > 0)) {
		throw new Error();
	}
	await testOrderIndependentZip64Offsets();
}

// the refusal above is a worst-case envelope, so it must not fire when no permutation can change the
// archive. Entries of equal size always leave the same number of entries past 4GB, so the only thing
// left that could differ is the cost of crossing: 8 bytes for an entry already carrying a zip64
// central directory field, 4 more for one that has to create it
async function testOrderIndependentZip64Offsets() {
	const GiB = 1024 * 1024 * 1024;
	const options = { level: 0, dataDescriptor: false, extendedTimestamp: false };
	function build(root, entries) {
		entries.forEach((entry, indexEntry) => {
			const fileEntry = root.addReadable("entry" + indexEntry + ".bin", new Blob([]).stream(), entry.options);
			fileEntry.reader = { size: entry.size };
		});
	}
	async function predict(entries, writerOptions) {
		const zipFs = new zip.ZipFS();
		build(zipFs.root, entries);
		return zipFs.getExportedSize(Object.assign({}, options, writerOptions));
	}
	const equalSizes = [{ size: 3 * GiB }, { size: 3 * GiB }, { size: 3 * GiB }];
	const predictedSize = await predict(equalSizes, { keepOrder: false });
	if (!(predictedSize > 8 * GiB)) {
		throw new Error();
	}
	if (predictedSize != await predict(equalSizes, { bufferedWrite: false })) {
		throw new Error();
	}
	await assertUndeterminedSize(root => build(root, [
		{ size: 3 * GiB },
		{ size: 3 * GiB },
		{ size: 3 * GiB, options: { zip64: true } }
	]), Object.assign({ keepOrder: false }, options));
}

async function testNoReaderCreated() {
	const zipFs = new zip.ZipFS();
	zipFs.root.addUint8Array("binary.bin", BINARY_CONTENT);
	await zipFs.getExportedSize({ level: 0 });
	if (zipFs.root.children[0].reader !== undefined) {
		throw new Error();
	}
	await assertExportedSize(root => root.addUint8Array("binary.bin", BINARY_CONTENT), { level: 0 });
}

async function assertExportedSize(build, options) {
	const zipFs = new zip.ZipFS();
	build(zipFs.root);
	const predictedSize = await zipFs.getExportedSize(options);
	const blob = await zipFs.exportBlob(options);
	if (blob.size != predictedSize) {
		throw new Error();
	}
}

async function assertUndeterminedSize(build, options) {
	const zipFs = new zip.ZipFS();
	build(zipFs.root);
	let errorMessage;
	try {
		await zipFs.getExportedSize(options);
	} catch (error) {
		errorMessage = error.message;
	}
	if (errorMessage != zip.ERR_UNDETERMINED_SIZE) {
		throw new Error();
	}
}
