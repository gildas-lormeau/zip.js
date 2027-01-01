import * as zipDefault from "../zip-lib.js";
import * as zipNative from "../../lib/zip-native.js";

const FILENAME = "file.txt";
const PASSWORD = "password";
const ZIP_CRYPTO_HEADER_LENGTH = 12;

export { test };

async function test() {
	await testVariant(zipDefault);
	await testVariant(zipNative);
}

async function testVariant(zip) {
	zip.configure({ useWebWorkers: false });
	try {
		await roundTripEmptyEntry(zip, { zipCrypto: true }, ZIP_CRYPTO_HEADER_LENGTH);
		for (const encryptionStrength of [1, 2, 3]) {
			const aesOverhead = 16 + encryptionStrength * 4;
			await roundTripEmptyEntry(zip, { encryptionStrength }, aesOverhead);
		}
		await readEntryWithoutData(zip, { zipCrypto: true });
		await readEntryWithoutData(zip, { encryptionStrength: 3 });
	} finally {
		await zip.terminateWorkers();
	}
}

async function roundTripEmptyEntry(zip, encryptionOptions, overhead) {
	for (const options of [{ level: 0 }, { compressionMethod: 0 }]) {
		const description = JSON.stringify(Object.assign({}, encryptionOptions, options));
		const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
		await zipWriter.add(FILENAME, new zip.Uint8ArrayReader(new Uint8Array(0)), Object.assign({ password: PASSWORD }, encryptionOptions, options));
		const data = await zipWriter.close();
		const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(data), { password: PASSWORD });
		const [entry] = await zipReader.getEntries();
		if (entry.compressedSize != overhead) {
			throw new Error("expected " + description + " to store " + overhead + " bytes of encryption data, got " + entry.compressedSize);
		}
		const content = await entry.getData(new zip.Uint8ArrayWriter(), { checkCrc32: true });
		await zipReader.close();
		if (content.length != 0) {
			throw new Error("expected " + description + " to be read back as an empty entry");
		}
	}
}

// an encrypted entry without any data, as written by zip.js before 2.28.0 for an empty file or cut by someone, has no
// encryption header to check the password with: 7-Zip and unzip report an error, strict mode rejects it
async function readEntryWithoutData(zip, encryptionOptions) {
	const description = JSON.stringify(encryptionOptions);
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await zipWriter.add(FILENAME, new zip.Uint8ArrayReader(new Uint8Array(0)),
		Object.assign({ password: PASSWORD, level: 0, dataDescriptor: false }, encryptionOptions));
	const data = removeEntryData(await zipWriter.close());
	for (const options of [{ password: PASSWORD }, { password: "wrong" }, { password: "wrong", checkPasswordOnly: true }]) {
		const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(data));
		const [entry] = await zipReader.getEntries();
		if (!entry.encrypted || entry.compressedSize) {
			throw new Error("expected " + description + " to be an encrypted entry without data");
		}
		for (const strictness of ["balanced", "tolerant"]) {
			const content = await entry.getData(new zip.Uint8ArrayWriter(), Object.assign({ strictness }, options));
			if (content && content.length) {
				throw new Error("expected " + description + " to be read as an empty entry");
			}
			if (entry.warnings.length != 1 || entry.warnings[0].reason != zip.WARNING_MISSING_ENCRYPTION_HEADER) {
				throw new Error("expected " + description + " to deposit a warning, got " + JSON.stringify(entry.warnings));
			}
		}
		let strictError;
		try {
			await entry.getData(new zip.Uint8ArrayWriter(), Object.assign({ strictness: "strict" }, options));
		} catch (error) {
			strictError = error;
		}
		if (!strictError || strictError.message != zip.ERR_AMBIGUOUS_ARCHIVE || strictError.reason != zip.WARNING_MISSING_ENCRYPTION_HEADER) {
			throw new Error("expected " + description + " to be rejected in strict mode, got " + strictError);
		}
		const rawContent = await entry.getData(new zip.Uint8ArrayWriter(), { strictness: "strict", passThrough: true });
		if (rawContent.length || entry.warnings.length) {
			throw new Error("expected the raw data of " + description + " to be read in strict mode");
		}
		await zipReader.close();
	}
}

function removeEntryData(data) {
	const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
	const endOfDirectoryOffset = data.length - 22;
	const directoryOffset = view.getUint32(endOfDirectoryOffset + 16, true);
	const dataOffset = 30 + view.getUint16(26, true) + view.getUint16(28, true);
	view.setUint32(18, 0, true);
	view.setUint32(directoryOffset + 20, 0, true);
	view.setUint32(endOfDirectoryOffset + 16, dataOffset, true);
	const result = new Uint8Array(dataOffset + data.length - directoryOffset);
	result.set(data.subarray(0, dataOffset));
	result.set(data.subarray(directoryOffset), dataOffset);
	return result;
}
