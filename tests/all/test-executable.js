/* global Blob */

import * as zip from "../zip-lib.js";
// bash
const TEXT_CONTENT = `#!/bin/bash
echo "Hello, world!"
`;
const FILENAME = "hello.sh";
const BLOB = new Blob([TEXT_CONTENT], { type: zip.getMimeType(FILENAME) });

export { test };

async function test() {
	zip.configure({ chunkSize: 128, useWebWorkers: true });
	await testAddResult();
	const blobWriter = new zip.BlobWriter("application/zip");
	const zipWriter = new zip.ZipWriter(blobWriter);
	await zipWriter.add(FILENAME, new zip.BlobReader(BLOB), { executable: true });
	await zipWriter.close();
	const zipReader = new zip.ZipReader(new zip.BlobReader(await blobWriter.getData()));
	const entries = await zipReader.getEntries();
	if (entries[0].executable && entries[0].filename == FILENAME) {
		const text = await entries[0].getData(new zip.TextWriter());
		await zipReader.close();
		await zip.terminateWorkers();
		if (TEXT_CONTENT != text) {
			throw new Error();
		}
	} else {
		throw new Error();
	}
}

async function testAddResult() {
	const cases = [
		{ name: "omitted", filename: FILENAME, options: {}, executable: false },
		{ name: "executable", filename: FILENAME, options: { executable: true }, executable: true },
		{ name: "unix mode with execute bits", filename: FILENAME, options: { unixMode: 0o755 }, executable: true },
		{ name: "unix mode without execute bits", filename: FILENAME, options: { executable: true, unixMode: 0o644 }, executable: false },
		{ name: "external attributes with execute bits", filename: FILENAME, options: { externalFileAttributes: 0x81ed0000 }, executable: true },
		{ name: "writer option", filename: FILENAME, writerOptions: { executable: true }, options: {}, executable: true },
		{ name: "symlink", filename: FILENAME, options: { unixMode: 0o120777 }, executable: false },
		{ name: "directory", filename: "bin/", options: { executable: true }, executable: false }
	];
	for (const testCase of cases) {
		const blobWriter = new zip.BlobWriter("application/zip");
		const zipWriter = new zip.ZipWriter(blobWriter, testCase.writerOptions);
		const reader = testCase.filename.endsWith("/") ? undefined : new zip.BlobReader(BLOB);
		const addedEntry = await zipWriter.add(testCase.filename, reader, testCase.options);
		await zipWriter.close();
		const zipReader = new zip.ZipReader(new zip.BlobReader(await blobWriter.getData()));
		const [entry] = await zipReader.getEntries();
		await zipReader.close();
		if (entry.executable !== testCase.executable) {
			throw new Error(`${testCase.name} expected executable ${testCase.executable} got ${entry.executable}`);
		}
		if (addedEntry.executable !== entry.executable) {
			throw new Error(`${testCase.name} add() returned executable ${addedEntry.executable} but the entry is read as ${entry.executable}`);
		}
	}
}
