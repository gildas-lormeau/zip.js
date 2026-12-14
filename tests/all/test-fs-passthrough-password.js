import * as zip from "../zip-lib.js";

const PLAIN_CONTENT = "plain content ".repeat(100);
const STORED_CONTENT = "stored content";
const SECRET_CONTENT = "secret content ".repeat(20);
const ADDED_CONTENT = "added content";
const SOURCE_PASSWORD = "source";
const EXPORT_PASSWORD = "export";

export { test };

async function test() {
	zip.configure({ useWebWorkers: false });
	try {
		const source = await createSource();
		for (const importOptions of [{ passThrough: true }, {}]) {
			const readerOptions = importOptions.passThrough ? {} : { passThrough: true };
			await checkEncryptedCopy(source, importOptions, { password: EXPORT_PASSWORD, level: 0, readerOptions });
			await checkEncryptedCopy(source, importOptions, { password: EXPORT_PASSWORD, zipCrypto: true, level: 0, bufferedWrite: false, readerOptions });
			await checkPlainCopy(source, importOptions, { level: 0, readerOptions });
		}
	} finally {
		zip.resetConfiguration();
	}
}

async function createSource() {
	const writer = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await writer.add("plain.txt", new zip.TextReader(PLAIN_CONTENT));
	await writer.add("stored.txt", new zip.TextReader(STORED_CONTENT), { level: 0 });
	await writer.add("secret.txt", new zip.TextReader(SECRET_CONTENT), { password: SOURCE_PASSWORD });
	return writer.close();
}

async function exportCopy(source, importOptions, exportOptions) {
	const fs = new zip.ZipFS();
	await fs.importUint8Array(source, importOptions);
	fs.addText("added.txt", ADDED_CONTENT);
	const predictedSize = await fs.getExportedSize(exportOptions);
	const data = await fs.exportUint8Array(exportOptions);
	if (data.length != predictedSize) {
		throw new Error("predicted " + predictedSize + " bytes, wrote " + data.length);
	}
	const sourceEntries = await new zip.ZipReader(new zip.Uint8ArrayReader(source)).getEntries();
	const entries = await new zip.ZipReader(new zip.Uint8ArrayReader(data)).getEntries();
	return { sourceEntries, entries };
}

async function checkEncryptedCopy(source, importOptions, exportOptions) {
	const { sourceEntries, entries } = await exportCopy(source, importOptions, exportOptions);
	const expected = { "plain.txt": PLAIN_CONTENT, "stored.txt": STORED_CONTENT, "secret.txt": SECRET_CONTENT, "added.txt": ADDED_CONTENT };
	for (const entry of entries) {
		const password = entry.filename == "secret.txt" ? SOURCE_PASSWORD : EXPORT_PASSWORD;
		if (!entry.encrypted || await entry.getData(new zip.TextWriter(), { password, checkCrc32: true }) != expected[entry.filename]) {
			throw new Error(entry.filename + " is not encrypted with the expected password");
		}
		const sourceEntry = sourceEntries.find(candidate => candidate.filename == entry.filename);
		if (sourceEntry && entry.compressionMethod != sourceEntry.compressionMethod) {
			throw new Error(entry.filename + " was recompressed instead of copied");
		}
	}
	const secret = entries.find(entry => entry.filename == "secret.txt");
	if (secret.zipCrypto || Boolean(exportOptions.zipCrypto) != entries.find(entry => entry.filename == "plain.txt").zipCrypto) {
		throw new Error("the copied encrypted entry must keep its original encryption");
	}
}

async function checkPlainCopy(source, importOptions, exportOptions) {
	const { sourceEntries, entries } = await exportCopy(source, importOptions, exportOptions);
	for (const sourceEntry of sourceEntries) {
		const entry = entries.find(candidate => candidate.filename == sourceEntry.filename);
		const sourceData = await sourceEntry.getData(new zip.Uint8ArrayWriter(), { passThrough: true });
		const data = await entry.getData(new zip.Uint8ArrayWriter(), { passThrough: true });
		if (entry.encrypted != sourceEntry.encrypted || data.length != sourceData.length || data.some((byte, index) => byte != sourceData[index])) {
			throw new Error(entry.filename + " was not copied as-is without a password");
		}
	}
}
