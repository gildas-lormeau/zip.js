import * as zip from "../zip-lib.js";

export { test };

async function test() {
	zip.configure({ chunkSize: 128, useWebWorkers: false });

	const cases = [
		{ name: "numeric-all", msdosAttributesRaw: 0x23 }, // readOnly + archive + hidden (0x01 + 0x20 + 0x02)
		{ name: "numeric-none", msdosAttributesRaw: 0x00 },
		{ name: "numeric-dir", msdosAttributesRaw: 0x10, noData: true }, // directory
		{ name: "numeric-system", msdosAttributesRaw: 0x04 }, // system
		{ name: "object-all", msdosAttributes: { readOnly: true, hidden: true, system: true, directory: false, archive: true } },
		{ name: "object-none", msdosAttributes: { readOnly: false, hidden: false, system: false, directory: false, archive: false } },
		{ name: "object-dir", msdosAttributes: { readOnly: false, hidden: false, system: false, directory: true, archive: false }, noData: true }
	];

	try {
		for (const c of cases) {
			const blobWriter = new zip.BlobWriter("application/zip");
			const zipWriter = new zip.ZipWriter(blobWriter);
			const options = { compressionMethod: 0 };
			options.msdosAttributesRaw = c.msdosAttributesRaw;
			options.msdosAttributes = c.msdosAttributes;
			await zipWriter.add("file.txt", c.noData ? null : new zip.Uint8ArrayReader(new Uint8Array([0x41])), options);
			await zipWriter.close();
			const dataBlob = await blobWriter.getData();
			const zipReader = new zip.ZipReader(new zip.BlobReader(dataBlob));
			const entries = await zipReader.getEntries();
			if (!entries || entries.length !== 1) throw new Error(`${c.name} expected 1 entry`);
			const entry = entries[0];
			if (c.msdosAttributesRaw !== undefined) {
				if (entry.msdosAttributesRaw !== c.msdosAttributesRaw) throw new Error(`${c.name} msdosAttributesRaw mismatch: got ${entry.msdosAttributesRaw}`);
				const flags = {
					readOnly: Boolean(c.msdosAttributesRaw & 0x01),
					hidden: Boolean(c.msdosAttributesRaw & 0x02),
					system: Boolean(c.msdosAttributesRaw & 0x04),
					directory: Boolean(c.msdosAttributesRaw & 0x10),
					archive: Boolean(c.msdosAttributesRaw & 0x20)
				};
				Object.keys(flags).forEach(k => {
					if (entry.msdosAttributes[k] !== flags[k]) throw new Error(`${c.name} ${k} mismatch`);
				});
			} else {
				Object.keys(c.msdosAttributes).forEach(k => {
					if (entry.msdosAttributes[k] !== Boolean(c.msdosAttributes[k])) throw new Error(`${c.name} ${k} mismatch`);
				});
			}
			await zipReader.close();
		}
		await testPlatformSelection();
		await testReplacingLowByte();
	} finally {
		await zip.terminateWorkers();
	}
}

// Providing either MS-DOS attribute option selects the MS-DOS platform for the entry, which drops the Unix
// mode and the Unix byte of versionMadeBy, and overrides an explicit msDosCompatible: false. Any Unix
// metadata option takes precedence and keeps them, with the MS-DOS attributes in the low byte. An explicit
// externalFileAttributes is preserved as well. Documented on ZipWriterConstructorOptions#msdosAttributesRaw.
// executable counts as Unix metadata like unixMode does, since it means a mode of 0o755: it used to be the
// only one taking the opposite branch, so the executable bit was dropped without a word.
async function testPlatformSelection() {
	const cases = [
		{ name: "omitted", options: {}, platform: 3, externalFileAttributes: 0x81a40000, unixMode: 0o100644 },
		{ name: "empty flags", options: { msdosAttributes: {} }, platform: 0, externalFileAttributes: 0x00000000 },
		{ name: "raw zero", options: { msdosAttributesRaw: 0 }, platform: 0, externalFileAttributes: 0x00000000 },
		{ name: "explicit msDosCompatible false", options: { msDosCompatible: false, msdosAttributes: { readOnly: true } }, platform: 0, externalFileAttributes: 0x00000001 },
		{ name: "unix mode wins", options: { unixMode: 0o600, msdosAttributes: { readOnly: true } }, platform: 3, externalFileAttributes: 0x81800001, unixMode: 0o100600 },
		{ name: "uid wins", options: { uid: 1000, msdosAttributes: { readOnly: true } }, platform: 3, externalFileAttributes: 0x81a40001, unixMode: 0o100644 },
		{ name: "external attributes preserved", options: { externalFileAttributes: 0x81a40000, msdosAttributes: { readOnly: true } }, platform: 0, externalFileAttributes: 0x81a40001, unixMode: 0o100644 },
		{ name: "executable", options: { executable: true }, platform: 3, externalFileAttributes: 0x81ed0000, unixMode: 0o100755 },
		{ name: "executable wins over flags", options: { executable: true, msdosAttributes: { readOnly: true } }, platform: 3, externalFileAttributes: 0x81ed0001, unixMode: 0o100755 },
		{ name: "executable wins over raw", options: { executable: true, msdosAttributesRaw: 1 }, platform: 3, externalFileAttributes: 0x81ed0001, unixMode: 0o100755 },
		{ name: "executable wins over msDosCompatible", options: { executable: true, msDosCompatible: true }, platform: 3, externalFileAttributes: 0x81ed0000, unixMode: 0o100755 },
		{ name: "executable false changes nothing", options: { executable: false, msdosAttributes: { readOnly: true } }, platform: 0, externalFileAttributes: 0x00000001 }
	];
	for (const testCase of cases) {
		const blobWriter = new zip.BlobWriter("application/zip");
		const zipWriter = new zip.ZipWriter(blobWriter);
		await zipWriter.add("file.txt", new zip.Uint8ArrayReader(new Uint8Array([0x41])), testCase.options);
		await zipWriter.close();
		const zipReader = new zip.ZipReader(new zip.BlobReader(await blobWriter.getData()));
		const [entry] = await zipReader.getEntries();
		await zipReader.close();
		if (entry.versionMadeBy >> 8 !== testCase.platform) {
			throw new Error(`${testCase.name} expected platform ${testCase.platform} got ${entry.versionMadeBy >> 8}`);
		}
		if (entry.externalFileAttributes !== testCase.externalFileAttributes) {
			throw new Error(`${testCase.name} expected externalFileAttributes 0x${testCase.externalFileAttributes.toString(16)} got 0x${entry.externalFileAttributes.toString(16)}`);
		}
		if (entry.unixMode !== testCase.unixMode) {
			throw new Error(`${testCase.name} expected unixMode ${testCase.unixMode} got ${entry.unixMode}`);
		}
	}
}

async function testReplacingLowByte() {
	const cases = [
		{
			name: "clear flags with msdosAttributes",
			filename: "file.txt",
			options: { externalFileAttributes: 0x81a40021, msdosAttributes: { readOnly: false, archive: false } },
			expected: 0x81a40000
		},
		{
			name: "replace flags preserving upper 24 bits",
			filename: "file.txt",
			options: { externalFileAttributes: 0x81a45621, msdosAttributes: { hidden: true } },
			expected: 0x81a45602
		},
		{
			name: "replace low byte with msdosAttributesRaw",
			filename: "file.txt",
			options: { externalFileAttributes: 0x00000021, msdosAttributesRaw: 0x04 },
			expected: 0x00000004
		},
		{
			name: "clear low byte with msdosAttributesRaw zero",
			filename: "file.txt",
			options: { externalFileAttributes: 0x81a40033, msdosAttributesRaw: 0x00 },
			expected: 0x81a40000
		},
		{
			name: "keep directory bit with msdosAttributesRaw",
			filename: "dir/",
			options: { msdosAttributesRaw: 0x02 },
			expected: 0x00000012
		},
		{
			name: "keep directory bit and clear the other flags with msdosAttributes",
			filename: "dir/",
			options: { externalFileAttributes: 0x41ed0011, msdosAttributes: { hidden: true } },
			expected: 0x41ed0012
		},
		{
			name: "default unix file externalFileAttributes is unsigned",
			filename: "file.txt",
			options: {},
			expected: 0x81a40000
		},
		{
			name: "null msdosAttributes is not set",
			filename: "file.txt",
			options: { msdosAttributes: null },
			expected: 0x81a40000
		}
	];
	for (const testCase of cases) {
		const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
		const reader = testCase.filename.endsWith("/") ? null : new zip.Uint8ArrayReader(new Uint8Array([0x41]));
		const addedEntry = await zipWriter.add(testCase.filename, reader, Object.assign({ compressionMethod: 0 }, testCase.options));
		const archive = await zipWriter.close();
		if (addedEntry.externalFileAttributes !== testCase.expected) {
			throw new Error(`${testCase.name}: add() externalFileAttributes expected 0x${testCase.expected.toString(16)} got ${addedEntry.externalFileAttributes}`);
		}
		const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(archive));
		const [entry] = await zipReader.getEntries();
		await zipReader.close();
		if (addedEntry.msdosAttributesRaw !== entry.msdosAttributesRaw || JSON.stringify(addedEntry.msdosAttributes) != JSON.stringify(entry.msdosAttributes)) {
			throw new Error(`${testCase.name}: add() returned ${addedEntry.msdosAttributesRaw} ${JSON.stringify(addedEntry.msdosAttributes)}`);
		}
		if (entry.externalFileAttributes !== testCase.expected) {
			throw new Error(`${testCase.name}: read externalFileAttributes expected 0x${testCase.expected.toString(16)} got 0x${entry.externalFileAttributes.toString(16)}`);
		}
		if (entry.msdosAttributesRaw !== (testCase.expected & 0xff)) {
			throw new Error(`${testCase.name}: msdosAttributesRaw expected 0x${(testCase.expected & 0xff).toString(16)} got 0x${entry.msdosAttributesRaw.toString(16)}`);
		}
	}

	const sourceWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await sourceWriter.add("doc.txt", new zip.TextReader("hi"), { msdosAttributes: { readOnly: true, archive: true } });
	const sourceArchive = await sourceWriter.close();
	const sourceReader = new zip.ZipReader(new zip.Uint8ArrayReader(sourceArchive));
	const [sourceEntry] = await sourceReader.getEntries();
	await sourceReader.close();

	const copyWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await copyWriter.add("doc.txt", new zip.TextReader("hi"), { entry: sourceEntry, msdosAttributes: { readOnly: false, archive: false } });
	const copyReader = new zip.ZipReader(new zip.Uint8ArrayReader(await copyWriter.close()));
	const [copiedEntry] = await copyReader.getEntries();
	await copyReader.close();
	if (copiedEntry.msdosAttributesRaw !== 0 || copiedEntry.msdosAttributes.readOnly || copiedEntry.msdosAttributes.archive) {
		throw new Error(`copy entry failed to clear msdos attributes: got 0x${copiedEntry.msdosAttributesRaw.toString(16)}`);
	}

	const zipFs = new zip.ZipFS();
	await zipFs.importUint8Array(sourceArchive);
	zipFs.find("doc.txt").setOptions({ msdosAttributes: { hidden: true } });
	const exportedReader = new zip.ZipReader(new zip.Uint8ArrayReader(await zipFs.exportUint8Array()));
	const [exportedEntry] = await exportedReader.getEntries();
	await exportedReader.close();
	if (exportedEntry.msdosAttributesRaw !== 0x02 || exportedEntry.msdosAttributes.readOnly || exportedEntry.msdosAttributes.archive || !exportedEntry.msdosAttributes.hidden) {
		throw new Error(`ZipFS setOptions failed to replace msdos attributes: got 0x${exportedEntry.msdosAttributesRaw.toString(16)}`);
	}
}
