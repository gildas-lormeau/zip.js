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
		const content = await entry.getData(new zip.Uint8ArrayWriter(), { checkSignature: true });
		await zipReader.close();
		if (content.length != 0) {
			throw new Error("expected " + description + " to be read back as an empty entry");
		}
	}
}
