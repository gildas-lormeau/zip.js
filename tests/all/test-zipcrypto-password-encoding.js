/* global TextEncoder */

import * as zip from "../zip-lib.js";

const TEXT_CONTENT = "Lorem ipsum";
const FILENAME = "a.txt";
const LATIN_PASSWORD = "p\u00e4ssw\u00f6rd";
const CJK_PASSWORD = "\u65e5\u672c";
const SAME_LOW_BYTES_PASSWORD = "\u00e5,";
const EMOJI_PASSWORD = "\ud83d\udd11";

// created with Info-ZIP on macOS: zip -jX -P <password> file.zip a.txt
const INFO_ZIP_LATIN = "data:application/zip;base64,UEsDBAoACQAAAA0Bml1Z+0v0FwAAAAsAAAAFAAAAYS50eHTY8V6NkfWVbS95GrOAWXjPdiw7aAaAPFBLBwhZ+0v0FwAAAAsAAABQSwECHgMKAAkAAAANAZpdWftL9BcAAAALAAAABQAAAAAAAAABAAAApIEAAAAAYS50eHRQSwUGAAAAAAEAAQAzAAAASgAAAAAA";
const INFO_ZIP_CJK = "data:application/zip;base64,UEsDBAoACQAAAA0Bml1Z+0v0FwAAAAsAAAAFAAAAYS50eHRb65/w6qkn2vkFe19BkZUqK/pChxHu4FBLBwhZ+0v0FwAAAAsAAABQSwECHgMKAAkAAAANAZpdWftL9BcAAAALAAAABQAAAAAAAAABAAAApIEAAAAAYS50eHRQSwUGAAAAAAEAAQAzAAAASgAAAAAA";
// created with zip.js 2.28.2, which used the low byte of each UTF-16 code unit
const LEGACY_LATIN = "data:application/zip;base64,UEsDBBQACQAIAAAAIVwAAAAAAAAAAAAAAAAFAAAAYS50eHRZLktB04Fs/x95D+FYJfHKF0CPpsFY6LxuUEsHCFn7S/QZAAAACwAAAFBLAQIAAxQACQAIAAAAIVxZ+0v0GQAAAAsAAAAFAAAAAAAAAAAAAACkgQAAAABhLnR4dFBLBQYAAAAAAQABADMAAABMAAAAAAA=";

export { test };

async function test() {
	zip.configure({ chunkSize: 128, useWebWorkers: true });
	try {
		await checkText(INFO_ZIP_LATIN, { password: LATIN_PASSWORD });
		await checkText(INFO_ZIP_CJK, { password: CJK_PASSWORD });
		await checkText(LEGACY_LATIN, { password: LATIN_PASSWORD });
		await checkInvalidPassword(INFO_ZIP_CJK, { password: SAME_LOW_BYTES_PASSWORD });
		for (const password of [LATIN_PASSWORD, CJK_PASSWORD, EMOJI_PASSWORD]) {
			const dataURI = await createZip(password);
			await checkText(dataURI, { password });
			await checkText(dataURI, { rawPassword: new TextEncoder().encode(password) });
		}
	} finally {
		await zip.terminateWorkers();
	}
}

async function createZip(password) {
	const zipWriter = new zip.ZipWriter(new zip.Data64URIWriter("application/zip"));
	await zipWriter.add(FILENAME, new zip.TextReader(TEXT_CONTENT), { password, zipCrypto: true });
	return zipWriter.close();
}

async function getText(dataURI, options) {
	const zipReader = new zip.ZipReader(new zip.Data64URIReader(dataURI));
	try {
		const [entry] = await zipReader.getEntries();
		return await entry.getData(new zip.TextWriter(), Object.assign({ checkCrc32: true }, options));
	} finally {
		await zipReader.close();
	}
}

async function checkText(dataURI, options) {
	const text = await getText(dataURI, options);
	if (text != TEXT_CONTENT) {
		throw new Error("unexpected content: " + text);
	}
}

async function checkInvalidPassword(dataURI, options) {
	let errorMessage;
	try {
		await getText(dataURI, options);
	} catch (error) {
		errorMessage = error.message;
	}
	if (errorMessage != zip.ERR_INVALID_PASSWORD) {
		throw new Error("unexpected result: " + errorMessage);
	}
}
