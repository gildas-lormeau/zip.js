// Runs a scenario and returns the list of the problems found.

import { createContent } from "./generate.js";

const METADATA = ["filename", "directory", "executable", "symlink", "encrypted", "zipCrypto", "compressedSize", "uncompressedSize", "crc32",
	"compressionMethod", "lastModDate", "rawLastModDate", "lastAccessDate", "creationDate", "comment", "version", "versionMadeBy", "msDosCompatible",
	"internalFileAttributes", "externalFileAttributes", "unixExternalUpper", "msdosAttributesRaw", "msdosAttributes", "uid", "gid", "unixMode",
	"setuid", "setgid", "sticky"];
// the properties returned by add() that depend on the place of the entry in the zip file
const POSITION_METADATA = ["offset", "diskNumberStart"];
const KEPT_OPTIONS = ["uid", "gid", "comment", "internalFileAttributes"];
const MIN_DOS_YEAR = 1980;
const MAX_DOS_YEAR = 2107;
const DOS_DATE_PRECISION = 2000;
const UTF8_FLAG = 0x800;

export { checkScenario };

async function checkScenario(zip, scenario) {
	const problems = new Set();
	const contents = scenario.entries.map(({ contentLength }, index) => createContent(index, contentLength));
	const refusals = [zip.ERR_INVALID_UNIX_ID_SIZE, zip.ERR_UNSUPPORTED_ENCRYPTION_USDZ, zip.ERR_UNSUPPORTED_SPLIT_USDZ];
	let volumes, addedEntries;
	try {
		({ volumes, addedEntries } = await writeArchive(zip, scenario, contents));
	} catch (error) {
		if (refusals.includes(error.message)) {
			return { refused: true, problems: [] };
		}
		return { problems: ["write: " + error.message] };
	}
	let entries;
	try {
		entries = await readEntries(zip, volumes, problems, isUnordered(scenario));
	} catch (error) {
		return { volumes, problems: ["read: " + error.message + " " + (error.reason || "")] };
	}
	if (entries.length != scenario.entries.length) {
		problems.add("wrong number of entries");
	}
	for (const entry of entries) {
		const index = scenario.entries.findIndex(({ filename }) => filename == entry.filename);
		if (index == -1) {
			problems.add("wrong filename");
			continue;
		}
		const { options } = scenario.entries[index];
		await checkContent(zip, entry, contents[index], scenario.password, "read", problems);
		checkAddedEntry(addedEntries[index], entry, scenario, index, problems);
		checkOptions(entry, options, problems);
		await checkCopy(zip, entry, contents[index], scenario, problems);
	}
	if (volumes.length == 1) {
		await checkAppendedArchive(zip, volumes[0], scenario, contents, problems, isUnordered(scenario));
	}
	return { volumes, problems: [...problems] };
}

async function writeArchive(zip, { writerOptions, entries, comment, parallel, volumeLength }, contents) {
	const volumeWriters = [];
	const zipWriter = new zip.ZipWriter(volumeLength ? createVolumeWriters(zip, volumeWriters, volumeLength) : new zip.Uint8ArrayWriter(), writerOptions);
	const addedEntries = [];
	for (let index = 0; index < entries.length; index++) {
		const { filename, directory, stream, options } = entries[index];
		const reader = stream ? new Blob([contents[index]]).stream() : new zip.Uint8ArrayReader(contents[index]);
		const addedEntry = zipWriter.add(filename, directory ? undefined : reader, { ...options, directory });
		addedEntry.catch(() => { });
		addedEntries.push(parallel ? addedEntry : await addedEntry);
	}
	const result = await Promise.all(addedEntries);
	const data = await zipWriter.close(comment ? new TextEncoder().encode(comment) : undefined);
	return { addedEntries: result, volumes: volumeLength ? await Promise.all(volumeWriters.map(writer => writer.getData())) : [data] };
}

function* createVolumeWriters(zip, volumeWriters, maxSize) {
	while (true) {
		const writer = new zip.Uint8ArrayWriter();
		writer.maxSize = maxSize;
		volumeWriters.push(writer);
		yield writer;
	}
}

// The entries can be written in another order than the one of the calls to add()
function isUnordered({ parallel, writerOptions, entries }) {
	return parallel && entries.some(({ options }) => !(options.keepOrder ?? writerOptions.keepOrder ?? true));
}

async function readEntries(zip, volumes, problems, unordered) {
	const readers = volumes.map(volume => new zip.Uint8ArrayReader(volume));
	const zipReader = new zip.ZipReader(readers.length > 1 ? readers : readers[0], { strictness: "strict", checkCrc32: true });
	const entries = await zipReader.getEntries();
	(zipReader.warnings || [])
		.filter(({ reason }) => reason != zip.WARNING_UNSORTED_CENTRAL_DIRECTORY || !unordered)
		.forEach(({ reason }) => problems.add("warning: " + reason));
	return entries;
}

async function checkContent(zip, entry, expectedContent, password, label, problems) {
	if (entry.directory) {
		return;
	}
	try {
		const content = await entry.getData(new zip.Uint8ArrayWriter(), { password });
		if (!isSameContent(content, expectedContent)) {
			problems.add(label + ": wrong content");
		}
		(entry.warnings || []).forEach(({ reason }) => problems.add(label + ": warning: " + reason));
	} catch (error) {
		problems.add(label + ": " + error.message + " " + (error.reason || ""));
	}
}

// The entry returned by add() must describe the one that is stored
function checkAddedEntry(addedEntry, entry, { volumeLength }, index, problems) {
	for (const name of [...METADATA, ...(volumeLength ? [] : POSITION_METADATA)]) {
		const value = addedEntry[name];
		if (isSame(value, entry[name])) {
			continue;
		}
		// the crc32 of a directory is not computed, and the one of an entry encrypted with AES is not stored
		if (name == "crc32" && value === undefined && (entry.directory || (entry.encrypted && !entry.zipCrypto))) {
			continue;
		}
		// the ids are stored together, the one that is not set is stored as 0
		if (["uid", "gid"].includes(name) && value === undefined && !entry[name]) {
			continue;
		}
		// the local header of a directory is not read, and it is the only one that holds these values
		if (["uid", "gid", "lastAccessDate", "creationDate"].includes(name) && entry.directory && entry[name] === undefined) {
			continue;
		}
		problems.add("add() returns another value: " + name);
	}
}

function checkOptions(entry, options, problems) {
	for (const name of KEPT_OPTIONS) {
		if (options[name] !== undefined && !isSame(entry[name], options[name]) && !(entry.directory && entry[name] === undefined)) {
			problems.add("option not stored: " + name);
		}
	}
	const { lastModDate } = options;
	const year = lastModDate.getFullYear();
	if (year >= MIN_DOS_YEAR && year <= MAX_DOS_YEAR && Math.abs(lastModDate - entry.lastModDate) >= DOS_DATE_PRECISION) {
		problems.add("option not stored: lastModDate");
	}
}

async function checkCopy(zip, entry, content, { password, copy: { passThrough, options } }, problems) {
	const label = "copy";
	const changedPassword = "another password";
	const copyOptions = { ...options, entry, passThrough };
	let copiedPassword = password;
	if (entry.encrypted && passThrough !== true) {
		copiedPassword = copyOptions.password = changedPassword;
	}
	let copiedEntry;
	try {
		const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
		const data = entry.directory ? undefined : await entry.getData(new zip.Uint8ArrayWriter(), { password, passThrough });
		await zipWriter.add(entry.filename, data && new zip.Uint8ArrayReader(data), copyOptions);
		[copiedEntry] = await readEntries(zip, [await zipWriter.close()], problems);
	} catch (error) {
		if (error.message != zip.ERR_ZIP_CRYPTO_LAST_MOD_DATE || !options.lastModDate) {
			problems.add(label + ": " + error.message + " " + (error.reason || ""));
		}
		return;
	}
	await checkContent(zip, copiedEntry, content, copiedPassword, label, problems);
	checkCopiedMetadata(entry, copiedEntry, passThrough, options, problems);
}

function checkCopiedMetadata(entry, copiedEntry, passThrough, options, problems) {
	const ignoredMetadata = [...Object.keys(options)];
	if (options.lastModDate) {
		ignoredMetadata.push("rawLastModDate");
	}
	// the version of a directory is not copied
	if (options.zip64 !== undefined || options.dataDescriptor !== undefined || entry.directory) {
		ignoredMetadata.push("version");
	}
	if (passThrough !== true) {
		ignoredMetadata.push("compressedSize", "version", "zipCrypto", "crc32");
	}
	if (!passThrough) {
		ignoredMetadata.push("compressionMethod", "rawLastModDate");
	}
	for (const name of METADATA) {
		if (ignoredMetadata.includes(name) || isSame(entry[name], copiedEntry[name])) {
			continue;
		}
		// the NTFS field is written only when there is a creation date or an access date
		if (name == "lastModDate" && entry.extraFieldNTFS && !copiedEntry.extraFieldNTFS && entry.lastModDate - copiedEntry.lastModDate < 1000) {
			continue;
		}
		problems.add("copy has another value: " + name);
	}
	const isUTF8 = ({ rawBitFlag }) => Boolean(rawBitFlag & UTF8_FLAG);
	if (isUTF8(entry) && !isUTF8(copiedEntry)) {
		problems.add("copy has another value: UTF-8 flag");
	}
}

async function checkAppendedArchive(zip, archive, { entries, password }, contents, problems, unordered) {
	const label = "appendZip()";
	try {
		const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
		await zipWriter.add("first.txt", new zip.TextReader("first"));
		await zipWriter.appendZip(new zip.Uint8ArrayReader(archive));
		await zipWriter.add("last.txt", new zip.TextReader("last"));
		const appendedEntries = await readEntries(zip, [await zipWriter.close()], problems, unordered);
		if (appendedEntries.length != entries.length + 2) {
			problems.add(label + ": wrong number of entries");
		}
		for (const entry of appendedEntries) {
			const index = entries.findIndex(({ filename }) => filename == entry.filename);
			if (index != -1) {
				await checkContent(zip, entry, contents[index], password, label, problems);
			}
		}
	} catch (error) {
		problems.add(label + ": " + error.message + " " + (error.reason || ""));
	}
}

function isSameContent(content, otherContent) {
	return content.length == otherContent.length && content.every((byteValue, index) => byteValue == otherContent[index]);
}

function isSame(value, otherValue) {
	return serialize(value) === serialize(otherValue);
}

function serialize(value) {
	return typeof value == "bigint" ? String(value) : JSON.stringify(value);
}
