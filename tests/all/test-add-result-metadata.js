import * as zip from "../zip-lib.js";

export { test };

// The entry returned by ZipWriter#add() must describe what is written, i.e. match the entry read back.

const ATTRIBUTE_PROPERTY_NAMES = ["executable", "symlink", "setuid", "setgid", "sticky", "unixMode", "msDosCompatible", "versionMadeBy", "externalFileAttributes", "unixExternalUpper"];
const ATTRIBUTE_CASES = [
	{ name: "default", options: {}, expected: { unixMode: 0o100644, setuid: false, msDosCompatible: false } },
	{ name: "setuid", options: { setuid: true }, expected: { setuid: true, setgid: false, unixMode: 0o104644 } },
	{ name: "setgid and sticky in the mode", options: { unixMode: 0o3755 }, expected: { setuid: false, setgid: true, sticky: true } },
	{ name: "MS-DOS", options: { msDosCompatible: true }, expected: { setuid: false, setgid: false, sticky: false, unixMode: undefined, msDosCompatible: true } },
	{ name: "MS-DOS with ignored setuid", options: { msDosCompatible: true, setuid: true }, expected: { setuid: false } },
	{ name: "MS-DOS symlink", options: { msDosCompatible: true, externalFileAttributes: 0xa1ff0000 }, expected: { symlink: true, unixMode: 0o120777 } },
	{ name: "MS-DOS with special bits", options: { msDosCompatible: true, externalFileAttributes: 0x8fed0000 }, expected: { setuid: true, setgid: true, sticky: true } },
	{ name: "no attributes", options: { externalFileAttributes: 0 }, expected: { unixMode: undefined } },
	{ name: "MS-DOS platform in versionMadeBy", options: { versionMadeBy: 20 }, expected: { msDosCompatible: true } },
	{ name: "Unix platform in versionMadeBy", options: { msDosCompatible: true, versionMadeBy: 0x314 }, expected: { msDosCompatible: false } }
];

async function test() {
	zip.configure({ chunkSize: 128, useWebWorkers: false });
	for (const testCase of ATTRIBUTE_CASES) {
		await checkCase(testCase, ATTRIBUTE_PROPERTY_NAMES);
	}
	await zip.terminateWorkers();
}

async function checkCase({ name, options, expected }, propertyNames) {
	const blobWriter = new zip.BlobWriter("application/zip");
	const zipWriter = new zip.ZipWriter(blobWriter);
	const addedEntry = await zipWriter.add("file.txt", new zip.TextReader("content"), options);
	await zipWriter.close();
	const zipReader = new zip.ZipReader(new zip.BlobReader(await blobWriter.getData()));
	const [entry] = await zipReader.getEntries();
	await zipReader.close();
	for (const propertyName of propertyNames) {
		const addedValue = getComparableValue(addedEntry[propertyName]);
		const readValue = getComparableValue(entry[propertyName]);
		if (addedValue !== readValue) {
			throw new Error(`${name}: add() returned ${propertyName} ${addedValue} but the entry is read as ${readValue}`);
		}
	}
	for (const [propertyName, expectedValue] of Object.entries(expected)) {
		const value = getComparableValue(entry[propertyName]);
		if (value !== getComparableValue(expectedValue)) {
			throw new Error(`${name}: expected ${propertyName} ${getComparableValue(expectedValue)} got ${value}`);
		}
	}
}

function getComparableValue(value) {
	return value instanceof Date ? value.getTime() : value;
}
