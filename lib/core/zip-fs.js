/*
 Copyright (c) 2022 Gildas Lormeau. All rights reserved.

 Redistribution and use in source and binary forms, with or without
 modification, are permitted provided that the following conditions are met:

 1. Redistributions of source code must retain the above copyright notice,
 this list of conditions and the following disclaimer.

 2. Redistributions in binary form must reproduce the above copyright 
 notice, this list of conditions and the following disclaimer in 
 the documentation and/or other materials provided with the distribution.

 3. The names of the authors may not be used to endorse or promote products
 derived from this software without specific prior written permission.

 THIS SOFTWARE IS PROVIDED ''AS IS'' AND ANY EXPRESSED OR IMPLIED WARRANTIES,
 INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND
 FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL JCRAFT,
 INC. OR ANY CONTRIBUTORS TO THIS SOFTWARE BE LIABLE FOR ANY DIRECT, INDIRECT,
 INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
 LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA,
 OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF
 LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING
 NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE,
 EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */

/* global WritableStream, AbortController */
// deno-lint-ignore-file no-this-alias

import {
	initStream,
	Reader,
	TextReader,
	TextWriter,
	getTextSize,
	Data64URIReader,
	Data64URIWriter,
	Uint8ArrayReader,
	Uint8ArrayWriter,
	BlobReader,
	BlobWriter,
	HttpReader,
	GenericWriter,
	ownsWritable
} from "./io.js";
import {
	ZipReader,
	ERR_INVALID_PASSWORD,
	ERR_ENCRYPTED,
	ERR_INVALID_CRC32,
	ERR_INVALID_UNCOMPRESSED_SIZE,
	ERR_INVALID_COMPRESSED_DATA,
	ERR_INVALID_AUTHENTICATION_CODE,
	ERR_UNSAFE_FILENAME
} from "./zip-reader.js";
import {
	ZipWriter,
	getEntriesSize,
	getSourceEntryOptions,
	checkZipCryptoDate,
	preserveLastModDate
} from "./zip-writer.js";
import {
	Entry
} from "./zip-entry.js";
import { checkSignalOption, throwIfAborted, getAbortReason, checkPassThroughOption, checkReaderOptionsObject, checkFunctionOption, PASS_THROUGH_COMPRESSED, ERR_INVALID_READER_OPTIONS } from "./options.js";
import { getConfiguration } from "./configuration.js";
import { ProgressWatcherStream, callHandler } from "./codec-worker.js";
import {
	BITFLAG_STRONG_ENCRYPTION,
	GET_LOCAL_METADATA,
	PARENT_DIRECTORY_REGEXP,
	DRIVE_LETTER_REGEXP,
	UNDEFINED_VALUE,
	FUNCTION_TYPE,
	STRING_TYPE
} from "./constants.js";
import { toExactUint8Array } from "./util/array.js";
import { toCompatibleReadable, toCompatibleWritable } from "./util/compatible-streams.js";
import { isErrorObject } from "./util/error.js";

const ERR_ENTRY_EXISTS = "Entry filename already exists";
const ERR_INVALID_FS_ENTRY = "Entry does not belong to the current filesystem";
const ERR_DUPLICATE_IMPORTED_ENTRY = "Duplicate entry filename in the imported zip file";
const ERR_INVALID_DUPLICATES = "Invalid duplicates option (must be \"throw\", \"keep-first\" or \"keep-last\")";
const ERR_ANCESTOR_ENTRY = "Entry is an ancestor of target entry";
const ERR_ROOT_DIRECTORY_NOT_MOVABLE = "Root directory cannot be moved";
const ERR_TARGET_NOT_DIRECTORY = "Target entry is not a directory";
const ERR_PARENT_NOT_DIRECTORY = "Parent entry is not a directory";
const ERR_READABLE_CONSUMED = "Readable stream already consumed";
const DUPLICATES_THROW = "throw";
const DUPLICATES_KEEP_FIRST = "keep-first";
const DUPLICATES_KEEP_LAST = "keep-last";
const DUPLICATES_VALUES = new Set([DUPLICATES_THROW, DUPLICATES_KEEP_FIRST, DUPLICATES_KEEP_LAST]);
const ERR_INVALID_PASS_THROUGH = "Invalid passThrough option (use readerOptions.passThrough or set uncompressedSize for each entry)";
const ERR_UNSUPPORTED_PASS_THROUGH_VALUE = "The 'compressed' passThrough option is only supported by Entry#getData() and ZipWriter#add()";
const ERR_INVALID_PASSWORDS = "Invalid passwords option (must be an array of strings)";
const ERR_INVALID_REQUEST_PASSWORD = "Invalid requestPassword option (must be a function returning a string or undefined)";
const ERR_ABORT_EXPORT = "zipjs-abort-export";
const ABORT_ERROR_NAME = "AbortError";
const EMPTY_RAW_PASSWORD = new Uint8Array(0);
const TREE_ID = Symbol();
const CHILD_NAMES = new WeakMap();
const ENTRY_NAME = Symbol();
const FALSE_ACCEPT_ERRORS = new Set([ERR_INVALID_CRC32, ERR_INVALID_UNCOMPRESSED_SIZE, ERR_INVALID_COMPRESSED_DATA, ERR_INVALID_AUTHENTICATION_CODE]);
const DIRECTORY_METADATA_OPTIONS = [
	"comment", "lastModDate", "rawLastModDate", "lastAccessDate", "creationDate",
	"extraField", "localExtraField", "centralExtraField", "version", "versionMadeBy",
	"internalFileAttributes", "externalFileAttributes", "msDosCompatible", "msdosAttributes", "msdosAttributesRaw",
	"uid", "gid", "unixMode", "executable", "setuid", "setgid", "sticky"
];

class ZipEntry {

	constructor(fs, name, params, parent) {
		const zipEntry = this;
		if (parent) {
			checkTree(fs, parent);
			if (parent.getChildByName(name)) {
				throw new Error(ERR_ENTRY_EXISTS);
			}
		}
		if (!params) {
			params = {};
		}
		Object.assign(zipEntry, {
			fs,
			[TREE_ID]: fs.root ? fs.root[TREE_ID] : Symbol(),
			name,
			data: params.data,
			options: params.options && Object.assign({}, params.options),
			id: fs.entryIdCounter++,
			parent,
			children: [],
			uncompressedSize: params.uncompressedSize || 0,
			undeterminedSize: params.undeterminedSize || params.uncompressedSize === UNDEFINED_VALUE,
			passThrough: params.passThrough,
			defaultLastModDate: params.defaultLastModDate || new Date()
		});
		if (parent || !fs.root) {
			fs.entries[zipEntry.id] = zipEntry;
		}
		if (parent) {
			attach(parent, zipEntry);
		}
	}

	get name() {
		return this[ENTRY_NAME];
	}

	set name(name) {
		const { parent } = this;
		if (parent) {
			forgetChildName(parent.children, this);
		}
		this[ENTRY_NAME] = name;
		if (parent) {
			rememberChildName(parent.children, this);
		}
	}

	getFullname() {
		return this.getRelativeName();
	}

	getRelativeName(ancestor = this.fs.root) {
		const zipEntry = this;
		let relativeName = zipEntry.name;
		let entry = zipEntry.parent;
		while (entry && entry != ancestor) {
			relativeName = (entry.name ? entry.name + "/" : "") + relativeName;
			entry = entry.parent;
		}
		return relativeName;
	}

	isDescendantOf(ancestor) {
		let entry = this.parent;
		while (entry && entry !== ancestor) {
			entry = entry.parent;
		}
		return Boolean(entry);
	}

	rename(name) {
		const zipEntry = this;
		checkTree(zipEntry.fs, zipEntry);
		if (name !== zipEntry.name) {
			checkEntryName(zipEntry.parent, name);
			if (zipEntry.parent) {
				moveEntry(zipEntry, zipEntry.parent, name);
			} else {
				zipEntry.name = name;
			}
		}
	}

	setOptions(options) {
		const entryOptions = Object.assign({}, this.options, options);
		this.options = Object.fromEntries(Object.entries(entryOptions).filter(([, value]) => value !== UNDEFINED_VALUE));
	}
}

class ZipFileEntry extends ZipEntry {

	constructor(fs, name, params, parent) {
		super(fs, name, params, parent);
		const zipEntry = this;
		zipEntry.Reader = params.Reader;
		zipEntry.Writer = params.Writer;
		if (params.getData) {
			zipEntry.getData = params.getData;
		}
	}

	clone() {
		return new ZipFileEntry(this.fs, this.name, this);
	}

	async getData(writer, options = {}) {
		const zipEntry = this;
		const signal = checkSignalOption(options.signal);
		if (signal && signal.aborted) {
			const reason = getAbortReason(signal.reason);
			if (writer && (!options.preventClose || ownsWritable(writer))) {
				await abortWritable(writer.writable || writer, reason);
			}
			throw reason;
		}
		if (!writer || (writer.constructor == zipEntry.Writer && zipEntry.data && keepsContentType(writer, zipEntry.data))) {
			return zipEntry.data;
		} else {
			writer = new GenericWriter(writer);
			const reader = zipEntry.reader = createReader(zipEntry.Reader, zipEntry.data, options);
			const dataSize = getExtractedSize(zipEntry, options) || reader.size;
			const imported = zipEntry.data instanceof Entry;
			if (imported && (!zipEntry.data.encrypted || getPassThrough(zipEntry, options) === true)) {
				reader.size = dataSize;
				return reader.getData(writer);
			}
			try {
				if (imported) {
					await initStream(writer, dataSize);
					await initStream(reader);
				} else {
					await Promise.all([initStream(reader), initStream(writer, dataSize)]);
				}
				const readable = createProgressReadable(zipEntry, reader, options, signal);
				const preventClose = !ownsWritable(writer) && Boolean(options.preventClose);
				updateReaderSize(zipEntry, reader);
				await toCompatibleReadable(readable).pipeTo(toCompatibleWritable(writer.writable), { signal, preventClose, preventAbort: preventClose });
				return writer.getData ? writer.getData() : writer.writable;
			} finally {
				if (imported) {
					reader.dispose();
				}
			}
		}
	}

	isPasswordProtected() {
		return Boolean(this.data && this.data.encrypted);
	}

	async checkPassword(password, options = {}) {
		const zipEntry = this;
		if (zipEntry.isPasswordProtected()) {
			try {
				await zipEntry.data.getData(null, Object.assign({}, options, {
					password,
					checkPasswordOnly: true
				}));
				return true;
			} catch (error) {
				if (isErrorObject(error) && error.message == ERR_INVALID_PASSWORD) {
					return false;
				} else {
					throw error;
				}
			}
		} else {
			return true;
		}
	}

	getText(encoding, options) {
		return this.getData(new TextWriter(encoding), options);
	}

	getBlob(mimeType, options) {
		return this.getData(new BlobWriter(mimeType), options);
	}

	getData64URI(mimeType, options) {
		return this.getData(new Data64URIWriter(mimeType), options);
	}

	getUint8Array(options) {
		return this.getData(new Uint8ArrayWriter(), options);
	}

	getWritable(writable = new WritableStream(), options) {
		return this.getData({ writable }, options);
	}

	async getArrayBuffer(options) {
		const array = await this.getUint8Array(options);
		return toExactUint8Array(array).buffer;
	}

	replaceBlob(blob) {
		replaceContent(this, {
			data: blob,
			Reader: BlobReader,
			Writer: BlobWriter,
			uncompressedSize: blob.size
		});
	}

	replaceText(text) {
		replaceContent(this, {
			data: text,
			Reader: TextReader,
			Writer: TextWriter,
			uncompressedSize: getTextSize(text)
		});
	}

	replaceData64URI(dataURI) {
		replaceContent(this, {
			data: dataURI,
			Reader: Data64URIReader,
			Writer: Data64URIWriter,
			uncompressedSize: new Data64URIReader(dataURI).size
		});
	}

	replaceUint8Array(array) {
		replaceContent(this, {
			data: array,
			Reader: Uint8ArrayReader,
			Writer: Uint8ArrayWriter,
			uncompressedSize: array.length
		});
	}

	replaceReadable(readable) {
		replaceContent(this, {
			data: null,
			Reader: getReadableReader(readable),
			Writer: null,
			uncompressedSize: UNDEFINED_VALUE
		});
	}
}

class ZipDirectoryEntry extends ZipEntry {

	constructor(fs, name, params, parent) {
		super(fs, name, params, parent);
		this.directory = true;
	}

	clone(deepClone) {
		const zipEntry = this;
		const clonedEntry = new ZipDirectoryEntry(zipEntry.fs, zipEntry.name, zipEntry);
		if (deepClone) {
			const parents = [clonedEntry];
			for (const [child, depth] of walkChildren(zipEntry)) {
				const childClone = child.clone();
				attach(parents[depth - 1], childClone);
				if (child.directory) {
					parents[depth] = childClone;
				}
			}
		}
		return clonedEntry;
	}

	addDirectory(name, options) {
		return addChild(this, name, { options }, true);
	}

	addText(name, text, options = {}) {
		return addChild(this, name, {
			data: text,
			Reader: TextReader,
			Writer: TextWriter,
			options,
			uncompressedSize: getTextSize(text)
		});
	}

	addBlob(name, blob, options = {}) {
		return addChild(this, name, {
			data: blob,
			Reader: BlobReader,
			Writer: BlobWriter,
			options,
			uncompressedSize: blob.size
		});
	}

	addData64URI(name, dataURI, options = {}) {
		return addChild(this, name, {
			data: dataURI,
			Reader: Data64URIReader,
			Writer: Data64URIWriter,
			options,
			uncompressedSize: new Data64URIReader(dataURI).size
		});
	}

	addUint8Array(name, array, options = {}) {
		return addChild(this, name, {
			data: array,
			Reader: Uint8ArrayReader,
			Writer: Uint8ArrayWriter,
			options,
			uncompressedSize: array.length
		});
	}

	addHttpContent(name, url, options = {}) {
		return addChild(this, name, {
			data: url,
			Reader: class extends HttpReader {
				constructor(url) {
					super(url, options);
				}
			},
			options
		});
	}

	addReadable(name, readable, options = {}) {
		return addChild(this, name, {
			Reader: getReadableReader(readable),
			options
		});
	}

	addFileSystemEntry(fileSystemEntry, options = {}) {
		return addFileSystemHandle(this, fileSystemEntry, options);
	}

	addFileSystemHandle(handle, options = {}) {
		return addFileSystemHandle(this, handle, options);
	}

	addFile(file, options = {}) {
		options = Object.assign({}, options);
		if (!options.lastModDate) {
			options.lastModDate = new Date(file.lastModified);
		}
		return addChild(this, file.name, {
			data: file,
			Reader: function () {
				const readable = file.stream();
				const size = file.size;
				return { readable, size };
			},
			options,
			uncompressedSize: file.size
		});
	}

	importBlob(blob, options) {
		return this.importZip(new BlobReader(blob), options);
	}

	importData64URI(dataURI, options) {
		return this.importZip(new Data64URIReader(dataURI), options);
	}

	importUint8Array(array, options) {
		return this.importZip(new Uint8ArrayReader(array), options);
	}

	async importHttpContent(url, options = {}) {
		if (!options.signal) {
			return this.importZip(new HttpReader(url, options), options);
		}
		const controller = new AbortController();
		const release = forwardAbort(checkSignalOption(options.signal), controller);
		try {
			const reader = new HttpReader(url, Object.assign({}, options, { signal: controller.signal }));
			return await this.importZip(reader, options);
		} finally {
			release();
		}
	}

	importReadable(readable, options) {
		return this.importZip({ readable }, options);
	}

	exportBlob(options = {}) {
		return this.exportZip(new BlobWriter(options.mimeType || "application/zip"), options);
	}

	exportData64URI(options = {}) {
		return this.exportZip(new Data64URIWriter(options.mimeType || "application/zip"), options);
	}

	exportUint8Array(options = {}) {
		return this.exportZip(new Uint8ArrayWriter(), options);
	}

	async exportWritable(writable = new WritableStream(), options = {}) {
		await this.exportZip({ writable }, options);
		return writable;
	}

	exportFileSystemHandle(handle, options = {}) {
		return exportFileSystemHandle(this, handle, options);
	}

	async importZip(reader, options = {}) {
		checkTree(this.fs, this);
		const suppliedReader = reader && typeof reader.getEntries == FUNCTION_TYPE;
		options = Object.assign({}, suppliedReader && reader.options, options);
		const signal = checkSignalOption(options.signal);
		throwIfAborted(signal);
		const { onprogress } = options;
		delete options.signal;
		delete options.onprogress;
		const zipReader = suppliedReader ? reader : new ZipReader(reader, options);
		checkPassThroughValue(options.passThrough);
		checkPasswordCandidatesOptions(options);
		const duplicates = checkDuplicatesOption(options.duplicates);
		const filter = checkFunctionOption(options.filter);
		const importedEntries = [];
		const passwordState = { known: [] };
		const entries = await zipReader.getEntries(Object.assign({}, options, { signal, onprogress, [GET_LOCAL_METADATA]: true }));
		throwIfAborted(signal);
		const { fs } = this;
		const { entryIdCounter } = fs;
		const entriesLength = fs.entries.length;
		const removedEntries = [];
		const directoryRecords = new Map();
		for (const entry of entries) {
			let parent = this;
			try {
				const include = !filter || await filter(entry);
				throwIfAborted(signal);
				if (!include) {
					continue;
				}
				const path = entry.filename.split("/").filter(pathPart => pathPart != "" && pathPart != ".");
				const name = path.pop();
				if (!name && !entry.directory) {
					throwUnsafeFilename(entry.filename);
				}
				let skippedEntry = false;
				for (const pathPart of path) {
					const previousParent = parent;
					parent = parent.getChildByName(pathPart);
					if (parent) {
						if (!parent.directory) {
							if (duplicates == DUPLICATES_KEEP_FIRST) {
								skippedEntry = true;
								break;
							} else if (duplicates == DUPLICATES_KEEP_LAST) {
								removeForImport(parent);
								parent = new ZipDirectoryEntry(fs, pathPart, { data: null }, previousParent);
								importedEntries.push(parent);
							} else {
								throw new Error(ERR_DUPLICATE_IMPORTED_ENTRY);
							}
						}
					} else {
						parent = new ZipDirectoryEntry(fs, pathPart, { data: null }, previousParent);
						importedEntries.push(parent);
					}
				}
				if (skippedEntry) {
					continue;
				}
				if (!entry.directory) {
					const existingChild = parent.getChildByName(name);
					if (existingChild) {
						if (duplicates == DUPLICATES_KEEP_FIRST) {
							continue;
						} else if (duplicates == DUPLICATES_KEEP_LAST) {
							removeForImport(existingChild);
						} else {
							throw new Error(ERR_DUPLICATE_IMPORTED_ENTRY);
						}
					}
					importedEntries.push(createChild(parent, name, {
						data: entry,
						Reader: getZipBlobReader(Object.assign({}, options), passwordState),
						uncompressedSize: options.passThrough ? entry.compressedSize : entry.uncompressedSize,
						passThrough: options.passThrough
					}));
				} else {
					let directoryEntry = parent;
					if (name) {
						directoryEntry = parent.getChildByName(name);
						if (directoryEntry && (!directoryEntry.directory || directoryEntry.data)) {
							if (duplicates == DUPLICATES_KEEP_FIRST) {
								continue;
							} else if (duplicates != DUPLICATES_KEEP_LAST) {
								throw new Error(ERR_DUPLICATE_IMPORTED_ENTRY);
							}
							if (!directoryEntry.directory) {
								removeForImport(directoryEntry);
								directoryEntry = UNDEFINED_VALUE;
							}
						}
						if (!directoryEntry) {
							directoryEntry = new ZipDirectoryEntry(fs, name, { data: null }, parent);
							importedEntries.push(directoryEntry);
						}
					}
					if (directoryEntry != this) {
						if (directoryEntry.id < entryIdCounter && !directoryRecords.has(directoryEntry)) {
							directoryRecords.set(directoryEntry, directoryEntry.data);
						}
						directoryEntry.data = entry;
					}
				}
			} catch (error) {
				rollback();
				if (isAbortError(error, signal)) {
					throw error;
				}
				try {
					if (error.cause === UNDEFINED_VALUE) {
						error.cause = { entry };
					}
					if (error.entryName === UNDEFINED_VALUE) {
						error.entryName = entry.filename;
					}
				} catch {
					// ignored
				}
				throw error;
			}
		}
		return importedEntries;

		function removeForImport(entry) {
			if (entry.id < entryIdCounter) {
				const { parent } = entry;
				removedEntries.push({ entry, parent, index: parent.children.indexOf(entry) });
			}
			fs.remove(entry);
		}

		function rollback() {
			for (const importedEntry of importedEntries.reverse()) {
				fs.remove(importedEntry);
				importedEntry[TREE_ID] = UNDEFINED_VALUE;
			}
			for (const { entry: child, parent, index } of removedEntries.reverse()) {
				attach(parent, child, index);
				registerEntries(fs, child);
			}
			for (const [directory, data] of directoryRecords) {
				directory.data = data;
			}
			if (fs.entryIdCounter == entryIdCounter + importedEntries.length) {
				fs.entries.length = entriesLength;
				fs.entryIdCounter = entryIdCounter;
			}
		}
	}

	async exportZip(writer, options = {}) {
		const zipEntry = this;
		const zipWriterProvided = Boolean(writer) && typeof writer.add == FUNCTION_TYPE;
		options = Object.assign({}, options);
		if (!zipWriterProvided && options.bufferedWrite === UNDEFINED_VALUE) {
			options.bufferedWrite = true;
		}
		const readerOptions = checkReaderOptions(options.readerOptions);
		const signal = checkSignalOption(options.signal === UNDEFINED_VALUE && zipWriterProvided && writer.options ? writer.options.signal : options.signal);
		const selectedEntries = await selectEntries(zipEntry, checkFunctionOption(options.filter), signal);
		throwIfAborted(signal);
		const [readers] = await Promise.all([
			initReaders(zipEntry, selectedEntries, readerOptions),
			zipWriterProvided ? UNDEFINED_VALUE : initStream(writer)
		]);
		const zipWriter = zipWriterProvided ? writer : new ZipWriter(writer, options);
		const totalSize = getSelectedSize(selectedEntries, child => child.directory ? 0 : getExtractedSize(child, readerOptions));
		await exportZip(zipWriter, zipEntry, selectedEntries, totalSize, options, readers);
		if (zipWriterProvided) {
			return zipWriter;
		}
		await zipWriter.close(options.globalComment);
		return writer.getData ? writer.getData() : writer.writable;
	}

	async getExportedSize(options = {}) {
		const zipEntry = this;
		options = Object.assign({}, options);
		checkReaderOptions(options.readerOptions);
		if (options.bufferedWrite === UNDEFINED_VALUE) {
			options.bufferedWrite = true;
		}
		const selectedEntries = await selectEntries(zipEntry, checkFunctionOption(options.filter), checkSignalOption(options.signal));
		const children = Array.from(selectedEntries);
		const entries = [];
		for (const child of children) {
			if (isImplicitDirectory(child)) {
				continue;
			}
			let source = child.data;
			if (source && source[GET_LOCAL_METADATA]) {
				source = await source[GET_LOCAL_METADATA](options.readerOptions || {});
			}
			const { name, entryOptions } = getChildEntryOptions(child, zipEntry, options, source);
			entries.push({ name, size: child.directory ? 0 : getDeterminedSize(child, options.readerOptions), options: entryOptions });
		}
		const writeOrderGuaranteed = !options.bufferedWrite ||
			(entries.every(entry => entry.options.keepOrder !== false) &&
				children.every(child => isImplicitDirectory(child) || !child.children.some(grandChild => selectedEntries.has(grandChild))));
		return await getEntriesSize(options, entries, writeOrderGuaranteed, options.globalComment);
	}

	getChildByName(name) {
		const directory = this;
		const children = directory.children;
		// deno-lint-ignore valid-typeof
		if (typeof name == STRING_TYPE) {
			const child = getChildNames(children).get(name);
			if (!child || (child.parent === directory && child.name === name)) {
				return child;
			}
			CHILD_NAMES.delete(children);
			return getChildNames(children).get(name);
		}
		for (let childIndex = 0; childIndex < children.length; childIndex++) {
			const child = children[childIndex];
			if (child.name == name) {
				return child;
			}
		}
	}

	getChildren(options = {}) {
		return collectChildren(this, options.recursive);
	}

	isPasswordProtected() {
		for (const [child] of walkChildren(this)) {
			if (!child.directory && child.isPasswordProtected()) {
				return true;
			}
		}
		return false;
	}

	async checkPassword(password, options = {}) {
		const checks = [];
		for (const [child] of walkChildren(this)) {
			if (!child.directory) {
				checks.push(child.checkPassword(password, options));
			}
		}
		const result = await Promise.all(checks);
		return !result.includes(false);
	}
}


class ZipFS {

	constructor() {
		resetFS(this);
	}

	get children() {
		return this.root.children;
	}

	remove(entry) {
		if (entry[TREE_ID] !== this.root[TREE_ID]) {
			return;
		}
		detach(entry);
		const removedEntries = [entry];
		while (removedEntries.length) {
			const removedEntry = removedEntries.pop();
			if (this.entries[removedEntry.id] === removedEntry) {
				this.entries[removedEntry.id] = null;
			}
			for (const child of removedEntry.children) {
				removedEntries.push(child);
			}
		}
		entry.parent = UNDEFINED_VALUE;
	}

	move(entry, destination) {
		checkTree(this, entry);
		checkTree(this, destination);
		if (entry == this.root) {
			throw new Error(ERR_ROOT_DIRECTORY_NOT_MOVABLE);
		}
		if (!destination.directory) {
			throw new Error(ERR_TARGET_NOT_DIRECTORY);
		}
		if (destination.isDescendantOf(entry)) {
			throw new Error(ERR_ANCESTOR_ENTRY);
		}
		if (entry != destination && entry.parent != destination) {
			checkPathStart(destination, entry.name);
			moveEntry(entry, destination, entry.name);
		}
	}

	find(fullname) {
		const path = fullname.split("/");
		let node = this.root;
		for (let index = 0; node && index < path.length; index++) {
			node = node.directory ? node.getChildByName(path[index]) : UNDEFINED_VALUE;
		}
		return node || findByRelativeName(this.root, fullname);
	}

	getById(id) {
		return this.entries[id];
	}

	getChildByName(name) {
		return this.root.getChildByName(name);
	}

	getChildren(options) {
		return this.root.getChildren(options);
	}

	addDirectory(name, options) {
		return this.root.addDirectory(name, options);
	}

	addText(name, text, options) {
		return this.root.addText(name, text, options);
	}

	addBlob(name, blob, options) {
		return this.root.addBlob(name, blob, options);
	}

	addData64URI(name, dataURI, options) {
		return this.root.addData64URI(name, dataURI, options);
	}

	addUint8Array(name, array, options) {
		return this.root.addUint8Array(name, array, options);
	}

	addHttpContent(name, url, options) {
		return this.root.addHttpContent(name, url, options);
	}

	addReadable(name, readable, options) {
		return this.root.addReadable(name, readable, options);
	}

	addFileSystemEntry(fileSystemEntry, options) {
		return this.root.addFileSystemEntry(fileSystemEntry, options);
	}

	addFileSystemHandle(handle, options) {
		return this.root.addFileSystemHandle(handle, options);
	}

	addFile(file, options) {
		return this.root.addFile(file, options);
	}

	importBlob(blob, options) {
		return resetAndImport(this, root => root.importBlob(blob, options));
	}

	importData64URI(dataURI, options) {
		return resetAndImport(this, root => root.importData64URI(dataURI, options));
	}

	importUint8Array(array, options) {
		return resetAndImport(this, root => root.importUint8Array(array, options));
	}

	importHttpContent(url, options) {
		return resetAndImport(this, root => root.importHttpContent(url, options));
	}

	importReadable(readable, options) {
		return resetAndImport(this, root => root.importReadable(readable, options));
	}

	importZip(reader, options) {
		return resetAndImport(this, root => root.importZip(reader, options));
	}

	exportBlob(options) {
		return this.root.exportBlob(options);
	}

	exportData64URI(options) {
		return this.root.exportData64URI(options);
	}

	exportUint8Array(options) {
		return this.root.exportUint8Array(options);
	}

	exportWritable(writable, options) {
		return this.root.exportWritable(writable, options);
	}

	exportFileSystemHandle(handle, options) {
		return this.root.exportFileSystemHandle(handle, options);
	}

	exportZip(writer, options) {
		return this.root.exportZip(writer, options);
	}

	getExportedSize(options) {
		return this.root.getExportedSize(options);
	}

	isPasswordProtected() {
		return this.root.isPasswordProtected();
	}

	checkPassword(password, options) {
		return this.root.checkPassword(password, options);
	}
}

const fs = { FS: ZipFS, ZipDirectoryEntry, ZipFileEntry };
export { ZipFS, ZipEntry, ZipFileEntry, ZipDirectoryEntry, fs, ERR_ENTRY_EXISTS, ERR_INVALID_FS_ENTRY, ERR_DUPLICATE_IMPORTED_ENTRY, ERR_INVALID_DUPLICATES, ERR_READABLE_CONSUMED, ERR_INVALID_PASS_THROUGH, ERR_UNSUPPORTED_PASS_THROUGH_VALUE, ERR_INVALID_READER_OPTIONS, ERR_INVALID_PASSWORDS, ERR_INVALID_REQUEST_PASSWORD, ERR_ANCESTOR_ENTRY, ERR_ROOT_DIRECTORY_NOT_MOVABLE, ERR_TARGET_NOT_DIRECTORY, ERR_PARENT_NOT_DIRECTORY };

function getSelectedSize(selectedEntries, getEntrySize) {
	let size = 0;
	for (const entry of selectedEntries) {
		size += getEntrySize(entry) || 0;
	}
	return size;
}

async function selectEntries(entry, filter, signal) {
	throwIfAborted(signal);
	const selectedEntries = new Set();
	const pendingDirectories = [entry];
	let directoryIndex = 0;
	while (directoryIndex < pendingDirectories.length) {
		for (const child of pendingDirectories[directoryIndex++].children) {
			const include = !filter || await filter(child);
			throwIfAborted(signal);
			if (include) {
				selectedEntries.add(child);
				if (child.directory) {
					pendingDirectories.push(child);
				}
			}
		}
	}
	return selectedEntries;
}

function updateReaderSize(entry, reader) {
	if (!(entry.data instanceof Entry) && reader.size !== UNDEFINED_VALUE) {
		entry.uncompressedSize = reader.size;
		entry.undeterminedSize = false;
	}
}

function getPassThrough(defaults, readerOptions) {
	return readerOptions && readerOptions.passThrough !== UNDEFINED_VALUE ? readerOptions.passThrough : defaults.passThrough;
}

function getExtractedSize(entry, readerOptions) {
	const { data } = entry;
	if (data instanceof Entry) {
		return getPassThrough(entry, readerOptions) ? data.compressedSize : data.uncompressedSize;
	}
	return entry.uncompressedSize;
}

function getReadableReader(readable) {
	let consumed;
	return function () {
		if (consumed) {
			throw new Error(ERR_READABLE_CONSUMED);
		}
		consumed = true;
		return { readable };
	};
}

function getZipBlobReader(options, passwordState) {
	return class extends Reader {

		constructor(entry, options = {}) {
			super();
			this.entry = entry;
			this.options = options;
		}

		getData(writer) {
			const readerOptions = Object.assign({}, options, this.options);
			const { checkOverlappingEntry, checkOverlappingEntryOnly } = readerOptions;
			return readEntryData(this.entry, Object.assign(readerOptions, {
				passThrough: getPassThrough(options, this.options),
				checkPasswordOnly: false,
				checkOverlappingEntry: checkOverlappingEntryOnly || checkOverlappingEntry,
				checkOverlappingEntryOnly: false,
				preventClose: Boolean(writer && this.options.preventClose)
			}), passwordState, writer);
		}

		async init() {
			const zipBlobReader = this;
			const data = await zipBlobReader.getData();
			zipBlobReader.data = data;
			zipBlobReader.blobReader = new BlobReader(data);
			zipBlobReader.size = data.size;
			super.init();
		}

		async readUint8Array(index, length) {
			if (!this.initialized) {
				await this.init();
			}
			return this.blobReader.readUint8Array(index, length);
		}

		dispose() {
			this.data = this.blobReader = UNDEFINED_VALUE;
			this.initialized = false;
		}
	};
}

function createReader(Reader, data, options) {
	return Reader.prototype ? new Reader(data, options) : Reader(data, options);
}

function keepsContentType(writer, data) {
	const { contentType } = writer;
	if (contentType === UNDEFINED_VALUE) {
		return true;
	} else if (writer.constructor == BlobWriter) {
		return data.type == contentType;
	} else if (writer.constructor == Data64URIWriter) {
		return data.startsWith("data:" + (contentType || "") + ";base64,");
	} else {
		return true;
	}
}

function createProgressReadable(zipEntry, reader, options, signal) {
	const { onstart, onprogress, onend } = options;
	const { readable } = reader;
	const coreReaderReportsProgress = zipEntry.data instanceof Entry;
	if (coreReaderReportsProgress || (!onstart && !onprogress && !onend)) {
		return readable;
	} else {
		return toCompatibleReadable(readable).pipeThrough(new ProgressWatcherStream({ onstart, onprogress, onend, size: reader.size }), { signal });
	}
}

async function initReaders(entry, selectedEntries, options) {
	const fileEntries = Array.from(selectedEntries).filter(child => !child.directory && !(child.data instanceof Entry));
	const readers = new Map();
	await Promise.all(fileEntries.map(async child => {
		const reader = child.reader = createReader(child.Reader, child.data, options);
		readers.set(child, reader);
		await initEntryReader(reader, child, entry);
		updateReaderSize(child, reader);
	}));
	return readers;
}

async function initEntryReader(reader, child, entry) {
	try {
		await initStream(reader);
	} catch (error) {
		try {
			error.entry = child;
			error.entryId = child.id;
			error.entryName = child.getRelativeName(entry);
		} catch {
			// ignored
		}
		throw error;
	}
}

function checkTree(fs, entry) {
	if (entry[TREE_ID] !== fs.root[TREE_ID]) {
		throw new Error(ERR_INVALID_FS_ENTRY);
	}
}

function detach(entry) {
	if (entry.parent) {
		const children = entry.parent.children;
		const index = children.lastIndexOf(entry);
		if (index != -1) {
			children.splice(index, 1);
			forgetChildName(children, entry);
		}
	}
}

function attach(parent, entry, index = parent.children.length) {
	const { children } = parent;
	entry.parent = parent;
	children.splice(index, 0, entry);
	rememberChildName(children, entry);
}

function forgetChildName(children, entry) {
	const names = CHILD_NAMES.get(children);
	if (names && names.get(entry.name) === entry) {
		names.delete(entry.name);
	}
}

function rememberChildName(children, entry) {
	const names = CHILD_NAMES.get(children);
	if (names && !names.has(entry.name)) {
		names.set(entry.name, entry);
	}
}

function getChildNames(children) {
	let names = CHILD_NAMES.get(children);
	if (!names || names.size != children.length) {
		names = new Map();
		for (const child of children) {
			if (!names.has(child.name)) {
				names.set(child.name, child);
			}
		}
		CHILD_NAMES.set(children, names);
	}
	return names;
}

function forwardAbort(signal, abortController) {
	if (!signal) {
		return () => { };
	}
	if (signal.aborted) {
		abortController.abort(signal.reason);
		return () => { };
	}
	const abort = () => abortController.abort(signal.reason);
	signal.addEventListener("abort", abort, { once: true });
	return () => signal.removeEventListener("abort", abort);
}

function isExportAborted(error) {
	return Boolean(error) && error.message == ERR_ABORT_EXPORT;
}

function aggregateEntryErrors(errors) {
	const [error] = errors;
	const otherErrors = errors
		.slice(1)
		.flatMap(otherError => [otherError, ...(otherError && otherError.entryErrors || [])])
		.filter(otherError => otherError !== error);
	if (otherErrors.length) {
		try {
			error.entryErrors = [...(error.entryErrors || []), ...otherErrors];
		} catch {
			// ignored
		}
	}
	return error;
}

function getChildEntryOptions(child, selectedEntry, options, source = child.data) {
	const name = options.relativePath ? child.getRelativeName(selectedEntry) : child.getFullname();
	const childOptions = child.options || {};
	let zipEntryMetadata = {};
	let passThroughOptions = {};
	if (child.data instanceof Entry) {
		let passThrough = !child.directory && getPassThrough(child, options.readerOptions);
		if (passThrough === true && !source.encrypted) {
			passThrough = PASS_THROUGH_COMPRESSED;
		}
		const lastModDateOverride = childOptions.lastModDate === UNDEFINED_VALUE ? options.lastModDate : childOptions.lastModDate;
		({ entryOptions: zipEntryMetadata, passThroughOptions } = getSourceEntryOptions(source, passThrough, lastModDateOverride));
		if (passThrough) {
			passThroughOptions.passThrough = passThrough;
		}
	}
	const entryOptions = Object.assign({ lastModDate: child.defaultLastModDate }, zipEntryMetadata, options, childOptions, passThroughOptions, { directory: child.directory });
	if (child.data instanceof Entry) {
		preserveLastModDate({ options }, source, entryOptions);
	}
	if (!child.directory && entryOptions.passThrough && entryOptions.uncompressedSize === UNDEFINED_VALUE) {
		throw new Error(ERR_INVALID_PASS_THROUGH);
	}
	if (passThroughOptions.encrypted && passThroughOptions.zipCrypto) {
		checkZipCryptoDate({ options }, source, entryOptions);
	}
	return { name, entryOptions };
}

function getDeterminedSize(child, readerOptions) {
	if (child.data instanceof Entry) {
		return getExtractedSize(child, readerOptions);
	}
	const { reader } = child;
	if (reader && reader.size !== UNDEFINED_VALUE) {
		return reader.size;
	}
	return child.undeterminedSize ? UNDEFINED_VALUE : child.uncompressedSize;
}

function checkReaderOptions(readerOptions) {
	checkReaderOptionsObject(readerOptions);
	if (readerOptions) {
		checkPassThroughValue(readerOptions.passThrough);
		checkPasswordCandidatesOptions(readerOptions);
	}
	return readerOptions;
}

function checkPasswordCandidatesOptions(options) {
	const { passwords, requestPassword } = options;
	if (passwords && (!Array.isArray(passwords) || passwords.some(password => typeof password != STRING_TYPE))) {
		throw new Error(ERR_INVALID_PASSWORDS);
	}
	if (requestPassword && typeof requestPassword != FUNCTION_TYPE) {
		throw new Error(ERR_INVALID_REQUEST_PASSWORD);
	}
}

async function readEntryData(entry, options, passwordState, writer) {
	checkPasswordCandidatesOptions(options);
	const { passwords, requestPassword, signal } = options;
	options = Object.assign({}, options);
	delete options.passwords;
	delete options.requestPassword;
	if (!entry.encrypted || options.passThrough || (entry.rawBitFlag & BITFLAG_STRONG_ENCRYPTION) || (!passwords && !requestPassword)) {
		return entry.getData(writer || new BlobWriter(), options);
	}
	const tried = new Set();
	let error, contentError;
	while (true) {
		for (const candidate of getPasswordCandidates(options, passwordState, passwords)) {
			if (!tried.has(candidate.key)) {
				const result = await tryPasswordCandidate(candidate);
				if (result.done) {
					return result.data;
				}
				error = result.error;
				contentError = contentError || result.contentError;
			}
		}
		if (contentError) {
			throw contentError;
		}
		if (!requestPassword) {
			break;
		}
		if (passwordState.pendingPrompt) {
			await passwordState.pendingPrompt;
			continue;
		}
		let release;
		passwordState.pendingPrompt = new Promise(resolve => release = resolve);
		try {
			const answer = await requestPassword(entry, error);
			if (answer === UNDEFINED_VALUE || answer === null) {
				break;
			}
			// deno-lint-ignore valid-typeof
			if (typeof answer != STRING_TYPE) {
				throw new Error(ERR_INVALID_REQUEST_PASSWORD);
			}
			const result = await tryPasswordCandidate(getPasswordCandidate(answer));
			if (result.done) {
				return result.data;
			}
			if (result.contentError) {
				throw result.contentError;
			}
			error = result.error;
		} finally {
			passwordState.pendingPrompt = UNDEFINED_VALUE;
			release();
		}
	}
	if (!tried.size) {
		throw new Error(ERR_ENCRYPTED);
	}
	const passwordError = new Error(ERR_INVALID_PASSWORD);
	passwordError.cause = error;
	throw passwordError;

	async function tryPasswordCandidate(candidate) {
		tried.add(candidate.key);
		const candidateOptions = Object.assign({}, options, candidate.options);
		if (entry.zipCrypto) {
			candidateOptions.checkCrc32 = true;
			try {
				await entry.getData(null, Object.assign({}, candidateOptions, { checkPasswordOnly: true }));
			} catch (probeError) {
				if (isInvalidPasswordError(probeError)) {
					return { done: false, error: probeError };
				}
				throw probeError;
			}
		}
		try {
			const data = await entry.getData(new BlobWriter(), candidateOptions);
			rememberPassword(passwordState, candidate);
			return { done: true, data };
		} catch (readError) {
			if (isInvalidPasswordError(readError)) {
				return { done: false, error: readError };
			}
			if (isAbortError(readError, signal) || !isFalseAcceptError(readError)) {
				throw readError;
			}
			return { done: false, error: readError, contentError: entry.zipCrypto ? UNDEFINED_VALUE : readError };
		}
	}
}

function isInvalidPasswordError(error) {
	return isErrorObject(error) && error.message == ERR_INVALID_PASSWORD;
}

function isFalseAcceptError(error) {
	return isErrorObject(error) && FALSE_ACCEPT_ERRORS.has(error.message);
}

function isAbortError(error, signal) {
	return Boolean(signal && signal.aborted) || (isErrorObject(error) && error.name == ABORT_ERROR_NAME);
}

function getPasswordCandidates(options, passwordState, passwords) {
	const candidates = [];
	const { password, rawPassword } = options;
	if (rawPassword && rawPassword.length) {
		candidates.push({ key: rawPassword, options: { password: "", rawPassword } });
	}
	if (password) {
		candidates.push(getPasswordCandidate(password));
	}
	candidates.push(...passwordState.known);
	if (passwords) {
		candidates.push(...passwords.filter(password => password).map(getPasswordCandidate));
	}
	return candidates;
}

function getPasswordCandidate(password) {
	return { key: password, options: { password, rawPassword: EMPTY_RAW_PASSWORD } };
}

function rememberPassword(passwordState, candidate) {
	const { known } = passwordState;
	const index = known.findIndex(knownCandidate => knownCandidate.key === candidate.key);
	if (index != -1) {
		known.splice(index, 1);
	}
	known.unshift(candidate);
}

function checkPassThroughValue(passThrough) {
	if (checkPassThroughOption(passThrough) === PASS_THROUGH_COMPRESSED) {
		throw new Error(ERR_UNSUPPORTED_PASS_THROUGH_VALUE);
	}
}

function replaceContent(zipEntry, params) {
	const { uncompressedSize } = params;
	Object.assign(zipEntry, params, {
		reader: null,
		passThrough: UNDEFINED_VALUE,
		uncompressedSize: uncompressedSize === UNDEFINED_VALUE ? 0 : uncompressedSize,
		undeterminedSize: uncompressedSize === UNDEFINED_VALUE
	});
}

function isImplicitDirectory(child) {
	if (!child.directory || child.data !== null) {
		return false;
	}
	const { options } = child;
	return !options || !DIRECTORY_METADATA_OPTIONS.some(name => {
		const value = options[name];
		return (value || value === 0) && !(value instanceof Map && !value.size);
	});
}

async function exportZip(zipWriter, entry, selectedEntries, totalSize, options, readers) {
	const { onstart, onprogress, onend, onentryprogress } = options;
	const { maxWorkers } = getConfiguration();
	const pendingReaders = [];
	let lastSubmission;
	const selectedEntry = entry;
	const totalEntries = getSelectedSize(selectedEntries, child => isImplicitDirectory(child) ? 0 : 1);
	let writtenSize = 0;
	let writtenEntries = 0;
	if (onstart) {
		await callHandler(onstart, totalSize);
	}
	if (options.bufferedWrite) {
		await processChildren(entry);
	} else {
		for (const child of entry.getChildren({ recursive: true })) {
			await addChild(child);
		}
	}
	if (onend) {
		await callHandler(onend, writtenSize);
	}

	async function processChildren(entry) {
		const results = await Promise.allSettled(entry.children.map(async child => {
			await addChild(child);
			if (selectedEntries.has(child)) {
				await processChildren(child);
			}
		}));
		const errorResult = results.find(result => result.status == "rejected");
		if (errorResult) {
			throw errorResult.reason;
		}
	}

	async function addChild(child) {
		if (isImplicitDirectory(child) || !selectedEntries.has(child)) {
			return;
		}
		let entryMetadata;
		if (!child.directory && child.data instanceof Entry) {
			entryMetadata = await addImportedChild(child);
		} else {
			if (lastSubmission) {
				await lastSubmission;
			}
			entryMetadata = await writeChild(child, readers.get(child));
		}
		writtenEntries++;
		if (onentryprogress) {
			await callHandler(onentryprogress, writtenEntries, totalEntries, entryMetadata);
		}
	}

	async function addImportedChild(child) {
		const previousSubmission = lastSubmission;
		let submit, release;
		if (options.bufferedWrite) {
			lastSubmission = new Promise(resolve => submit = resolve);
			const available = pendingReaders.length >= maxWorkers && pendingReaders.shift();
			pendingReaders.push(new Promise(resolve => release = resolve));
			if (available) {
				await available;
			}
		}
		let reader;
		try {
			throwIfAborted(options.signal);
			reader = createReader(child.Reader, child.data, options.readerOptions);
			await initEntryReader(reader, child, selectedEntry);
			if (previousSubmission) {
				await previousSubmission;
			}
			const result = writeChild(child, reader);
			if (submit) {
				submit();
				submit = UNDEFINED_VALUE;
			}
			return await result;
		} finally {
			if (reader) {
				reader.dispose();
			}
			if (submit) {
				submit(previousSubmission);
			}
			if (release) {
				release();
			}
		}
	}

	function writeChild(child, reader) {
		const { name, entryOptions } = getChildEntryOptions(child, selectedEntry, options);
		let entryWrittenSize = 0;
		return zipWriter.add(name, reader, Object.assign(entryOptions, {
			onstart: UNDEFINED_VALUE,
			onend: UNDEFINED_VALUE,
			onprogress: async indexProgress => {
				writtenSize += indexProgress - entryWrittenSize;
				entryWrittenSize = indexProgress;
				if (onprogress) {
					await callHandler(onprogress, writtenSize, totalSize);
				}
			}
		}));
	}
}

async function addFileSystemHandle(zipEntry, handle, options) {
	options = Object.assign({}, options);
	const filter = checkFunctionOption(options.filter);
	const signal = checkSignalOption(options.signal);
	delete options.filter;
	delete options.signal;
	const addedEntries = [];
	try {
		await addFile(zipEntry, handle);
		throwIfAborted(signal);
		return addedEntries;
	} catch (error) {
		addedEntries.reverse().forEach(addedEntry => zipEntry.fs.remove(addedEntry));
		throw error;
	}

	async function addFile(parentEntry, handle, parentName = "") {
		throwIfAborted(signal);
		if (handle) {
			const entryName = parentName ? parentName + "/" + handle.name : handle.name;
			try {
				if (handle.isFile || handle.isDirectory) {
					handle = transformToFileSystemHandle(handle);
				}
				const include = !filter || await filter(handle, entryName);
				throwIfAborted(signal);
				if (!include) {
					return;
				}
				if (handle.kind == "file") {
					const file = await handle.getFile();
					throwIfAborted(signal);
					addedEntries.push(
						addChild(parentEntry, file.name, {
							Reader: function () {
								const readable = file.stream();
								const size = file.size;
								return { readable, size };
							},
							options: Object.assign({}, { lastModDate: new Date(file.lastModified) }, options),
							uncompressedSize: file.size
						})
					);
				} else if (handle.kind == "directory") {
					let directoryEntry = parentEntry;
					if (handle.name !== "") {
						directoryEntry = parentEntry.addDirectory(handle.name, options);
						addedEntries.push(directoryEntry);
					}
					for await (const childHandle of handle.values()) {
						await addFile(directoryEntry, childHandle, entryName);
						throwIfAborted(signal);
					}
				}
			} catch (error) {
				if (isAbortError(error, signal)) {
					throw error;
				}
				try {
					if (error.entryName === UNDEFINED_VALUE) {
						error.entryName = entryName;
					}
				} catch {
					// ignored
				}
				throw error;
			}
		}
	}
}

async function exportFileSystemHandle(zipEntry, directoryHandle, options) {
	const { onstart, onprogress, onend } = options;
	checkPassThroughValue(options.passThrough);
	checkPasswordCandidatesOptions(options);
	const readerOptions = checkReaderOptions(options.readerOptions);
	const abortController = new AbortController();
	const { signal } = abortController;
	const sourceSignal = checkSignalOption(readerOptions && readerOptions.signal !== UNDEFINED_VALUE ? readerOptions.signal : options.signal);
	const getDataOptions = Object.assign({}, options, readerOptions, {
		signal,
		filter: UNDEFINED_VALUE,
		onstart: UNDEFINED_VALUE,
		onprogress: UNDEFINED_VALUE,
		onend: UNDEFINED_VALUE,
		preventClose: false
	});
	let selectedEntries, totalSize;
	const exportedEntryNames = [];
	const pendingFiles = [];
	let availableWriters = getConfiguration().maxWorkers;
	let exportAborted = false;
	let writtenSize = 0;
	const releaseSignal = forwardAbort(sourceSignal, abortController);
	try {
		selectedEntries = await selectEntries(zipEntry, checkFunctionOption(options.filter), signal);
		throwIfAborted(signal);
		totalSize = getSelectedSize(selectedEntries, entry => getExtractedSize(entry, getDataOptions));
		if (onstart) {
			await callHandler(onstart, totalSize);
		}
		await exportChildren(zipEntry, directoryHandle);
		if (onend) {
			await callHandler(onend, writtenSize);
		}
	} catch (error) {
		try {
			error.exportedEntryNames = exportedEntryNames;
		} catch {
			// ignored
		}
		throw error;
	} finally {
		releaseSignal();
	}
	return directoryHandle;

	function createProgressWritable(writer) {
		return new WritableStream({
			async write(chunk) {
				await writer.write(chunk);
				writtenSize += chunk.length;
				if (onprogress) {
					await callHandler(onprogress, writtenSize, totalSize);
				}
			},
			close() {
				return writer.close();
			},
			abort(reason) {
				return writer.abort(reason);
			}
		});
	}

	async function exportChildren(entry, parentHandle) {
		const children = entry.children.filter(child => selectedEntries.has(child));
		if (options.concurrent) {
			const results = await Promise.allSettled(children.map(child => exportConcurrentChild(child, parentHandle)));
			const rejectedResults = results.filter(result => result.status == "rejected");
			if (rejectedResults.length) {
				const failedResults = rejectedResults.filter(result => !isExportAborted(result.reason));
				const reportedResults = failedResults.length ? failedResults : rejectedResults;
				throw aggregateEntryErrors(reportedResults.map(result => result.reason));
			}
		} else {
			for (const child of children) {
				await exportChild(child, parentHandle);
			}
		}
	}

	async function exportConcurrentChild(child, parentHandle) {
		if (child.directory) {
			return exportChild(child, parentHandle);
		}
		if (availableWriters) {
			availableWriters--;
		} else {
			await new Promise(resolve => pendingFiles.push(resolve));
		}
		try {
			await exportChild(child, parentHandle);
		} finally {
			const next = pendingFiles.shift();
			if (next) {
				next();
			} else {
				availableWriters++;
			}
		}
	}

	async function exportChild(child, parentHandle) {
		if (signal.aborted) {
			if (exportAborted || isExportAborted(signal.reason)) {
				return;
			}
			throwIfAborted(signal);
		}
		try {
			if (child.directory) {
				const childDirectoryHandle = await parentHandle.getDirectoryHandle(child.name, { create: true });
				await exportChildren(child, childDirectoryHandle);
			} else {
				const fileHandle = await parentHandle.getFileHandle(child.name, { create: true });
				const writer = (await fileHandle.createWritable()).getWriter();
				const writable = createProgressWritable(writer);
				try {
					await child.getData({ writable }, getDataOptions);
				} catch (error) {
					await abortWritable(writable, error);
					throw exportAborted ? new Error(ERR_ABORT_EXPORT) : error;
				} finally {
					writer.releaseLock();
				}
				exportedEntryNames.push(child.getRelativeName(zipEntry));
			}
		} catch (error) {
			exportAborted = true;
			abortController.abort(new Error(ERR_ABORT_EXPORT));
			try {
				if (error.entryName === UNDEFINED_VALUE) {
					error.entryName = child.getRelativeName(zipEntry);
					error.entryId = child.id;
				}
			} catch {
				// ignored
			}
			throw error;
		}
	}
}

async function abortWritable(writable, reason) {
	if (!writable.locked) {
		try {
			await writable.abort(reason);
		} catch {
			// ignored
		}
	}
}

function transformToFileSystemHandle(entry) {
	const handle = { name: entry.name };
	if (entry.isFile) {
		handle.kind = "file";
		handle.getFile = () => new Promise((resolve, reject) => entry.file(resolve, reject));
	}
	if (entry.isDirectory) {
		handle.kind = "directory";
		handle.values = async function* () {
			const reader = entry.createReader();
			while (true) {
				const children = await new Promise((resolve, reject) => reader.readEntries(resolve, reject));
				if (!children.length) {
					return;
				}
				for (const child of children) {
					yield transformToFileSystemHandle(child);
				}
			}
		};
	}
	return handle;
}

function resetFS(fs) {
	fs.entries = [];
	fs.entryIdCounter = 0;
	fs.root = UNDEFINED_VALUE;
	fs.root = new ZipDirectoryEntry(fs);
}

function findByRelativeName(root, fullname) {
	let result = root.name == fullname ? root : UNDEFINED_VALUE;
	const pendingDirectories = [{ directory: root, offset: 0 }];
	while (pendingDirectories.length) {
		const { directory, offset } = pendingDirectories.pop();
		for (const child of directory.children) {
			const { name } = child;
			const nameLength = name.length;
			if (fullname.startsWith(name, offset)) {
				if (offset + nameLength == fullname.length && (!result || child.id < result.id)) {
					result = child;
				}
				if (!nameLength || fullname[offset + nameLength] == "/") {
					pendingDirectories.push({ directory: child, offset: nameLength ? offset + nameLength + 1 : offset });
				}
			}
		}
	}
	return result;
}

async function resetAndImport(fs, importFunction) {
	const { entries, entryIdCounter, root } = fs;
	resetFS(fs);
	try {
		return await importFunction(fs.root);
	} catch (error) {
		Object.assign(fs, { entries, entryIdCounter, root });
		throw error;
	}
}

function* walkChildren(directory) {
	const stack = [directory.children.values()];
	while (stack.length) {
		const { value: child, done } = stack[stack.length - 1].next();
		if (done) {
			stack.pop();
		} else {
			yield [child, stack.length];
			if (child.directory) {
				stack.push(child.children.values());
			}
		}
	}
}

function collectChildren(directory, recursive) {
	const children = [];
	const pendingDirectories = [directory];
	let directoryIndex = 0;
	while (directoryIndex < pendingDirectories.length) {
		for (const child of pendingDirectories[directoryIndex++].children) {
			children.push(child);
			if (recursive) {
				pendingDirectories.push(child);
			}
		}
	}
	return children;
}

function registerEntries(fs, entry) {
	const pendingEntries = [entry];
	while (pendingEntries.length) {
		const pendingEntry = pendingEntries.pop();
		fs.entries[pendingEntry.id] = pendingEntry;
		for (const child of pendingEntry.children) {
			pendingEntries.push(child);
		}
	}
}

function addChild(parent, name, params, directory) {
	if (parent.directory) {
		checkEntryName(parent, name);
	}
	return createChild(parent, name, params, directory);
}

function createChild(parent, name, params, directory) {
	if (parent.directory) {
		const path = splitPath(name);
		if (path) {
			name = path.pop();
			parent = getPathParent(parent, path);
		}
		return directory ? new ZipDirectoryEntry(parent.fs, name, params, parent) : new ZipFileEntry(parent.fs, name, params, parent);
	} else {
		throw new Error(ERR_PARENT_NOT_DIRECTORY);
	}
}

function checkEntryName(parent, name) {
	if (PARENT_DIRECTORY_REGEXP.test(name)) {
		throwUnsafeFilename(name);
	}
	checkPathStart(parent, name);
}

function checkPathStart(parent, name) {
	const firstPathPart = name && name.split("/").find(pathPart => pathPart != "" && pathPart != ".");
	if (!firstPathPart || (parent && parent == parent.fs.root && isAbsolutePathPart(firstPathPart))) {
		throwUnsafeFilename(name);
	}
}

function isAbsolutePathPart(pathPart) {
	return pathPart.startsWith("\\") || DRIVE_LETTER_REGEXP.test(pathPart);
}

function throwUnsafeFilename(name) {
	const error = new Error(ERR_UNSAFE_FILENAME);
	error.filename = name;
	throw error;
}

function checkDuplicatesOption(duplicates) {
	if (duplicates === UNDEFINED_VALUE) {
		return DUPLICATES_THROW;
	} else if (DUPLICATES_VALUES.has(duplicates)) {
		return duplicates;
	} else {
		throw new Error(ERR_INVALID_DUPLICATES);
	}
}

function splitPath(name) {
	if (name.includes("/")) {
		const path = name.split("/").filter(pathPart => pathPart != "" && pathPart != ".");
		if (path.length) {
			return path;
		}
	}
}

function moveEntry(entry, parent, name) {
	const path = splitPath(name);
	if (path) {
		name = path.pop();
		parent = getPathParent(parent, path, entry);
	}
	const existingChild = parent.getChildByName(name);
	if (existingChild && existingChild != entry) {
		throw new Error(ERR_ENTRY_EXISTS);
	}
	if (parent != entry.parent) {
		detach(entry);
		attach(parent, entry);
		registerEntries(entry.fs, entry);
	}
	entry.name = name;
}

function getPathParent(parent, path, movedEntry) {
	path.forEach(pathPart => {
		const previousParent = parent;
		parent = parent.getChildByName(pathPart);
		if (parent) {
			if (!parent.directory) {
				throw new Error(ERR_ENTRY_EXISTS);
			}
			if (movedEntry && (parent == movedEntry || parent.isDescendantOf(movedEntry))) {
				throw new Error(ERR_ANCESTOR_ENTRY);
			}
		} else {
			parent = new ZipDirectoryEntry(previousParent.fs, pathPart, { data: null }, previousParent);
		}
	});
	return parent;
}
