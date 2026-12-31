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
	{ name: "mode without permissions", options: { unixMode: 0 }, expected: { unixMode: 0o100000 } },
	{ name: "mode without owner permissions", options: { unixMode: 0o022 }, expected: { unixMode: 0o100022 } },
	{ name: "setuid without permissions", options: { unixMode: 0o4000 }, expected: { unixMode: 0o104000, setuid: true } },
	{ name: "no attributes", options: { externalFileAttributes: 0 }, expected: { unixMode: undefined } },
	{ name: "MS-DOS platform in versionMadeBy", options: { versionMadeBy: 20 }, expected: { msDosCompatible: true } },
	{ name: "Unix platform in versionMadeBy", options: { msDosCompatible: true, versionMadeBy: 0x314 }, expected: { msDosCompatible: false } }
];

const LAST_MODIFICATION_DATE = new Date(Date.UTC(2024, 3, 5, 6, 7, 9, 123));
const LAST_ACCESS_DATE = new Date(Date.UTC(2024, 3, 6, 6, 7, 9, 456));
const CREATION_DATE = new Date(Date.UTC(2024, 3, 4, 6, 7, 9, 789));
const DATES = { lastModDate: LAST_MODIFICATION_DATE, lastAccessDate: LAST_ACCESS_DATE, creationDate: CREATION_DATE };
const ANCIENT_DATE = new Date(Date.UTC(1500, 0, 1));
const MAX_JS_DATE = new Date(8640000000000000);
const MIN_NTFS_DATE = new Date(Date.UTC(1601, 0, 1));
const MAX_NTFS_DATE = new Date("+030828-09-14T02:48:05.477Z");
const PASSWORD = "password";
const CONTENT_PROPERTY_NAMES = ["compressionMethod", "encrypted", "zipCrypto", "lastModDate", "rawLastModDate", "lastAccessDate", "creationDate"];
const CONTENT_CASES = [
	{ name: "AES", options: { password: PASSWORD }, expected: { compressionMethod: 8, zipCrypto: false } },
	{ name: "stored AES", options: { password: PASSWORD, level: 0 }, expected: { compressionMethod: 0 } },
	{ name: "ZipCrypto", options: { password: PASSWORD, zipCrypto: true }, expected: { compressionMethod: 8, zipCrypto: true } },
	{ name: "ZipCrypto without password", options: { zipCrypto: true }, expected: { zipCrypto: false } },
	{ name: "dates", options: DATES, expected: DATES },
	{
		name: "dates without NTFS field", options: { ...DATES, ntfsTimestamp: false }, expected: {
			lastModDate: truncateToSecond(LAST_MODIFICATION_DATE),
			lastAccessDate: truncateToSecond(LAST_ACCESS_DATE),
			creationDate: truncateToSecond(CREATION_DATE)
		}
	},
	{ name: "dates without extended timestamp", options: { ...DATES, extendedTimestamp: false }, expected: { lastAccessDate: undefined, creationDate: undefined } },
	{
		name: "NTFS field without access and creation dates", options: { lastModDate: LAST_MODIFICATION_DATE, ntfsTimestamp: true }, expected: {
			lastModDate: LAST_MODIFICATION_DATE,
			lastAccessDate: undefined,
			creationDate: undefined
		}
	},
	{
		name: "access date without creation date", options: { lastModDate: LAST_MODIFICATION_DATE, lastAccessDate: LAST_ACCESS_DATE }, expected: {
			lastModDate: LAST_MODIFICATION_DATE,
			lastAccessDate: LAST_ACCESS_DATE,
			creationDate: undefined
		}
	},
	{
		name: "dates before the NTFS range", options: { lastModDate: ANCIENT_DATE, lastAccessDate: ANCIENT_DATE, creationDate: ANCIENT_DATE }, expected: {
			lastModDate: MIN_NTFS_DATE,
			lastAccessDate: MIN_NTFS_DATE,
			creationDate: MIN_NTFS_DATE
		}
	},
	{
		name: "dates after the NTFS range", options: { lastModDate: MAX_JS_DATE, lastAccessDate: MAX_JS_DATE, creationDate: MAX_JS_DATE }, expected: {
			lastModDate: MAX_NTFS_DATE,
			lastAccessDate: MAX_NTFS_DATE,
			creationDate: MAX_NTFS_DATE
		}
	}
];

async function test() {
	zip.configure({ chunkSize: 128, useWebWorkers: false });
	for (const testCase of ATTRIBUTE_CASES) {
		await checkCase(testCase, ATTRIBUTE_PROPERTY_NAMES);
	}
	for (const testCase of CONTENT_CASES) {
		await checkCase(testCase, CONTENT_PROPERTY_NAMES);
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
	// reads the local header, which is the only one to hold the access and creation dates of the extended timestamp
	await entry.getData(new zip.TextWriter(), { password: options.password });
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

function truncateToSecond(date) {
	return new Date(Math.floor(date.getTime() / 1000) * 1000);
}

function getComparableValue(value) {
	return value instanceof Date ? value.getTime() : value;
}
