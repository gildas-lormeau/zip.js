/* global fetch, URL */

import * as zip from "../zip-lib.js";

const PASSWORD = "lorem.txt";
const LOREM_PREFIX = "Lorem ipsum";
const DIGITAL_SIGNATURE_RECORD_SIGNATURE = 0x05054b50;

export { test };

async function test() {
	let testOK = true;
	testOK = testOK && await testText("lorem-204.zip", "LOREM.TXT");
	testOK = testOK && await testText("lorem-utf8.zip", "lorem.txt");
	testOK = testOK && await testText("lorem-non-ascii.zip", "lorém.txt");
	testOK = testOK && await testDeflate64();
	testOK = testOK && await testError("lorem-bzip2.zip", {}, zip.ERR_UNSUPPORTED_COMPRESSION);
	testOK = testOK && await testError("lorem-lzma.zip", {}, zip.ERR_UNSUPPORTED_COMPRESSION);
	testOK = testOK && await testError("lorem-lzma-eos.zip", {}, zip.ERR_UNSUPPORTED_COMPRESSION);
	testOK = testOK && await testError("lorem-ppmd.zip", {}, zip.ERR_UNSUPPORTED_COMPRESSION);
	testOK = testOK && await testError("lorem-big-bzip2.zip", {}, zip.ERR_UNSUPPORTED_COMPRESSION);
	for (const variant of ["a1", "a2", "a3", "b1", "b2", "b3"]) {
		testOK = testOK && await testError(`lorem-dcl-implode-${variant}.zip`, {}, zip.ERR_UNSUPPORTED_COMPRESSION);
	}
	for (const method of ["bzip2", "lzma", "ppmd", "dcl-implode"]) {
		testOK = testOK && await testError(`lorem-${method}-encrypted.zip`, { password: PASSWORD }, zip.ERR_UNSUPPORTED_ENCRYPTION);
	}
	for (const method of ["bzip2", "lzma", "ppmd"]) {
		testOK = testOK && await testError(`lorem-${method}-aes.zip`, { password: PASSWORD }, zip.ERR_UNSUPPORTED_COMPRESSION);
	}
	testOK = testOK && await testSelfExtracting();
	testOK = testOK && await testSigned();
	testOK = testOK && await testSignedDirectory();
	// SecureZIP was asked to encrypt the central directory of this one and declined: `-cd` is a no-op when the
	// entries use traditional ZipCrypto, only strong encryption gets an encrypted directory. The archive is
	// therefore listed and read like any other, and it does NOT carry the `-full` suffix the other `-cd`
	// fixtures carry, which throughout this corpus means the directory really is encrypted.
	testOK = testOK && await testText("lorem-secure-traditional.zip", "lorem.txt", { password: PASSWORD });
	testOK = testOK && await testStrongEncryption("lorem-secure.zip", 0x6610, 256, 8);
	testOK = testOK && await testStrongEncryption("lorem-secure-aes128.zip", 0x660e, 128, 8);
	testOK = testOK && await testStrongEncryption("lorem-secure-aes192.zip", 0x660f, 192, 8);
	testOK = testOK && await testStrongEncryption("lorem-secure-store.zip", 0x6610, 256, 0);
	testOK = testOK && await testStrongEncryption("lorem-secure-deflate64.zip", 0x6610, 256, 9);
	testOK = testOK && await testCertificateEncryption();
	testOK = testOK && await testMixedEncryption();
	await testStrongEncryptionPassword();
	await testStrongEncryptionPassThrough();
	for (const name of ["lorem-secure-full.zip", "lorem-secure-full-utf8.zip", "lorem-secure-full-small.zip",
		"lorem-secure-full-multi.zip", "lorem-secure-cert-full.zip", "lorem-secure-signed-full.zip"]) {
		testOK = testOK && await testEncryptedDirectory(name);
	}
	await zip.terminateWorkers();
	if (!testOK) {
		throw new Error();
	}
}

async function getFirstEntry(name) {
	const url = new URL(`./../data/${name}`, import.meta.url).href;
	const zipReader = new zip.ZipReader(new zip.HttpReader(url, { preventHeadRequest: true }));
	const entries = await zipReader.getEntries();
	return entries[0];
}

async function testText(name, filename, options = {}) {
	const entry = await getFirstEntry(name);
	const text = await entry.getData(new zip.TextWriter(), options);
	return entry.filename == filename && text.startsWith(LOREM_PREFIX);
}

async function testDeflate64() {
	const entry = await getFirstEntry("lorem-securezip-deflate64.zip");
	const text = await entry.getData(new zip.TextWriter());
	return entry.compressionMethod == 9 && text.startsWith(LOREM_PREFIX);
}

async function testSelfExtracting() {
	const entry = await getFirstEntry("lorem.exe.zip");
	const text = await entry.getData(new zip.TextWriter(), { checkCrc32: true });
	return entry.compressionMethod == 9 && text.startsWith(LOREM_PREFIX);
}

async function testError(name, options, expectedMessage) {
	const entry = await getFirstEntry(name);
	try {
		await entry.getData(new zip.TextWriter(), options);
	} catch (error) {
		return error.message == expectedMessage;
	}
	return false;
}

async function testSigned() {
	const entry = await getFirstEntry("lorem-signed.zip");
	const text = await entry.getData(new zip.TextWriter());
	return entry.extraField.has(0x0014) && entry.extraField.has(0x0016) && text.startsWith(LOREM_PREFIX);
}

async function testSignedDirectory() {
	const url = new URL("./../data/lorem-signed-cd.zip", import.meta.url).href;
	const zipReader = new zip.ZipReader(new zip.HttpReader(url, { preventHeadRequest: true }));
	const [entry] = await zipReader.getEntries();
	const text = await entry.getData(new zip.TextWriter());
	const { digitalSignature, directoryOffset, directoryLength } = zipReader;
	const data = new Uint8Array(await (await fetch(url)).arrayBuffer());
	const view = new DataView(data.buffer);
	const signatureRecordOffset = directoryOffset + directoryLength - 6 - digitalSignature.length;
	return Boolean(digitalSignature) && digitalSignature.length == 320 &&
		view.getUint32(signatureRecordOffset, true) == DIGITAL_SIGNATURE_RECORD_SIGNATURE &&
		entry.extraField.has(0x0014) && entry.extraField.has(0x0015) && entry.extraField.has(0x0016) &&
		text.startsWith(LOREM_PREFIX);
}

async function testStrongEncryption(name, encryptionAlgorithm, bitLength, compressionMethod) {
	const entry = await getFirstEntry(name);
	const strongEncryptionData = entry.extraField.get(0x0017).data;
	const view = new DataView(strongEncryptionData.buffer, strongEncryptionData.byteOffset, strongEncryptionData.byteLength);
	const rawData = await entry.getData(new zip.Uint8ArrayWriter(), { passThrough: true });
	const error = await getDataError(entry, { password: PASSWORD });
	return entry.encrypted && entry.bitFlag.strongEncryption === true && entry.zipCrypto === false && entry.compressionMethod == compressionMethod &&
		view.getUint16(0, true) == 2 &&
		view.getUint16(2, true) == encryptionAlgorithm &&
		view.getUint16(4, true) == bitLength &&
		view.getUint16(6, true) == 1 &&
		rawData.length == entry.compressedSize &&
		Boolean(error) && error.message == zip.ERR_UNSUPPORTED_ENCRYPTION;
}

async function testCertificateEncryption() {
	const entry = await getFirstEntry("lorem-secure-cert.zip");
	const strongEncryptionData = entry.extraField.get(0x0017).data;
	const view = new DataView(strongEncryptionData.buffer, strongEncryptionData.byteOffset, strongEncryptionData.byteLength);
	const rawData = await entry.getData(new zip.Uint8ArrayWriter(), { passThrough: true });
	const error = await getDataError(entry, {});
	return entry.encrypted && entry.zipCrypto === false && view.getUint16(2, true) == 0x6610 &&
		(view.getUint16(6, true) & 0x0002) == 0x0002 &&
		strongEncryptionData.length > 12 &&
		rawData.length == entry.compressedSize &&
		Boolean(error) && error.message == zip.ERR_UNSUPPORTED_ENCRYPTION;
}

async function testMixedEncryption() {
	const url = new URL("./../data/lorem-secure-mixed.zip", import.meta.url).href;
	const zipReader = new zip.ZipReader(new zip.HttpReader(url, { preventHeadRequest: true }));
	const entries = await zipReader.getEntries();
	const [plainEntry, strongEntry, traditionalEntry] = entries;
	if (plainEntry.bitFlag.strongEncryption !== false || strongEntry.bitFlag.strongEncryption !== true || traditionalEntry.bitFlag.strongEncryption !== false) {
		throw new Error("expected the strong encryption flag only on the SES entry");
	}
	if (plainEntry.zipCrypto !== false || strongEntry.zipCrypto !== false || traditionalEntry.zipCrypto !== true) {
		throw new Error("Only the traditionally encrypted entry should be identified as ZipCrypto");
	}
	const plainText = await plainEntry.getData(new zip.TextWriter());
	const traditionalText = await traditionalEntry.getData(new zip.TextWriter(), { password: PASSWORD });
	const error = await getDataError(strongEntry, { password: PASSWORD });
	return entries.length == 3 &&
		plainEntry.filename == "plain.txt" && !plainEntry.encrypted && plainText.includes(LOREM_PREFIX) &&
		strongEntry.filename == "strong.txt" && strongEntry.encrypted &&
		traditionalEntry.filename == "traditional.txt" && traditionalEntry.encrypted && traditionalText.includes(LOREM_PREFIX) &&
		Boolean(error) && error.message == zip.ERR_UNSUPPORTED_ENCRYPTION;
}

async function testStrongEncryptionPassword() {
	const url = new URL("../data/lorem-secure.zip", import.meta.url).href;
	const fs = new zip.ZipFS();
	await fs.importHttpContent(url, { preventHeadRequest: true });
	const entry = fs.find("lorem.txt");
	const requestPassword = () => {
		throw new Error("requestPassword called for a strong encryption entry");
	};
	await expectUnsupportedEncryption(() => entry.getUint8Array({ requestPassword }));
	await expectUnsupportedEncryption(() => entry.getUint8Array({ passwords: [] }));
	await expectUnsupportedEncryption(() => fs.exportUint8Array({ readerOptions: { requestPassword } }));
	const rawData = await entry.getUint8Array({ passThrough: true, requestPassword });
	if (rawData.length != entry.data.compressedSize) {
		throw new Error("unexpected raw data size for a strong encryption entry");
	}
}

async function testStrongEncryptionPassThrough() {
	const entry = await getFirstEntry("lorem-secure.zip");
	const rawData = await entry.getData(new zip.Uint8ArrayWriter(), { passThrough: true });
	const writer = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await expectUnsupportedEncryption(() => writer.add(entry.filename, new zip.Uint8ArrayReader(rawData), { entry, passThrough: true }));
	await writer.close();

	const url = new URL("../data/lorem-secure.zip", import.meta.url).href;
	for (const passThrough of [true, false]) {
		const fs = new zip.ZipFS();
		await fs.importHttpContent(url, { preventHeadRequest: true, passThrough });
		const options = passThrough ? {} : { readerOptions: { passThrough: true } };
		await expectUnsupportedEncryption(() => fs.getExportedSize(options));
		await expectUnsupportedEncryption(() => fs.exportUint8Array(options));
	}
}

async function expectUnsupportedEncryption(operation) {
	try {
		await operation();
	} catch (error) {
		if (error.message == zip.ERR_UNSUPPORTED_ENCRYPTION) {
			return;
		}
		throw error;
	}
	throw new Error("expected unsupported encryption error");
}

async function testEncryptedDirectory(name) {
	const url = new URL(`./../data/${name}`, import.meta.url).href;
	try {
		await new zip.ZipReader(new zip.HttpReader(url, { preventHeadRequest: true })).getEntries();
	} catch (error) {
		return error.message == zip.ERR_ENCRYPTED_CENTRAL_DIRECTORY;
	}
	return false;
}

async function getDataError(entry, options) {
	try {
		await entry.getData(new zip.TextWriter(), options);
	} catch (error) {
		return error;
	}
}
