import * as zip from "../zip-lib.js";

const DIGITAL_SIGNATURE_RECORD_SIGNATURE = 0x05054b50;
const END_OF_CENTRAL_DIR_SIGNATURE = 0x06054b50;
const TEXT_CONTENT = "Lorem ipsum dolor sit amet";
const SIGNATURE_DATA = new Uint8Array([0x30, 0x82, 0x01, 0x02, 0xde, 0xad, 0xbe, 0xef]);

export { test };

async function test() {
	zip.configure({ useWebWorkers: false });
	await testEmptyDirectory();
	let signedDirectory;
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await zipWriter.add("first.txt", new zip.TextReader(TEXT_CONTENT));
	await zipWriter.add("second.txt", new zip.TextReader(TEXT_CONTENT));
	const data = await zipWriter.close(undefined, {
		signCentralDirectory(directory) {
			signedDirectory = directory.slice();
			return SIGNATURE_DATA;
		}
	});
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(data));
	const entries = await zipReader.getEntries();
	const content = await entries[0].getData(new zip.TextWriter());
	await zipReader.close();
	const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
	const recordOffset = zipReader.directoryOffset + zipReader.directoryLength;
	let endOfDirectoryOffset = data.length - 22;
	while (endOfDirectoryOffset >= 0 && view.getUint32(endOfDirectoryOffset, true) != END_OF_CENTRAL_DIR_SIGNATURE) {
		endOfDirectoryOffset--;
	}
	const signedRegion = data.subarray(zipReader.directoryOffset, zipReader.directoryOffset + zipReader.directoryLength);
	const errorTooLarge = await getCloseError({ signCentralDirectory: () => new Uint8Array(0x10000) });
	const zip64OK = await testZip64();
	const filesystemOK = await testFilesystem();
	const splitOutputOK = await testSplitOutput();
	const prependedDataOK = await testPrependedData(data);
	const concatenatedOK = await testConcatenated();
	if (!zip64OK ||
		!filesystemOK ||
		!splitOutputOK ||
		!prependedDataOK ||
		!concatenatedOK ||
		entries.length != 2 ||
		entries[0].filename != "first.txt" ||
		entries[1].filename != "second.txt" ||
		content != TEXT_CONTENT ||
		!equalArrays(zipReader.digitalSignature, SIGNATURE_DATA) ||
		zipReader.digitalSignature.buffer.byteLength != SIGNATURE_DATA.length ||
		!equalArrays(signedRegion, signedDirectory) ||
		view.getUint32(recordOffset, true) != DIGITAL_SIGNATURE_RECORD_SIGNATURE ||
		view.getUint16(recordOffset + 4, true) != SIGNATURE_DATA.length ||
		recordOffset + 6 + SIGNATURE_DATA.length != endOfDirectoryOffset ||
		!errorTooLarge || errorTooLarge.message != zip.ERR_INVALID_SIGNATURE_DATA) {
		throw new Error("Digital signature record test failed");
	}
	await zip.terminateWorkers();
}

async function testEmptyDirectory() {
	for (const zip64 of [false, true]) {
		const writer = new zip.ZipWriter(new zip.Uint8ArrayWriter(), { zip64 });
		const data = await writer.close(undefined, { signCentralDirectory: () => SIGNATURE_DATA });
		const reader = new zip.ZipReader(new zip.Uint8ArrayReader(data), { strictness: "strict", extractPrependedData: true });
		const entries = await reader.getEntries();
		await reader.close();
		if (entries.length || reader.prependedData.length || !reader.digitalSignature || !equalArrays(reader.digitalSignature, SIGNATURE_DATA)) {
			throw new Error("expected the signature of the empty directory");
		}
	}
}

async function testZip64() {
	let signedDirectory;
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter(), { zip64: true });
	await zipWriter.add("entry.txt", new zip.TextReader(TEXT_CONTENT));
	const data = await zipWriter.close(undefined, {
		signCentralDirectory(directory) {
			signedDirectory = directory.slice();
			return SIGNATURE_DATA;
		}
	});
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(data), { strictness: "strict" });
	const entries = await zipReader.getEntries();
	const content = await entries[0].getData(new zip.TextWriter());
	const signedRegion = data.subarray(zipReader.directoryOffset, zipReader.directoryOffset + zipReader.directoryLength);
	return entries.length == 1 &&
		content == TEXT_CONTENT &&
		equalArrays(zipReader.digitalSignature, SIGNATURE_DATA) &&
		equalArrays(signedRegion, signedDirectory);
}

async function testFilesystem() {
	let signedDirectory;
	const zipFs = new zip.ZipFS();
	zipFs.addText("entry.txt", TEXT_CONTENT);
	const data = await zipFs.exportUint8Array({
		signCentralDirectory(directory) {
			signedDirectory = directory.slice();
			return SIGNATURE_DATA;
		}
	});
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(data), { strictness: "strict" });
	const entries = await zipReader.getEntries();
	const signedRegion = data.subarray(zipReader.directoryOffset, zipReader.directoryOffset + zipReader.directoryLength);
	return entries.length == 1 &&
		equalArrays(zipReader.digitalSignature, SIGNATURE_DATA) &&
		equalArrays(signedRegion, signedDirectory);
}

async function testSplitOutput() {
	const signatureData = new Uint8Array(40).fill(0xab);
	const recordLength = 6 + signatureData.length;
	for (let segmentSize = 300; segmentSize <= 450; segmentSize++) {
		const writers = [];
		function* writerGenerator() {
			while (true) {
				const writer = new zip.Uint8ArrayWriter();
				writer.maxSize = segmentSize;
				writers.push(writer);
				yield writer;
			}
		}
		const zipWriter = new zip.ZipWriter(writerGenerator());
		await zipWriter.add("first.txt", new zip.TextReader(TEXT_CONTENT), { level: 0 });
		await zipWriter.add("second.txt", new zip.TextReader(TEXT_CONTENT), { level: 0 });
		await zipWriter.close(undefined, { signCentralDirectory: () => signatureData });
		const disks = await Promise.all(writers.map(writer => writer.getData()));
		const zipReader = new zip.ZipReader(new zip.SplitDataReader(disks.map(disk => new zip.Uint8ArrayReader(disk))));
		await zipReader.getEntries();
		const recordOffset = zipReader.directoryOffset + zipReader.directoryLength;
		let diskStart = 0;
		let recordInSingleDisk = false;
		for (const disk of disks) {
			if (recordOffset >= diskStart && recordOffset < diskStart + disk.length) {
				recordInSingleDisk = recordOffset + recordLength <= diskStart + disk.length;
				break;
			}
			diskStart += disk.length;
		}
		const digitalSignatureOK = equalArrays(zipReader.digitalSignature, signatureData);
		await zipReader.close();
		if (!recordInSingleDisk || !digitalSignatureOK) {
			return false;
		}
	}
	return true;
}

async function testPrependedData(signedData) {
	const prependedData = new Uint8Array([0x23, 0x21, 0x2f, 0x62, 0x69, 0x6e, 0x2f, 0x73, 0x68, 0x0a, 0x65, 0x78, 0x69, 0x74, 0x20, 0x30, 0x0a]);
	const data = new Uint8Array(prependedData.length + signedData.length);
	data.set(prependedData);
	data.set(signedData, prependedData.length);
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(data));
	const entries = await zipReader.getEntries();
	const content = await entries[1].getData(new zip.TextWriter());
	await zipReader.close();
	return entries.length == 2 &&
		entries[1].filename == "second.txt" &&
		content == TEXT_CONTENT &&
		equalArrays(zipReader.digitalSignature, SIGNATURE_DATA);
}

// two signed archives with the same layout concatenated: the stored offset of the last one lands on the
// central directory of the first, so the signature record is what locates the central directory of the last
async function testConcatenated() {
	const lastSignatureData = new Uint8Array([0x30, 0x82, 0x02, 0x01, 0xca, 0xfe, 0xba, 0xbe]);
	const firstData = await buildSignedZipFile("the first archive", SIGNATURE_DATA);
	const lastData = await buildSignedZipFile("the last archive!", lastSignatureData);
	const data = new Uint8Array(firstData.length + lastData.length);
	data.set(firstData);
	data.set(lastData, firstData.length);
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(data));
	const entries = await zipReader.getEntries();
	const content = await entries[0].getData(new zip.TextWriter());
	await zipReader.close();
	return firstData.length == lastData.length &&
		entries.length == 2 &&
		content == "the last archive!" &&
		zipReader.warnings.some(warning => warning.reason == zip.WARNING_PREPENDED_CENTRAL_DIRECTORY) &&
		equalArrays(zipReader.digitalSignature, lastSignatureData);
}

async function buildSignedZipFile(content, signatureData) {
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter(), { level: 0 });
	await zipWriter.add("first.txt", new zip.TextReader(content));
	await zipWriter.add("second.txt", new zip.TextReader(content));
	return zipWriter.close(undefined, { signCentralDirectory: () => signatureData });
}

async function getCloseError(options) {
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await zipWriter.add("entry.txt", new zip.TextReader(TEXT_CONTENT));
	try {
		await zipWriter.close(undefined, options);
	} catch (error) {
		return error;
	}
}

function equalArrays(first, second) {
	return first && second && first.length == second.length && first.every((value, index) => value == second[index]);
}
