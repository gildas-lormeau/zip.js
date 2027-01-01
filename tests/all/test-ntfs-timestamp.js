/* global Blob */

import * as zip from "../zip-lib.js";

const TEXT_CONTENT = "Lorem ipsum dolor sit amet";
const FILENAME = "lorem.txt";
const BLOB = new Blob([TEXT_CONTENT], { type: zip.getMimeType(FILENAME) });
const IN_RANGE_DATE = new Date(2021, 0, 1, 12, 30, 20);
const SUB_SECOND_DATE = new Date(IN_RANGE_DATE.getTime() + 750);
const OUT_OF_RANGE_DATE = new Date(2040, 4, 15, 12, 30, 20);
const ANCIENT_DATE = new Date(1500, 0, 1);
const MAX_JS_DATE = new Date(8640000000000000);
const MIN_DOS_DATE = new Date(1980, 0, 1);
const SEVEN_ZIP_DATE = new Date("2021-01-01T12:30:20Z");
const SEVEN_ZIP_ACCESS_DATE = new Date("2026-12-31T05:16:05.872Z");
const JAVA_DATE = new Date("2040-01-02T03:04:05Z");
const MIN_NTFS_DATE_TIME = -11644473600000;
const MAX_NTFS_DATE_TIME = Number((BigInt("0x7fffffffffffffff") / BigInt(10000)) - BigInt(11644473600000));

// created with 7-Zip 26.06: 7zz a file.zip a.txt
const SEVEN_ZIP_DEFAULT = "data:application/zip;base64,UEsDBAoAAAAAAMpjIVJZ+0v0CwAAAAsAAAAFAAAAYS50eHRMb3JlbSBpcHN1bVBLAQI/AwoAAAAAAMpjIVJZ+0v0CwAAAAsAAAAFACQAAAAAAAAAIICkgQAAAABhLnR4dAoAIAAAAAAAAQAYAABWON454NYBAAAAAAAAAAAAAAAAAAAAAFBLBQYAAAAAAQABAFcAAAAuAAAAAAA=";
// created with 7-Zip 26.06: 7zz a -mtm=off -mta=on file.zip a.txt
const SEVEN_ZIP_ACCESS_DATE_ONLY = "data:application/zip;base64,UEsDBAoAAAAAAAAAIQBZ+0v0CwAAAAsAAAAFAAAAYS50eHRMb3JlbSBpcHN1bVBLAQI/AwoAAAAAAAAAIQBZ+0v0CwAAAAsAAAAFACQAAAAAAAAAIICkgQAAAABhLnR4dAoAIAAAAAAAAQAYAAAAAAAAAAAAGW5oCeaY3QEAAAAAAAAAAFBLBQYAAAAAAQABAFcAAAAuAAAAAAA=";
// created with java.util.zip.ZipOutputStream (OpenJDK) and setLastModifiedTime(2040-01-02T03:04:05Z)
const JAVA_FAR_DATE = "data:application/zip;base64,UEsDBBQACAgIAIIYIngAAAAAAAAAAAAAAAAFACQAYS50eHQKACAAAAAAAAEAGACAwFuOZC3sAQAAAAAAAACAAAAAAAAAAIDzyS9KzVXILCguzQUAUEsHCFn7S/QNAAAACwAAAFBLAQIUABQACAgIAIIYInhZ+0v0DQAAAAsAAAAFACQAAAAAAAAAAAAAAAAAAABhLnR4dAoAIAAAAAAAAQAYAIDAW45kLewBAAAAAAAAAIAAAAAAAAAAgFBLBQYAAAAAAQABAFcAAABkAAAAAAA=";
// created with 7-Zip 25.00 on Windows: 7z a -tzip file.zip a.txt
const SEVEN_ZIP_SUB_SECOND = "data:application/zip;base64,UEsDBAoAAAAAAC+wIV6uZCWSCAAAAAgAAAAFAAAAYS50eHRoZWxsbyANClBLAQI/AAoAAAAAAC+wIV6uZCWSCAAAAAgAAAAFACQAAAAAAAAAIAAAAAAAAABhLnR4dAoAIAAAAAAAAQAYAI/Kt0Uzmt0BAAAAAAAAAAAAAAAAAAAAAFBLBQYAAAAAAQABAFcAAAArAAAAAAA=";
const SEVEN_ZIP_SUB_SECOND_DATE = new Date("2027-01-01T21:01:29.466Z");

export { test };

async function test() {
	zip.configure({ chunkSize: 128, useWebWorkers: true });
	const defaultEntry = await writeAndReadEntry({ lastModDate: IN_RANGE_DATE });
	if (defaultEntry.extraFieldNTFS || !defaultEntry.extraFieldExtendedTimestamp ||
		defaultEntry.lastModDate.getTime() != IN_RANGE_DATE.getTime()) {
		throw new Error();
	}
	const outOfRangeEntry = await writeAndReadEntry({ lastModDate: OUT_OF_RANGE_DATE });
	if (!outOfRangeEntry.extraFieldNTFS || outOfRangeEntry.extraFieldExtendedTimestamp ||
		outOfRangeEntry.lastModDate.getTime() != OUT_OF_RANGE_DATE.getTime()) {
		throw new Error();
	}
	const creationDateEntry = await writeAndReadEntry({ lastModDate: IN_RANGE_DATE, creationDate: IN_RANGE_DATE });
	if (!creationDateEntry.extraFieldNTFS || creationDateEntry.creationDate.getTime() != IN_RANGE_DATE.getTime()) {
		throw new Error();
	}
	if (creationDateEntry.rawCreationDate !== creationDateEntry.extraFieldNTFS.rawCreationDate ||
		creationDateEntry.rawLastAccessDate !== creationDateEntry.extraFieldNTFS.rawLastAccessDate ||
		typeof creationDateEntry.rawCreationDate != "bigint" ||
		typeof creationDateEntry.rawLastModDate != "number") {
		throw new Error();
	}
	const subSecondEntry = await writeAndReadEntry({ lastModDate: SUB_SECOND_DATE, creationDate: IN_RANGE_DATE });
	if (!subSecondEntry.extraFieldNTFS || !subSecondEntry.extraFieldExtendedTimestamp ||
		subSecondEntry.lastModDate.getTime() != SUB_SECOND_DATE.getTime() ||
		subSecondEntry.extraFieldExtendedTimestamp.lastModDate.getTime() != IN_RANGE_DATE.getTime()) {
		throw new Error("the NTFS timestamp must win over the extended timestamp on lastModDate");
	}
	const forcedEntry = await writeAndReadEntry({ lastModDate: IN_RANGE_DATE }, { ntfsTimestamp: true });
	if (!forcedEntry.extraFieldNTFS) {
		throw new Error();
	}
	const disabledEntry = await writeAndReadEntry({ lastModDate: IN_RANGE_DATE, creationDate: IN_RANGE_DATE, ntfsTimestamp: false });
	if (disabledEntry.extraFieldNTFS || !disabledEntry.extraFieldExtendedTimestamp) {
		throw new Error();
	}
	const ancientDateEntry = await writeAndReadEntry({ lastModDate: ANCIENT_DATE });
	if (!ancientDateEntry.extraFieldNTFS || ancientDateEntry.lastModDate.getTime() != MIN_NTFS_DATE_TIME) {
		throw new Error();
	}
	const maxDateEntry = await writeAndReadEntry({ lastModDate: MAX_JS_DATE });
	if (!maxDateEntry.extraFieldNTFS || maxDateEntry.lastModDate.getTime() != MAX_NTFS_DATE_TIME) {
		throw new Error();
	}
	const ancientAccessDateEntry = await writeAndReadEntry({ lastModDate: IN_RANGE_DATE, lastAccessDate: ANCIENT_DATE });
	if (!ancientAccessDateEntry.extraFieldNTFS || ancientAccessDateEntry.extraFieldNTFS.lastAccessDate.getTime() != MIN_NTFS_DATE_TIME) {
		throw new Error();
	}
	await checkCentralDatesWinOverLocalDates();
	await checkUnsetDates();
	await checkDatesNotPassed();
	await checkCopiedMilliseconds();
	await checkMillisecondsNotStored();
	await zip.terminateWorkers();
}

// the NTFS field of the local header is read when the data is read, but the central directory stays the
// source of the access and creation dates when it holds them
async function checkCentralDatesWinOverLocalDates() {
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await zipWriter.add(FILENAME, new zip.BlobReader(BLOB), { lastModDate: IN_RANGE_DATE, lastAccessDate: IN_RANGE_DATE, creationDate: IN_RANGE_DATE });
	const data = await zipWriter.close();
	const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
	let offset = 30 + view.getUint16(26, true);
	const extraFieldEnd = offset + view.getUint16(28, true);
	while (offset < extraFieldEnd && view.getUint16(offset, true) != 0x000a) {
		offset += 4 + view.getUint16(offset + 2, true);
	}
	if (offset >= extraFieldEnd || view.getUint16(offset + 8, true) != 0x0001) {
		throw new Error("expected an NTFS field in the local header");
	}
	const patchedTime = view.getBigUint64(offset + 12 + 8, true) + BigInt(10000 * 60000);
	view.setBigUint64(offset + 12 + 8, patchedTime, true);
	view.setBigUint64(offset + 12 + 16, patchedTime, true);
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(data));
	const [entry] = await zipReader.getEntries();
	await entry.getData(new zip.TextWriter());
	await zipReader.close();
	if (entry.lastAccessDate.getTime() != IN_RANGE_DATE.getTime() || entry.creationDate.getTime() != IN_RANGE_DATE.getTime()) {
		throw new Error("expected the access and creation dates of the central directory to win over the local header");
	}
}

async function checkUnsetDates() {
	const defaultEntry = await readFirstEntry(SEVEN_ZIP_DEFAULT);
	checkDates(defaultEntry, { lastModDate: SEVEN_ZIP_DATE });
	checkDates(defaultEntry.extraFieldNTFS, { lastModDate: SEVEN_ZIP_DATE });
	if (defaultEntry.rawCreationDate !== BigInt(0) || defaultEntry.extraFieldNTFS.rawCreationDate !== BigInt(0)) {
		throw new Error("the raw value of an unset date must be kept");
	}
	const accessDateOnlyEntry = await readFirstEntry(SEVEN_ZIP_ACCESS_DATE_ONLY);
	checkDates(accessDateOnlyEntry, { lastModDate: MIN_DOS_DATE, lastAccessDate: SEVEN_ZIP_ACCESS_DATE });
	checkDates(accessDateOnlyEntry.extraFieldNTFS, { lastAccessDate: SEVEN_ZIP_ACCESS_DATE });
	checkDates(await readFirstEntry(JAVA_FAR_DATE), { lastModDate: JAVA_DATE });
}

// a date that is not passed is stored as unset instead of being replaced by the last modification date
async function checkDatesNotPassed() {
	for (const options of [
		{ lastModDate: IN_RANGE_DATE, lastAccessDate: SUB_SECOND_DATE },
		{ lastModDate: IN_RANGE_DATE, creationDate: SUB_SECOND_DATE },
		{ lastModDate: OUT_OF_RANGE_DATE },
		{ lastModDate: IN_RANGE_DATE, ntfsTimestamp: true }
	]) {
		const entry = await writeAndReadEntry(options);
		checkDates(entry, options);
		checkDates(entry.extraFieldNTFS, options);
		if (!options.lastAccessDate && entry.extraFieldNTFS.rawLastAccessDate !== BigInt(0) ||
			!options.creationDate && entry.extraFieldNTFS.rawCreationDate !== BigInt(0)) {
			throw new Error("expected the dates that are not passed to be stored as unset");
		}
	}
}

// 7-Zip stores the last modification date only by default, and this date has milliseconds: a copy has to keep
// them although no access or creation date is set
async function checkCopiedMilliseconds() {
	const entry = await readEntry(new zip.Data64URIReader(SEVEN_ZIP_SUB_SECOND));
	checkDates(entry, { lastModDate: SEVEN_ZIP_SUB_SECOND_DATE });
	for (const passThrough of [undefined, true, "compressed"]) {
		checkCopy(await copyEntry(entry, { passThrough }), { lastModDate: SEVEN_ZIP_SUB_SECOND_DATE }, true);
	}
	const zipFs = new zip.fs.FS();
	await zipFs.importData64URI(SEVEN_ZIP_SUB_SECOND);
	const exportedData = await zipFs.exportUint8Array();
	checkCopy(await readEntry(new zip.Uint8ArrayReader(exportedData)), { lastModDate: SEVEN_ZIP_SUB_SECOND_DATE }, true);
	if (await zipFs.getExportedSize({ readerOptions: { passThrough: true } }) != (await zipFs.exportUint8Array({ readerOptions: { passThrough: true } })).length) {
		throw new Error("unexpected exported size");
	}
}

// the field is not needed without milliseconds, and the options of the caller always win
async function checkMillisecondsNotStored() {
	const truncatedDate = new Date("2027-01-01T21:01:29.000Z");
	const entry = await readEntry(new zip.Data64URIReader(SEVEN_ZIP_SUB_SECOND));
	checkCopy(await copyEntry(entry, { ntfsTimestamp: false }), { lastModDate: truncatedDate }, false);
	checkCopy(await copyEntry(entry, {}, { ntfsTimestamp: false }), { lastModDate: truncatedDate }, false);
	checkCopy(await copyEntry(entry, { lastModDate: SUB_SECOND_DATE }), { lastModDate: IN_RANGE_DATE }, false);
	checkCopy(await copyEntry(await readFirstEntry(SEVEN_ZIP_DEFAULT)), { lastModDate: SEVEN_ZIP_DATE }, false);
	checkCopy(await writeAndReadEntry({ lastModDate: SUB_SECOND_DATE }), { lastModDate: IN_RANGE_DATE }, false);
	const zipFs = new zip.fs.FS();
	await zipFs.importData64URI(SEVEN_ZIP_SUB_SECOND);
	for (const [options, lastModDate] of [[{ ntfsTimestamp: false }, truncatedDate], [{ lastModDate: SUB_SECOND_DATE }, IN_RANGE_DATE]]) {
		checkCopy(await readEntry(new zip.Uint8ArrayReader(await zipFs.exportUint8Array(options))), { lastModDate }, false);
	}
}

function checkCopy(entry, expectedDates, expectedFieldNTFS) {
	checkDates(entry, expectedDates);
	if (Boolean(entry.extraFieldNTFS) != expectedFieldNTFS) {
		throw new Error(expectedFieldNTFS ? "expected an NTFS field" : "unexpected NTFS field");
	}
}

async function copyEntry(entry, options = {}, writerOptions = {}) {
	const { passThrough } = options;
	const data = await entry.getData(new zip.Uint8ArrayWriter(), { passThrough });
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter(), writerOptions);
	await zipWriter.add(entry.filename, new zip.Uint8ArrayReader(data), Object.assign({ entry }, options));
	return readEntry(new zip.Uint8ArrayReader(await zipWriter.close()));
}

async function readEntry(reader) {
	const zipReader = new zip.ZipReader(reader);
	const [entry] = await zipReader.getEntries();
	await zipReader.close();
	return entry;
}

function checkDates(dates, expectedDates) {
	for (const propertyName of ["lastModDate", "lastAccessDate", "creationDate"]) {
		const date = dates[propertyName];
		const expectedDate = expectedDates[propertyName];
		if ((date && date.getTime()) !== (expectedDate && expectedDate.getTime())) {
			throw new Error(`unexpected ${propertyName}: ${date && date.toISOString()}`);
		}
	}
}

async function readFirstEntry(dataURI) {
	const zipReader = new zip.ZipReader(new zip.Data64URIReader(dataURI));
	const [entry] = await zipReader.getEntries();
	if (await entry.getData(new zip.TextWriter()) != "Lorem ipsum") {
		throw new Error();
	}
	await zipReader.close();
	return entry;
}

async function writeAndReadEntry(options, writerOptions = {}) {
	const blobWriter = new zip.BlobWriter("application/zip");
	const zipWriter = new zip.ZipWriter(blobWriter, writerOptions);
	await zipWriter.add(FILENAME, new zip.BlobReader(BLOB), options);
	await zipWriter.close();
	const zipReader = new zip.ZipReader(new zip.BlobReader(await blobWriter.getData()));
	const entries = await zipReader.getEntries();
	await zipReader.close();
	return entries[0];
}
