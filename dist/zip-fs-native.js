(function (global, factory) {
	typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports) :
	typeof define === 'function' && define.amd ? define(['exports'], factory) :
	(global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.zip = {}));
})(this, (function (exports) { 'use strict';

	const { Array, Object, String, Number, BigInt, Math, Date, Map, Set, Response, URL, Error, Uint8Array, Uint16Array, Uint32Array, DataView, Blob, Promise, TextEncoder, TextDecoder, document, crypto, btoa, TransformStream, ReadableStream, WritableStream, CompressionStream, DecompressionStream, navigator, Worker, Symbol, setTimeout, clearTimeout, structuredClone } = typeof globalThis !== 'undefined' ? globalThis : self;

	var _documentCurrentScript = typeof document !== 'undefined' ? document.currentScript : null;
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

	const MAX_32_BITS = 0xffffffff;
	const MAX_16_BITS = 0xffff;
	const MAX_8_BITS = 0xff;
	const COMPRESSION_METHOD_DEFLATE = 0x08;
	const COMPRESSION_METHOD_DEFLATE_64 = 0x09;
	const COMPRESSION_METHOD_STORE = 0x00;
	const COMPRESSION_METHOD_AES = 0x63;

	const LOCAL_FILE_HEADER_SIGNATURE = 0x04034b50;
	const SPLIT_ZIP_FILE_SIGNATURE = 0x08074b50;
	const TEMPORARY_SPLIT_ZIP_FILE_SIGNATURE = 0x30304b50;
	const DATA_DESCRIPTOR_RECORD_SIGNATURE = SPLIT_ZIP_FILE_SIGNATURE;
	const ARCHIVE_EXTRA_DATA_SIGNATURE = 0x08064b50;
	const DIGITAL_SIGNATURE_RECORD_SIGNATURE = 0x05054b50;
	const CENTRAL_FILE_HEADER_SIGNATURE = 0x02014b50;
	const END_OF_CENTRAL_DIR_SIGNATURE = 0x06054b50;
	const ZIP64_END_OF_CENTRAL_DIR_SIGNATURE = 0x06064b50;
	const ZIP64_END_OF_CENTRAL_DIR_LOCATOR_SIGNATURE = 0x07064b50;
	const CENTRAL_FILE_HEADER_LENGTH = 46;
	const END_OF_CENTRAL_DIR_LENGTH = 22;
	const ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH = 20;
	const ZIP64_END_OF_CENTRAL_DIR_LENGTH = 56;
	const ZIP64_END_OF_CENTRAL_DIR_TOTAL_LENGTH = END_OF_CENTRAL_DIR_LENGTH + ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH + ZIP64_END_OF_CENTRAL_DIR_LENGTH;

	const DATA_DESCRIPTOR_RECORD_LENGTH = 12;
	const DATA_DESCRIPTOR_RECORD_ZIP_64_LENGTH = 20;
	const DATA_DESCRIPTOR_RECORD_SIGNATURE_LENGTH = 4;
	const SPLIT_ZIP_FILE_SIGNATURE_LENGTH = 4;

	const EXTRAFIELD_TYPE_ZIP64 = 0x0001;
	const EXTRAFIELD_TYPE_AES = 0x9901;
	const EXTRAFIELD_TYPE_NTFS = 0x000a;
	const EXTRAFIELD_TYPE_NTFS_TAG1 = 0x0001;
	const EXTRAFIELD_TYPE_EXTENDED_TIMESTAMP = 0x5455;
	const EXTRAFIELD_TYPE_UNICODE_PATH = 0x7075;
	const EXTRAFIELD_TYPE_UNICODE_COMMENT = 0x6375;
	const EXTRAFIELD_TYPE_USDZ = 0x1986;
	const EXTRAFIELD_TYPE_INFOZIP = 0x7875;
	const EXTRAFIELD_TYPE_UNIX = 0x7855;
	const EXTRAFIELD_TYPE_UNIX_TYPE1 = 0x5855;
	const EXTRAFIELD_TYPE_PKWARE_UNIX = 0x000d;

	const BITFLAG_ENCRYPTED = 0b1;
	const BITFLAG_LEVEL = 0b0110;
	const BITFLAG_LEVEL_MAX_MASK = 0b010;
	const BITFLAG_LEVEL_FAST_MASK = 0b100;
	const BITFLAG_LEVEL_SUPER_FAST_MASK = 0b110;
	const BITFLAG_DATA_DESCRIPTOR = 0b1000;
	const BITFLAG_COMPRESSED_PATCHED_DATA = 0b100000;
	const BITFLAG_STRONG_ENCRYPTION = 0b1000000;
	const BITFLAG_LANG_ENCODING_FLAG = 0b100000000000;
	const BITFLAG_MASKED_LOCAL_HEADERS = 0b10000000000000;
	const FILE_ATTR_MSDOS_DIR_MASK = 0b10000;
	const FILE_ATTR_MSDOS_READONLY_MASK = 0x01;
	const FILE_ATTR_MSDOS_HIDDEN_MASK = 0x02;
	const FILE_ATTR_MSDOS_SYSTEM_MASK = 0x04;
	const FILE_ATTR_MSDOS_ARCHIVE_MASK = 0x20;
	const FILE_ATTR_UNIX_TYPE_MASK = 0o170000;
	const FILE_ATTR_UNIX_TYPE_DIR = 0o040000;
	const FILE_ATTR_UNIX_TYPE_SYMLINK = 0o120000;
	const FILE_ATTR_UNIX_TYPE_FILE = 0o100000;
	const FILE_ATTR_UNIX_EXECUTABLE_MASK = 0o111;
	const FILE_ATTR_UNIX_DEFAULT_MASK = 0o644;
	const FILE_ATTR_UNIX_SETUID_MASK = 0o4000;
	const FILE_ATTR_UNIX_SETGID_MASK = 0o2000;
	const FILE_ATTR_UNIX_STICKY_MASK = 0o1000;

	const VERSION_STORE = 0x0A;
	const VERSION_DEFLATE = 0x14;
	const VERSION_ZIP64 = 0x2D;
	const VERSION_AES = 0x33;

	const VERSION_MADE_BY_MSDOS = 0x0014;
	const VERSION_MADE_BY_UNIX = 0x0300;

	const DIRECTORY_SIGNATURE = "/";

	const HEADER_SIZE = 30;
	const HEADER_OFFSET_VERSION = 0;
	const HEADER_OFFSET_SIGNATURE = 10;
	const HEADER_OFFSET_COMPRESSED_SIZE = 14;
	const HEADER_OFFSET_UNCOMPRESSED_SIZE = 18;
	const HEADER_OFFSET_FILENAME_LENGTH = 22;
	const HEADER_OFFSET_EXTRAFIELD_LENGTH = 24;
	const LOCAL_HEADER_COMMON_OFFSET = 4;

	const MAX_DATE = new Date(2107, 11, 31, 23, 59, 58);
	const MIN_DATE = new Date(1980, 0, 1);

	const UNDEFINED_VALUE = undefined;
	const INFINITY_VALUE = Infinity;
	const ERR_LOCAL_FILE_HEADER_NOT_FOUND = "Local file header not found";
	const ERR_OVERLAPPING_ENTRY = "Overlapping entry found";
	const ERR_EXTRAFIELD_ZIP64_NOT_FOUND = "Zip64 extra field not found";
	const ERR_UNSUPPORTED_ENCRYPTION = "Encryption method not supported";

	const UNDEFINED_TYPE = "undefined";
	const FUNCTION_TYPE = "function";
	const OBJECT_TYPE = "object";
	const STRING_TYPE = "string";
	const NUMBER_TYPE = "number";
	const BOOLEAN_TYPE = "boolean";

	const EMPTY_UINT8_ARRAY = new Uint8Array();
	const SYMBOL_ASYNC_DISPOSE = Symbol.asyncDispose || Symbol();
	const GET_LOCAL_METADATA = Symbol();
	const PARENT_DIRECTORY_REGEXP = /(^|[\\/])\.\.([\\/]|$)/;
	const DOTS_AND_SPACES_REGEXP = /^[. ]*$/;
	const DRIVE_LETTER_REGEXP = /^[a-zA-Z]:/;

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


	const OPTION_FILENAME_ENCODING = "filenameEncoding";
	const OPTION_COMMENT_ENCODING = "commentEncoding";
	const OPTION_DECODE_TEXT = "decodeText";
	const OPTION_EXTRACT_PREPENDED_DATA = "extractPrependedData";
	const OPTION_EXTRACT_APPENDED_DATA = "extractAppendedData";
	const OPTION_PASSWORD = "password";
	const OPTION_RAW_PASSWORD = "rawPassword";
	const OPTION_PASS_THROUGH = "passThrough";
	const OPTION_SIGNAL = "signal";
	const OPTION_CHECK_PASSWORD_ONLY = "checkPasswordOnly";
	const OPTION_CHECK_OVERLAPPING_ENTRY_ONLY = "checkOverlappingEntryOnly";
	const OPTION_CHECK_OVERLAPPING_ENTRY = "checkOverlappingEntry";
	const OPTION_CHECK_AMBIGUITY = "checkAmbiguity";
	const OPTION_CHECK_LOCAL_DIRECTORY = "checkLocalDirectory";
	const OPTION_CHECK_LOCAL_FILENAME = "checkLocalFilename";
	const OPTION_CHECK_SIGNATURE = "checkSignature";
	const OPTION_CHECK_CRC32 = "checkCrc32";
	const OPTION_CHECK_AUTHENTICATION_CODE = "checkAuthenticationCode";
	const OPTION_USE_WEB_WORKERS = "useWebWorkers";
	const OPTION_USE_COMPRESSION_STREAM = "useCompressionStream";
	const OPTION_PREVENT_CLOSE = "preventClose";
	const OPTION_ENCRYPTION_STRENGTH = "encryptionStrength";
	const OPTION_EXTENDED_TIMESTAMP = "extendedTimestamp";
	const OPTION_NTFS_TIMESTAMP = "ntfsTimestamp";
	const OPTION_KEEP_ORDER = "keepOrder";
	const OPTION_LEVEL = "level";
	const OPTION_BUFFERED_WRITE = "bufferedWrite";
	const OPTION_CREATE_TEMP_STREAM = "createTempStream";
	const OPTION_DATA_DESCRIPTOR_SIGNATURE = "dataDescriptorSignature";
	const OPTION_USE_UNICODE_FILE_NAMES = "useUnicodeFileNames";
	const OPTION_DATA_DESCRIPTOR = "dataDescriptor";
	const OPTION_SUPPORT_ZIP64_SPLIT_FILE = "supportZip64SplitFile";
	const OPTION_ENCODE_TEXT = "encodeText";
	const OPTION_OFFSET = "offset";
	const OPTION_USDZ = "usdz";
	const OPTION_UNIX_EXTRA_FIELD_TYPE = "unixExtraFieldType";
	const OPTION_LOCAL_EXTRA_FIELD = "localExtraField";
	const OPTION_CENTRAL_EXTRA_FIELD = "centralExtraField";
	const OPTION_STRICTNESS = "strictness";
	const OPTION_FILENAME_VALIDATION = "filenameValidation";
	const OPTION_NORMALIZE_FILENAME = "normalizeFilename";
	const OPTION_MAX_APPENDED_DATA_SIZE = "maxAppendedDataSize";
	const OPTION_DECRYPT_CENTRAL_DIRECTORY = "decryptCentralDirectory";
	const OPTION_SIGN_CENTRAL_DIRECTORY = "signCentralDirectory";
	const OPTION_ENTRY = "entry";
	const TEXT_TYPE_FILENAME = "filename";
	const TEXT_TYPE_COMMENT = "comment";
	const STRICTNESS_STRICT = "strict";
	const STRICTNESS_BALANCED = "balanced";
	const STRICTNESS_TOLERANT = "tolerant";
	const PASS_THROUGH_COMPRESSED = "compressed";

	const ERR_INVALID_FUNCTION_OPTION = "Invalid option (must be a function)";
	const ERR_INVALID_SIGNAL = "Invalid signal (must be an AbortSignal instance)";
	const ERR_INVALID_PASSWORD_TYPE = "Invalid password (password must be a string, rawPassword must be a Uint8Array)";
	const ERR_INVALID_PASS_THROUGH_VALUE = "Invalid passThrough option (must be a boolean or 'compressed')";
	const ERR_INVALID_READER_OPTIONS = "Invalid readerOptions (must be an object)";
	const ERR_ABORTED = "The operation was aborted";
	const ABORT_ERROR_NAME$1 = "AbortError";
	const ABORT_EVENT_TYPE$1 = "abort";

	function getDefinedOptions(options) {
		return Object.fromEntries(Object.entries(options || {}).filter(([, value]) => value !== UNDEFINED_VALUE));
	}

	function checkFunctionOption(value) {
		if (value && typeof value != FUNCTION_TYPE) {
			throw new Error(ERR_INVALID_FUNCTION_OPTION);
		}
		return value;
	}

	function checkReaderOptionsObject(readerOptions) {
		if (readerOptions && (typeof readerOptions != OBJECT_TYPE || Array.isArray(readerOptions))) {
			throw new Error(ERR_INVALID_READER_OPTIONS);
		}
		return readerOptions;
	}

	function checkSignalOption(signal) {
		if (signal && (typeof signal.addEventListener != FUNCTION_TYPE || typeof signal.aborted != BOOLEAN_TYPE ||
			(!signal.aborted && typeof signal.removeEventListener != FUNCTION_TYPE))) {
			throw new Error(ERR_INVALID_SIGNAL);
		}
		return signal || UNDEFINED_VALUE;
	}

	function throwIfAborted(signal) {
		if (signal && signal.aborted) {
			throw getAbortReason(signal.reason);
		}
	}

	function listenAbort(signal, onabort) {
		if (!signal) {
			return () => { };
		}
		const listener = () => onabort(getAbortReason(signal.reason));
		if (signal.aborted) {
			listener();
			return () => { };
		}
		signal.addEventListener(ABORT_EVENT_TYPE$1, listener);
		return () => signal.removeEventListener(ABORT_EVENT_TYPE$1, listener);
	}

	function rejectOnAbort(promise, signal) {
		return signal ? new Promise((resolve, reject) => {
			const stopListening = listenAbort(signal, reject);
			promise.then(result => {
				stopListening();
				resolve(result);
			}, error => {
				stopListening();
				reject(error);
			});
		}) : promise;
	}

	function getAbortReason(reason) {
		return reason === UNDEFINED_VALUE ? new DOMException(ERR_ABORTED, ABORT_ERROR_NAME$1) : reason;
	}

	function checkPasswordOption(password, rawPassword) {
		if ((password && typeof password != STRING_TYPE) || (rawPassword && !(rawPassword instanceof Uint8Array))) {
			throw new Error(ERR_INVALID_PASSWORD_TYPE);
		}
	}

	function checkPassThroughOption(passThrough) {
		if (passThrough !== UNDEFINED_VALUE && typeof passThrough != BOOLEAN_TYPE && passThrough !== PASS_THROUGH_COMPRESSED) {
			throw new Error(ERR_INVALID_PASS_THROUGH_VALUE);
		}
		return passThrough;
	}

	function checkInteger(value, maxValue, errorMessage) {
		if (!Number.isInteger(value) || value < 0 || value > maxValue) {
			throw new Error(errorMessage);
		}
	}

	function checkIntegerOption(value, maxValue, errorMessage) {
		if (value !== UNDEFINED_VALUE) {
			checkInteger(value, maxValue, errorMessage);
		}
	}

	function toNumber(value) {
		return typeof value == STRING_TYPE && value.trim() ? Number(value) : value;
	}

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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


	const DEFAULT_CHUNK_SIZE$1 = 256 * 1024;
	const MINIMUM_CHUNK_SIZE = 64;
	const MINIMUM_PROPERTY_VALUE = 1;
	const ERR_INVALID_MAX_WORKERS = "Invalid maxWorkers (must be an integer greater than 0)";
	const ERR_INVALID_BASE_URI = "Invalid baseURI (must be a string)";
	const ERR_INVALID_URI = "Invalid URI (must be a string or a function returning a string)";
	let maxWorkers = 2;
	try {
		if (typeof navigator != UNDEFINED_TYPE && navigator.hardwareConcurrency) {
			maxWorkers = navigator.hardwareConcurrency;
		}
	} catch {
		// ignored
	}
	const DEFAULT_CONFIGURATION = {
		workerURI: "./core/web-worker-wasm.js",
		wasmURI: "./core/streams/zlib-wasm/zlib-streams.wasm",
		chunkSize: DEFAULT_CHUNK_SIZE$1,
		maxWorkers,
		terminateWorkerTimeout: 5000,
		workerStarvationTimeout: 5000,
		workerStartupTimeout: 5000,
		useWebWorkers: true,
		useCompressionStream: true,
		CompressionStream: typeof CompressionStream != UNDEFINED_TYPE && CompressionStream,
		DecompressionStream: typeof DecompressionStream != UNDEFINED_TYPE && DecompressionStream
	};

	const PROPERTY_NAME_MAX_WORKERS = "maxWorkers";
	const PROPERTY_NAME_BASE_URI = "baseURI";

	const URI_PROPERTY_NAMES = [
		"wasmURI",
		"workerURI"
	];
	const BOOLEAN_PROPERTY_NAMES = [
		"useCompressionStream",
		"useWebWorkers"
	];
	const NUMBER_PROPERTY_NAMES = [
		"chunkSize",
		PROPERTY_NAME_MAX_WORKERS,
		"terminateWorkerTimeout",
		"workerStarvationTimeout",
		"workerStartupTimeout"
	];
	const FUNCTION_PROPERTY_NAMES = [
		"createWorker",
		"CompressionStream",
		"DecompressionStream",
		"CompressionStreamFallback",
		"DecompressionStreamFallback"
	];
	const CONFIGURABLE_PROPERTY_NAMES = [
		PROPERTY_NAME_BASE_URI,
		...URI_PROPERTY_NAMES,
		...BOOLEAN_PROPERTY_NAMES,
		...NUMBER_PROPERTY_NAMES,
		...FUNCTION_PROPERTY_NAMES
	];

	const config = { ...DEFAULT_CONFIGURATION };

	function getConfiguration() {
		return config;
	}

	function getChunkSize(config) {
		return normalizeChunkSize(config.chunkSize);
	}

	function normalizeChunkSize(chunkSize) {
		chunkSize = toNumber(chunkSize);
		return Number.isInteger(chunkSize) && chunkSize >= MINIMUM_PROPERTY_VALUE ? Math.max(chunkSize, MINIMUM_CHUNK_SIZE) : DEFAULT_CHUNK_SIZE$1;
	}

	function configure(configuration) {
		Object.assign(config, checkConfiguration(normalizeConfiguration(configuration)));
	}

	function checkConfiguration(configuration) {
		const checkedConfiguration = {};
		for (const propertyName of CONFIGURABLE_PROPERTY_NAMES) {
			const propertyValue = configuration[propertyName];
			if (propertyValue !== UNDEFINED_VALUE) {
				checkedConfiguration[propertyName] = checkPropertyValue(propertyName, propertyValue);
			}
		}
		return checkedConfiguration;
	}

	function checkPropertyValue(propertyName, propertyValue) {
		if (NUMBER_PROPERTY_NAMES.includes(propertyName)) {
			propertyValue = toNumber(propertyValue);
			if (propertyName == PROPERTY_NAME_MAX_WORKERS && (!Number.isInteger(propertyValue) || propertyValue < MINIMUM_PROPERTY_VALUE)) {
				throw new Error(ERR_INVALID_MAX_WORKERS);
			}
		} else if (FUNCTION_PROPERTY_NAMES.includes(propertyName)) {
			checkFunctionOption(propertyValue);
		} else if (propertyName == PROPERTY_NAME_BASE_URI) {
			if (propertyValue && typeof propertyValue != STRING_TYPE) {
				throw new Error(ERR_INVALID_BASE_URI);
			}
		} else if (URI_PROPERTY_NAMES.includes(propertyName)) {
			if (propertyValue && typeof propertyValue != STRING_TYPE && typeof propertyValue != FUNCTION_TYPE) {
				throw new Error(ERR_INVALID_URI);
			}
		}
		return propertyValue;
	}

	function normalizeConfiguration(configuration) {
		configuration = configuration || {};
		const { CompressionStreamZlib, DecompressionStreamZlib } = configuration;
		if (CompressionStreamZlib === UNDEFINED_VALUE && DecompressionStreamZlib === UNDEFINED_VALUE) {
			return configuration;
		}
		const normalizedConfiguration = Object.assign({}, configuration);
		if (normalizedConfiguration.CompressionStreamFallback === UNDEFINED_VALUE) {
			normalizedConfiguration.CompressionStreamFallback = CompressionStreamZlib;
		}
		if (normalizedConfiguration.DecompressionStreamFallback === UNDEFINED_VALUE) {
			normalizedConfiguration.DecompressionStreamFallback = DecompressionStreamZlib;
		}
		return normalizedConfiguration;
	}

	function setDefaultConfiguration(configuration) {
		const checkedConfiguration = checkConfiguration(normalizeConfiguration(configuration));
		Object.assign(DEFAULT_CONFIGURATION, checkedConfiguration);
		Object.assign(config, checkedConfiguration);
	}

	function resetConfiguration() {
		for (const propertyName of CONFIGURABLE_PROPERTY_NAMES) {
			delete config[propertyName];
		}
		Object.assign(config, DEFAULT_CONFIGURATION);
	}

	const t=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],e=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],n=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],r=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],o=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],i=new Uint8Array(288);i.fill(8,0,144),i.fill(9,144,256),i.fill(7,256,280),i.fill(8,280,288);const l=new Uint8Array(30).fill(5);function U(t){const e=new Uint16Array(16);for(const n of t)e[n]++;e[0]=0;const n=new Uint16Array(17);for(let t=1;t<=15;t++)n[t+1]=n[t]+e[t];const r=new Uint16Array(t.length);for(let e=0;e<t.length;e++)t[e]&&(r[n[t[e]]++]=e);return {lengthCounts:e,symbols:r}}const u="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",Y=(c=()=>function(u){let Y=0,c=0,f=0,E=new Uint8Array(1024),W=0,s=0;for(;!s;){s=p(1);const t=p(2);if(0==t)S();else if(1==t)k(U(i),U(l));else {if(2!=t)throw new Error("invalid deflate block type");k(...C());}}return E.subarray(0,W);function g(){if(Y>=u.length)throw new Error("unexpected end of deflate data");return u[Y++]}function p(t){for(;f<t;)c|=g()<<f,f+=8;const e=c&(1<<t)-1;return c>>>=t,f-=t,e}function S(){c=0,f=0;const t=g()|g()<<8;Y+=2,V(W+t);for(let e=0;e<t;e++)E[W++]=g();}function k(o,i){let l=J(o);for(;256!=l;){if(l<256)V(W+1),E[W++]=l;else {const o=l-257,U=t[o]+p(e[o]),u=J(i),Y=n[u]+p(r[u]);V(W+U);const c=W-Y;for(let t=0;t<U;t++)E[W++]=E[c+t];}l=J(o);}}function C(){const t=p(5)+257,e=p(5)+1,n=p(4)+4,r=new Uint8Array(19);for(let t=0;t<n;t++)r[o[t]]=p(3);const i=U(r),l=new Uint8Array(t+e);let u=0;for(;u<l.length;){const t=J(i);if(t<16)l[u++]=t;else if(16==t){const t=l[u-1];let e=p(2)+3;for(;e--;)l[u++]=t;}else u+=17==t?p(3)+3:p(7)+11;}return [U(l.subarray(0,t)),U(l.subarray(t))]}function J(t){const{lengthCounts:e,symbols:n}=t;let r=0,o=0,i=0;for(let t=1;t<=15;t++){r|=p(1);const l=e[t];if(r-o<l)return n[i+(r-o)];i+=l,o=o+l<<1,r<<=1;}throw new Error("invalid huffman code")}function V(t){if(E.length<t){let e=2*E.length;for(;e<t;)e*=2;const n=new Uint8Array(e);n.set(E.subarray(0,W)),E=n;}}}(function(t){const e=(t=String(t).replace(/[^A-Za-z0-9+/=]/g,"")).length,n=[];for(let r=0;r<e;r+=4){const e=u.indexOf(t[r])<<18|u.indexOf(t[r+1])<<12|(63&u.indexOf(t[r+2]))<<6|63&u.indexOf(t[r+3]);n.push(e>>16&255),"="!==t[r+2]&&n.push(e>>8&255),"="!==t[r+3]&&n.push(255&e);}return new Uint8Array(n)}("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")),t=>t({workerURI:t=>{const e="text/javascript";let n=c();if("string"==typeof n&&(n=(new TextEncoder).encode(n)),t){const t=new Blob([n],{type:e});return URL.createObjectURL(t)}return "data:"+e+";base64,"+function(t){let e="";const n=t.length;let r=0;for(;r+2<n;r+=3){const n=t[r]<<16|t[r+1]<<8|t[r+2];e+=u[n>>18&63]+u[n>>12&63]+u[n>>6&63]+u[63&n];}const o=n-r;if(1===o){const n=t[r]<<16;e+=u[n>>18&63]+u[n>>12&63]+"==";}else if(2===o){const n=t[r]<<16|t[r+1]<<8;e+=u[n>>18&63]+u[n>>12&63]+u[n>>6&63]+"=";}return e}(n)}}));var c;

	/*
	 Copyright (c) 2026 Gildas Lormeau. All rights reserved.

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


	function concat(first, second) {
		const result = new Uint8Array(first.length + second.length);
		result.set(first);
		result.set(second, first.length);
		return result;
	}

	function concatChunks(chunks, length) {
		const result = new Uint8Array(length);
		let offset = 0;
		chunks.forEach(chunk => {
			result.set(chunk, offset);
			offset += chunk.length;
		});
		return result;
	}

	function toExactUint8Array(array) {
		return array.byteOffset || array.byteLength != array.buffer.byteLength ? new Uint8Array(array) : array;
	}

	function getDataView(array) {
		return new DataView(array.buffer, array.byteOffset, array.byteLength);
	}

	/*
	 Copyright (c) 2026 Gildas Lormeau. All rights reserved.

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


	function isErrorObject(error) {
		return Boolean(error) && typeof error == "object";
	}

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

	// Slicing-by-8 CRC-32 (Intel / zlib). The eight 256-entry tables let the inner loop
	// consume 8 bytes per iteration with a shorter dependency chain, ~4x the byte-at-a-time
	// rate (measured ~320 -> ~1400 MB/s on 64KB chunks).
	//
	// Every table MUST stay a PACKED_SMI array: build with array literals (not `new Array(n)`,
	// which is HOLEY) and store the signed int32 XOR result (no `>>> 0`). An unsigned or holey
	// table becomes a V8 FixedDoubleArray whose every hot-loop lookup unboxes a double (~1.6x
	// slower). Signedness is irrelevant to the result: the reads mask/shift it and the final
	// `~crc` normalizes it. Do NOT reintroduce `>>> 0` here or switch to `new Array(256)`.
	const T = [[], [], [], [], [], [], [], []];
	for (let n = 0; n < 256; n++) {
		let t = n;
		for (let j = 0; j < 8; j++) {
			t = (t & 1) ? (t >>> 1) ^ 0xEDB88320 : t >>> 1;
		}
		T[0][n] = t;
	}
	for (let n = 0; n < 256; n++) {
		for (let k = 1; k < 8; k++) {
			const previous = T[k - 1][n];
			T[k][n] = (previous >>> 8) ^ T[0][previous & 0xFF];
		}
	}
	const [T0$1, T1$1, T2$1, T3$1, T4, T5, T6, T7] = T;

	class Crc32 {

		constructor(crc) {
			this.crc = crc || -1;
		}

		append(data) {
			let crc = this.crc | 0;
			const length = data.length | 0;
			let offset = 0;
			// Process 8 bytes per iteration over the typed-array body. DataView.getInt32(le)
			// reads an unaligned little-endian word as a signed int32 (no double boxing), so no
			// alignment or endianness handling is needed; data.buffer guards non-typed inputs.
			if (length >= 8 && data.buffer) {
				const view = new DataView(data.buffer, data.byteOffset, length);
				const end = length - 8;
				for (; offset <= end; offset += 8) {
					const a = crc ^ view.getInt32(offset, true);
					const b = view.getInt32(offset + 4, true);
					crc = T7[a & 0xFF] ^ T6[(a >>> 8) & 0xFF] ^ T5[(a >>> 16) & 0xFF] ^ T4[(a >>> 24) & 0xFF] ^
						T3$1[b & 0xFF] ^ T2$1[(b >>> 8) & 0xFF] ^ T1$1[(b >>> 16) & 0xFF] ^ T0$1[(b >>> 24) & 0xFF];
				}
			}
			// Remaining tail (and non-typed inputs) byte-at-a-time with the base table.
			for (; offset < length; offset++) {
				crc = (crc >>> 8) ^ T0$1[(crc ^ data[offset]) & 0xFF];
			}
			this.crc = crc;
		}

		get() {
			return ~this.crc;
		}
	}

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


	class Crc32Stream extends TransformStream {

		constructor() {
			// deno-lint-ignore prefer-const
			let stream;
			const crc32 = new Crc32();
			super({
				transform(chunk, controller) {
					crc32.append(chunk);
					controller.enqueue(chunk);
				},
				flush() {
					const value = new Uint8Array(4);
					const dataView = new DataView(value.buffer);
					dataView.setUint32(0, crc32.get());
					stream.value = value;
				}
			});
			stream = this;
		}
	}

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


	function encodeText(value) {
		// deno-lint-ignore valid-typeof
		if (typeof TextEncoder == UNDEFINED_TYPE) {
			value = unescape(encodeURIComponent(value));
			const result = new Uint8Array(value.length);
			for (let i = 0; i < result.length; i++) {
				result[i] = value.charCodeAt(i);
			}
			return result;
		} else {
			return new TextEncoder().encode(value);
		}
	}

	/*
	 Copyright (c) 2026 Gildas Lormeau. All rights reserved.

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

	const BLOCK_LENGTH$1 = 16;
	const ROUND_KEYS_LENGTH = 60;
	const SHA1_BLOCK_LENGTH = 64;
	const SHA1_DIGEST_LENGTH = 20;
	const SHA1_SCHEDULE_LENGTH = 16;
	const SHA1_LENGTH_OFFSET = 56;
	const SHA1_PADDING = new Uint8Array([0x80]);
	const SHA1_ZERO = new Uint8Array(1);
	const SHA1_INITIAL_STATE = new Int32Array([0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0]);
	const HMAC_INNER_PADDING = 0x36;
	const HMAC_OUTER_PADDING = 0x5c;
	const S_BOX = new Uint8Array(256);
	const T0 = new Int32Array(256);
	const T1 = new Int32Array(256);
	const T2 = new Int32Array(256);
	const T3 = new Int32Array(256);

	let tablesInitialized = false;

	function createEngine$1(key, authenticationKey) {
		initTables();
		const roundKeys = new Int32Array(ROUND_KEYS_LENGTH);
		const rounds = expandKey(key, roundKeys);
		const keystream = new Int32Array(BLOCK_LENGTH$1 / 4);
		const hmac = createHmac(authenticationKey);
		let counter0 = 0;
		let counter1 = 0;
		let counter2 = 0;
		let counter3 = 0;
		return {
			process(data, decrypt) {
				if (decrypt) {
					hmac.update(data, 0, data.length);
				}
				encrypt(data);
				if (!decrypt) {
					hmac.update(data, 0, data.length);
				}
			},
			digest() {
				return hmac.digest();
			}
		};

		function encrypt(data) {
			const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
			const length = data.length;
			let offset = 0;
			for (; offset + BLOCK_LENGTH$1 <= length; offset += BLOCK_LENGTH$1) {
				nextKeystream();
				view.setInt32(offset, view.getInt32(offset) ^ keystream[0]);
				view.setInt32(offset + 4, view.getInt32(offset + 4) ^ keystream[1]);
				view.setInt32(offset + 8, view.getInt32(offset + 8) ^ keystream[2]);
				view.setInt32(offset + 12, view.getInt32(offset + 12) ^ keystream[3]);
			}
			if (offset < length) {
				nextKeystream();
				for (let indexByte = 0; offset < length; offset++, indexByte++) {
					data[offset] ^= keystream[indexByte >> 2] >>> (24 - 8 * (indexByte & 3));
				}
			}
		}

		function nextKeystream() {
			counter0 = (counter0 + 1) | 0;
			if (!counter0) {
				counter1 = (counter1 + 1) | 0;
				if (!counter1) {
					counter2 = (counter2 + 1) | 0;
					if (!counter2) {
						counter3 = (counter3 + 1) | 0;
					}
				}
			}
			let s0 = swapBytes(counter0) ^ roundKeys[0];
			let s1 = swapBytes(counter1) ^ roundKeys[1];
			let s2 = swapBytes(counter2) ^ roundKeys[2];
			let s3 = swapBytes(counter3) ^ roundKeys[3];
			let t0 = T0[s0 >>> 24] ^ T1[(s1 >>> 16) & 255] ^ T2[(s2 >>> 8) & 255] ^ T3[s3 & 255] ^ roundKeys[4];
			let t1 = T0[s1 >>> 24] ^ T1[(s2 >>> 16) & 255] ^ T2[(s3 >>> 8) & 255] ^ T3[s0 & 255] ^ roundKeys[5];
			let t2 = T0[s2 >>> 24] ^ T1[(s3 >>> 16) & 255] ^ T2[(s0 >>> 8) & 255] ^ T3[s1 & 255] ^ roundKeys[6];
			let t3 = T0[s3 >>> 24] ^ T1[(s0 >>> 16) & 255] ^ T2[(s1 >>> 8) & 255] ^ T3[s2 & 255] ^ roundKeys[7];
			s0 = T0[t0 >>> 24] ^ T1[(t1 >>> 16) & 255] ^ T2[(t2 >>> 8) & 255] ^ T3[t3 & 255] ^ roundKeys[8];
			s1 = T0[t1 >>> 24] ^ T1[(t2 >>> 16) & 255] ^ T2[(t3 >>> 8) & 255] ^ T3[t0 & 255] ^ roundKeys[9];
			s2 = T0[t2 >>> 24] ^ T1[(t3 >>> 16) & 255] ^ T2[(t0 >>> 8) & 255] ^ T3[t1 & 255] ^ roundKeys[10];
			s3 = T0[t3 >>> 24] ^ T1[(t0 >>> 16) & 255] ^ T2[(t1 >>> 8) & 255] ^ T3[t2 & 255] ^ roundKeys[11];
			t0 = T0[s0 >>> 24] ^ T1[(s1 >>> 16) & 255] ^ T2[(s2 >>> 8) & 255] ^ T3[s3 & 255] ^ roundKeys[12];
			t1 = T0[s1 >>> 24] ^ T1[(s2 >>> 16) & 255] ^ T2[(s3 >>> 8) & 255] ^ T3[s0 & 255] ^ roundKeys[13];
			t2 = T0[s2 >>> 24] ^ T1[(s3 >>> 16) & 255] ^ T2[(s0 >>> 8) & 255] ^ T3[s1 & 255] ^ roundKeys[14];
			t3 = T0[s3 >>> 24] ^ T1[(s0 >>> 16) & 255] ^ T2[(s1 >>> 8) & 255] ^ T3[s2 & 255] ^ roundKeys[15];
			s0 = T0[t0 >>> 24] ^ T1[(t1 >>> 16) & 255] ^ T2[(t2 >>> 8) & 255] ^ T3[t3 & 255] ^ roundKeys[16];
			s1 = T0[t1 >>> 24] ^ T1[(t2 >>> 16) & 255] ^ T2[(t3 >>> 8) & 255] ^ T3[t0 & 255] ^ roundKeys[17];
			s2 = T0[t2 >>> 24] ^ T1[(t3 >>> 16) & 255] ^ T2[(t0 >>> 8) & 255] ^ T3[t1 & 255] ^ roundKeys[18];
			s3 = T0[t3 >>> 24] ^ T1[(t0 >>> 16) & 255] ^ T2[(t1 >>> 8) & 255] ^ T3[t2 & 255] ^ roundKeys[19];
			t0 = T0[s0 >>> 24] ^ T1[(s1 >>> 16) & 255] ^ T2[(s2 >>> 8) & 255] ^ T3[s3 & 255] ^ roundKeys[20];
			t1 = T0[s1 >>> 24] ^ T1[(s2 >>> 16) & 255] ^ T2[(s3 >>> 8) & 255] ^ T3[s0 & 255] ^ roundKeys[21];
			t2 = T0[s2 >>> 24] ^ T1[(s3 >>> 16) & 255] ^ T2[(s0 >>> 8) & 255] ^ T3[s1 & 255] ^ roundKeys[22];
			t3 = T0[s3 >>> 24] ^ T1[(s0 >>> 16) & 255] ^ T2[(s1 >>> 8) & 255] ^ T3[s2 & 255] ^ roundKeys[23];
			s0 = T0[t0 >>> 24] ^ T1[(t1 >>> 16) & 255] ^ T2[(t2 >>> 8) & 255] ^ T3[t3 & 255] ^ roundKeys[24];
			s1 = T0[t1 >>> 24] ^ T1[(t2 >>> 16) & 255] ^ T2[(t3 >>> 8) & 255] ^ T3[t0 & 255] ^ roundKeys[25];
			s2 = T0[t2 >>> 24] ^ T1[(t3 >>> 16) & 255] ^ T2[(t0 >>> 8) & 255] ^ T3[t1 & 255] ^ roundKeys[26];
			s3 = T0[t3 >>> 24] ^ T1[(t0 >>> 16) & 255] ^ T2[(t1 >>> 8) & 255] ^ T3[t2 & 255] ^ roundKeys[27];
			t0 = T0[s0 >>> 24] ^ T1[(s1 >>> 16) & 255] ^ T2[(s2 >>> 8) & 255] ^ T3[s3 & 255] ^ roundKeys[28];
			t1 = T0[s1 >>> 24] ^ T1[(s2 >>> 16) & 255] ^ T2[(s3 >>> 8) & 255] ^ T3[s0 & 255] ^ roundKeys[29];
			t2 = T0[s2 >>> 24] ^ T1[(s3 >>> 16) & 255] ^ T2[(s0 >>> 8) & 255] ^ T3[s1 & 255] ^ roundKeys[30];
			t3 = T0[s3 >>> 24] ^ T1[(s0 >>> 16) & 255] ^ T2[(s1 >>> 8) & 255] ^ T3[s2 & 255] ^ roundKeys[31];
			s0 = T0[t0 >>> 24] ^ T1[(t1 >>> 16) & 255] ^ T2[(t2 >>> 8) & 255] ^ T3[t3 & 255] ^ roundKeys[32];
			s1 = T0[t1 >>> 24] ^ T1[(t2 >>> 16) & 255] ^ T2[(t3 >>> 8) & 255] ^ T3[t0 & 255] ^ roundKeys[33];
			s2 = T0[t2 >>> 24] ^ T1[(t3 >>> 16) & 255] ^ T2[(t0 >>> 8) & 255] ^ T3[t1 & 255] ^ roundKeys[34];
			s3 = T0[t3 >>> 24] ^ T1[(t0 >>> 16) & 255] ^ T2[(t1 >>> 8) & 255] ^ T3[t2 & 255] ^ roundKeys[35];
			t0 = T0[s0 >>> 24] ^ T1[(s1 >>> 16) & 255] ^ T2[(s2 >>> 8) & 255] ^ T3[s3 & 255] ^ roundKeys[36];
			t1 = T0[s1 >>> 24] ^ T1[(s2 >>> 16) & 255] ^ T2[(s3 >>> 8) & 255] ^ T3[s0 & 255] ^ roundKeys[37];
			t2 = T0[s2 >>> 24] ^ T1[(s3 >>> 16) & 255] ^ T2[(s0 >>> 8) & 255] ^ T3[s1 & 255] ^ roundKeys[38];
			t3 = T0[s3 >>> 24] ^ T1[(s0 >>> 16) & 255] ^ T2[(s1 >>> 8) & 255] ^ T3[s2 & 255] ^ roundKeys[39];
			let indexKey = 40;
			if (rounds > 10) {
				s0 = T0[t0 >>> 24] ^ T1[(t1 >>> 16) & 255] ^ T2[(t2 >>> 8) & 255] ^ T3[t3 & 255] ^ roundKeys[40];
				s1 = T0[t1 >>> 24] ^ T1[(t2 >>> 16) & 255] ^ T2[(t3 >>> 8) & 255] ^ T3[t0 & 255] ^ roundKeys[41];
				s2 = T0[t2 >>> 24] ^ T1[(t3 >>> 16) & 255] ^ T2[(t0 >>> 8) & 255] ^ T3[t1 & 255] ^ roundKeys[42];
				s3 = T0[t3 >>> 24] ^ T1[(t0 >>> 16) & 255] ^ T2[(t1 >>> 8) & 255] ^ T3[t2 & 255] ^ roundKeys[43];
				t0 = T0[s0 >>> 24] ^ T1[(s1 >>> 16) & 255] ^ T2[(s2 >>> 8) & 255] ^ T3[s3 & 255] ^ roundKeys[44];
				t1 = T0[s1 >>> 24] ^ T1[(s2 >>> 16) & 255] ^ T2[(s3 >>> 8) & 255] ^ T3[s0 & 255] ^ roundKeys[45];
				t2 = T0[s2 >>> 24] ^ T1[(s3 >>> 16) & 255] ^ T2[(s0 >>> 8) & 255] ^ T3[s1 & 255] ^ roundKeys[46];
				t3 = T0[s3 >>> 24] ^ T1[(s0 >>> 16) & 255] ^ T2[(s1 >>> 8) & 255] ^ T3[s2 & 255] ^ roundKeys[47];
				indexKey = 48;
			}
			if (rounds > 12) {
				s0 = T0[t0 >>> 24] ^ T1[(t1 >>> 16) & 255] ^ T2[(t2 >>> 8) & 255] ^ T3[t3 & 255] ^ roundKeys[48];
				s1 = T0[t1 >>> 24] ^ T1[(t2 >>> 16) & 255] ^ T2[(t3 >>> 8) & 255] ^ T3[t0 & 255] ^ roundKeys[49];
				s2 = T0[t2 >>> 24] ^ T1[(t3 >>> 16) & 255] ^ T2[(t0 >>> 8) & 255] ^ T3[t1 & 255] ^ roundKeys[50];
				s3 = T0[t3 >>> 24] ^ T1[(t0 >>> 16) & 255] ^ T2[(t1 >>> 8) & 255] ^ T3[t2 & 255] ^ roundKeys[51];
				t0 = T0[s0 >>> 24] ^ T1[(s1 >>> 16) & 255] ^ T2[(s2 >>> 8) & 255] ^ T3[s3 & 255] ^ roundKeys[52];
				t1 = T0[s1 >>> 24] ^ T1[(s2 >>> 16) & 255] ^ T2[(s3 >>> 8) & 255] ^ T3[s0 & 255] ^ roundKeys[53];
				t2 = T0[s2 >>> 24] ^ T1[(s3 >>> 16) & 255] ^ T2[(s0 >>> 8) & 255] ^ T3[s1 & 255] ^ roundKeys[54];
				t3 = T0[s3 >>> 24] ^ T1[(s0 >>> 16) & 255] ^ T2[(s1 >>> 8) & 255] ^ T3[s2 & 255] ^ roundKeys[55];
				indexKey = 56;
			}
			keystream[0] = ((S_BOX[t0 >>> 24] << 24) | (S_BOX[(t1 >>> 16) & 255] << 16) | (S_BOX[(t2 >>> 8) & 255] << 8) | S_BOX[t3 & 255]) ^ roundKeys[indexKey];
			keystream[1] = ((S_BOX[t1 >>> 24] << 24) | (S_BOX[(t2 >>> 16) & 255] << 16) | (S_BOX[(t3 >>> 8) & 255] << 8) | S_BOX[t0 & 255]) ^ roundKeys[indexKey + 1];
			keystream[2] = ((S_BOX[t2 >>> 24] << 24) | (S_BOX[(t3 >>> 16) & 255] << 16) | (S_BOX[(t0 >>> 8) & 255] << 8) | S_BOX[t1 & 255]) ^ roundKeys[indexKey + 2];
			keystream[3] = ((S_BOX[t3 >>> 24] << 24) | (S_BOX[(t0 >>> 16) & 255] << 16) | (S_BOX[(t1 >>> 8) & 255] << 8) | S_BOX[t2 & 255]) ^ roundKeys[indexKey + 3];
		}
	}

	function pbkdf2(password, salt, iterations, length) {
		const hmac = createHmac(password);
		const result = new Uint8Array(length);
		const block = new Uint8Array(salt.length + 4);
		const blockView = new DataView(block.buffer);
		block.set(salt);
		for (let indexBlock = 1, offset = 0; offset < length; indexBlock++, offset += SHA1_DIGEST_LENGTH) {
			blockView.setUint32(salt.length, indexBlock);
			hmac.update(block, 0, block.length);
			let previous = hmac.digest();
			const output = previous.slice();
			for (let iteration = 1; iteration < iterations; iteration++) {
				hmac.update(previous, 0, SHA1_DIGEST_LENGTH);
				previous = hmac.digest();
				for (let indexByte = 0; indexByte < SHA1_DIGEST_LENGTH; indexByte++) {
					output[indexByte] ^= previous[indexByte];
				}
			}
			result.set(output.subarray(0, Math.min(SHA1_DIGEST_LENGTH, length - offset)), offset);
		}
		return result;
	}

	function createHmac(key) {
		const sha1 = createSha1();
		const innerKey = new Uint8Array(SHA1_BLOCK_LENGTH);
		const outerKey = new Uint8Array(SHA1_BLOCK_LENGTH);
		if (key.length > SHA1_BLOCK_LENGTH) {
			sha1.update(key, 0, key.length);
			key = sha1.digest();
		}
		for (let indexByte = 0; indexByte < SHA1_BLOCK_LENGTH; indexByte++) {
			const keyByte = indexByte < key.length ? key[indexByte] : 0;
			innerKey[indexByte] = keyByte ^ HMAC_INNER_PADDING;
			outerKey[indexByte] = keyByte ^ HMAC_OUTER_PADDING;
		}
		sha1.update(innerKey, 0, SHA1_BLOCK_LENGTH);
		return {
			update(data, offset, length) {
				sha1.update(data, offset, length);
			},
			digest() {
				const innerDigest = sha1.digest();
				sha1.update(outerKey, 0, SHA1_BLOCK_LENGTH);
				sha1.update(innerDigest, 0, SHA1_DIGEST_LENGTH);
				const result = sha1.digest();
				sha1.update(innerKey, 0, SHA1_BLOCK_LENGTH);
				return result;
			}
		};
	}

	function createSha1() {
		const state = new Int32Array(SHA1_INITIAL_STATE);
		const schedule = new Int32Array(SHA1_SCHEDULE_LENGTH);
		const block = new Uint8Array(SHA1_BLOCK_LENGTH);
		const blockView = new DataView(block.buffer);
		const lengthBytes = new Uint8Array(8);
		let blockLength = 0;
		let totalLength = 0;
		return {
			update,
			digest
		};

		function update(data, offset, length) {
			const end = offset + length;
			totalLength += length;
			if (blockLength) {
				while (offset < end && blockLength < SHA1_BLOCK_LENGTH) {
					block[blockLength++] = data[offset++];
				}
				if (blockLength == SHA1_BLOCK_LENGTH) {
					compress(blockView, 0);
					blockLength = 0;
				}
			}
			if (offset + SHA1_BLOCK_LENGTH <= end) {
				const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
				for (; offset + SHA1_BLOCK_LENGTH <= end; offset += SHA1_BLOCK_LENGTH) {
					compress(view, offset);
				}
			}
			while (offset < end) {
				block[blockLength++] = data[offset++];
			}
		}

		function digest() {
			const bits = totalLength * 8;
			const high = Math.floor(bits / 0x100000000);
			const low = bits >>> 0;
			update(SHA1_PADDING, 0, 1);
			while (blockLength != SHA1_LENGTH_OFFSET) {
				update(SHA1_ZERO, 0, 1);
			}
			lengthBytes[0] = high >>> 24;
			lengthBytes[1] = high >>> 16;
			lengthBytes[2] = high >>> 8;
			lengthBytes[3] = high;
			lengthBytes[4] = low >>> 24;
			lengthBytes[5] = low >>> 16;
			lengthBytes[6] = low >>> 8;
			lengthBytes[7] = low;
			update(lengthBytes, 0, 8);
			const result = new Uint8Array(SHA1_DIGEST_LENGTH);
			const resultView = new DataView(result.buffer);
			for (let indexWord = 0; indexWord < state.length; indexWord++) {
				resultView.setInt32(4 * indexWord, state[indexWord]);
			}
			state.set(SHA1_INITIAL_STATE);
			blockLength = 0;
			totalLength = 0;
			return result;
		}

		function compress(view, offset) {
			for (let index = 0; index < 16; index++) {
				schedule[index] = view.getInt32(offset + 4 * index);
			}
			let a = state[0];
			let b = state[1];
			let c = state[2];
			let d = state[3];
			let e = state[4];
			let t;
			for (let index = 0; index < 15; index += 5) {
				e = (((a << 5) | (a >>> 27)) + (((c ^ d) & b) ^ d) + e + 0x5A827999 + schedule[index]) | 0;
				b = (b << 30) | (b >>> 2);
				d = (((e << 5) | (e >>> 27)) + (((b ^ c) & a) ^ c) + d + 0x5A827999 + schedule[index + 1]) | 0;
				a = (a << 30) | (a >>> 2);
				c = (((d << 5) | (d >>> 27)) + (((a ^ b) & e) ^ b) + c + 0x5A827999 + schedule[index + 2]) | 0;
				e = (e << 30) | (e >>> 2);
				b = (((c << 5) | (c >>> 27)) + (((e ^ a) & d) ^ a) + b + 0x5A827999 + schedule[index + 3]) | 0;
				d = (d << 30) | (d >>> 2);
				a = (((b << 5) | (b >>> 27)) + (((d ^ e) & c) ^ e) + a + 0x5A827999 + schedule[index + 4]) | 0;
				c = (c << 30) | (c >>> 2);
			}
			e = (((a << 5) | (a >>> 27)) + (((c ^ d) & b) ^ d) + e + 0x5A827999 + schedule[15]) | 0;
			b = (b << 30) | (b >>> 2);
			t = schedule[13] ^ schedule[8] ^ schedule[2] ^ schedule[0];
			t = (t << 1) | (t >>> 31);
			schedule[0] = t;
			d = (((e << 5) | (e >>> 27)) + (((b ^ c) & a) ^ c) + d + 0x5A827999 + t) | 0;
			a = (a << 30) | (a >>> 2);
			t = schedule[14] ^ schedule[9] ^ schedule[3] ^ schedule[1];
			t = (t << 1) | (t >>> 31);
			schedule[1] = t;
			c = (((d << 5) | (d >>> 27)) + (((a ^ b) & e) ^ b) + c + 0x5A827999 + t) | 0;
			e = (e << 30) | (e >>> 2);
			t = schedule[15] ^ schedule[10] ^ schedule[4] ^ schedule[2];
			t = (t << 1) | (t >>> 31);
			schedule[2] = t;
			b = (((c << 5) | (c >>> 27)) + (((e ^ a) & d) ^ a) + b + 0x5A827999 + t) | 0;
			d = (d << 30) | (d >>> 2);
			t = schedule[0] ^ schedule[11] ^ schedule[5] ^ schedule[3];
			t = (t << 1) | (t >>> 31);
			schedule[3] = t;
			a = (((b << 5) | (b >>> 27)) + (((d ^ e) & c) ^ e) + a + 0x5A827999 + t) | 0;
			c = (c << 30) | (c >>> 2);
			for (let index = 20; index < 40; index += 5) {
				t = schedule[(index - 3) & 15] ^ schedule[(index - 8) & 15] ^ schedule[(index - 14) & 15] ^ schedule[(index) & 15];
				t = (t << 1) | (t >>> 31);
				schedule[(index) & 15] = t;
				e = (((a << 5) | (a >>> 27)) + (b ^ c ^ d) + e + 0x6ED9EBA1 + t) | 0;
				b = (b << 30) | (b >>> 2);
				t = schedule[(index - 2) & 15] ^ schedule[(index - 7) & 15] ^ schedule[(index - 13) & 15] ^ schedule[(index + 1) & 15];
				t = (t << 1) | (t >>> 31);
				schedule[(index + 1) & 15] = t;
				d = (((e << 5) | (e >>> 27)) + (a ^ b ^ c) + d + 0x6ED9EBA1 + t) | 0;
				a = (a << 30) | (a >>> 2);
				t = schedule[(index - 1) & 15] ^ schedule[(index - 6) & 15] ^ schedule[(index - 12) & 15] ^ schedule[(index + 2) & 15];
				t = (t << 1) | (t >>> 31);
				schedule[(index + 2) & 15] = t;
				c = (((d << 5) | (d >>> 27)) + (e ^ a ^ b) + c + 0x6ED9EBA1 + t) | 0;
				e = (e << 30) | (e >>> 2);
				t = schedule[(index) & 15] ^ schedule[(index - 5) & 15] ^ schedule[(index - 11) & 15] ^ schedule[(index + 3) & 15];
				t = (t << 1) | (t >>> 31);
				schedule[(index + 3) & 15] = t;
				b = (((c << 5) | (c >>> 27)) + (d ^ e ^ a) + b + 0x6ED9EBA1 + t) | 0;
				d = (d << 30) | (d >>> 2);
				t = schedule[(index + 1) & 15] ^ schedule[(index - 4) & 15] ^ schedule[(index - 10) & 15] ^ schedule[(index + 4) & 15];
				t = (t << 1) | (t >>> 31);
				schedule[(index + 4) & 15] = t;
				a = (((b << 5) | (b >>> 27)) + (c ^ d ^ e) + a + 0x6ED9EBA1 + t) | 0;
				c = (c << 30) | (c >>> 2);
			}
			for (let index = 40; index < 60; index += 5) {
				t = schedule[(index - 3) & 15] ^ schedule[(index - 8) & 15] ^ schedule[(index - 14) & 15] ^ schedule[(index) & 15];
				t = (t << 1) | (t >>> 31);
				schedule[(index) & 15] = t;
				e = (((a << 5) | (a >>> 27)) + ((b & c) | ((b | c) & d)) + e + 0x8F1BBCDC + t) | 0;
				b = (b << 30) | (b >>> 2);
				t = schedule[(index - 2) & 15] ^ schedule[(index - 7) & 15] ^ schedule[(index - 13) & 15] ^ schedule[(index + 1) & 15];
				t = (t << 1) | (t >>> 31);
				schedule[(index + 1) & 15] = t;
				d = (((e << 5) | (e >>> 27)) + ((a & b) | ((a | b) & c)) + d + 0x8F1BBCDC + t) | 0;
				a = (a << 30) | (a >>> 2);
				t = schedule[(index - 1) & 15] ^ schedule[(index - 6) & 15] ^ schedule[(index - 12) & 15] ^ schedule[(index + 2) & 15];
				t = (t << 1) | (t >>> 31);
				schedule[(index + 2) & 15] = t;
				c = (((d << 5) | (d >>> 27)) + ((e & a) | ((e | a) & b)) + c + 0x8F1BBCDC + t) | 0;
				e = (e << 30) | (e >>> 2);
				t = schedule[(index) & 15] ^ schedule[(index - 5) & 15] ^ schedule[(index - 11) & 15] ^ schedule[(index + 3) & 15];
				t = (t << 1) | (t >>> 31);
				schedule[(index + 3) & 15] = t;
				b = (((c << 5) | (c >>> 27)) + ((d & e) | ((d | e) & a)) + b + 0x8F1BBCDC + t) | 0;
				d = (d << 30) | (d >>> 2);
				t = schedule[(index + 1) & 15] ^ schedule[(index - 4) & 15] ^ schedule[(index - 10) & 15] ^ schedule[(index + 4) & 15];
				t = (t << 1) | (t >>> 31);
				schedule[(index + 4) & 15] = t;
				a = (((b << 5) | (b >>> 27)) + ((c & d) | ((c | d) & e)) + a + 0x8F1BBCDC + t) | 0;
				c = (c << 30) | (c >>> 2);
			}
			for (let index = 60; index < 80; index += 5) {
				t = schedule[(index - 3) & 15] ^ schedule[(index - 8) & 15] ^ schedule[(index - 14) & 15] ^ schedule[(index) & 15];
				t = (t << 1) | (t >>> 31);
				schedule[(index) & 15] = t;
				e = (((a << 5) | (a >>> 27)) + (b ^ c ^ d) + e + 0xCA62C1D6 + t) | 0;
				b = (b << 30) | (b >>> 2);
				t = schedule[(index - 2) & 15] ^ schedule[(index - 7) & 15] ^ schedule[(index - 13) & 15] ^ schedule[(index + 1) & 15];
				t = (t << 1) | (t >>> 31);
				schedule[(index + 1) & 15] = t;
				d = (((e << 5) | (e >>> 27)) + (a ^ b ^ c) + d + 0xCA62C1D6 + t) | 0;
				a = (a << 30) | (a >>> 2);
				t = schedule[(index - 1) & 15] ^ schedule[(index - 6) & 15] ^ schedule[(index - 12) & 15] ^ schedule[(index + 2) & 15];
				t = (t << 1) | (t >>> 31);
				schedule[(index + 2) & 15] = t;
				c = (((d << 5) | (d >>> 27)) + (e ^ a ^ b) + c + 0xCA62C1D6 + t) | 0;
				e = (e << 30) | (e >>> 2);
				t = schedule[(index) & 15] ^ schedule[(index - 5) & 15] ^ schedule[(index - 11) & 15] ^ schedule[(index + 3) & 15];
				t = (t << 1) | (t >>> 31);
				schedule[(index + 3) & 15] = t;
				b = (((c << 5) | (c >>> 27)) + (d ^ e ^ a) + b + 0xCA62C1D6 + t) | 0;
				d = (d << 30) | (d >>> 2);
				t = schedule[(index + 1) & 15] ^ schedule[(index - 4) & 15] ^ schedule[(index - 10) & 15] ^ schedule[(index + 4) & 15];
				t = (t << 1) | (t >>> 31);
				schedule[(index + 4) & 15] = t;
				a = (((b << 5) | (b >>> 27)) + (c ^ d ^ e) + a + 0xCA62C1D6 + t) | 0;
				c = (c << 30) | (c >>> 2);
			}
			state[0] = (state[0] + a) | 0;
			state[1] = (state[1] + b) | 0;
			state[2] = (state[2] + c) | 0;
			state[3] = (state[3] + d) | 0;
			state[4] = (state[4] + e) | 0;
		}
	}

	function initTables() {
		if (!tablesInitialized) {
			let p = 1;
			let q = 1;
			do {
				p = (p ^ (p << 1) ^ ((p & 0x80) ? 0x1b : 0)) & 255;
				q = (q ^ (q << 1)) & 255;
				q = (q ^ (q << 2)) & 255;
				q = (q ^ (q << 4)) & 255;
				if (q & 0x80) {
					q ^= 0x09;
				}
				S_BOX[p] = (q ^ ((q << 1) | (q >> 7)) ^ ((q << 2) | (q >> 6)) ^ ((q << 3) | (q >> 5)) ^ ((q << 4) | (q >> 4)) ^ 0x63) & 255;
			} while (p != 1);
			S_BOX[0] = 0x63;
			for (let index = 0; index < 256; index++) {
				const s = S_BOX[index];
				const s2 = multiplyByTwo(s);
				const t = (s2 << 24) | (s << 16) | (s << 8) | (s2 ^ s);
				T0[index] = t;
				T1[index] = (t >>> 8) | (t << 24);
				T2[index] = (t >>> 16) | (t << 16);
				T3[index] = (t >>> 24) | (t << 8);
			}
			tablesInitialized = true;
		}
	}

	function expandKey(key, roundKeys) {
		const keyWords = key.length >> 2;
		const rounds = keyWords + 6;
		const total = 4 * (rounds + 1);
		let roundConstant = 1;
		for (let index = 0; index < keyWords; index++) {
			roundKeys[index] = (key[4 * index] << 24) | (key[4 * index + 1] << 16) | (key[4 * index + 2] << 8) | key[4 * index + 3];
		}
		for (let index = keyWords; index < total; index++) {
			let word = roundKeys[index - 1];
			if (index % keyWords == 0) {
				word = substituteWord((word << 8) | (word >>> 24)) ^ (roundConstant << 24);
				roundConstant = multiplyByTwo(roundConstant);
			} else if (keyWords > 6 && index % keyWords == 4) {
				word = substituteWord(word);
			}
			roundKeys[index] = roundKeys[index - keyWords] ^ word;
		}
		return rounds;
	}

	function substituteWord(word) {
		return (S_BOX[word >>> 24] << 24) | (S_BOX[(word >>> 16) & 255] << 16) | (S_BOX[(word >>> 8) & 255] << 8) | S_BOX[word & 255];
	}

	function swapBytes(value) {
		return (value << 24) | ((value & 0xff00) << 8) | ((value >>> 8) & 0xff00) | (value >>> 24);
	}

	function multiplyByTwo(value) {
		return ((value << 1) ^ ((value >> 7) * 0x1b)) & 255;
	}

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


	const GET_RANDOM_VALUES_SUPPORTED = typeof crypto != UNDEFINED_TYPE && typeof crypto.getRandomValues == FUNCTION_TYPE;

	const ERR_INVALID_PASSWORD = "Invalid password";
	const ERR_INVALID_AUTHENTICATION_CODE = "Invalid authentication code";
	const ERR_ABORT_CHECK_PASSWORD = "zipjs-abort-check-password";
	const ERR_UNSUPPORTED_CRYPTO_API = "Crypto API not supported";

	function getRandomValues(array) {
		if (GET_RANDOM_VALUES_SUPPORTED) {
			return crypto.getRandomValues(array);
		} else {
			throw new Error(ERR_UNSUPPORTED_CRYPTO_API);
		}
	}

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


	const BLOCK_LENGTH = 16;
	const RAW_FORMAT = "raw";
	const PBKDF2_ALGORITHM = { name: "PBKDF2" };
	const HASH_ALGORITHM = { name: "HMAC" };
	const HASH_FUNCTION = "SHA-1";
	const PBKDF2_ITERATIONS = 1000;
	const BASE_KEY_ALGORITHM = Object.assign({ hash: HASH_ALGORITHM }, PBKDF2_ALGORITHM);
	const DERIVED_BITS_ALGORITHM = Object.assign({ iterations: PBKDF2_ITERATIONS, hash: { name: HASH_FUNCTION } }, PBKDF2_ALGORITHM);
	const DERIVED_BITS_USAGE = ["deriveBits"];
	const SALT_LENGTH = [8, 12, 16];
	const KEY_LENGTH = [16, 24, 32];
	const AUTHENTICATION_CODE_LENGTH = 10;
	const PASSWORD_VERIFICATION_LENGTH = 2;
	// deno-lint-ignore valid-typeof
	const CRYPTO_API_SUPPORTED = typeof crypto != UNDEFINED_TYPE;
	const subtle = CRYPTO_API_SUPPORTED && crypto.subtle;
	const SUBTLE_API_SUPPORTED = CRYPTO_API_SUPPORTED && typeof subtle != UNDEFINED_TYPE;

	let DERIVE_BITS_SUPPORTED = SUBTLE_API_SUPPORTED && typeof subtle.importKey == FUNCTION_TYPE && typeof subtle.deriveBits == FUNCTION_TYPE;
	let createEngine = createEngine$1;

	class AESDecryptionStream extends TransformStream {

		constructor({ password, rawPassword, encryptionStrength, checkPasswordOnly, checkAuthenticationCode = true }) {
			const aesCrypto = {};
			super({
				start() {
					initAesCrypto(aesCrypto, password, rawPassword, encryptionStrength);
				},
				async transform(chunk, controller) {
					const {
						password,
						strength,
						resolveReady,
						ready
					} = aesCrypto;
					if (password) {
						await createDecryptionKeys(aesCrypto, strength, password, subarray(chunk, 0, SALT_LENGTH[strength] + PASSWORD_VERIFICATION_LENGTH));
						chunk = subarray(chunk, SALT_LENGTH[strength] + PASSWORD_VERIFICATION_LENGTH);
						if (checkPasswordOnly) {
							disposeEngine(aesCrypto);
							controller.error(new Error(ERR_ABORT_CHECK_PASSWORD));
						} else {
							resolveReady();
						}
					} else {
						await ready;
					}
					if (aesCrypto.discarded) {
						return;
					}
					const output = new Uint8Array(chunk.length - AUTHENTICATION_CODE_LENGTH - ((chunk.length - AUTHENTICATION_CODE_LENGTH) % BLOCK_LENGTH));
					controller.enqueue(append(aesCrypto, chunk, output, 0, AUTHENTICATION_CODE_LENGTH, true));
				},
				async flush(controller) {
					const {
						engine,
						pendingInput,
						ready
					} = aesCrypto;
					if (engine) {
						await ready;
						if (aesCrypto.discarded) {
							return;
						}
						const originalAuthenticationCode = subarray(pendingInput, pendingInput.length - AUTHENTICATION_CODE_LENGTH);
						const decryptedChunkArray = new Uint8Array(subarray(pendingInput, 0, pendingInput.length - AUTHENTICATION_CODE_LENGTH));
						engine.process(decryptedChunkArray, true);
						const authenticationCode = engine.digest();
						let invalidAuthenticationCode = pendingInput.length < AUTHENTICATION_CODE_LENGTH ? 1 : 0;
						for (let indexByte = 0; indexByte < AUTHENTICATION_CODE_LENGTH; indexByte++) {
							invalidAuthenticationCode |= authenticationCode[indexByte] ^ originalAuthenticationCode[indexByte];
						}
						if (invalidAuthenticationCode && checkAuthenticationCode) {
							controller.error(new Error(ERR_INVALID_AUTHENTICATION_CODE));
							return;
						}
						controller.enqueue(decryptedChunkArray);
					}
				}
			});
			setDisposingReadable(this, aesCrypto);
		}
	}

	class AESEncryptionStream extends TransformStream {

		constructor({ password, rawPassword, encryptionStrength }) {
			const aesCrypto = {};
			super({
				start() {
					initAesCrypto(aesCrypto, password, rawPassword, encryptionStrength);
				},
				async transform(chunk, controller) {
					const {
						password,
						strength,
						resolveReady,
						ready
					} = aesCrypto;
					let preamble = EMPTY_UINT8_ARRAY;
					if (password) {
						preamble = await createEncryptionKeys(aesCrypto, strength, password);
						resolveReady();
					} else {
						await ready;
					}
					if (aesCrypto.discarded) {
						return;
					}
					const output = new Uint8Array(preamble.length + chunk.length - (chunk.length % BLOCK_LENGTH));
					output.set(preamble, 0);
					controller.enqueue(append(aesCrypto, chunk, output, preamble.length, 0, false));
				},
				async flush(controller) {
					let preamble = EMPTY_UINT8_ARRAY;
					if (aesCrypto.password) {
						preamble = await createEncryptionKeys(aesCrypto, aesCrypto.strength, aesCrypto.password);
						aesCrypto.resolveReady();
					}
					const {
						engine,
						pendingInput,
						ready
					} = aesCrypto;
					if (engine) {
						await ready;
						if (aesCrypto.discarded) {
							return;
						}
						const encryptedChunkArray = new Uint8Array(pendingInput);
						engine.process(encryptedChunkArray, false);
						const authenticationCode = subarray(engine.digest(), 0, AUTHENTICATION_CODE_LENGTH);
						controller.enqueue(concat(preamble, concat(encryptedChunkArray, authenticationCode)));
					}
				}
			});
			setDisposingReadable(this, aesCrypto);
		}
	}

	function initAesCrypto(aesCrypto, password, rawPassword, encryptionStrength) {
		Object.assign(aesCrypto, {
			ready: new Promise(resolve => aesCrypto.resolveReady = resolve),
			password: encodePassword(password, rawPassword),
			strength: encryptionStrength - 1,
			pendingInput: EMPTY_UINT8_ARRAY,
			discarded: false
		});
	}

	function setDisposingReadable(stream, aesCrypto) {
		const reader = stream.readable.getReader();
		const readable = new ReadableStream({
			async pull(controller) {
				try {
					const { value, done } = await reader.read();
					if (done) {
						controller.close();
					} else {
						controller.enqueue(value);
					}
				} catch (error) {
					disposeEngine(aesCrypto);
					reader.cancel(error).catch(() => { });
					throw error;
				}
			},
			cancel(reason) {
				disposeEngine(aesCrypto);
				return reader.cancel(reason);
			}
		});
		Object.defineProperty(stream, "readable", {
			get() {
				return readable;
			}
		});
	}

	function append(aesCrypto, input, output, paddingStart, paddingEnd, decrypt) {
		const {
			engine,
			pendingInput
		} = aesCrypto;
		if (pendingInput.length) {
			input = concat(pendingInput, input);
		}
		const inputLength = input.length - paddingEnd;
		const alignedLength = inputLength - (inputLength % BLOCK_LENGTH);
		output = expand(output, paddingStart + alignedLength);
		if (alignedLength) {
			const chunk = subarray(output, paddingStart, paddingStart + alignedLength);
			chunk.set(subarray(input, 0, alignedLength));
			engine.process(chunk, decrypt);
		}
		aesCrypto.pendingInput = subarray(input, alignedLength);
		return output;
	}

	async function createDecryptionKeys(decrypt, strength, password, preamble) {
		const passwordVerificationKey = await createKeys$1(decrypt, strength, password, subarray(preamble, 0, SALT_LENGTH[strength]));
		const passwordVerification = subarray(preamble, SALT_LENGTH[strength]);
		if (passwordVerificationKey[0] != passwordVerification[0] || passwordVerificationKey[1] != passwordVerification[1]) {
			disposeEngine(decrypt);
			throw new Error(ERR_INVALID_PASSWORD);
		}
	}

	function disposeEngine(aesCrypto) {
		const { engine } = aesCrypto;
		aesCrypto.discarded = true;
		if (engine && engine.dispose) {
			engine.dispose();
		}
	}

	async function createEncryptionKeys(encrypt, strength, password) {
		const salt = getRandomValues(new Uint8Array(SALT_LENGTH[strength]));
		const passwordVerification = await createKeys$1(encrypt, strength, password, salt);
		return concat(salt, passwordVerification);
	}

	async function createKeys$1(aesCrypto, strength, password, salt) {
		aesCrypto.password = null;
		const keyLength = KEY_LENGTH[strength];
		const compositeKey = await deriveKey(password, salt, keyLength * 2 + PASSWORD_VERIFICATION_LENGTH);
		aesCrypto.engine = createEngine(subarray(compositeKey, 0, keyLength), subarray(compositeKey, keyLength, keyLength * 2));
		if (aesCrypto.discarded) {
			disposeEngine(aesCrypto);
		}
		return subarray(compositeKey, keyLength * 2);
	}

	async function deriveKey(password, salt, length) {
		if (DERIVE_BITS_SUPPORTED) {
			try {
				const baseKey = await subtle.importKey(RAW_FORMAT, password, BASE_KEY_ALGORITHM, false, DERIVED_BITS_USAGE);
				return new Uint8Array(await subtle.deriveBits(Object.assign({ salt }, DERIVED_BITS_ALGORITHM), baseKey, length * 8));
			} catch {
				DERIVE_BITS_SUPPORTED = false;
			}
		}
		return pbkdf2(password, salt, PBKDF2_ITERATIONS, length);
	}

	function encodePassword(password, rawPassword) {
		if (rawPassword === UNDEFINED_VALUE) {
			return encodeText(password);
		} else {
			return rawPassword;
		}
	}

	function expand(inputArray, length) {
		if (length && length > inputArray.length) {
			const array = inputArray;
			inputArray = new Uint8Array(length);
			inputArray.set(array, 0);
		}
		return inputArray;
	}

	function subarray(array, begin, end) {
		return array.subarray(begin, end);
	}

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


	const HEADER_LENGTH = 12;

	class ZipCryptoDecryptionStream extends TransformStream {

		constructor({ password, rawPassword, passwordVerification, checkPasswordOnly }) {
			super({
				start() {
					initZipCrypto(this, password, rawPassword, passwordVerification);
				},
				transform(chunk, controller) {
					const zipCrypto = this;
					if (zipCrypto.password || zipCrypto.rawPassword) {
						const header = chunk.subarray(0, HEADER_LENGTH);
						zipCrypto.password = zipCrypto.rawPassword = null;
						if (!checkHeader(zipCrypto, header) && (rawPassword || !checkLegacyHeader(zipCrypto, header, password))) {
							throw new Error(ERR_INVALID_PASSWORD);
						}
						chunk = chunk.subarray(HEADER_LENGTH);
					}
					if (checkPasswordOnly) {
						controller.error(new Error(ERR_ABORT_CHECK_PASSWORD));
					} else {
						controller.enqueue(decrypt(zipCrypto, chunk));
					}
				}
			});
		}
	}

	class ZipCryptoEncryptionStream extends TransformStream {

		constructor({ password, rawPassword, passwordVerification }) {
			super({
				start() {
					initZipCrypto(this, password, rawPassword, passwordVerification);
				},
				transform(chunk, controller) {
					const zipCrypto = this;
					let output;
					let offset;
					if (zipCrypto.password || zipCrypto.rawPassword) {
						const header = createEncryptedHeader(zipCrypto);
						output = new Uint8Array(chunk.length + header.length);
						output.set(header, 0);
						offset = HEADER_LENGTH;
					} else {
						output = new Uint8Array(chunk.length);
						offset = 0;
					}
					output.set(encrypt(zipCrypto, chunk), offset);
					controller.enqueue(output);
				},
				flush(controller) {
					const zipCrypto = this;
					if (zipCrypto.password || zipCrypto.rawPassword) {
						controller.enqueue(createEncryptedHeader(zipCrypto));
					}
				}
			});
		}
	}

	function initZipCrypto(zipCrypto, password, rawPassword, passwordVerification) {
		Object.assign(zipCrypto, {
			password,
			rawPassword,
			passwordVerification
		});
		createKeys(zipCrypto, rawPassword || encodeText(password));
	}

	function checkHeader(zipCrypto, header) {
		const decryptedHeader = decrypt(zipCrypto, header);
		return decryptedHeader[HEADER_LENGTH - 1] == zipCrypto.passwordVerification;
	}

	function checkLegacyHeader(zipCrypto, header, password) {
		createKeys(zipCrypto, encodeLegacyPassword(password));
		return checkHeader(zipCrypto, header);
	}

	function encodeLegacyPassword(password) {
		const rawPassword = new Uint8Array(password.length);
		for (let index = 0; index < password.length; index++) {
			rawPassword[index] = password.charCodeAt(index);
		}
		return rawPassword;
	}

	function createEncryptedHeader(zipCrypto) {
		zipCrypto.password = zipCrypto.rawPassword = null;
		const header = getRandomValues(new Uint8Array(HEADER_LENGTH));
		header[HEADER_LENGTH - 1] = zipCrypto.passwordVerification;
		return encrypt(zipCrypto, header);
	}

	function decrypt(target, input) {
		const output = new Uint8Array(input.length);
		for (let index = 0; index < input.length; index++) {
			output[index] = getByte(target) ^ input[index];
			updateKeys(target, output[index]);
		}
		return output;
	}

	function encrypt(target, input) {
		const output = new Uint8Array(input.length);
		for (let index = 0; index < input.length; index++) {
			output[index] = getByte(target) ^ input[index];
			updateKeys(target, input[index]);
		}
		return output;
	}

	function createKeys(target, rawPassword) {
		const cryptoKeys = [0x12345678, 0x23456789, 0x34567890];
		Object.assign(target, {
			cryptoKeys,
			crcKey0: new Crc32(cryptoKeys[0]),
			crcKey2: new Crc32(cryptoKeys[2])
		});
		for (let index = 0; index < rawPassword.length; index++) {
			updateKeys(target, rawPassword[index]);
		}
	}

	function updateKeys(target, byte) {
		let [, key1] = target.cryptoKeys;
		target.crcKey0.append([byte]);
		const key0 = ~target.crcKey0.get();
		key1 = getInt32(Math.imul(getInt32(key1 + getInt8(key0)), 134775813) + 1);
		target.crcKey2.append([key1 >>> 24]);
		const key2 = ~target.crcKey2.get();
		target.cryptoKeys = [key0, key1, key2];
	}

	function getByte(target) {
		const temp = target.cryptoKeys[2] | 2;
		return getInt8(Math.imul(temp, (temp ^ 1)) >>> 8);
	}

	function getInt8(number) {
		return number & 0xFF;
	}

	function getInt32(number) {
		return number & 0xFFFFFFFF;
	}

	/*
	 Copyright (c) 2026 Gildas Lormeau. All rights reserved.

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


	function toCompatibleReadable(readable) {
		if (readable instanceof ReadableStream) {
			return readable;
		}
		const reader = readable.getReader();
		return new ReadableStream({
			async pull(controller) {
				try {
					const { value, done } = await reader.read();
					if (done) {
						controller.close();
					} else {
						controller.enqueue(value);
					}
				} catch (error) {
					reader.cancel(error).catch(() => { });
					throw error;
				}
			},
			cancel(reason) {
				return reader.cancel(reason);
			}
		});
	}

	function toAbortableReadable(readable, signal) {
		const reader = readable.getReader();
		let stopListening;
		return new ReadableStream({
			start(controller) {
				stopListening = listenAbort(signal, reason => {
					controller.error(reason);
					reader.cancel(reason).catch(() => { });
				});
			},
			async pull(controller) {
				try {
					const { value, done } = await reader.read();
					if (done) {
						stopListening();
						controller.close();
					} else {
						controller.enqueue(value);
					}
				} catch (error) {
					stopListening();
					throw error;
				}
			},
			cancel(reason) {
				stopListening();
				return reader.cancel(reason);
			}
		});
	}

	function streamToBlob(readable, contentType) {
		readable = toCompatibleReadable(readable);
		const blobOptions = contentType ? { type: contentType } : {};
		if (responseSupportsGlobalReadable()) {
			return new Response(readable).blob().then(blob => contentType ? new Blob([blob], blobOptions) : blob);
		}
		const chunks = [];
		return readable
			.pipeTo(new WritableStream({
				write(chunk) {
					chunks.push(chunk);
				}
			}))
			.then(() => new Blob(chunks, blobOptions));
	}

	function responseSupportsGlobalReadable() {
		return typeof Blob.prototype.stream != FUNCTION_TYPE || new Blob([]).stream() instanceof ReadableStream;
	}

	function toCompatibleWritable(writable) {
		if (writable instanceof WritableStream) {
			return writable;
		}
		const writer = writable.getWriter();
		return new WritableStream({
			write(chunk) {
				return writer.write(chunk);
			},
			close() {
				return writer.close();
			},
			abort(reason) {
				return writer.abort(reason);
			}
		});
	}

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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


	const ERR_INVALID_CODEC_DEFINITION = "Invalid codec definition";
	const ERR_RESERVED_COMPRESSION_METHOD = "Reserved compression method";
	const ERR_INVALID_CODEC_MODULE = "Invalid codec module";
	const ERR_UNSUPPORTED_COMPRESSION = "Compression method not supported";

	const RESERVED_COMPRESSION_METHODS = [
		COMPRESSION_METHOD_STORE,
		COMPRESSION_METHOD_DEFLATE,
		COMPRESSION_METHOD_DEFLATE_64,
		COMPRESSION_METHOD_AES
	];

	const registeredCodecs = new Map();
	const codecStreams = new Map();

	function registerCodec(codec = {}) {
		const { compressionMethod, format, codecURI, CompressionStream, DecompressionStream, versionNeeded } = codec;
		if (!Number.isInteger(compressionMethod) || compressionMethod < 0 || compressionMethod > MAX_16_BITS ||
			typeof format != STRING_TYPE || !format.length) {
			throw new Error(ERR_INVALID_CODEC_DEFINITION);
		}
		if (RESERVED_COMPRESSION_METHODS.includes(compressionMethod)) {
			throw new Error(ERR_RESERVED_COMPRESSION_METHOD);
		}
		const hasStreams = typeof CompressionStream == FUNCTION_TYPE || typeof DecompressionStream == FUNCTION_TYPE;
		if (!hasStreams && (typeof codecURI != STRING_TYPE || !codecURI.length)) {
			throw new Error(ERR_INVALID_CODEC_DEFINITION);
		}
		registeredCodecs.set(compressionMethod, { compressionMethod, format, codecURI, versionNeeded });
		if (hasStreams) {
			setCodecStreams(format, { CompressionStream, DecompressionStream });
		}
	}

	function unregisterCodec(compressionMethod) {
		const codec = registeredCodecs.get(compressionMethod);
		if (codec) {
			registeredCodecs.delete(compressionMethod);
			let formatUsed;
			registeredCodecs.forEach(otherCodec => formatUsed = formatUsed || otherCodec.format == codec.format);
			if (!formatUsed) {
				codecStreams.delete(codec.format);
			}
		}
	}

	function getRegisteredCodec(compressionMethod) {
		return registeredCodecs.get(compressionMethod);
	}

	function getRegisteredCodecs() {
		return Array.from(registeredCodecs.values(), codec => Object.assign({}, codec, codecStreams.get(codec.format)));
	}

	function getCodecStreams(format) {
		return codecStreams.get(format);
	}

	function setCodecStreams(format, streams) {
		const { CompressionStream, DecompressionStream } = streams;
		if (typeof CompressionStream != FUNCTION_TYPE && typeof DecompressionStream != FUNCTION_TYPE) {
			throw new Error(ERR_INVALID_CODEC_MODULE);
		}
		codecStreams.set(format, { CompressionStream, DecompressionStream });
	}

	async function ensureCodecStreams(format, codecURI) {
		if (!codecStreams.has(format) && codecURI) {
			setCodecStreams(format, await import(/* webpackIgnore: true */ /* @vite-ignore */ codecURI));
		}
	}

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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


	const ERR_INVALID_UNCOMPRESSED_SIZE = "Invalid uncompressed size";
	const ERR_INVALID_COMPRESSED_DATA = "Invalid compressed data";
	const ERR_CODEC_OUT_OF_MEMORY = "Codec out of memory";
	const ERR_INVALID_CRC32 = "Invalid CRC32";
	const Z_MEM_ERROR_CODE = "Z_MEM_ERROR";
	const FORMAT_DEFLATE_RAW = "deflate-raw";
	const FORMAT_DEFLATE64_RAW = "deflate64-raw";
	const FORMAT_GZIP = "gzip";
	const GZIP_HEADER_LENGTH = 10;
	const GZIP_TRAILER_LENGTH = 8;
	const GZIP_HEADER_BYTES = [0x1f, 0x8b, 0x08];
	const MAX_INFLATE_INPUT_LENGTH = 64 * 1024;

	class DeflateStream extends TransformStream {

		constructor(options, { chunkSize, CompressionStreamFallback, CompressionStream }) {
			super({});
			const { compressed, encrypted, useCompressionStream, zipCrypto, computeCrc32, level, deflate64, format, compressionMethod, inputSize } = options;
			const stream = this;
			let crc32Stream, encryptionStream, gzipCrc32Stream;
			let readable = super.readable;
			const codecStreams = format && getCodecStreams(format);
			const GzipCompressionStream = getGzipCodecStream(useCompressionStream, CompressionStream, CompressionStreamFallback);
			const useGzipCrc32 = computeCrc32 && compressed && !deflate64 && !codecStreams && (!encrypted || zipCrypto) && Boolean(GzipCompressionStream);
			if ((!encrypted || zipCrypto) && computeCrc32 && !useGzipCrc32) {
				crc32Stream = new Crc32Stream();
				readable = pipeThrough(readable, crc32Stream);
			}
			if (compressed) {
				if (codecStreams) {
					readable = pipeThroughBackpressured(readable, createCodecStream(codecStreams.CompressionStream, format, { level, chunkSize, compressionMethod, uncompressedSize: inputSize }));
				} else if (useGzipCrc32) {
					gzipCrc32Stream = new GzipToRawDeflateStream();
					readable = pipeThroughBackpressured(readable, new GzipCompressionStream(FORMAT_GZIP, { level, chunkSize }));
					readable = pipeThrough(readable, gzipCrc32Stream);
				} else {
					try {
						readable = pipeThroughCompressionStream(readable, useCompressionStream, { level, chunkSize }, CompressionStream, CompressionStreamFallback);
					} catch (error) {
						if (!useCompressionStream && CompressionStreamFallback) {
							throw mapMemoryError(error);
						}
						let gzipStream;
						try {
							gzipStream = new CompressionStream(FORMAT_GZIP);
						} catch {
							throw mapMemoryError(error);
						}
						readable = pipeThroughBackpressured(readable, gzipStream);
						readable = pipeThrough(readable, new GzipToRawDeflateStream());
					}
				}
			}
			if (encrypted) {
				if (zipCrypto) {
					readable = pipeThrough(readable, new ZipCryptoEncryptionStream(options));
				} else {
					encryptionStream = new AESEncryptionStream(options);
					readable = pipeThrough(readable, encryptionStream);
				}
			}
			setReadable(stream, readable, () => {
				if ((!encrypted || zipCrypto) && computeCrc32) {
					stream.crc32 = useGzipCrc32 ? gzipCrc32Stream.crc32 : new DataView(crc32Stream.value.buffer).getUint32(0);
				}
			});
		}
	}

	class GzipToRawDeflateStream extends TransformStream {

		constructor() {
			// deno-lint-ignore prefer-const
			let stream;
			let headerBytesLeft = GZIP_HEADER_LENGTH;
			let trailerCandidate = new Uint8Array(0);
			super({
				transform(chunk, controller) {
					if (headerBytesLeft) {
						const droppedLength = Math.min(headerBytesLeft, chunk.length);
						headerBytesLeft -= droppedLength;
						chunk = chunk.subarray(droppedLength);
						if (!chunk.length) {
							return;
						}
					}
					const availableLength = trailerCandidate.length + chunk.length;
					if (availableLength <= GZIP_TRAILER_LENGTH) {
						trailerCandidate = concat(trailerCandidate, chunk);
						return;
					}
					const emitLength = availableLength - GZIP_TRAILER_LENGTH;
					const emittedFromTrailer = Math.min(emitLength, trailerCandidate.length);
					controller.enqueue(concat(
						trailerCandidate.subarray(0, emittedFromTrailer),
						chunk.subarray(0, emitLength - emittedFromTrailer)));
					trailerCandidate = concat(
						trailerCandidate.subarray(emittedFromTrailer),
						chunk.subarray(emitLength - emittedFromTrailer));
				},
				flush() {
					const dataView = getDataView(trailerCandidate);
					stream.crc32 = dataView.getUint32(0, true);
					stream.uncompressedSize = dataView.getUint32(4, true);
				}
			});
			stream = this;
		}
	}

	function pipeThroughGzipDecompressionStream(readable, gzipStream, outputSize, crc32, sourceErrors) {
		const writer = gzipStream.writable.getWriter();
		const reader = gzipStream.readable.getReader();
		const outputCrc32 = crc32 === UNDEFINED_VALUE ? new Crc32() : UNDEFINED_VALUE;
		let outputLength = 0;
		let trailerWritten = false;
		let settled = false;
		let resolvePull, controller;
		const output = new ReadableStream({
			start(streamController) {
				controller = streamController;
			},
			pull() {
				resumePump();
			},
			cancel(reason) {
				settled = true;
				resumePump();
				return reader.cancel(reason);
			}
		});
		pump();
		drain();
		return output;

		async function pump() {
			const inputReader = readable.getReader();
			try {
				const header = new Uint8Array(GZIP_HEADER_LENGTH);
				header.set(GZIP_HEADER_BYTES);
				await writer.write(header);
				for (; ;) {
					await outputCapacity();
					await writer.ready;
					const { value, done } = await readSource(inputReader, sourceErrors);
					if (done) {
						break;
					}
					for (const input of splitChunk(value, MAX_INFLATE_INPUT_LENGTH)) {
						await outputCapacity();
						await writer.write(input);
						await writer.write(new Uint8Array(0));
					}
				}
				const trailer = new Uint8Array(GZIP_TRAILER_LENGTH);
				const dataView = getDataView(trailer);
				dataView.setUint32(0, outputCrc32 ? outputCrc32.get() : crc32, true);
				dataView.setUint32(4, outputSize, true);
				trailerWritten = true;
				await writer.write(trailer);
				await writer.close();
			} catch (error) {
				await abort(writer, error);
				await cancel(inputReader, error);
			}
		}

		async function drain() {
			try {
				for (; ;) {
					const { value, done } = await read();
					if (done) {
						break;
					}
					outputLength += value.length;
					if (outputLength > outputSize) {
						throw new Error(ERR_INVALID_UNCOMPRESSED_SIZE);
					}
					if (outputCrc32) {
						outputCrc32.append(value);
					}
					controller.enqueue(value);
				}
				if (!settled) {
					settled = true;
					controller.close();
				}
			} catch (error) {
				fail(error);
				await cancel(reader, error);
			}
		}

		function read() {
			return reader.read().catch(error => {
				if (trailerWritten) {
					if (!outputCrc32) {
						throw mapError(error, ERR_INVALID_CRC32);
					}
					if (outputLength != outputSize) {
						throw mapError(error, ERR_INVALID_UNCOMPRESSED_SIZE);
					}
					return { done: true };
				}
				throw mapCodecError(error, sourceErrors);
			});
		}

		function outputCapacity() {
			if (!settled && controller.desiredSize <= 0) {
				return new Promise(resolve => resolvePull = resolve);
			}
		}

		function resumePump() {
			if (resolvePull) {
				const resolve = resolvePull;
				resolvePull = UNDEFINED_VALUE;
				resolve();
			}
		}

		function fail(error) {
			if (!settled) {
				settled = true;
				controller.error(error);
				resumePump();
			}
		}
	}

	class InflateStream extends TransformStream {

		constructor(options, { chunkSize, DecompressionStreamFallback, DecompressionStream }) {
			super({});
			const { zipCrypto, encrypted, checkCrc32, crc32, compressed, useCompressionStream, deflate64, format, compressionMethod, rawBitFlag, outputSize } = options;
			let crc32Stream, decryptionStream, gzipCrc32;
			let readable = super.readable;
			if (encrypted) {
				if (zipCrypto) {
					readable = pipeThrough(readable, new ZipCryptoDecryptionStream(options));
				} else {
					decryptionStream = new AESDecryptionStream(options);
					readable = pipeThrough(readable, decryptionStream);
				}
			}
			if (compressed) {
				const sourceErrors = new Set();
				const codecStreams = format && getCodecStreams(format);
				let gzipStream;
				if (codecStreams) {
					readable = pipeThroughBackpressured(readable, createCodecStream(codecStreams.DecompressionStream, format, { chunkSize, compressionMethod, rawBitFlag, uncompressedSize: outputSize }), sourceErrors);
				} else {
					const GzipDecompressionStream = getGzipCodecStream(useCompressionStream, DecompressionStream, DecompressionStreamFallback);
					if (checkCrc32 && !deflate64 && crc32 !== UNDEFINED_VALUE && outputSize !== UNDEFINED_VALUE && GzipDecompressionStream) {
						try {
							gzipStream = new GzipDecompressionStream(FORMAT_GZIP, { chunkSize });
						} catch {
							gzipStream = UNDEFINED_VALUE;
						}
					}
					if (!gzipStream) {
						try {
							readable = pipeThroughCompressionStream(readable, useCompressionStream, { chunkSize, deflate64 }, DecompressionStream, DecompressionStreamFallback, sourceErrors, MAX_INFLATE_INPUT_LENGTH);
						} catch (error) {
							if (deflate64 || outputSize === UNDEFINED_VALUE || (!useCompressionStream && DecompressionStreamFallback)) {
								throw mapMemoryError(error);
							}
							try {
								gzipStream = new DecompressionStream(FORMAT_GZIP);
							} catch {
								throw mapMemoryError(error);
							}
						}
					}
				}
				if (gzipStream) {
					gzipCrc32 = true;
					readable = pipeThroughGzipDecompressionStream(readable, gzipStream, outputSize, crc32, sourceErrors);
				} else {
					readable = mapInflateStreamError(readable, sourceErrors);
				}
			}
			if (checkCrc32 && !gzipCrc32) {
				crc32Stream = new Crc32Stream();
				readable = pipeThrough(readable, crc32Stream);
			}
			setReadable(this, readable, () => {
				if (crc32Stream) {
					const computedCrc32 = new DataView(crc32Stream.value.buffer).getUint32(0, false);
					if (crc32 != computedCrc32) {
						throw new Error(ERR_INVALID_CRC32);
					}
				}
			});
		}
	}

	const formatSupportByStream = new Map();

	function supportsFormat(StreamClass, format) {
		if (!StreamClass) {
			return false;
		}
		let supportByFormat = formatSupportByStream.get(StreamClass);
		if (!supportByFormat) {
			supportByFormat = new Map();
			formatSupportByStream.set(StreamClass, supportByFormat);
		}
		let supported = supportByFormat.get(format);
		if (supported === UNDEFINED_VALUE) {
			try {
				new StreamClass(format);
				supported = true;
			} catch {
				supported = false;
			}
			supportByFormat.set(format, supported);
		}
		return supported;
	}

	function supportsDeflateRaw(StreamClass) {
		return supportsFormat(StreamClass, FORMAT_DEFLATE_RAW);
	}

	function supportsGzip(StreamClass) {
		return supportsFormat(StreamClass, FORMAT_GZIP);
	}

	function setReadable(stream, readable, flush) {
		readable = pipeThrough(readable, new TransformStream({ flush }));
		Object.defineProperty(stream, "readable", {
			get() {
				return readable;
			}
		});
	}

	function createCodecStream(CodecStreamClass, format, options) {
		if (!CodecStreamClass) {
			throw new Error(ERR_UNSUPPORTED_COMPRESSION);
		}
		return new CodecStreamClass(format, options);
	}

	function getGzipCodecStream(useCompressionStream, CodecStreamNative, CodecStreamFallback) {
		if (useCompressionStream && CodecStreamNative) {
			return CodecStreamNative;
		} else if (CodecStreamFallback && CodecStreamFallback.requiresModule) {
			return CodecStreamFallback;
		}
	}

	function pipeThroughCompressionStream(readable, useCompressionStream, options, CompressionStreamNative, CompressionStreamFallback, sourceErrors, maxInputLength) {
		const Stream = useCompressionStream && CompressionStreamNative ?
			CompressionStreamNative :
			CompressionStreamFallback || CompressionStreamNative;
		const format = options.deflate64 ? FORMAT_DEFLATE64_RAW : FORMAT_DEFLATE_RAW;
		let codecStream;
		try {
			codecStream = new Stream(format, options);
		} catch (error) {
			if (useCompressionStream && CompressionStreamFallback && Stream != CompressionStreamFallback) {
				codecStream = new CompressionStreamFallback(format, options);
			} else {
				throw error;
			}
		}
		return pipeThroughBackpressured(readable, codecStream, sourceErrors, maxInputLength);
	}

	function pipeThrough(readable, transformStream) {
		return toCompatibleReadable(readable).pipeThrough(transformStream);
	}

	function pipeThroughBackpressured(readable, transformStream, sourceErrors, maxInputLength) {
		const writer = transformStream.writable.getWriter();
		const reader = readable.getReader();
		pump();
		return transformStream.readable;

		async function pump() {
			try {
				for (; ;) {
					await writer.ready;
					const result = await readSource(reader, sourceErrors);
					if (result.done) {
						await writer.close();
						break;
					}
					for (const input of splitChunk(result.value, maxInputLength)) {
						await writer.write(input);
					}
				}
			} catch (error) {
				await abort(writer, error);
				await cancel(reader, error);
			}
		}
	}

	function splitChunk(chunk, maxLength) {
		if (!maxLength || chunk.length <= maxLength) {
			return [chunk];
		}
		const chunks = [];
		for (let offset = 0; offset < chunk.length; offset += maxLength) {
			chunks.push(chunk.subarray(offset, offset + maxLength));
		}
		return chunks;
	}

	async function abort(writer, error) {
		try {
			await writer.abort(error);
		} catch {
			// ignored: the writable may already be errored/closed
		}
	}

	async function cancel(reader, error) {
		try {
			await reader.cancel(error);
		} catch {
			// ignored: the readable may already be errored/closed
		}
	}

	function readSource(reader, sourceErrors) {
		const result = reader.read();
		return sourceErrors ? result.catch(error => {
			sourceErrors.add(error);
			throw error;
		}) : result;
	}

	function mapCodecError(error, sourceErrors) {
		if (sourceErrors.has(error)) {
			return error;
		}
		return mapError(error, isMemoryError(error) ? ERR_CODEC_OUT_OF_MEMORY : ERR_INVALID_COMPRESSED_DATA);
	}

	function mapMemoryError(error) {
		return isMemoryError(error) ? mapError(error, ERR_CODEC_OUT_OF_MEMORY) : error;
	}

	function isMemoryError(error) {
		return isErrorObject(error) && error.code == Z_MEM_ERROR_CODE;
	}

	function mapError(error, message) {
		const mappedError = new Error(message);
		mappedError.cause = error;
		return mappedError;
	}

	function mapInflateStreamError(readable, sourceErrors) {
		const reader = readable.getReader();
		return new ReadableStream({
			async pull(controller) {
				try {
					const { value, done } = await reader.read();
					if (done) {
						controller.close();
					} else {
						controller.enqueue(value);
					}
				} catch (error) {
					await cancel(reader, error);
					throw mapCodecError(error, sourceErrors);
				}
			},
			cancel(reason) {
				return reader.cancel(reason);
			}
		});
	}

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


	const DEFAULT_CHUNK_SIZE = 256 * 1024;
	const MESSAGE_EVENT_TYPE = "message";
	const MESSAGE_START = "start";
	const MESSAGE_PULL = "pull";
	const MESSAGE_DATA = "data";
	const MESSAGE_ACK_DATA = "ack";
	const MESSAGE_CLOSE = "close";
	const CODEC_DEFLATE = "deflate";
	const CODEC_INFLATE = "inflate";

	class CodecStream extends TransformStream {

		constructor(options, config) {
			super({});
			const codec = this;
			const { codecType } = options;
			let Stream;
			if (codecType.startsWith(CODEC_DEFLATE)) {
				Stream = DeflateStream;
			} else if (codecType.startsWith(CODEC_INFLATE)) {
				Stream = InflateStream;
			}
			codec.outputSize = 0;
			let inputSize = 0;
			const stream = new Stream(options, config);
			const readable = super.readable;
			const inputSizeStream = new TransformStream({
				transform(chunk, controller) {
					if (chunk && chunk.length) {
						inputSize += chunk.length;
						controller.enqueue(chunk);
					}
				},
				flush() {
					Object.assign(codec, {
						inputSize
					});
				}
			});
			const outputSizeStream = new TransformStream({
				transform(chunk, controller) {
					if (chunk && chunk.length) {
						controller.enqueue(chunk);
						codec.outputSize += chunk.length;
						if (options.outputSize !== UNDEFINED_VALUE && codec.outputSize > options.outputSize) {
							throw new Error(ERR_INVALID_UNCOMPRESSED_SIZE);
						}
					}
				},
				flush() {
					const { crc32 } = stream;
					Object.assign(codec, {
						crc32,
						inputSize
					});
				}
			});
			Object.defineProperty(codec, "readable", {
				get() {
					return readable.pipeThrough(inputSizeStream).pipeThrough(stream).pipeThrough(outputSizeStream);
				}
			});
		}
	}

	class ChunkStream extends TransformStream {

		constructor(chunkSize) {
			const pendingChunks = [];
			let pendingLength = 0;
			let outputSize = 0;
			if (!Number.isFinite(chunkSize) || chunkSize < 1) {
				chunkSize = DEFAULT_CHUNK_SIZE;
			}
			super({
				transform(chunk, controller) {
					pendingChunks.push(chunk);
					pendingLength += chunk.length;
					while (pendingLength > chunkSize) {
						outputSize += chunkSize;
						controller.enqueue(shiftChunk());
					}
				},
				flush(controller) {
					if (pendingLength) {
						outputSize += pendingLength;
						controller.enqueue(concatChunks(pendingChunks, pendingLength));
					}
				}
			});
			Object.defineProperty(this, "outputSize", {
				get: () => outputSize
			});

			function shiftChunk() {
				const result = new Uint8Array(chunkSize);
				let resultOffset = 0;
				while (resultOffset < chunkSize) {
					const firstChunk = pendingChunks[0];
					const remainingLength = chunkSize - resultOffset;
					if (firstChunk.length <= remainingLength) {
						result.set(firstChunk, resultOffset);
						resultOffset += firstChunk.length;
						pendingChunks.shift();
					} else {
						result.set(firstChunk.subarray(0, remainingLength), resultOffset);
						pendingChunks[0] = firstChunk.subarray(remainingLength);
						resultOffset += remainingLength;
					}
				}
				pendingLength -= chunkSize;
				return result;
			}

			function concatChunks(chunks, length) {
				const result = new Uint8Array(length);
				let offset = 0;
				for (const chunk of chunks) {
					result.set(chunk, offset);
					offset += chunk.length;
				}
				return result;
			}
		}
	}

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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


	const ERR_WORKER_STARTUP_TIMEOUT = "Worker startup timeout";

	let webWorkerSupported, createWorkerFailed, webWorkerBackend;
	let initModule = () => { };

	function setWebWorkerBackend(backend) {
		webWorkerBackend = backend;
	}

	async function supportsDeflate(config) {
		const { CompressionStream: NativeStream, CompressionStreamFallback: FallbackStream } = config;
		if (FallbackStream && !FallbackStream.requiresModule) {
			return true;
		}
		if (supportsDeflateRaw(NativeStream) || supportsGzip(NativeStream)) {
			return true;
		}
		if (FallbackStream) {
			return await loadModule(config);
		}
		return false;
	}

	async function loadModule(config) {
		if (initModule) {
			try {
				await initModule(config);
				return true;
			} catch {
				// ignored
			}
		}
		return false;
	}

	function resetWebWorkerSupport() {
		webWorkerSupported = UNDEFINED_VALUE;
		createWorkerFailed = false;
	}

	function disableWebWorker(workerData) {
		if (workerData.createWorker) {
			createWorkerFailed = true;
		} else {
			webWorkerSupported = false;
		}
	}

	class CodecWorker {

		constructor(workerData, { readable, writable }, workerOptions, onTaskFinished) {
			const { options, config, streamOptions, useWebWorkers, workerURI } = workerOptions;
			let { createWorker } = workerOptions;
			const { signal } = streamOptions;
			if (createWorkerFailed) {
				createWorker = UNDEFINED_VALUE;
			}
			Object.assign(workerData, {
				busy: true,
				generation: (workerData.generation || 0) + 1,
				readable: readable
					.pipeThrough(new ChunkStream(getChunkSize(config)))
					.pipeThrough(new ProgressWatcherStream(streamOptions), { signal }),
				writable,
				options: Object.assign({}, options),
				workerOptions,
				workerURI,
				createWorker,
				terminate() {
					return new Promise(resolve => {
						const { worker, busy } = workerData;
						if (busy) {
							workerData.terminateResolvers = workerData.terminateResolvers || [];
							workerData.terminateResolvers.push(resolve);
						} else {
							if (worker) {
								worker.terminate();
								workerData.worker = null;
							}
							resolve();
						}
						workerData.interface = null;
					});
				},
				onTaskFinished() {
					if (workerData.busy) {
						const { terminateResolvers, worker } = workerData;
						if (terminateResolvers) {
							workerData.terminateResolvers = null;
							if (worker) {
								workerData.terminated = true;
								worker.terminate();
							}
						}
						workerData.busy = false;
						const pendingTasks = onTaskFinished(workerData);
						if (terminateResolvers) {
							terminateResolvers.forEach(resolve => resolve(pendingTasks));
						}
					}
				}
			});
			if (webWorkerSupported === UNDEFINED_VALUE) {
				// deno-lint-ignore valid-typeof
				webWorkerSupported = typeof Worker != UNDEFINED_TYPE;
			}
			return (useWebWorkers && webWorkerBackend && ((webWorkerSupported && workerURI) || createWorker) ? webWorkerBackend : createWorkerInterface)(workerData, config);
		}
	}

	class ProgressWatcherStream extends TransformStream {

		constructor({ onstart, onprogress, size, onend }) {
			let chunkOffset = 0;
			super({
				async start() {
					if (onstart) {
						await callHandler(onstart, size);
					}
				},
				async transform(chunk, controller) {
					chunkOffset += chunk.length;
					if (onprogress) {
						await callHandler(onprogress, chunkOffset, size);
					}
					controller.enqueue(chunk);
				},
				async flush() {
					if (onend) {
						await callHandler(onend, chunkOffset);
					}
				}
			});
		}
	}

	async function callHandler(handler, ...parameters) {
		try {
			await handler(...parameters);
		} catch {
			// ignored
		}
	}

	function createWorkerInterface(workerData, config) {
		return {
			run: () => runWorker$1(workerData, config)
		};
	}

	async function runWorker$1({ options, readable, writable, onTaskFinished, workerOptions }, config) {
		let codecStream, chunkStream, modulePromise;
		try {
			if (options.compressed && !options.format) {
				const deflate = options.codecType.startsWith(CODEC_DEFLATE);
				const FallbackStream = deflate ? config.CompressionStreamFallback : config.DecompressionStreamFallback;
				const NativeStream = deflate ? config.CompressionStream : config.DecompressionStream;
				if (!options.useCompressionStream) {
					if (!await moduleLoaded() && (!FallbackStream || FallbackStream.requiresModule)) {
						options.useCompressionStream = true;
					}
				} else if (FallbackStream && FallbackStream.requiresModule && !supportsDeflateRaw(NativeStream)) {
					await moduleLoaded();
				}
			}
			if (options.encrypted && !options.zipCrypto) {
				await moduleLoaded();
			}
			codecStream = new CodecStream(options, config);
			chunkStream = new ChunkStream(getChunkSize(config));
			const { signal } = workerOptions.streamOptions;
			await readable
				.pipeThrough(codecStream)
				.pipeThrough(chunkStream)
				.pipeTo(writable, { preventClose: true, preventAbort: true, signal });
			const {
				crc32,
				inputSize,
				outputSize
			} = codecStream;
			return {
				crc32,
				inputSize,
				outputSize
			};
		} catch (error) {
			if (codecStream) {
				const outputSize = chunkStream ? chunkStream.outputSize : 0;
				workerOptions.outputSize = outputSize;
				if (isErrorObject(error)) {
					try {
						error.outputSize = outputSize;
					} catch {
						// ignored
					}
				}
			}
			throw error;
		} finally {
			onTaskFinished();
		}

		function moduleLoaded() {
			if (!modulePromise) {
				modulePromise = loadModule(config);
			}
			return modulePromise;
		}
	}

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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


	const MODULE_WORKER_OPTIONS = { type: "module" };
	const ERROR_EVENT_TYPE = "error";
	const MESSAGE_ERROR_EVENT_TYPE = "messageerror";
	const ABORT_EVENT_TYPE = "abort";

	let webWorkerSource, webWorkerURI, webWorkerOptions;

	setWebWorkerBackend(createWebWorkerInterface);

	function createWebWorkerInterface(workerData, config) {
		const { baseURI, chunkSize, workerStartupTimeout } = config;
		let { wasmURI } = config;

		if (!workerData.interface) {
			// deno-lint-ignore valid-typeof
			if (typeof wasmURI == FUNCTION_TYPE) {
				wasmURI = wasmURI();
			}
			let worker;
			try {
				worker = getWebWorker(workerData.workerURI, baseURI, workerData);
			} catch {
				disableWebWorker(workerData);
				return createWorkerInterface(workerData, config);
			}
			Object.assign(workerData, {
				worker,
				workerAlive: false,
				terminated: false,
				startupError: null,
				interface: {
					run: async () => {
						try {
							return await runWebWorker(workerData, { chunkSize, wasmURI, baseURI, workerStartupTimeout });
						} catch (error) {
							if (error && error.workerStartupFailed) {
								disableWebWorker(workerData);
								releaseWorkerStreams(workerData);
								return runWorker$1(workerData, config);
							}
							if (error && error.codecImportFailed) {
								if (workerData.reader) {
									releaseWorkerStreams(workerData);
									return runWorker$1(workerData, config);
								}
								workerData.onTaskFinished();
							}
							throw error;
						}
					}
				}
			});
		}
		return workerData.interface;
	}

	async function runWebWorker(workerData, config) {
		if (!workerData.worker) {
			const { startupError } = workerData;
			workerData.startupError = null;
			const error = startupError || new Error(ERR_WORKER_STARTUP_TIMEOUT);
			error.workerStartupFailed = true;
			throw error;
		}
		let resolveResult, rejectResult;
		const result = new Promise((resolve, reject) => {
			resolveResult = resolve;
			rejectResult = error => {
				const { outputSize, workerOptions } = workerData;
				workerOptions.outputSize = outputSize;
				if (isErrorObject(error)) {
					try {
						error.outputSize = outputSize;
					} catch {
						// ignored
					}
				}
				reject(error);
			};
		});
		Object.assign(workerData, {
			reader: null,
			writer: null,
			outputSize: 0,
			destinationFailed: false,
			destinationError: null,
			resolveResult,
			rejectResult,
			result
		});
		const { readable, options } = workerData;
		const { writable, closed, abortPipe } = watchClosedStream(workerData.writable, workerData);
		try {
			sendMessage({
				type: MESSAGE_START,
				options,
				config
			}, workerData);
		} catch (error) {
			abortPipe();
			try {
				await closed;
			} catch {
				// ignored
			}
			workerData.onTaskFinished();
			throw error;
		}
		Object.assign(workerData, {
			reader: readable.getReader(),
			writer: writable.getWriter()
		});
		const { workerStartupTimeout } = config;
		if (!workerData.workerAlive && Number.isFinite(workerStartupTimeout) && workerStartupTimeout >= 0) {
			workerData.startupTimeout = setTimeout(() => onStartupTimeout(workerData), workerStartupTimeout);
		}
		try {
			const resultValue = await result;
			await closeWritable();
			await closed;
			return resultValue;
		} catch (error) {
			await closeWritable();
			abortPipe();
			try {
				await closed;
			} catch {
				// ignored
			}
			const { outputSize, workerOptions, destinationFailed, destinationError } = workerData;
			workerOptions.outputSize = outputSize;
			const workerFailed = isErrorObject(error) && (error.codecImportFailed || error.workerStartupFailed);
			const reportedError = destinationFailed && !workerFailed ? destinationError : error;
			if (isErrorObject(reportedError)) {
				try {
					reportedError.outputSize = outputSize;
				} catch {
					// ignored
				}
			}
			throw reportedError;
		}

		async function closeWritable() {
			if (!writable.locked) {
				try {
					await writable.getWriter().close();
				} catch {
					// ignored
				}
			}
		}
	}

	function watchClosedStream(writableSource, workerData) {
		const abortController = new AbortController();
		let aborting;
		const { writable, readable } = new TransformStream({
			transform(chunk, controller) {
				workerData.outputSize += chunk.length;
				controller.enqueue(chunk);
			}
		});
		const closed = readable.pipeTo(writableSource, { preventClose: true, preventAbort: true, signal: abortController.signal });
		closed.catch(error => {
			if (!aborting) {
				Object.assign(workerData, { destinationFailed: true, destinationError: error });
			}
		});
		const { signal } = workerData.workerOptions.streamOptions;
		if (signal) {
			const onAbort = () => abortController.abort(signal.reason);
			const removeAbortListener = () => signal.removeEventListener(ABORT_EVENT_TYPE, onAbort);
			signal.addEventListener(ABORT_EVENT_TYPE, onAbort);
			closed.then(removeAbortListener, removeAbortListener);
		}
		return {
			writable, closed, abortPipe: () => {
				aborting = true;
				abortController.abort();
			}
		};
	}

	function releaseWorkerStreams(workerData) {
		const { reader } = workerData;
		if (reader) {
			reader.releaseLock();
		}
		workerData.reader = null;
		workerData.writer = null;
	}

	function terminateWorker$1(workerData) {
		const { worker } = workerData;
		if (worker) {
			try {
				worker.terminate();
			} catch {
				// ignored
			}
		}
		workerData.interface = null;
	}

	function getWebWorker(url, baseURI, workerData, isModuleType, useBlobURI = true) {
		const { createWorker } = workerData;
		let worker, resolvedURI, resolvedOptions;
		if (createWorker) {
			worker = createWorker();
		} else if (webWorkerURI === UNDEFINED_VALUE || webWorkerSource !== url) {
			// deno-lint-ignore valid-typeof
			const isFunctionURI = typeof url == FUNCTION_TYPE;
			if (isFunctionURI) {
				resolvedURI = url(useBlobURI);
			} else {
				resolvedURI = url;
			}
			const isDataURI = resolvedURI.startsWith("data:");
			const isBlobURI = resolvedURI.startsWith("blob:");
			if (isDataURI || isBlobURI) {
				if (isModuleType === UNDEFINED_VALUE) {
					isModuleType = false;
				}
				if (isModuleType) {
					resolvedOptions = MODULE_WORKER_OPTIONS;
				}
				try {
					worker = new Worker(resolvedURI, resolvedOptions);
				} catch (error) {
					if (isBlobURI) {
						try {
							URL.revokeObjectURL(resolvedURI);
						} catch {
							// ignored
						}
					}
					if (isFunctionURI && isBlobURI) {
						return getWebWorker(url, baseURI, workerData, isModuleType, false);
					} else if (!isModuleType) {
						return getWebWorker(url, baseURI, workerData, true, false);
					} else {
						throw error;
					}
				}
			} else {
				if (isModuleType === UNDEFINED_VALUE) {
					isModuleType = true;
				}
				if (isModuleType) {
					resolvedOptions = MODULE_WORKER_OPTIONS;
				}
				try {
					resolvedURI = new URL(resolvedURI, baseURI);
				} catch {
					// ignored
				}
				try {
					worker = new Worker(resolvedURI, resolvedOptions);
				} catch (error) {
					if (isModuleType) {
						return getWebWorker(url, baseURI, workerData, false, useBlobURI);
					} else {
						throw error;
					}
				}
			}
			webWorkerSource = url;
			webWorkerURI = resolvedURI;
			webWorkerOptions = resolvedOptions;
		} else {
			worker = new Worker(webWorkerURI, webWorkerOptions);
		}
		worker.addEventListener(MESSAGE_EVENT_TYPE, event => {
			workerData.workerAlive = true;
			clearStartupTimeout(workerData);
			onMessage(event, workerData);
		});
		worker.addEventListener(ERROR_EVENT_TYPE, event => onWorkerError(event, workerData));
		worker.addEventListener(MESSAGE_ERROR_EVENT_TYPE, event => onWorkerError(event, workerData));
		return worker;
	}

	function onStartupTimeout(workerData) {
		workerData.startupTimeout = null;
		if (workerData.workerAlive) {
			return;
		}
		const { rejectResult, writer } = workerData;
		terminateWorker$1(workerData);
		workerData.worker = null;
		if (rejectResult) {
			const error = new Error(ERR_WORKER_STARTUP_TIMEOUT);
			error.workerStartupFailed = true;
			rejectResult(error);
			if (writer) {
				writer.releaseLock();
			}
		}
	}

	function clearStartupTimeout(workerData) {
		const { startupTimeout } = workerData;
		if (startupTimeout) {
			clearTimeout(startupTimeout);
			workerData.startupTimeout = null;
		}
	}

	function onWorkerError(event, workerData) {
		if (event.preventDefault) {
			event.preventDefault();
		}
		clearStartupTimeout(workerData);
		const { workerAlive, rejectResult, writer, onTaskFinished } = workerData;
		terminateWorker$1(workerData);
		if (!workerAlive) {
			workerData.worker = null;
		}
		let error = event.error || new Error(event.message || ERROR_EVENT_TYPE);
		if (!workerAlive) {
			error = Object.assign(new Error(error.message || ERROR_EVENT_TYPE), { workerStartupFailed: true });
			workerData.startupError = error;
		}
		if (rejectResult) {
			rejectResult(error);
			if (writer) {
				writer.releaseLock();
			}
			if (workerAlive) {
				onTaskFinished();
			}
		}
	}

	function sendMessage(message, { worker, writer }) {
		try {
			const { value } = message;
			if (value) {
				message.value = toExactUint8Array(value);
				try {
					worker.postMessage(message, [message.value.buffer]);
				} catch {
					worker.postMessage(message);
				}
			} else {
				worker.postMessage(message);
			}
		} catch (error) {
			if (writer) {
				writer.releaseLock();
			}
			throw error;
		}
	}

	async function onMessage({ data }, workerData) {
		const { type, value, messageId, result, error, errorValue } = data;
		const { reader, writer, resolveResult, rejectResult, onTaskFinished, generation } = workerData;
		const stale = () => workerData.generation != generation;
		try {
			if (error) {
				fail(getResponseError(error, errorValue));
			} else {
				if (type == MESSAGE_PULL) {
					const { value, done } = await reader.read();
					if (!stale()) {
						sendMessage({ type: MESSAGE_DATA, value, done, messageId }, workerData);
					}
				}
				if (type == MESSAGE_DATA) {
					const chunk = new Uint8Array(value);
					await writer.ready;
					await writer.write(chunk);
					if (!stale()) {
						sendMessage({ type: MESSAGE_ACK_DATA, messageId }, workerData);
					}
				}
				if (type == MESSAGE_CLOSE) {
					succeed(result);
				}
			}
		} catch (error) {
			if (!stale()) {
				terminateWorker$1(workerData);
				fail(error);
			}
		}

		function fail(error) {
			if (!stale()) {
				rejectResult(error);
				releaseWriter();
				if (!(isErrorObject(error) && error.codecImportFailed)) {
					onTaskFinished();
				}
			}
		}

		function succeed(result) {
			if (!stale()) {
				resolveResult(result);
				releaseWriter();
				onTaskFinished();
			}
		}

		function releaseWriter() {
			if (writer) {
				writer.releaseLock();
			}
		}
	}

	function getResponseError(errorData, errorValue) {
		const { message, stack, code, name, outputSize, cause, codecImportFailed } = errorData;
		let responseError;
		if (errorValue) {
			responseError = errorValue.value;
		} else {
			responseError = Object.assign(new Error(message), { stack, code, name });
		}
		if (isErrorObject(responseError)) {
			try {
				if (outputSize !== UNDEFINED_VALUE) {
					responseError.outputSize = outputSize;
				}
				if (codecImportFailed) {
					responseError.codecImportFailed = true;
				}
				if (cause) {
					if (!isErrorObject(responseError.cause)) {
						responseError.cause = Object.assign(new Error(cause.message), { name: cause.name });
					}
					if (cause.code !== UNDEFINED_VALUE && responseError.cause.code !== cause.code) {
						responseError.cause.code = cause.code;
					}
				}
				if (errorValue) {
					if (responseError.name !== name) {
						responseError.name = name;
					}
					if (responseError.code !== code) {
						responseError.code = code;
					}
				}
			} catch {
				// ignored
			}
		}
		return responseError;
	}

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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


	let pool = [];
	const pendingRequests = [];
	let starvationTimeout;
	let starvationDelay;

	let indexWorker = 0;

	async function runWorker(stream, workerOptions) {
		const { options, config } = workerOptions;
		const { useWebWorkers, useCompressionStream, compressed, checkCrc32, computeCrc32, encrypted, format, codecURI } = options;
		const { workerURI, createWorker, maxWorkers } = config;
		if (format) {
			if (codecURI) {
				options.codecURI = resolveCodecURI(codecURI, config.baseURI);
			}
			await ensureCodecStreams(format, options.codecURI);
		}
		const streamCopy = !compressed && !checkCrc32 && !computeCrc32 && !encrypted;
		const workerSupported = format === UNDEFINED_VALUE || Boolean(options.codecURI);
		workerOptions.useWebWorkers = !streamCopy && workerSupported && (useWebWorkers || (useWebWorkers === UNDEFINED_VALUE && config.useWebWorkers));
		workerOptions.workerURI = workerOptions.useWebWorkers && workerURI ? workerURI : UNDEFINED_VALUE;
		workerOptions.createWorker = workerOptions.useWebWorkers && createWorker ? createWorker : UNDEFINED_VALUE;
		options.useCompressionStream = useCompressionStream || (useCompressionStream === UNDEFINED_VALUE && config.useCompressionStream);
		return (await getWorker()).run();

		// deno-lint-ignore require-await
		async function getWorker() {
			const workerData = pool.find(workerData => !workerData.busy);
			if (workerData) {
				clearTerminateTimeout(workerData);
				return new CodecWorker(workerData, stream, workerOptions, onTaskFinished);
			} else if (pool.length < maxWorkers) {
				const workerData = { indexWorker };
				indexWorker++;
				pool.push(workerData);
				return new CodecWorker(workerData, stream, workerOptions, onTaskFinished);
			} else {
				return new Promise((resolve, reject) => {
					const request = { resolve, stream, workerOptions };
					pendingRequests.push(request);
					request.stopListening = listenAbort(workerOptions.streamOptions.signal, reason => {
						pendingRequests.splice(pendingRequests.indexOf(request), 1);
						if (!pendingRequests.length) {
							clearStarvationTimeout();
						}
						stream.readable.cancel(reason).catch(() => { });
						reject(reason);
					});
					starvationDelay = config.workerStarvationTimeout;
					armStarvationTimeout();
				});
			}
		}

		function onTaskFinished(workerData) {
			clearStarvationTimeout();
			if (workerData.terminated) {
				workerData.terminated = false;
				return runPendingRequestsInline();
			} else if (pendingRequests.length) {
				const [{ resolve, stream, workerOptions }] = takePendingRequests(1);
				resolve(new CodecWorker(workerData, stream, workerOptions, onTaskFinished));
				armStarvationTimeout();
			} else if (workerData.worker) {
				clearTerminateTimeout(workerData);
				terminateWorker(workerData, workerOptions);
			} else {
				pool = pool.filter(data => data != workerData);
			}
		}
	}

	function takePendingRequests(count) {
		const requests = pendingRequests.splice(0, count);
		requests.forEach(({ stopListening }) => stopListening());
		return requests;
	}

	function resolveCodecURI(codecURI, baseURI) {
		try {
			return new URL(codecURI, baseURI).toString();
		} catch {
			return codecURI;
		}
	}

	function armStarvationTimeout() {
		if (!starvationTimeout && pendingRequests.length && Number.isFinite(starvationDelay) && starvationDelay >= 0) {
			starvationTimeout = setTimeout(onWorkerStarvation, starvationDelay);
		}
	}

	function clearStarvationTimeout() {
		if (starvationTimeout) {
			clearTimeout(starvationTimeout);
			starvationTimeout = null;
		}
	}

	function onWorkerStarvation() {
		starvationTimeout = null;
		if (pendingRequests.length) {
			const [{ resolve, stream, workerOptions }] = takePendingRequests(1);
			resolve(new CodecWorker({}, stream, getInlineWorkerOptions(workerOptions), onInlineTaskFinished));
			armStarvationTimeout();
		}
	}

	function runPendingRequestsInline() {
		const tasks = takePendingRequests(pendingRequests.length).map(({ resolve, stream, workerOptions }) => new Promise(resolveTask => {
			resolve(new CodecWorker({}, stream, getInlineWorkerOptions(workerOptions), () => {
				onInlineTaskFinished();
				resolveTask();
			}));
		}));
		clearStarvationTimeout();
		return Promise.all(tasks);
	}

	function getInlineWorkerOptions(workerOptions) {
		return Object.assign({}, workerOptions, { useWebWorkers: false, workerURI: UNDEFINED_VALUE, createWorker: UNDEFINED_VALUE });
	}

	function onInlineTaskFinished() {
		clearStarvationTimeout();
		armStarvationTimeout();
	}

	function terminateWorker(workerData, workerOptions) {
		const { config } = workerOptions;
		const { terminateWorkerTimeout } = config;
		if (Number.isFinite(terminateWorkerTimeout) && terminateWorkerTimeout >= 0) {
			workerData.terminateTimeout = setTimeout(async () => {
				pool = pool.filter(data => data != workerData);
				try {
					await workerData.terminate();
				} catch {
					// ignored
				}
			}, terminateWorkerTimeout);
		}
	}

	function clearTerminateTimeout(workerData) {
		const { terminateTimeout } = workerData;
		if (terminateTimeout) {
			clearTimeout(terminateTimeout);
			workerData.terminateTimeout = null;
		}
	}

	async function terminateWorkers() {
		await Promise.allSettled([
			runPendingRequestsInline(),
			...pool.map(workerData => {
				clearTerminateTimeout(workerData);
				return workerData.terminate();
			})
		]);
		resetWebWorkerSupport();
	}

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

	const CP437 = "\0\u263A\u263B\u2665\u2666\u2663\u2660\u2022\u25D8\u25CB\u25D9\u2642\u2640\u266A\u266B\u263C\u25BA\u25C4\u2195\u203C\u00B6\u00A7\u25AC\u21A8\u2191\u2193\u2192\u2190\u221F\u2194\u25B2\u25BC !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~\u2302\u00C7\u00FC\u00E9\u00E2\u00E4\u00E0\u00E5\u00E7\u00EA\u00EB\u00E8\u00EF\u00EE\u00EC\u00C4\u00C5\u00C9\u00E6\u00C6\u00F4\u00F6\u00F2\u00FB\u00F9\u00FF\u00D6\u00DC\u00A2\u00A3\u00A5\u20A7\u0192\u00E1\u00ED\u00F3\u00FA\u00F1\u00D1\u00AA\u00BA\u00BF\u2310\u00AC\u00BD\u00BC\u00A1\u00AB\u00BB\u2591\u2592\u2593\u2502\u2524\u2561\u2562\u2556\u2555\u2563\u2551\u2557\u255D\u255C\u255B\u2510\u2514\u2534\u252C\u251C\u2500\u253C\u255E\u255F\u255A\u2554\u2569\u2566\u2560\u2550\u256C\u2567\u2568\u2564\u2565\u2559\u2558\u2552\u2553\u256B\u256A\u2518\u250C\u2588\u2584\u258C\u2590\u2580\u03B1\u00DF\u0393\u03C0\u03A3\u03C3\u00B5\u03C4\u03A6\u0398\u03A9\u03B4\u221E\u03C6\u03B5\u2229\u2261\u00B1\u2265\u2264\u2320\u2321\u00F7\u2248\u00B0\u2219\u00B7\u221A\u207F\u00B2\u25A0\u00A0".split("");

	function decodeCP437(stringValue) {
		const characters = new Array(stringValue.length);
		for (let indexCharacter = 0; indexCharacter < stringValue.length; indexCharacter++) {
			characters[indexCharacter] = CP437[stringValue[indexCharacter]];
		}
		return characters.join("");
	}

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


	function decodeText(value, encoding) {
		return decode(value, encoding, true);
	}

	function isUTF8Text(value) {
		if (value.some(byte => byte > 0x7f)) {
			try {
				new TextDecoder("utf-8", { fatal: true }).decode(value);
				return true;
			} catch {
				return false;
			}
		} else {
			return false;
		}
	}

	function decodeTextRemovingBOM(value, encoding) {
		return decode(value, encoding, false);
	}

	function decode(value, encoding, ignoreBOM) {
		if (encoding && encoding.trim().toLowerCase() == "cp437") {
			return decodeCP437(value);
		} else {
			return new TextDecoder(encoding, { ignoreBOM }).decode(value);
		}
	}

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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


	const ERR_HTTP_STATUS = "HTTP error ";
	const MIN_SUCCESS_HTTP_STATUS = 200;
	const MAX_SUCCESS_HTTP_STATUS = 299;
	const ERR_HTTP_RANGE = "HTTP Range not supported";
	const ERR_HTTP_RESOURCE_CHANGED = "HTTP resource changed";
	const ERR_INCOMPLETE_DISK = "Incomplete disk";
	const ERR_ITERATOR_COMPLETED_TOO_SOON = "Writer iterator completed too soon";
	const ERR_WRITER_NOT_INITIALIZED = "Writer not initialized";
	const ERR_WRITER_SIZE_NOT_WRITABLE = "Invalid writer (size must be writable)";

	const CONTENT_TYPE_TEXT_PLAIN = "text/plain";
	const HTTP_HEADER_CONTENT_LENGTH = "Content-Length";
	const HTTP_HEADER_CONTENT_ENCODING = "Content-Encoding";
	const HTTP_HEADER_CONTENT_RANGE = "Content-Range";
	const HTTP_HEADER_ACCEPT_RANGES = "Accept-Ranges";
	const HTTP_HEADER_RANGE = "Range";
	const HTTP_HEADER_ETAG = "Etag";
	const HTTP_HEADER_LAST_MODIFIED = "Last-Modified";
	const HTTP_METHOD_HEAD = "HEAD";
	const HTTP_METHOD_GET = "GET";
	const HTTP_RANGE_UNIT = "bytes";
	const DEFAULT_BUFFER_SIZE = 256 * 1024;
	const DEFAULT_MAXIMUM_RANGE_SIZE = 16 * 1024 * 1024;
	const END_OF_CENTRAL_DIR_SEARCH_LENGTH = END_OF_CENTRAL_DIR_LENGTH + MAX_16_BITS;

	const PROPERTY_NAME_WRITABLE = "writable";
	const DISK_BOUNDARY = Symbol();

	class Stream {

		constructor() {
			this.size = 0;
		}

		init() {
			this.initialized = true;
		}
	}

	class Reader extends Stream {

		get readable() {
			return this.createReadable();
		}

		createReadable({ offset = 0, size, chunkSize = getChunkSize(getConfiguration()) } = {}) {
			const reader = this;
			let chunkOffset = 0;
			chunkSize = normalizeChunkSize(chunkSize);
			return new ReadableStream({
				async pull(controller) {
					const dataSize = size === UNDEFINED_VALUE ? chunkSize : Math.min(chunkSize, size - chunkOffset);
					const data = await readUint8Array(reader, offset + chunkOffset, dataSize);
					if (data.length) {
						controller.enqueue(data);
						chunkOffset += data.length;
					}
					if ((size !== UNDEFINED_VALUE && chunkOffset >= size) || (!data.length && dataSize)) {
						controller.close();
					}
				}
			});
		}
	}

	class Writer extends Stream {

		constructor() {
			super();
			const writer = this;
			const writable = new WritableStream({
				write(chunk) {
					if (!writer.initialized) {
						throw new Error(ERR_WRITER_NOT_INITIALIZED);
					}
					return writer.writeUint8Array(toExactUint8Array(chunk));
				}
			});
			Object.defineProperty(writer, PROPERTY_NAME_WRITABLE, {
				get() {
					return writable;
				}
			});
		}

		writeUint8Array() {
			// abstract
		}
	}

	class Data64URIReader extends Reader {

		constructor(dataURI) {
			super();
			const commaIndex = dataURI.indexOf(",");
			if (commaIndex != -1) {
				const fragmentIndex = dataURI.indexOf("#", commaIndex + 1);
				const data = dataURI.slice(commaIndex + 1, fragmentIndex == -1 ? UNDEFINED_VALUE : fragmentIndex)
					.replace(/%([0-9a-f]{2})/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
					.replace(/[\t\n\f\r ]/g, "");
				dataURI = dataURI.slice(0, commaIndex + 1) + data;
			}
			let dataEnd = dataURI.length;
			while (dataURI.charAt(dataEnd - 1) == "=") {
				dataEnd--;
			}
			const dataStart = dataURI.indexOf(",") + 1;
			Object.assign(this, {
				dataURI,
				dataStart,
				size: Math.floor((dataEnd - dataStart) * 0.75)
			});
		}

		readUint8Array(offset, length) {
			const {
				dataStart,
				dataURI
			} = this;
			const dataArray = new Uint8Array(length);
			const start = Math.floor(offset / 3) * 4;
			const bytes = atob(dataURI.substring(start + dataStart, Math.ceil((offset + length) / 3) * 4 + dataStart));
			const delta = offset - Math.floor(start / 4) * 3;
			let effectiveLength = 0;
			for (let indexByte = delta; indexByte < delta + length && indexByte < bytes.length; indexByte++) {
				dataArray[indexByte - delta] = bytes.charCodeAt(indexByte);
				effectiveLength++;
			}
			if (effectiveLength < dataArray.length) {
				return dataArray.subarray(0, effectiveLength);
			} else {
				return dataArray;
			}
		}
	}

	class Data64URIWriter extends Writer {

		constructor(contentType) {
			super();
			Object.assign(this, {
				contentType,
				data: "data:" + (contentType || "") + ";base64,",
				pendingCharacters: ""
			});
		}

		writeUint8Array(array) {
			const writer = this;
			let indexArray;
			let dataString = writer.pendingCharacters;
			const delta = writer.pendingCharacters.length;
			writer.pendingCharacters = "";
			for (indexArray = 0; indexArray < (Math.floor((delta + array.length) / 3) * 3) - delta; indexArray++) {
				dataString += String.fromCharCode(array[indexArray]);
			}
			for (; indexArray < array.length; indexArray++) {
				writer.pendingCharacters += String.fromCharCode(array[indexArray]);
			}
			if (dataString.length > 2) {
				writer.data += btoa(dataString);
			} else {
				writer.pendingCharacters = dataString + writer.pendingCharacters;
			}
		}

		getData() {
			return this.data + btoa(this.pendingCharacters);
		}
	}

	let blobSliceReliable;
	let blobSliceProbe;

	function probeBlobSliceReliability() {
		blobSliceProbe = (async () => {
			try {
				const slicedBlob = new Blob([new Uint8Array(3)]).slice(1, 2);
				const streamReader = slicedBlob.stream().getReader();
				let streamedLength = 0;
				let result = await streamReader.read();
				while (!result.done) {
					streamedLength += result.value.length;
					result = await streamReader.read();
				}
				blobSliceReliable = streamedLength == 1;
			} catch {
				blobSliceReliable = false;
			}
		})();
	}

	class BlobReader extends Reader {

		constructor(blob) {
			super();
			Object.assign(this, {
				sourceBlob: blob,
				size: blob.size
			});
			if (!blobSliceProbe) {
				probeBlobSliceReliability();
			}
		}

		createReadable(options) {
			const reader = this;
			const { sourceBlob, size } = reader;
			const { offset = 0, size: readSize = size - offset } = options || {};
			// deno-lint-ignore valid-typeof
			if (typeof sourceBlob.stream == FUNCTION_TYPE) {
				if (!offset && readSize >= size) {
					return toCompatibleReadable(sourceBlob.stream());
				}
				if (blobSliceReliable) {
					return toCompatibleReadable(sourceBlob.slice(offset, offset + readSize).stream());
				}
			}
			return super.createReadable(options);
		}

		async readUint8Array(offset, length) {
			const reader = this;
			const offsetEnd = offset + length;
			const readsWholeBlob = !offset && offsetEnd >= reader.size;
			const blob = readsWholeBlob ? reader.sourceBlob : reader.sourceBlob.slice(offset, offsetEnd);
			let arrayBuffer = await blob.arrayBuffer();
			const sliceIgnoredByBuggyImplementation = arrayBuffer.byteLength > length;
			if (sliceIgnoredByBuggyImplementation) {
				arrayBuffer = arrayBuffer.slice(offset, offsetEnd);
			}
			return new Uint8Array(arrayBuffer);
		}
	}

	class BlobWriter extends Stream {

		constructor(contentType) {
			super();
			const writer = this;
			const transformStream = new TransformStream();
			Object.defineProperty(writer, PROPERTY_NAME_WRITABLE, {
				get() {
					return transformStream.writable;
				}
			});
			writer.contentType = contentType;
			writer.blobPromise = streamToBlob(transformStream.readable, contentType);
			writer.blobPromise.catch(() => { });
		}

		getData() {
			return this.blobPromise;
		}
	}

	class TextReader extends BlobReader {

		constructor(text) {
			super(new Blob([text], { type: CONTENT_TYPE_TEXT_PLAIN }));
		}
	}

	function getTextSize(text) {
		let size = 0;
		for (let indexCharacter = 0; indexCharacter < text.length; indexCharacter++) {
			const characterCode = text.charCodeAt(indexCharacter);
			if (characterCode < 0x80) {
				size += 1;
			} else if (characterCode < 0x800) {
				size += 2;
			} else if (characterCode < 0xd800 || characterCode >= 0xe000) {
				size += 3;
			} else if (characterCode < 0xdc00 && (text.charCodeAt(indexCharacter + 1) & 0xfc00) == 0xdc00) {
				size += 4;
				indexCharacter++;
			} else {
				size += 3;
			}
		}
		return size;
	}

	class TextWriter extends BlobWriter {

		constructor(encoding) {
			super();
			Object.assign(this, {
				encoding,
				utf8: !encoding || encoding.toLowerCase() == "utf-8"
			});
		}

		async getData() {
			const {
				encoding,
				utf8
			} = this;
			const blob = await super.getData();
			if (blob.text && utf8) {
				return blob.text();
			} else {
				return decodeTextRemovingBOM(new Uint8Array(await blob.arrayBuffer()), encoding);
			}
		}
	}

	class FetchReader extends Reader {

		constructor(url, options) {
			super();
			createHttpReader(this, url, options);
		}

		async init() {
			await initHttpReader(this, sendFetchRequest, getFetchRequestData);
			super.init();
		}

		createReadable(options) {
			const reader = this;
			const { useRangeHeader, forceRangeRequests, size, eocdCache } = reader;
			if ((useRangeHeader || forceRangeRequests) && size !== UNDEFINED_VALUE) {
				const { offset = 0, size: readSize = size - offset } = options || {};
				const cached = eocdCache && offset >= size - eocdCache.length;
				if (readSize > 0 && offset < size && !cached) {
					return createRangeReadable(reader, offset, Math.min(readSize, size - offset));
				}
			}
			return super.createReadable(getReadableOptions(reader, options));
		}

		readUint8Array(index, length) {
			return readUint8ArrayHttpReader(this, index, length, sendFetchRequest, getFetchRequestData);
		}
	}

	class XHRReader extends Reader {

		constructor(url, options) {
			super();
			createHttpReader(this, url, options);
		}

		async init() {
			await initHttpReader(this, sendXMLHttpRequest, getXMLHttpRequestData);
			super.init();
		}

		createReadable(options) {
			return super.createReadable(getReadableOptions(this, options));
		}

		readUint8Array(index, length) {
			return readUint8ArrayHttpReader(this, index, length, sendXMLHttpRequest, getXMLHttpRequestData);
		}
	}

	function getReadableOptions({ useRangeHeader, forceRangeRequests, size }, options) {
		const readsWholeData = !useRangeHeader && !forceRangeRequests && options && !options.offset && options.size === size;
		return readsWholeData ? Object.assign({}, options, { size: UNDEFINED_VALUE }) : options;
	}

	function createHttpReader(httpReader, url, options) {
		const {
			preventHeadRequest,
			useRangeHeader,
			forceRangeRequests,
			combineSizeEocd,
			checkResourceChanges = true,
			maximumRangeSize = DEFAULT_MAXIMUM_RANGE_SIZE,
			fetch
		} = options;
		options = Object.assign({}, options);
		delete options.preventHeadRequest;
		delete options.useRangeHeader;
		delete options.forceRangeRequests;
		delete options.combineSizeEocd;
		delete options.checkResourceChanges;
		delete options.maximumRangeSize;
		delete options.useXHR;
		delete options.fetch;
		Object.assign(httpReader, {
			url,
			options,
			preventHeadRequest,
			useRangeHeader,
			forceRangeRequests,
			combineSizeEocd,
			checkResourceChanges,
			maximumRangeSize,
			fetch
		});
	}

	async function initHttpReader(httpReader, sendRequest, getRequestData) {
		const {
			url,
			preventHeadRequest,
			useRangeHeader,
			forceRangeRequests,
			combineSizeEocd
		} = httpReader;
		if (isHttpFamily(url) && (useRangeHeader || forceRangeRequests) && (typeof preventHeadRequest == UNDEFINED_TYPE || preventHeadRequest)) {
			const response = await sendRequest(HTTP_METHOD_GET, httpReader, getRangeHeaders(httpReader, combineSizeEocd ? -END_OF_CENTRAL_DIR_SEARCH_LENGTH : undefined));
			const acceptRanges = response.headers.get(HTTP_HEADER_ACCEPT_RANGES);
			if (!forceRangeRequests && (!acceptRanges || acceptRanges.toLowerCase() != HTTP_RANGE_UNIT)) {
				cancelResponse(response);
				throw new Error(ERR_HTTP_RANGE);
			} else {
				let eocdCache;
				if (combineSizeEocd && response.status == 206) {
					eocdCache = await readResponseData(response, END_OF_CENTRAL_DIR_SEARCH_LENGTH);
				} else if (response.status == 206) {
					await readResponseData(response, 1).catch(() => { });
				} else {
					cancelResponse(response);
				}
				setResourceValidators(httpReader, response);
				const contentSize = getContentRangeSize(response);
				if (contentSize === UNDEFINED_VALUE) {
					await getContentLength(httpReader, sendRequest, getRequestData);
				} else {
					httpReader.size = contentSize;
				}
				if (eocdCache && eocdCache.length && getContentRangeOffset(response) === httpReader.size - eocdCache.length) {
					httpReader.eocdCache = eocdCache;
				}
			}
		} else {
			await getContentLength(httpReader, sendRequest, getRequestData);
		}
	}

	async function readUint8ArrayHttpReader(httpReader, index, length, sendRequest, getRequestData) {
		const {
			useRangeHeader,
			forceRangeRequests,
			eocdCache,
			size,
			options
		} = httpReader;
		if (useRangeHeader || forceRangeRequests) {
			if (index >= size || length === 0) {
				return EMPTY_UINT8_ARRAY;
			} else {
				if (index + length > size) {
					length = size - index;
				}
				if (eocdCache && index >= size - eocdCache.length) {
					const cacheIndex = index - (size - eocdCache.length);
					return eocdCache.slice(cacheIndex, cacheIndex + length);
				}
				const response = await sendRequest(HTTP_METHOD_GET, httpReader, getRangeHeaders(httpReader, index, length));
				checkRangeResponse(httpReader, response, index);
				const data = await readResponseData(response, length);
				if (!data || data.length != length) {
					throw new Error(ERR_HTTP_RANGE);
				}
				return data;
			}
		} else {
			const { data } = httpReader;
			if (!data) {
				await getRequestData(httpReader, options);
			}
			return httpReader.data.subarray(index, index + length);
		}
	}

	function checkRangeResponse(httpReader, response, offset) {
		try {
			const rangeStart = getContentRangeOffset(response);
			if (response.status != 206 || (rangeStart !== UNDEFINED_VALUE && rangeStart != offset)) {
				throw new Error(ERR_HTTP_RANGE);
			}
			checkResourceValidators(httpReader, response);
		} catch (error) {
			cancelResponse(response);
			throw error;
		}
		setResourceValidators(httpReader, response);
	}

	async function readResponseData(response, maximumLength) {
		const { body } = response;
		if (!body) {
			return new Uint8Array(await response.arrayBuffer());
		}
		const bodyReader = body.getReader();
		const chunks = [];
		let length = 0;
		for (; ;) {
			const { value, done } = await bodyReader.read();
			if (done) {
				break;
			}
			length += value.length;
			if (length > maximumLength) {
				bodyReader.cancel().catch(() => { });
				return;
			}
			chunks.push(value);
		}
		return concatChunks(chunks, length);
	}

	async function cancelResponse({ body }) {
		if (body) {
			try {
				await body.cancel();
			} catch {
				// ignored
			}
		}
	}

	function createRangeReadable(httpReader, offset, size) {
		let bodyReader;
		let cancelled;
		let windowOffset = offset;
		let windowRemainingLength = 0;
		let remainingLength = size;
		return new ReadableStream({
			start() {
				return openWindow();
			},
			async pull(controller) {
				if (!bodyReader) {
					await openWindow();
				}
				if (cancelled) {
					return;
				}
				let value, done;
				do {
					({ value, done } = await bodyReader.read());
					if (done) {
						throw new Error(ERR_HTTP_RANGE);
					}
				} while (!value.length);
				if (value.length > windowRemainingLength) {
					bodyReader.cancel().catch(() => { });
					throw new Error(ERR_HTTP_RANGE);
				}
				windowRemainingLength -= value.length;
				remainingLength -= value.length;
				controller.enqueue(value);
				if (!windowRemainingLength) {
					await closeWindow();
					if (!remainingLength) {
						controller.close();
					}
				}
			},
			cancel(reason) {
				cancelled = true;
				return bodyReader && bodyReader.cancel(reason);
			}
		});

		async function openWindow() {
			const windowLength = Math.min(httpReader.maximumRangeSize, remainingLength);
			const response = await sendFetchRequest(HTTP_METHOD_GET, httpReader, getRangeHeaders(httpReader, windowOffset, windowLength));
			if (cancelled) {
				cancelResponse(response);
				return;
			}
			checkRangeResponse(httpReader, response, windowOffset);
			windowOffset += windowLength;
			windowRemainingLength = windowLength;
			bodyReader = response.body.getReader();
		}

		async function closeWindow() {
			let value, done;
			do {
				({ value, done } = await bodyReader.read());
				if (!done && value.length) {
					bodyReader.cancel().catch(() => { });
					throw new Error(ERR_HTTP_RANGE);
				}
			} while (!done);
			bodyReader = UNDEFINED_VALUE;
		}
	}

	function getContentRangeOffset(response) {
		const contentRangeHeader = response.headers.get(HTTP_HEADER_CONTENT_RANGE);
		if (contentRangeHeader) {
			const rangeStart = Number(contentRangeHeader.trim().split(/[\s-]+/)[1]);
			if (!Number.isNaN(rangeStart)) {
				return rangeStart;
			}
		}
	}

	function getContentRangeSize(response) {
		const contentRangeHeader = response.headers.get(HTTP_HEADER_CONTENT_RANGE);
		if (contentRangeHeader) {
			const headerValue = contentRangeHeader.trim().split(/\s*\/\s*/)[1];
			if (headerValue && headerValue != "*") {
				const contentSize = Number(headerValue);
				if (!Number.isNaN(contentSize)) {
					return contentSize;
				}
			}
		}
	}

	function getResourceValidators({ headers }) {
		return {
			etag: headers.get(HTTP_HEADER_ETAG) || UNDEFINED_VALUE,
			lastModified: headers.get(HTTP_HEADER_LAST_MODIFIED) || UNDEFINED_VALUE
		};
	}

	function setResourceValidators(httpReader, response) {
		const { checkResourceChanges, resourceValidators } = httpReader;
		if (checkResourceChanges && !resourceValidators && response.status == 206) {
			httpReader.resourceValidators = getResourceValidators(response);
		}
	}

	function checkResourceValidators(httpReader, response) {
		const { checkResourceChanges, resourceValidators, size } = httpReader;
		if (checkResourceChanges) {
			const contentRangeSize = getContentRangeSize(response);
			if (contentRangeSize !== UNDEFINED_VALUE && size !== UNDEFINED_VALUE && contentRangeSize != size) {
				throw new Error(ERR_HTTP_RESOURCE_CHANGED);
			}
			if (resourceValidators) {
				const validators = getResourceValidators(response);
				const changed = Object.entries(resourceValidators).some(([name, value]) =>
					value !== UNDEFINED_VALUE && validators[name] !== UNDEFINED_VALUE && value != validators[name]);
				if (changed) {
					throw new Error(ERR_HTTP_RESOURCE_CHANGED);
				}
			}
		}
	}

	function getRangeHeaders(httpReader, index = 0, length = 1) {
		return Object.assign({}, getHeaders(httpReader), { [HTTP_HEADER_RANGE]: HTTP_RANGE_UNIT + "=" + (index < 0 ? index : index + "-" + (index + length - 1)) });
	}

	function getHeaders({ options }) {
		const { headers } = options;
		if (headers) {
			if (Symbol.iterator in headers) {
				return Object.fromEntries(headers);
			} else {
				return headers;
			}
		}
	}

	async function getFetchRequestData(httpReader) {
		await getRequestData(httpReader, sendFetchRequest);
	}

	async function getXMLHttpRequestData(httpReader) {
		await getRequestData(httpReader, sendXMLHttpRequest);
	}

	async function getRequestData(httpReader, sendRequest) {
		const response = await sendRequest(HTTP_METHOD_GET, httpReader, getHeaders(httpReader));
		httpReader.data = new Uint8Array(await response.arrayBuffer());
		httpReader.size = httpReader.data.length;
	}

	async function getContentLength(httpReader, sendRequest, getRequestData) {
		if (httpReader.preventHeadRequest) {
			await getRequestData(httpReader, httpReader.options);
		} else {
			const response = await sendRequest(HTTP_METHOD_HEAD, httpReader, getHeaders(httpReader));
			const contentLength = Number(response.headers.get(HTTP_HEADER_CONTENT_LENGTH));
			if (contentLength > 0 && Number.isSafeInteger(contentLength) && !response.headers.get(HTTP_HEADER_CONTENT_ENCODING)) {
				httpReader.size = contentLength;
			} else {
				await getRequestData(httpReader, httpReader.options);
			}
		}
	}

	async function sendFetchRequest(method, { fetch: fetchFunction = fetch, options, url }, headers) {
		const response = await fetchFunction(url, Object.assign({}, options, { method, headers }));
		if (response.status >= MIN_SUCCESS_HTTP_STATUS && response.status <= MAX_SUCCESS_HTTP_STATUS) {
			return response;
		} else {
			cancelResponse(response);
			throw response.status == 416 ? new Error(ERR_HTTP_RANGE) : new Error(ERR_HTTP_STATUS + (response.statusText || response.status));
		}
	}

	function sendXMLHttpRequest(method, { url }, headers) {
		return new Promise((resolve, reject) => {
			const request = new XMLHttpRequest();
			request.addEventListener("load", () => {
				if (request.status >= MIN_SUCCESS_HTTP_STATUS && request.status <= MAX_SUCCESS_HTTP_STATUS) {
					const headers = [];
					request.getAllResponseHeaders().trim().split(/[\r\n]+/).forEach(header => {
						const [name, ...values] = header.split(":");
						headers.push([name.trim().replace(/^[a-z]|-[a-z]/g, value => value.toUpperCase()), values.join(":").trim()]);
					});
					resolve({
						status: request.status,
						arrayBuffer: () => request.response,
						headers: new Map(headers)
					});
				} else {
					reject(request.status == 416 ? new Error(ERR_HTTP_RANGE) : new Error(ERR_HTTP_STATUS + (request.statusText || request.status)));
				}
			}, false);
			request.addEventListener("error", event => reject(event.detail ? event.detail.error : new Error("Network error")), false);
			request.open(method, url);
			if (headers) {
				for (const entry of Object.entries(headers)) {
					request.setRequestHeader(entry[0], entry[1]);
				}
			}
			request.responseType = "arraybuffer";
			request.send();
		});
	}

	class HttpReader extends Reader {

		constructor(url, options = {}) {
			super();
			Object.assign(this, {
				url,
				reader: options.useXHR && !options.fetch ? new XHRReader(url, options) : new FetchReader(url, options)
			});
		}

		set size(value) {
			// ignored
		}

		get size() {
			return this.reader.size;
		}

		async init() {
			await this.reader.init();
			super.init();
		}

		createReadable(options) {
			return this.reader.createReadable(options);
		}

		readUint8Array(index, length) {
			return this.reader.readUint8Array(index, length);
		}
	}

	class HttpRangeReader extends HttpReader {

		constructor(url, options = {}) {
			super(url, Object.assign({}, options, { useRangeHeader: true }));
		}
	}


	class Uint8ArrayReader extends Reader {

		constructor(array) {
			super();
			array = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
			Object.assign(this, {
				array,
				size: array.length
			});
		}

		readUint8Array(index, length) {
			return this.array.slice(index, index + length);
		}
	}

	class Uint8ArrayWriter extends Writer {

		constructor(defaultBufferSize) {
			super();
			this.defaultBufferSize = defaultBufferSize || DEFAULT_BUFFER_SIZE;
		}

		init(initSize = 0) {
			Object.assign(this, {
				offset: 0,
				array: new Uint8Array(initSize > 0 ? initSize : this.defaultBufferSize)
			});
			super.init();
		}

		writeUint8Array(array) {
			const writer = this;
			const requiredLength = writer.offset + array.length;
			if (requiredLength > writer.array.length) {
				let newLength = writer.array.length ? writer.array.length * 2 : writer.defaultBufferSize;
				while (newLength < requiredLength) {
					newLength *= 2;
				}
				const previousArray = writer.array;
				writer.array = new Uint8Array(newLength);
				writer.array.set(previousArray);
			}
			writer.array.set(array, writer.offset);
			writer.offset += array.length;
		}

		getData() {
			if (this.offset === this.array.length) {
				return this.array;
			} else {
				return this.array.slice(0, this.offset);
			}
		}
	}

	class SplitDataReader extends Reader {

		constructor(readers) {
			super();
			this.readers = readers;
		}

		async init(_initSize, signal) {
			const reader = this;
			const abortController = new AbortController();
			const stopListening = listenAbort(signal, reason => abortController.abort(reason));
			let readers;
			try {
				readers = await Promise.all(reader.readers.map(diskReader => initSeekableReader(diskReader, abortController.signal)));
			} catch (error) {
				abortController.abort(error);
				throw error;
			} finally {
				stopListening();
			}
			let size = 0;
			const diskOffsets = readers.map(diskReader => {
				const diskOffset = size;
				size += diskReader.size;
				return diskOffset;
			});
			Object.assign(reader, { readers, diskOffsets, size, lastDiskNumber: 0 });
			super.init();
		}

		async cancelUnreadDisks() {
			if (!this.initialized) {
				await Promise.all(this.readers.map(diskReader => cancelUnreadStream(new GenericReader(diskReader))));
			}
		}

		getDiskOffset(diskNumber) {
			const { diskOffsets, size } = this;
			const diskOffset = diskOffsets[diskNumber];
			return diskOffset === UNDEFINED_VALUE ? size : diskOffset;
		}

		async readUint8Array(offset, length) {
			const reader = this;
			const { readers, diskOffsets, size } = reader;
			const endOffset = Math.min(offset + length, size);
			const chunks = [];
			let dataLength = 0;
			if (offset < size) {
				let diskNumber = findDiskNumber(diskOffsets, offset);
				do {
					const diskOffset = diskOffsets[diskNumber];
					const diskEndOffset = diskNumber + 1 < readers.length ? diskOffsets[diskNumber + 1] : size;
					const diskReader = readers[diskNumber];
					const chunkOffset = offset + dataLength;
					const chunkLength = Math.min(endOffset, diskEndOffset) - chunkOffset;
					const chunk = await readUint8Array(diskReader, chunkOffset - diskOffset, chunkLength);
					if (chunk.length < chunkLength || diskReader.size != diskEndOffset - diskOffset) {
						throw new Error(ERR_INCOMPLETE_DISK);
					}
					reader.lastDiskNumber = Math.max(diskNumber, reader.lastDiskNumber);
					chunks.push(chunk);
					dataLength += chunkLength;
					diskNumber++;
				} while (offset + dataLength < endOffset);
			}
			return chunks.length == 1 ? chunks[0] : concatChunks(chunks, dataLength);
		}
	}

	function findDiskNumber(diskOffsets, offset) {
		let first = 0;
		let last = diskOffsets.length - 1;
		while (first < last) {
			const middle = Math.ceil((first + last) / 2);
			if (diskOffsets[middle] <= offset) {
				first = middle;
			} else {
				last = middle - 1;
			}
		}
		return first;
	}

	class SplitDataWriter extends Stream {

		constructor(writerGenerator, maxSize = 4294967295) {
			super();
			const writer = this;
			Object.assign(writer, {
				diskNumber: 0,
				diskOffset: 0,
				size: 0,
				maxSize,
				availableSize: maxSize
			});
			let diskSourceWriter, diskWritable, diskWriter;
			const writable = new WritableStream({
				async write(chunk) {
					if (chunk === DISK_BOUNDARY) {
						if (diskWriter) {
							await endDisk();
						}
						return;
					}
					const { availableSize } = writer;
					if (!diskWriter) {
						const { value, done } = await writerGenerator.next();
						if (done && !value) {
							throw new Error(ERR_ITERATOR_COMPLETED_TOO_SOON);
						} else {
							diskSourceWriter = new GenericWriter(value);
							diskSourceWriter.size = 0;
							if (diskSourceWriter.maxSize) {
								writer.maxSize = diskSourceWriter.maxSize;
							}
							writer.availableSize = writer.maxSize;
							await initStream(diskSourceWriter);
							diskWritable = diskSourceWriter.writable;
							diskWriter = diskWritable.getWriter();
						}
						await this.write(chunk);
					} else if (chunk.length >= availableSize) {
						await writeChunk(chunk.subarray(0, availableSize));
						await endDisk();
						if (chunk.length > availableSize) {
							await this.write(chunk.subarray(availableSize));
						}
					} else {
						await writeChunk(chunk);
					}
				},
				async close() {
					if (diskWriter) {
						await diskWriter.ready;
						await closeDiskWriter();
					}
				},
				async abort(reason) {
					if (diskWriter) {
						await diskWriter.abort(reason);
					}
				}
			});
			Object.defineProperty(writer, PROPERTY_NAME_WRITABLE, {
				get() {
					return writable;
				}
			});

			async function writeChunk(chunk) {
				const chunkLength = chunk.length;
				if (chunkLength) {
					await diskWriter.ready;
					await diskWriter.write(chunk);
					diskSourceWriter.size += chunkLength;
					writer.availableSize -= chunkLength;
				}
			}

			async function endDisk() {
				await closeDiskWriter();
				writer.diskOffset += diskSourceWriter.size;
				writer.diskNumber++;
				diskWriter = null;
				writer.availableSize = writer.maxSize;
			}

			async function closeDiskWriter() {
				await diskWriter.close();
			}
		}

		async closeDisk() {
			const streamWriter = this.writable.getWriter();
			try {
				await streamWriter.ready;
				await streamWriter.write(DISK_BOUNDARY);
			} finally {
				streamWriter.releaseLock();
			}
		}
	}

	class GenericReader {

		constructor(reader) {
			if (Array.isArray(reader)) {
				reader = new SplitDataReader(reader);
			}
			if (reader instanceof ReadableStream || typeof reader.getReader == FUNCTION_TYPE) {
				reader = {
					readable: toCompatibleReadable(reader)
				};
			}
			return reader;
		}
	}

	class GenericWriter {

		constructor(writer) {
			if (writer.writable === UNDEFINED_VALUE && typeof writer.next == FUNCTION_TYPE) {
				writer = new SplitDataWriter(writer);
			}
			if (writer instanceof WritableStream || typeof writer.getWriter == FUNCTION_TYPE) {
				writer = {
					writable: toCompatibleWritable(writer)
				};
			}
			try {
				writer.size = writer.size === UNDEFINED_VALUE ? 0 : writer.size;
			} catch {
				throw new Error(ERR_WRITER_SIZE_NOT_WRITABLE);
			}
			return writer;
		}
	}

	function ownsWritable(writer) {
		return Boolean(writer && writer.getData);
	}

	async function abortWriter(writer, reason, preventClose, writtenSize = 0) {
		if (writer && (ownsWritable(writer) ? writtenSize > 0 : !preventClose)) {
			try {
				const writable = writer.writable || writer;
				if (!writable.locked) {
					await writable.abort(reason);
				}
			} catch {
				return;
			}
		}
	}

	function isHttpFamily(url) {
		const { baseURI } = getConfiguration();
		const { protocol } = new URL(url, baseURI);
		return protocol == "http:" || protocol == "https:";
	}

	async function initStream(stream, initSize, signal) {
		if (stream.init && !stream.initialized) {
			await stream.init(initSize, signal);
		} else {
			return Promise.resolve();
		}
	}

	async function cancelUnreadStream(reader) {
		if (reader instanceof SplitDataReader) {
			await reader.cancelUnreadDisks();
		} else if (!reader.readUint8Array && reader.readable && !reader.readable.locked) {
			await reader.readable.cancel();
		}
	}

	async function initSeekableReader(diskReader, signal) {
		diskReader = new GenericReader(diskReader);
		await initStream(diskReader, UNDEFINED_VALUE, signal);
		if (diskReader.size === UNDEFINED_VALUE || !diskReader.readUint8Array) {
			diskReader = new BlobReader(await streamToBlob(toAbortableReadable(toCompatibleReadable(diskReader.readable), signal)));
			await initStream(diskReader);
		}
		return diskReader;
	}

	function readUint8Array(reader, offset, size) {
		return reader.readUint8Array(offset, size);
	}

	function createReadable(reader, options) {
		if (reader.createReadable) {
			return reader.createReadable(options);
		} else if (reader.readUint8Array) {
			return Reader.prototype.createReadable.call(reader, options);
		} else {
			return reader.readable;
		}
	}

	/*
	 Copyright (c) 2026 Gildas Lormeau. All rights reserved.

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


	function addWarning(warnings, reason, filename) {
		if (!warnings.some(warning => warning.reason == reason)) {
			const warning = { reason };
			if (filename !== UNDEFINED_VALUE) {
				warning.filename = filename;
			}
			warnings.push(warning);
		}
	}

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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


	const PROPERTY_NAME_FILENAME = "filename";
	const PROPERTY_NAME_RAW_FILENAME = "rawFilename";
	const PROPERTY_NAME_COMMENT = "comment";
	const PROPERTY_NAME_RAW_COMMENT = "rawComment";
	const PROPERTY_NAME_UNCOMPRESSED_SIZE = "uncompressedSize";
	const PROPERTY_NAME_COMPRESSED_SIZE = "compressedSize";
	const PROPERTY_NAME_OFFSET = "offset";
	const PROPERTY_NAME_DISK_NUMBER_START = "diskNumberStart";
	const PROPERTY_NAME_LAST_MODIFICATION_DATE = "lastModDate";
	const PROPERTY_NAME_RAW_LAST_MODIFICATION_DATE = "rawLastModDate";
	const PROPERTY_NAME_LAST_ACCESS_DATE = "lastAccessDate";
	const PROPERTY_NAME_RAW_LAST_ACCESS_DATE = "rawLastAccessDate";
	const PROPERTY_NAME_CREATION_DATE = "creationDate";
	const PROPERTY_NAME_RAW_CREATION_DATE = "rawCreationDate";
	const PROPERTY_NAME_INTERNAL_FILE_ATTRIBUTES = "internalFileAttributes";
	const PROPERTY_NAME_EXTERNAL_FILE_ATTRIBUTES = "externalFileAttributes";
	const PROPERTY_NAME_MSDOS_ATTRIBUTES_RAW = "msdosAttributesRaw";
	const PROPERTY_NAME_MSDOS_ATTRIBUTES = "msdosAttributes";
	const PROPERTY_NAME_MS_DOS_COMPATIBLE = "msDosCompatible";
	const PROPERTY_NAME_ZIP64 = "zip64";
	const PROPERTY_NAME_ENCRYPTED = "encrypted";
	const PROPERTY_NAME_VERSION = "version";
	const PROPERTY_NAME_VERSION_MADE_BY = "versionMadeBy";
	const PROPERTY_NAME_ZIPCRYPTO = "zipCrypto";
	const PROPERTY_NAME_DIRECTORY = "directory";
	const PROPERTY_NAME_EXECUTABLE = "executable";
	const PROPERTY_NAME_COMPRESSION_METHOD = "compressionMethod";
	const PROPERTY_NAME_SIGNATURE = "signature";
	const PROPERTY_NAME_EXTRA_FIELD = "extraField";
	const PROPERTY_NAME_UID = "uid";
	const PROPERTY_NAME_GID = "gid";
	const PROPERTY_NAME_UNIX_MODE = "unixMode";
	const PROPERTY_NAME_SETUID = "setuid";
	const PROPERTY_NAME_SETGID = "setgid";
	const PROPERTY_NAME_STICKY = "sticky";

	const originalFilenames = new WeakMap();

	class Entry {

		constructor(data) {
			this.filename = data.filename;
			this.rawFilename = data.rawFilename;
			this.uncompressedSize = data.uncompressedSize;
			this.compressedSize = data.compressedSize;
			this.lastModDate = data.lastModDate;
			this.rawLastModDate = data.rawLastModDate;
			this.comment = data.comment;
			this.rawComment = data.rawComment;
			this.lastAccessDate = data.lastAccessDate;
			this.rawLastAccessDate = data.rawLastAccessDate;
			this.creationDate = data.creationDate;
			this.rawCreationDate = data.rawCreationDate;
			this.offset = data.offset;
			this.diskNumberStart = data.diskNumberStart;
			this.internalFileAttributes = data.internalFileAttributes;
			this.externalFileAttributes = data.externalFileAttributes;
			this.msdosAttributesRaw = data.msdosAttributesRaw;
			this.msdosAttributes = data.msdosAttributes;
			this.msDosCompatible = data.msDosCompatible;
			this.zip64 = data.zip64;
			this.encrypted = data.encrypted;
			this.version = data.version;
			this.versionMadeBy = data.versionMadeBy;
			this.zipCrypto = data.zipCrypto;
			this.directory = data.directory;
			this.executable = data.executable;
			this.symlink = data.symlink;
			this.compressionMethod = data.compressionMethod;
			this.signature = data.signature;
			this.crc32 = data.crc32;
			this.extraField = data.extraField;
			this.extraFieldUnix = data.extraFieldUnix;
			this.extraFieldInfoZip = data.extraFieldInfoZip;
			this.extraFieldUnixType1 = data.extraFieldUnixType1;
			this.extraFieldPkwareUnix = data.extraFieldPkwareUnix;
			this.uid = data.uid;
			this.gid = data.gid;
			this.unixMode = data.unixMode;
			this.unixExternalUpper = data.unixExternalUpper;
			this.setuid = data.setuid;
			this.setgid = data.setgid;
			this.sticky = data.sticky;
			this.bitFlag = data.bitFlag;
			this.rawBitFlag = data.rawBitFlag;
			this.filenameLength = data.filenameLength;
			this.extraFieldLength = data.extraFieldLength;
			this.filenameUTF8 = data.filenameUTF8;
			this.commentUTF8 = data.commentUTF8;
			this.rawExtraField = data.rawExtraField;
			this.extraFieldZip64 = data.extraFieldZip64;
			this.extraFieldUnicodePath = data.extraFieldUnicodePath;
			this.extraFieldUnicodeComment = data.extraFieldUnicodeComment;
			this.extraFieldAES = data.extraFieldAES;
			this.extraFieldNTFS = data.extraFieldNTFS;
			this.extraFieldExtendedTimestamp = data.extraFieldExtendedTimestamp;
			this.extraFieldUSDZ = data.extraFieldUSDZ;
		}

	}

	const INTERPRETED_EXTRA_FIELD_TYPES = new Set([
		EXTRAFIELD_TYPE_ZIP64,
		EXTRAFIELD_TYPE_AES,
		EXTRAFIELD_TYPE_NTFS,
		EXTRAFIELD_TYPE_EXTENDED_TIMESTAMP,
		EXTRAFIELD_TYPE_UNICODE_PATH,
		EXTRAFIELD_TYPE_UNICODE_COMMENT,
		EXTRAFIELD_TYPE_USDZ,
		EXTRAFIELD_TYPE_INFOZIP,
		EXTRAFIELD_TYPE_UNIX,
		EXTRAFIELD_TYPE_UNIX_TYPE1,
		EXTRAFIELD_TYPE_PKWARE_UNIX
	]);

	function getUserExtraField(extraField) {
		if (extraField) {
			const userExtraField = new Map();
			extraField.forEach((field, type) => {
				if (!INTERPRETED_EXTRA_FIELD_TYPES.has(type)) {
					userExtraField.set(type, field.data);
				}
			});
			if (userExtraField.size) {
				return userExtraField;
			}
		}
	}

	function getEncryptionOverhead(encrypted, zipCrypto, encryptionStrength) {
		return encrypted ? (zipCrypto ? 12 : 16 + encryptionStrength * 4) : 0;
	}

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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


	const ERR_BAD_FORMAT = "File format is not recognized";
	const ERR_EOCDR_NOT_FOUND = "End of central directory not found";
	const ERR_EOCDR_LOCATOR_ZIP64_NOT_FOUND = "End of Zip64 central directory locator not found";
	const ERR_CENTRAL_DIRECTORY_NOT_FOUND = "Central directory header not found";
	const ERR_ENCRYPTED = "File contains encrypted entry";
	const ERR_SPLIT_ZIP_FILE = "Split zip file";
	const ERR_ENTRY_DATA_OUT_OF_BOUNDS = "Entry data out of bounds";
	const ERR_AMBIGUOUS_ARCHIVE = "Ambiguous archive";
	const ERR_ENCRYPTED_CENTRAL_DIRECTORY = "Encrypted central directory is not supported";
	const ERR_UNSAFE_FILENAME = "Unsafe filename";
	const ERR_INVALID_STRICTNESS = "Invalid strictness (must be 'strict', 'balanced' or 'tolerant')";
	const ERR_INVALID_FILENAME_VALIDATION = "Invalid filenameValidation (must be 'strict', 'balanced' or 'tolerant')";
	const ERR_INVALID_MAX_APPENDED_DATA_SIZE = "Invalid maxAppendedDataSize (must be a number greater than or equal to 0)";
	const ERR_UNSUPPORTED_UINT64 = "64-bit value exceeds Number.MAX_SAFE_INTEGER";
	const WARNING_UNSORTED_CENTRAL_DIRECTORY = "unsorted central directory";
	const WARNING_UNKNOWN_VERSION = "unknown version needed to extract";
	const WARNING_COMPRESSED_PATCHED_DATA = "compressed patched data";
	const WARNING_MALFORMED_EXTRA_FIELD = "malformed extra field";
	const WARNING_UNKNOWN_ZIP64_EXTENSIBLE_DATA = "unknown zip64 extensible data";
	const WARNING_WRAPPED_ENTRIES_COUNT = "wrapped entries count";
	const WARNING_APPENDED_DATA = "appended data";
	const WARNING_PREPENDED_DATA = "prepended data";
	const WARNING_PREPENDED_CENTRAL_DIRECTORY = "prepended central directory";
	const WARNING_TRAILING_CENTRAL_DIRECTORY_DATA = "trailing central directory data";
	const WARNING_MISMATCHED_CENTRAL_DIRECTORY_OFFSET = "mismatched central directory offset";
	const WARNING_MISSING_ZIP64_EXTRA_FIELD = "missing zip64 extra field";
	const WARNING_DUPLICATE_FILENAME = "duplicate filename";
	const WARNING_TRUNCATED_COMMENT = "truncated comment";
	const WARNING_DIRECTORY_WITH_DATA = "directory with data";
	const WARNING_MISMATCHED_UNICODE_PATH = "mismatched unicode path";
	const WARNING_MISMATCHED_DISK_NUMBERS = "mismatched disk numbers";
	const WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY = "mismatched zip64 end of central directory record";
	const WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY = "multiple end of central directory records";
	const WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME = "mismatched local file header (filename)";
	const WARNING_MISMATCHED_LOCAL_FILE_HEADER_BIT_FLAG = "mismatched local file header (general purpose bit flag)";
	const WARNING_MISMATCHED_LOCAL_FILE_HEADER_COMPRESSION_METHOD = "mismatched local file header (compression method)";
	const WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES = "mismatched local file header (crc32 or sizes)";
	const WARNING_MISSING_ENCRYPTION_HEADER = "missing encryption header";
	const MAX_KNOWN_VERSION = 63;
	const CHARSET_UTF8 = "utf-8";
	const PROPERTY_NAME_UTF8_SUFFIX = "UTF8";
	const CHARSET_CP437 = "cp437";
	const BITFLAG_AMBIGUITY_MASK = BITFLAG_ENCRYPTED | BITFLAG_DATA_DESCRIPTOR | BITFLAG_STRONG_ENCRYPTION | BITFLAG_LANG_ENCODING_FLAG;
	const VENDOR_VERSION_AE_1$1 = 1;
	const CRC32_AND_SIZES_PROPERTIES = ["crc32", "compressedSize", "uncompressedSize"];
	const ZIP64_PROPERTIES = [
		[PROPERTY_NAME_UNCOMPRESSED_SIZE, MAX_32_BITS],
		[PROPERTY_NAME_COMPRESSED_SIZE, MAX_32_BITS],
		[PROPERTY_NAME_OFFSET, MAX_32_BITS],
		[PROPERTY_NAME_DISK_NUMBER_START, MAX_16_BITS]
	];
	const ZIP64_EXTRACTION = {
		[MAX_16_BITS]: {
			getValue: getUint32$1,
			bytes: 4
		},
		[MAX_32_BITS]: {
			getValue: getBigUint64,
			bytes: 8
		}
	};
	const MAX_SAFE_UINT64 = BigInt(Number.MAX_SAFE_INTEGER);
	const UNSET_NTFS_TIMES = [BigInt(0), BigInt("0x8000000000000000")];
	const MAX_END_OF_CENTRAL_DIR_PROBES = 64;
	const MAX_PRECEDING_RECORDS_SCANS = 16;
	const MAX_DEFLATE_EXPANSION_RATIO = 1032;
	const MAX_LOCAL_EXTRA_FIELD_DELTA = 64;
	const CENTRAL_DIRECTORY_UNREACHABLE = 0;
	const CENTRAL_DIRECTORY_PLAUSIBLE = 1;
	const CENTRAL_DIRECTORY_REACHABLE = 2;
	const CENTRAL_DIRECTORY_UNDECIDED = 3;

	class ZipReader {

		constructor(reader, options = {}) {
			Object.assign(this, {
				reader: new GenericReader(reader),
				options: options || {},
				readRanges: createReadRanges(),
				defaultReadRanges: createReadRanges(),
				entriesMissingZip64ExtraField: new WeakSet()
			});
		}

		async* getEntriesGenerator(options = {}) {
			const signal = checkSignalOption(getOptionValue$1(this, options, OPTION_SIGNAL));
			throwIfAborted(signal);
			const entries = readEntries(this, options, signal);
			for (; ;) {
				const { value, done } = await rejectOnAbort(entries.next(), signal);
				if (done) {
					return value;
				}
				yield value;
			}
		}

		async getEntries(options = {}) {
			const entries = [];
			for await (const entry of this.getEntriesGenerator(options)) {
				entries.push(entry);
			}
			return entries;
		}

		async close() {
			await cancelUnreadStream(this.reader);
		}

		[SYMBOL_ASYNC_DISPOSE]() {
			return this.close();
		}
	}

	async function* readEntries(zipReader, options, signal) {
		let { reader } = zipReader;
		await initStream(reader, UNDEFINED_VALUE, signal);
		throwIfAborted(signal);
		if (reader.size === UNDEFINED_VALUE || !reader.readUint8Array) {
			const readable = signal ? toCompatibleReadable(reader.readable).pipeThrough(new TransformStream(), { signal }) : reader.readable;
			reader = new BlobReader(await streamToBlob(readable));
			await initStream(reader);
			throwIfAborted(signal);
		}
		if (reader.size < END_OF_CENTRAL_DIR_LENGTH) {
			throw new Error(ERR_BAD_FORMAT);
		}
		const warnings = zipReader.warnings = [];
		const strictness = getStrictness(options, zipReader.options);
		const checkAmbiguity = strictness == STRICTNESS_STRICT;
		const rejectAmbiguousEndOfDirectory = strictness != STRICTNESS_TOLERANT;
		const maxAppendedDataSize = getMaxAppendedDataSize(getOptionValue$1(zipReader, options, OPTION_MAX_APPENDED_DATA_SIZE), strictness);
		const filenameValidation = getFilenameValidation(getOptionValue$1(zipReader, options, OPTION_FILENAME_VALIDATION), strictness);
		const normalizeFilename = getOptionValue$1(zipReader, options, OPTION_NORMALIZE_FILENAME);
		const { endOfDirectoryInfo, endOfDirectoryReachingEndCount, lastSignatureOffset } = await findEndOfCentralDirectory(reader, rejectAmbiguousEndOfDirectory, maxAppendedDataSize);
		throwIfAborted(signal);
		if (!endOfDirectoryInfo) {
			if (await startsWithSplitZipSignature$1(reader)) {
				throw new Error(ERR_SPLIT_ZIP_FILE);
			} else {
				throw new Error(ERR_EOCDR_NOT_FOUND);
			}
		}
		if (rejectAmbiguousEndOfDirectory && endOfDirectoryReachingEndCount > 1) {
			throwAmbiguousArchive(WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY);
		}
		const endOfDirectoryView = getDataView(endOfDirectoryInfo);
		let directoryDataLength = getUint32$1(endOfDirectoryView, 12);
		const storedDirectoryDataOffset = getUint32$1(endOfDirectoryView, 16);
		let directoryDataOffset = storedDirectoryDataOffset;
		const commentOffset = endOfDirectoryInfo.offset;
		const commentLength = getUint16$1(endOfDirectoryView, 20);
		const appendedDataOffset = commentOffset + END_OF_CENTRAL_DIR_LENGTH + commentLength;
		const appendedDataLength = reader.size - appendedDataOffset;
		if (appendedDataLength > maxAppendedDataSize) {
			throwAmbiguousArchive(WARNING_APPENDED_DATA);
		}
		if (appendedDataLength > 0) {
			addWarning(warnings, WARNING_APPENDED_DATA);
		}
		if (appendedDataLength < 0) {
			reportAmbiguity(checkAmbiguity, warnings, WARNING_TRUNCATED_COMMENT);
		}
		if (lastSignatureOffset > endOfDirectoryInfo.offset && lastSignatureOffset + END_OF_CENTRAL_DIR_LENGTH <= appendedDataOffset) {
			reportAmbiguity(checkAmbiguity, warnings, WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY);
		}
		let lastDiskNumber = getUint16$1(endOfDirectoryView, 4);
		const expectedLastDiskNumber = reader.lastDiskNumber || 0;
		let diskNumber = getUint16$1(endOfDirectoryView, 6);
		const diskFilesLength = getUint16$1(endOfDirectoryView, 8);
		let filesLength = getUint16$1(endOfDirectoryView, 10);
		let prependedDataLength = 0;
		let prependedCentralDirectory;
		let startOffset;
		let zip64EndOfDirectory;
		let zip64EndOfDirectoryVersion2;
		let zip64EndOfDirectoryLength = ZIP64_END_OF_CENTRAL_DIR_LENGTH;
		const zip64Arrays = [];
		let zip64OffsetDelta;
		let mismatchedDisks;
		let mismatchedDiskFilesLength;
		let directoryEncryptionInfo;
		const requiresZip64 = directoryDataOffset == MAX_32_BITS || directoryDataLength == MAX_32_BITS || filesLength == MAX_16_BITS || diskNumber == MAX_16_BITS;
		if (directoryDataOffset != MAX_32_BITS && diskNumber != MAX_16_BITS) {
			directoryDataOffset += getDiskOffset$1(reader, diskNumber);
		}
		if (requiresZip64 || await hasRedundantZip64EndOfDirectory(reader, endOfDirectoryInfo.offset, directoryDataOffset + directoryDataLength)) {
			const endOfDirectoryLocatorArray = endOfDirectoryInfo.offset >= ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH ?
				await readUint8Array(reader, endOfDirectoryInfo.offset - ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH, ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH) :
				EMPTY_UINT8_ARRAY;
			const endOfDirectoryLocatorView = getDataView(endOfDirectoryLocatorArray);
			if (endOfDirectoryLocatorArray.length == ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH &&
				getUint32$1(endOfDirectoryLocatorView, 0) == ZIP64_END_OF_CENTRAL_DIR_LOCATOR_SIGNATURE) {
				directoryDataOffset = getDiskOffset$1(reader, getUint32$1(endOfDirectoryLocatorView, 4)) + getBigUint64(endOfDirectoryLocatorView, 8);
				let endOfDirectoryArray = await readUint8Array(reader, directoryDataOffset, ZIP64_END_OF_CENTRAL_DIR_LENGTH);
				let endOfDirectoryView = getDataView(endOfDirectoryArray);
				if (endOfDirectoryArray.length < ZIP64_END_OF_CENTRAL_DIR_LENGTH || getUint32$1(endOfDirectoryView, 0) != ZIP64_END_OF_CENTRAL_DIR_SIGNATURE) {
					const locatorOffset = endOfDirectoryInfo.offset - ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH;
					let expectedDirectoryDataOffset = await findZip64EndOfDirectoryOffset(reader, locatorOffset);
					if (expectedDirectoryDataOffset === UNDEFINED_VALUE) {
						expectedDirectoryDataOffset = locatorOffset - ZIP64_END_OF_CENTRAL_DIR_LENGTH;
					}
					if (await startsWithSignature(reader, expectedDirectoryDataOffset, ZIP64_END_OF_CENTRAL_DIR_SIGNATURE) &&
						directoryDataOffset != expectedDirectoryDataOffset) {
						const originalDirectoryDataOffset = directoryDataOffset;
						directoryDataOffset = expectedDirectoryDataOffset;
						zip64OffsetDelta = directoryDataOffset - originalDirectoryDataOffset;
						if (requiresZip64 && zip64OffsetDelta > 0) {
							prependedDataLength = zip64OffsetDelta;
						}
						endOfDirectoryArray = await readUint8Array(reader, directoryDataOffset, ZIP64_END_OF_CENTRAL_DIR_LENGTH);
						endOfDirectoryView = getDataView(endOfDirectoryArray);
					}
				}
				if (endOfDirectoryArray.length < ZIP64_END_OF_CENTRAL_DIR_LENGTH || getUint32$1(endOfDirectoryView, 0) != ZIP64_END_OF_CENTRAL_DIR_SIGNATURE) {
					throw new Error(ERR_EOCDR_LOCATOR_ZIP64_NOT_FOUND);
				}
				zip64EndOfDirectory = true;
				zip64Arrays.push(endOfDirectoryArray);
				if (directoryDataOffset + 12 + getBigUint64(endOfDirectoryView, 4) != endOfDirectoryInfo.offset - ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH) {
					reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY);
				}
				zip64EndOfDirectoryVersion2 = getBigUint64(endOfDirectoryView, 4) > ZIP64_END_OF_CENTRAL_DIR_LENGTH - 12;
				if (zip64EndOfDirectoryVersion2) {
					const extensibleDataLength = Math.min(
						getBigUint64(endOfDirectoryView, 4) - (ZIP64_END_OF_CENTRAL_DIR_LENGTH - 12),
						reader.size - directoryDataOffset - ZIP64_END_OF_CENTRAL_DIR_LENGTH);
					if (extensibleDataLength > 0) {
						zip64EndOfDirectoryLength += extensibleDataLength;
						const rawExtensibleData = await readUint8Array(reader, directoryDataOffset + ZIP64_END_OF_CENTRAL_DIR_LENGTH, extensibleDataLength);
						directoryEncryptionInfo = getDirectoryEncryptionInfo(rawExtensibleData);
						zip64Arrays.push(rawExtensibleData);
					}
				}
				if (lastDiskNumber == MAX_16_BITS) {
					lastDiskNumber = getUint32$1(endOfDirectoryView, 16);
				} else if (lastDiskNumber != getUint32$1(endOfDirectoryView, 16)) {
					reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY);
				}
				if (diskNumber == MAX_16_BITS) {
					diskNumber = getUint32$1(endOfDirectoryView, 20);
				} else if (diskNumber != getUint32$1(endOfDirectoryView, 20)) {
					reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY);
				}
				if (filesLength == MAX_16_BITS) {
					filesLength = getBigUint64(endOfDirectoryView, 32);
				} else if (filesLength != getBigUint64(endOfDirectoryView, 32)) {
					reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY);
				}
				if (directoryDataLength == MAX_32_BITS) {
					directoryDataLength = getBigUint64(endOfDirectoryView, 40);
				} else if (directoryDataLength != getBigUint64(endOfDirectoryView, 40)) {
					reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY);
				}
				zip64Arrays.push(endOfDirectoryLocatorArray);
				const disksLength = getUint32$1(endOfDirectoryLocatorView, 16);
				mismatchedDisks = getUint32$1(endOfDirectoryLocatorView, 4) || disksLength > 1 || (!disksLength && !requiresZip64);
				mismatchedDiskFilesLength = getBigUint64(endOfDirectoryView, 24) != getBigUint64(endOfDirectoryView, 32);
				const zip64DirectoryDataOffset = getBigUint64(endOfDirectoryView, 48);
				if (storedDirectoryDataOffset != MAX_32_BITS && storedDirectoryDataOffset != zip64DirectoryDataOffset) {
					reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY);
				}
				directoryDataOffset = getDiskOffset$1(reader, diskNumber) + prependedDataLength +
					(requiresZip64 ? zip64DirectoryDataOffset : storedDirectoryDataOffset);
			} else if (directoryDataOffset == MAX_32_BITS || directoryDataLength == MAX_32_BITS || diskNumber == MAX_16_BITS) {
				throw new Error(ERR_EOCDR_LOCATOR_ZIP64_NOT_FOUND);
			}
		}
		if (diskFilesLength != filesLength && diskFilesLength != getUint16$1(endOfDirectoryView, 10)) {
			mismatchedDiskFilesLength = true;
		}
		let declaredDirectoryDataLength = directoryDataLength;
		const centralDirectoryEndOffset = endOfDirectoryInfo.offset -
			(zip64EndOfDirectory ? zip64EndOfDirectoryLength + ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH : 0);
		if (lastDiskNumber && lastDiskNumber != expectedLastDiskNumber) {
			throw new Error(ERR_SPLIT_ZIP_FILE);
		}
		if (directoryDataOffset < 0) {
			throw new Error(ERR_BAD_FORMAT);
		}
		let offset = 0;
		let directoryArray = directoryDataOffset < reader.size ?
			await readUint8Array(reader, directoryDataOffset, directoryDataLength) :
			EMPTY_UINT8_ARRAY;
		throwIfAborted(signal);
		let directoryView = getDataView(directoryArray);
		if (directoryDataLength) {
			let expectedDirectoryDataOffset = centralDirectoryEndOffset - directoryDataLength;
			if (directoryDataOffset != expectedDirectoryDataOffset) {
				const storedPointsAtDirectory = directoryArray.length >= 4 && (
					getUint32$1(directoryView, offset) == CENTRAL_FILE_HEADER_SIGNATURE ||
					Boolean(directoryEncryptionInfo && directoryEncryptionInfo.compressedSize) ||
					detectEncryptedCentralDirectory(directoryView));
				if (!storedPointsAtDirectory && expectedDirectoryDataOffset < 0) {
					throw new Error(ERR_BAD_FORMAT);
				}
				let reconcile = !storedPointsAtDirectory;
				if (expectedDirectoryDataOffset >= 0 && expectedDirectoryDataOffset + 4 <= reader.size) {
					let expectedPointsAtDirectory = await pointsAtDirectory(reader, expectedDirectoryDataOffset);
					if (!expectedPointsAtDirectory) {
						const signatureRecordOffset = await findDigitalSignatureRecordOffset(reader, centralDirectoryEndOffset);
						const signedDirectoryDataOffset = signatureRecordOffset - directoryDataLength;
						if (signatureRecordOffset !== UNDEFINED_VALUE && signedDirectoryDataOffset >= 0 &&
							await pointsAtDirectory(reader, signedDirectoryDataOffset)) {
							expectedDirectoryDataOffset = signedDirectoryDataOffset;
							expectedPointsAtDirectory = true;
						}
					}
					if (storedPointsAtDirectory) {
						reconcile = expectedPointsAtDirectory;
					}
				}
				if (reconcile && expectedDirectoryDataOffset != directoryDataOffset) {
					const originalDirectoryDataOffset = directoryDataOffset;
					directoryDataOffset = expectedDirectoryDataOffset;
					directoryArray = await readUint8Array(reader, directoryDataOffset, directoryDataLength);
					directoryView = getDataView(directoryArray);
					const offsetDelta = directoryDataOffset - originalDirectoryDataOffset;
					const { localHeaderFound, shiftedLocalHeaderFound } =
						await probeLocalHeaders(reader, directoryArray, directoryView, offsetDelta);
					if (offsetDelta > 0 && !(localHeaderFound && !shiftedLocalHeaderFound)) {
						prependedDataLength += offsetDelta;
						prependedCentralDirectory = storedPointsAtDirectory;
					} else {
						reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_CENTRAL_DIRECTORY_OFFSET);
						if (offsetDelta < 0 && !localHeaderFound && shiftedLocalHeaderFound) {
							prependedDataLength += offsetDelta;
						}
					}
				}
			}
			if (directoryArray.length < 4) {
				throw new Error(ERR_BAD_FORMAT);
			}
		} else if (!filesLength && directoryDataOffset < centralDirectoryEndOffset) {
			const signatureOffset = centralDirectoryEndOffset - directoryDataOffset >= 6 ?
				await findDigitalSignatureRecordOffset(reader, centralDirectoryEndOffset) : UNDEFINED_VALUE;
			const emptyDirectoryOffset = signatureOffset >= directoryDataOffset ? signatureOffset : centralDirectoryEndOffset;
			prependedDataLength += emptyDirectoryOffset - directoryDataOffset;
			directoryDataOffset = emptyDirectoryOffset;
		}
		if (zip64OffsetDelta && zip64OffsetDelta != prependedDataLength) {
			reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY);
		}
		const expectedDirectoryDataLength = centralDirectoryEndOffset - directoryDataOffset;
		if (directoryDataLength != expectedDirectoryDataLength && expectedDirectoryDataLength >= 0) {
			directoryDataLength = expectedDirectoryDataLength;
			directoryArray = await readUint8Array(reader, directoryDataOffset, directoryDataLength);
			directoryView = getDataView(directoryArray);
		}
		if (directoryDataOffset < 0 || directoryDataOffset >= reader.size) {
			throw new Error(ERR_BAD_FORMAT);
		}
		if (!zip64EndOfDirectory && endsWithRecord(directoryArray, ZIP64_END_OF_CENTRAL_DIR_LOCATOR_SIGNATURE, ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH)) {
			reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY);
		}
		zipReader.directoryOffset = directoryDataOffset;
		zipReader.directoryLength = declaredDirectoryDataLength;
		const decryptCentralDirectory = getFunctionOptionValue$1(zipReader, options, OPTION_DECRYPT_CENTRAL_DIRECTORY);
		let decryptedDirectory, dataAfterEncryptedDirectory;
		if (decryptCentralDirectory && filesLength && directoryArray.length >= 4 &&
			getUint32$1(directoryView, 0) != CENTRAL_FILE_HEADER_SIGNATURE &&
			(zip64EndOfDirectoryVersion2 || detectEncryptedCentralDirectory(directoryView))) {
			const encryptedDirectoryDataLength = getEncryptedDirectoryDataLength(directoryEncryptionInfo, declaredDirectoryDataLength, directoryArray.length);
			dataAfterEncryptedDirectory = directoryArray.subarray(encryptedDirectoryDataLength);
			directoryArray = await decryptCentralDirectory(directoryArray.subarray(0, encryptedDirectoryDataLength), directoryEncryptionInfo);
			directoryView = getDataView(directoryArray);
			declaredDirectoryDataLength = directoryArray.length;
			decryptedDirectory = true;
		}
		if (directoryEncryptionInfo && !decryptedDirectory &&
			(directoryArray.length < 4 || getUint32$1(directoryView, 0) == CENTRAL_FILE_HEADER_SIGNATURE)) {
			addWarning(warnings, WARNING_UNKNOWN_ZIP64_EXTENSIBLE_DATA);
		}
		startOffset = directoryDataOffset;
		const filenameEncoding = getOptionValue$1(zipReader, options, OPTION_FILENAME_ENCODING);
		const commentEncoding = getOptionValue$1(zipReader, options, OPTION_COMMENT_ENCODING);
		const filenames = new Set();
		const directoryEntries = [];
		const checkDirectories = checkAmbiguity &&
			getCheckLocalDirectory(getOptionValue$1(zipReader, options, OPTION_CHECK_LOCAL_DIRECTORY), strictness);
		let duplicateFilename;
		let previousEntryPosition = -Infinity;
		const recoverWrappedFilesLength = !checkAmbiguity && !(zip64EndOfDirectory && requiresZip64);
		if (!filesLength && recoverWrappedFilesLength) {
			filesLength = getWrappedFilesLength(directoryView, directoryArray, offset);
			if (filesLength) {
				addWarning(warnings, WARNING_WRAPPED_ENTRIES_COUNT);
			}
		}
		const entryOptions = Object.assign({}, zipReader.options, options, { [OPTION_STRICTNESS]: strictness });
		delete entryOptions[OPTION_CHECK_AMBIGUITY];
		delete entryOptions.onprogress;
		entryOptions[OPTION_SIGNAL] = zipReader.options[OPTION_SIGNAL];
		throwIfAborted(signal);
		for (let indexFile = 0; indexFile < filesLength; indexFile++) {
			const fileEntry = new ZipEntry$1(reader, entryOptions);
			if (offset + CENTRAL_FILE_HEADER_LENGTH > directoryArray.length || getUint32$1(directoryView, offset) != CENTRAL_FILE_HEADER_SIGNATURE) {
				if (indexFile == 0 && !decryptedDirectory && (zip64EndOfDirectoryVersion2 || detectEncryptedCentralDirectory(directoryView))) {
					throw new Error(ERR_ENCRYPTED_CENTRAL_DIRECTORY);
				}
				throw new Error(ERR_CENTRAL_DIRECTORY_NOT_FOUND);
			}
			readCommonHeader(fileEntry, directoryView, offset + 6);
			const languageEncodingFlag = Boolean(fileEntry.bitFlag.languageEncodingFlag);
			const filenameOffset = offset + CENTRAL_FILE_HEADER_LENGTH;
			const extraFieldOffset = filenameOffset + fileEntry.filenameLength;
			const commentOffset = extraFieldOffset + fileEntry.extraFieldLength;
			const versionMadeBy = getUint16$1(directoryView, offset + 4);
			const msDosCompatible = versionMadeBy >> 8 == 0;
			const commentLength = getUint16$1(directoryView, offset + 32);
			const endOffset = commentOffset + commentLength;
			const rawEntryData = new Uint8Array(directoryArray.subarray(filenameOffset, endOffset));
			const rawFilename = rawEntryData.subarray(0, fileEntry.filenameLength);
			const rawComment = rawEntryData.subarray(fileEntry.filenameLength + fileEntry.extraFieldLength);
			const filenameUTF8 = languageEncodingFlag || (!filenameEncoding && isUTF8Text(rawFilename));
			const commentUTF8 = languageEncodingFlag || (!commentEncoding && isUTF8Text(rawComment));
			const externalFileAttributes = getUint32$1(directoryView, offset + 38);
			const msdosAttributesRaw = externalFileAttributes & MAX_8_BITS;
			const msdosAttributes = {
				readOnly: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_READONLY_MASK),
				hidden: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_HIDDEN_MASK),
				system: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_SYSTEM_MASK),
				directory: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_DIR_MASK),
				archive: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_ARCHIVE_MASK)
			};
			const offsetFileEntry = getUint32$1(directoryView, offset + 42);
			const decode = getFunctionOptionValue$1(zipReader, options, OPTION_DECODE_TEXT) || decodeText;
			const rawFilenameEncoding = filenameUTF8 ? CHARSET_UTF8 : filenameEncoding || CHARSET_CP437;
			const rawCommentEncoding = commentUTF8 ? CHARSET_UTF8 : commentEncoding || CHARSET_CP437;
			let filename = decode(rawFilename, rawFilenameEncoding, TEXT_TYPE_FILENAME);
			if (filename === UNDEFINED_VALUE) {
				filename = decodeText(rawFilename, rawFilenameEncoding);
			}
			let comment = decode(rawComment, rawCommentEncoding, TEXT_TYPE_COMMENT);
			if (comment === UNDEFINED_VALUE) {
				comment = decodeText(rawComment, rawCommentEncoding);
			}
			Object.assign(fileEntry, {
				index: indexFile,
				decryptedDirectory,
				versionMadeBy,
				msDosCompatible,
				zip64: false,
				compressedSize: 0,
				uncompressedSize: 0,
				commentLength,
				offset: offsetFileEntry,
				diskNumberStart: getUint16$1(directoryView, offset + 34),
				internalFileAttributes: getUint16$1(directoryView, offset + 36),
				externalFileAttributes,
				msdosAttributesRaw,
				msdosAttributes,
				rawFilename,
				filenameUTF8,
				commentUTF8,
				rawExtraField: rawEntryData.subarray(fileEntry.filenameLength, fileEntry.filenameLength + fileEntry.extraFieldLength),
				rawComment,
				filename,
				comment
			});
			let malformedExtraField;
			try {
				malformedExtraField = readCommonFooter(fileEntry, fileEntry, directoryView, offset + 6);
			} catch (error) {
				if (checkAmbiguity || error.message != ERR_EXTRAFIELD_ZIP64_NOT_FOUND) {
					throw error;
				}
				fileEntry.zip64ExtraFieldMissing = true;
				addWarning(warnings, WARNING_MISSING_ZIP64_EXTRA_FIELD, fileEntry.filename);
			}
			if (fileEntry.diskNumberStart > lastDiskNumber) {
				reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_DISK_NUMBERS, fileEntry.filename);
				if (!lastDiskNumber) {
					fileEntry.diskNumberStart = 0;
				}
			}
			const originalFilename = fileEntry.filename;
			filename = originalFilename;
			if (normalizeFilename) {
				const normalizedFilename = normalizeFilename(filename);
				if (normalizedFilename !== UNDEFINED_VALUE) {
					filename = fileEntry.filename = normalizedFilename;
				}
			}
			if (isUnsafeFilename(filename, filenameValidation)) {
				const error = new Error(ERR_UNSAFE_FILENAME);
				error.filename = filename;
				throw error;
			}
			if (malformedExtraField) {
				addWarning(warnings, WARNING_MALFORMED_EXTRA_FIELD, filename);
			}
			if (fileEntry.zip64ExtraFieldMissing && fileEntry.offset == MAX_32_BITS) {
				startOffset = 0;
			} else {
				fileEntry.offset += prependedDataLength;
				const entryPosition = getDiskOffset$1(reader, fileEntry.diskNumberStart) + fileEntry.offset;
				startOffset = Math.min(entryPosition, startOffset);
				if (entryPosition < previousEntryPosition) {
					addWarning(warnings, WARNING_UNSORTED_CENTRAL_DIRECTORY, filename);
				}
				previousEntryPosition = entryPosition;
			}
			if ((fileEntry.version & MAX_8_BITS) > MAX_KNOWN_VERSION) {
				addWarning(warnings, WARNING_UNKNOWN_VERSION, filename);
			}
			if ((fileEntry.rawBitFlag & BITFLAG_COMPRESSED_PATCHED_DATA) == BITFLAG_COMPRESSED_PATCHED_DATA) {
				addWarning(warnings, WARNING_COMPRESSED_PATCHED_DATA, filename);
			}
			if (filenames.has(fileEntry.filename)) {
				duplicateFilename = true;
			}
			filenames.add(fileEntry.filename);
			const unixExternalUpper = (fileEntry.externalFileAttributes >> 16) & MAX_16_BITS;
			const setuid = Boolean(unixExternalUpper & FILE_ATTR_UNIX_SETUID_MASK);
			const setgid = Boolean(unixExternalUpper & FILE_ATTR_UNIX_SETGID_MASK);
			const sticky = Boolean(unixExternalUpper & FILE_ATTR_UNIX_STICKY_MASK);
			const unixFileType = unixExternalUpper & FILE_ATTR_UNIX_TYPE_MASK;
			const symlink = unixFileType == FILE_ATTR_UNIX_TYPE_SYMLINK;
			const directory = unixFileType == FILE_ATTR_UNIX_TYPE_DIR || (msDosCompatible && msdosAttributes.directory) || fileEntry.filename.endsWith(DIRECTORY_SIGNATURE);
			if (directory && (fileEntry.uncompressedSize || fileEntry.compressedSize) && !fileEntry.filename.endsWith(DIRECTORY_SIGNATURE)) {
				reportAmbiguity(checkAmbiguity, warnings, WARNING_DIRECTORY_WITH_DATA, filename);
			}
			if (hasOtherUnicodePath(fileEntry, fileEntry)) {
				reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_UNICODE_PATH, filename);
			}
			const executable = !symlink && !directory && Boolean(unixExternalUpper & FILE_ATTR_UNIX_EXECUTABLE_MASK);
			Object.assign(fileEntry, {
				unixMode: unixExternalUpper || UNDEFINED_VALUE,
				setuid,
				setgid,
				sticky,
				symlink,
				unixExternalUpper,
				executable,
				directory,
				zipCrypto: fileEntry.encrypted && !fileEntry.extraFieldAES && !fileEntry.bitFlag.strongEncryption
			});
			if (directory && checkDirectories) {
				directoryEntries.push(fileEntry);
			}
			const entry = new Entry(fileEntry);
			if (filename !== originalFilename) {
				originalFilenames.set(entry, originalFilename);
			}
			if (fileEntry.zip64ExtraFieldMissing) {
				zipReader.entriesMissingZip64ExtraField.add(entry);
			}
			if (options[GET_LOCAL_METADATA] && !directory) {
				entry[GET_LOCAL_METADATA] = async options => {
					const metadata = Object.create(entry);
					await readLocalHeader(fileEntry, metadata, options);
					return metadata;
				};
			}
			entry.getData = (writer, options) => fileEntry.getData(writer, entry, zipReader, options);
			entry.arrayBuffer = async options => {
				const writer = new TransformStream();
				const arrayBufferPromise = streamToBlob(writer.readable).then(blob => blob.arrayBuffer());
				arrayBufferPromise.catch(() => { });
				await fileEntry.getData(writer, entry, zipReader, getContentOptions(fileEntry, options));
				return arrayBufferPromise;
			};
			offset = endOffset;
			if (indexFile == filesLength - 1 && recoverWrappedFilesLength) {
				const wrappedFilesLength = getWrappedFilesLength(directoryView, directoryArray, offset);
				if (wrappedFilesLength) {
					filesLength += wrappedFilesLength;
					addWarning(warnings, WARNING_WRAPPED_ENTRIES_COUNT);
				}
			}
			const { onprogress } = options;
			if (onprogress) {
				try {
					await onprogress(indexFile + 1, filesLength, new Entry(fileEntry));
				} catch {
					// ignored
				}
			}
			throwIfAborted(signal);
			yield entry;
			throwIfAborted(signal);
		}
		let offsetAfterSignature = offset;
		let digitalSignature = readDigitalSignature(directoryArray.subarray(offset)) ||
			(decryptedDirectory ? readDigitalSignature(dataAfterEncryptedDirectory) : UNDEFINED_VALUE);
		if (!digitalSignature && !decryptedDirectory) {
			const signatureRecordOffset = directoryDataOffset + offset;
			const signatureRecordLength = Math.min(centralDirectoryEndOffset - signatureRecordOffset, 6 + MAX_16_BITS);
			if (signatureRecordLength >= 6) {
				digitalSignature = readDigitalSignature(await readUint8Array(reader, signatureRecordOffset, signatureRecordLength));
			}
		}
		if (digitalSignature) {
			zipReader.digitalSignature = digitalSignature;
			offsetAfterSignature = offset + 6 + digitalSignature.length;
		}
		if ((offset != declaredDirectoryDataLength && offsetAfterSignature != declaredDirectoryDataLength) ||
			(!decryptedDirectory && offset != directoryDataLength && offsetAfterSignature != directoryDataLength)) {
			reportAmbiguity(checkAmbiguity, warnings, WARNING_TRAILING_CENTRAL_DIRECTORY_DATA);
		}
		if (duplicateFilename) {
			reportAmbiguity(checkAmbiguity, warnings, WARNING_DUPLICATE_FILENAME);
		}
		const extractPrependedData = getOptionValue$1(zipReader, options, OPTION_EXTRACT_PREPENDED_DATA);
		const extractAppendedData = getOptionValue$1(zipReader, options, OPTION_EXTRACT_APPENDED_DATA);
		const splitZipSignatureLength = (checkAmbiguity || extractPrependedData) && filesLength &&
			startOffset == SPLIT_ZIP_FILE_SIGNATURE_LENGTH && await startsWithSplitZipMarker(reader) ? SPLIT_ZIP_FILE_SIGNATURE_LENGTH : 0;
		if (prependedDataLength > 0 || (startOffset > splitZipSignatureLength &&
			(checkAmbiguity || !filesLength || startOffset != SPLIT_ZIP_FILE_SIGNATURE_LENGTH))) {
			reportAmbiguity(checkAmbiguity, warnings, WARNING_PREPENDED_DATA);
		}
		if (diskNumber > lastDiskNumber || (!lastDiskNumber && (mismatchedDisks || (mismatchedDiskFilesLength && !decryptedDirectory)))) {
			reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_DISK_NUMBERS);
		}
		if (prependedCentralDirectory) {
			addWarning(warnings, WARNING_PREPENDED_CENTRAL_DIRECTORY);
		}
		for (const directoryEntry of directoryEntries) {
			await readLocalHeader(directoryEntry, {}, {}, directoryEntry.filenameLength + directoryEntry.extraFieldLength + MAX_LOCAL_EXTRA_FIELD_DELTA);
			throwIfAborted(signal);
		}
		if (extractPrependedData) {
			zipReader.prependedData = startOffset > splitZipSignatureLength ?
				await readUint8Array(reader, splitZipSignatureLength, startOffset - splitZipSignatureLength) :
				EMPTY_UINT8_ARRAY;
		}
		zipReader.comment = commentLength ? await readUint8Array(reader, commentOffset + END_OF_CENTRAL_DIR_LENGTH, commentLength) : EMPTY_UINT8_ARRAY;
		if (zip64EndOfDirectory && hasOtherZip64EndOfDirectory([...zip64Arrays, new Uint8Array(endOfDirectoryInfo.buffer), zipReader.comment])) {
			reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY);
		}
		if (extractAppendedData) {
			zipReader.appendedData = appendedDataOffset < reader.size ? await readUint8Array(reader, appendedDataOffset, reader.size - appendedDataOffset) : EMPTY_UINT8_ARRAY;
		}
		throwIfAborted(signal);
		return true;
	}

	class ZipReaderStream {

		constructor(options = {}) {
			let sourceController;
			const { readable, writable } = new TransformStream({
				start(controller) {
					sourceController = controller;
				}
			});
			const zipReader = new ZipReader(readable, options);
			const gen = zipReader.getEntriesGenerator();
			const pendingEntries = new Set();
			this.readable = new ReadableStream({
				async pull(controller) {
					let result;
					try {
						result = await gen.next();
					} catch (error) {
						sourceController.error(error);
						throw error;
					}
					const { done, value } = result;
					if (done)
						return controller.close();
					const entryStream = createEntryStream(value, zipReader, pendingEntries);
					const chunk = {
						...value,
						readable: entryStream.readable
					};
					delete chunk.getData;
					Object.defineProperties(chunk, {
						localDirectory: {
							get: () => value.localDirectory,
							enumerable: true
						},
						warnings: {
							get: () => value.warnings,
							enumerable: true
						}
					});
					controller.enqueue(chunk);
				},
				async cancel(reason) {
					const entryStreams = Array.from(pendingEntries);
					pendingEntries.clear();
					sourceController.error(reason);
					await Promise.allSettled(entryStreams.map(entryStream => entryStream.abort(getAbortReason(reason))));
					await Promise.allSettled([gen.return(), zipReader.close()]);
				}
			});
			this.writable = writable;
			Object.defineProperty(this, "warnings", {
				get: () => zipReader.warnings || [],
				enumerable: true
			});
		}
	}

	function getContentOptions(zipReader, options = {}) {
		const contentOptions = Object.assign({}, options, {
			preventClose: false,
			checkPasswordOnly: false,
			checkOverlappingEntryOnly: false
		});
		if (getOptionValue$1(zipReader, options, OPTION_CHECK_OVERLAPPING_ENTRY_ONLY)) {
			contentOptions[OPTION_CHECK_OVERLAPPING_ENTRY] = true;
		}
		return contentOptions;
	}

	function createEntryStream(entry, zipReader, pendingEntries) {
		const { readable, writable } = new TransformStream();
		let dataReader;
		let entryController;
		const entryStream = {
			cancel: async reason => {
				pendingEntries.delete(entryStream);
				await (dataReader ? dataReader.cancel(reason) : readable.cancel(reason));
			},
			abort: reason => {
				entryController.error(reason);
				return entryStream.cancel(reason);
			}
		};
		entryStream.readable = new ReadableStream({
			start(controller) {
				entryController = controller;
			},
			async pull(controller) {
				if (!dataReader) {
					dataReader = readable.getReader();
					pendingEntries.add(entryStream);
					getData();
				}
				const { done, value } = await dataReader.read();
				if (done) {
					controller.close();
				} else {
					controller.enqueue(value);
				}
			},
			cancel: reason => entryStream.cancel(reason)
		}, { highWaterMark: 0 });
		return entryStream;

		async function getData() {
			try {
				await entry.getData(writable, getContentOptions(zipReader));
			} catch (error) {
				try {
					await writable.abort(error);
				} catch {
					// ignored
				}
			} finally {
				pendingEntries.delete(entryStream);
			}
		}
	}

	async function isZipFile(reader, options = {}) {
		reader = new GenericReader(reader);
		await initStream(reader);
		if (reader.size === UNDEFINED_VALUE || !reader.readUint8Array) {
			reader = new BlobReader(await streamToBlob(reader.readable));
			await initStream(reader);
		}
		if (reader.size < END_OF_CENTRAL_DIR_LENGTH) {
			return false;
		}
		const strictness = getStrictness(options, {});
		const rejectAmbiguousEndOfDirectory = strictness != STRICTNESS_TOLERANT;
		const maxAppendedDataSize = getMaxAppendedDataSize(options[OPTION_MAX_APPENDED_DATA_SIZE], strictness);
		const { endOfDirectoryInfo, endOfDirectoryReachingEndCount } = await findEndOfCentralDirectory(reader, rejectAmbiguousEndOfDirectory, maxAppendedDataSize);
		if (!endOfDirectoryInfo || (strictness == STRICTNESS_STRICT && endOfDirectoryReachingEndCount > 1)) {
			return false;
		}
		const commentLength = getUint16$1(getDataView(endOfDirectoryInfo), 20);
		const appendedDataOffset = endOfDirectoryInfo.offset + END_OF_CENTRAL_DIR_LENGTH + commentLength;
		return reader.size - appendedDataOffset <= maxAppendedDataSize;
	}

	let ZipEntry$1 = class ZipEntry extends Entry {

		constructor(reader, options) {
			super({});
			Object.assign(this, {
				reader,
				options
			});
		}

		async getData(writer, fileEntry, zipReader, options = {}) {
			const { reader, compressedSize } = this;
			const checkPasswordOnly = getOptionValue$1(this, options, OPTION_CHECK_PASSWORD_ONLY);
			const checkOverlappingEntryOnly = getOptionValue$1(this, options, OPTION_CHECK_OVERLAPPING_ENTRY_ONLY);
			const preventClose = getOptionValue$1(this, options, OPTION_PREVENT_CLOSE);
			let writable, workerOptions, writtenSize;
			try {
				const signal = checkSignalOption(getOptionValue$1(this, options, OPTION_SIGNAL));
				throwIfAborted(signal);
				const prepared = await this.prepareRead(fileEntry, zipReader, options, signal, checkPasswordOnly, checkOverlappingEntryOnly);
				const { dataOffset, outputSize, compressed } = prepared;
				workerOptions = prepared.workerOptions;
				if (!checkOverlappingEntryOnly) {
					if (checkPasswordOnly) {
						writer = new WritableStream();
					}
					writer = new GenericWriter(writer);
					await initStream(writer, getDecodableOutputSize(outputSize, compressedSize, compressed));
					throwIfAborted(signal);
					const readable = toCompatibleReadable(reader.createReadable({ offset: dataOffset, size: compressedSize }));
					({ writable } = writer);
					({ outputSize: writtenSize } = await runWorker({ readable, writable }, workerOptions));
					throwIfAborted(signal);
					if (writtenSize != outputSize) {
						throw Object.assign(new Error(ERR_INVALID_UNCOMPRESSED_SIZE), { outputSize: writtenSize });
					}
					writer.size += writtenSize;
				}
			} catch (error) {
				if (writable && isErrorObject(error) && error.outputSize !== UNDEFINED_VALUE) {
					writer.size += error.outputSize;
				}
				if (!checkPasswordOnly || !isErrorObject(error) || error.message != ERR_ABORT_CHECK_PASSWORD) {
					if (!checkPasswordOnly && !checkOverlappingEntryOnly) {
						await abortWriter(writer, error, preventClose, writtenSize || (workerOptions && workerOptions.outputSize));
					}
					throw error;
				}
			}
			if (writable && !writable.locked) {
				const writableWriter = writable.getWriter();
				try {
					if (writableWriter.desiredSize === null) {
						await writableWriter.closed;
					} else if (!preventClose || ownsWritable(writer)) {
						await writableWriter.close();
					}
				} finally {
					writableWriter.releaseLock();
				}
			}
			return checkPasswordOnly || checkOverlappingEntryOnly ? UNDEFINED_VALUE : writer.getData ? writer.getData() : writable;
		}

		async prepareRead(fileEntry, zipReader, options, signal, checkPasswordOnly, checkOverlappingEntryOnly) {
			const zipEntry = this;
			const { readRanges, defaultReadRanges, directoryOffset } = zipReader;
			const config = getConfiguration();
			const {
				reader,
				index,
				extraFieldAES,
				extraFieldZip64,
				compressionMethod,
				bitFlag,
				rawBitFlag,
				crc32,
				rawLastModDate,
				uncompressedSize,
				compressedSize
			} = zipEntry;
			const {
				dataDescriptor
			} = bitFlag;
			let password = getOptionValue$1(zipEntry, options, OPTION_PASSWORD);
			let rawPassword = getOptionValue$1(zipEntry, options, OPTION_RAW_PASSWORD);
			const passThrough = checkPassThroughOption(getOptionValue$1(zipEntry, options, OPTION_PASS_THROUGH));
			const passThroughCompression = Boolean(passThrough);
			const passThroughEncryption = passThrough === true;
			checkPasswordOption(password, rawPassword);
			password = password && password.length ? password : UNDEFINED_VALUE;
			rawPassword = rawPassword && rawPassword.length ? rawPassword : UNDEFINED_VALUE;
			if (extraFieldAES) {
				if (extraFieldAES.originalCompressionMethod != COMPRESSION_METHOD_AES) {
					throw new Error(ERR_UNSUPPORTED_COMPRESSION);
				}
			}
			const { offset: localHeaderOffset, checkLocalDirectory, localDirectory, warnings } = await rejectOnAbort(readLocalHeader(zipEntry, fileEntry, options), signal);
			const { dataOffset } = localDirectory;
			const encrypted = zipEntry.encrypted && (!passThroughEncryption || checkPasswordOnly);
			const zipCrypto = encrypted && zipEntry.zipCrypto;
			if (encrypted && (zipEntry.rawBitFlag & BITFLAG_STRONG_ENCRYPTION) == BITFLAG_STRONG_ENCRYPTION) {
				throw new Error(ERR_UNSUPPORTED_ENCRYPTION);
			}
			const registeredCodec = passThroughCompression ? UNDEFINED_VALUE : getRegisteredCodec(compressionMethod);
			if (compressionMethod != COMPRESSION_METHOD_STORE && compressionMethod != COMPRESSION_METHOD_DEFLATE && compressionMethod != COMPRESSION_METHOD_DEFLATE_64 && !registeredCodec && !passThroughCompression) {
				throw new Error(ERR_UNSUPPORTED_COMPRESSION);
			}
			if (encrypted) {
				if (!zipCrypto && (extraFieldAES.strength < 1 || extraFieldAES.strength > 3)) {
					throw new Error(ERR_UNSUPPORTED_ENCRYPTION);
				} else if (!password && !rawPassword) {
					throw new Error(ERR_ENCRYPTED);
				}
				if (!compressedSize) {
					reportAmbiguity(getStrictness(options, zipEntry.options) == STRICTNESS_STRICT, warnings, WARNING_MISSING_ENCRYPTION_HEADER);
				}
			}
			if (dataOffset + compressedSize > Math.min(reader.size, directoryOffset)) {
				throw new Error(ERR_ENTRY_DATA_OUT_OF_BOUNDS);
			}
			const size = compressedSize;
			throwIfAborted(signal);
			const checkOverlappingEntry = checkOverlappingEntryOnly || getOptionValue$1(zipEntry, options, OPTION_CHECK_OVERLAPPING_ENTRY);
			const rejectOverlappingEntry = checkOverlappingEntry === UNDEFINED_VALUE ?
				getStrictness(options, zipEntry.options) != STRICTNESS_TOLERANT :
				checkOverlappingEntry;
			const { onstart, onprogress, onend } = options;
			const compressed = compressionMethod != COMPRESSION_METHOD_STORE && !passThroughCompression;
			const outputSize = passThroughCompression ?
				compressedSize - getEncryptionOverhead(encrypted, zipCrypto, extraFieldAES && extraFieldAES.strength) :
				uncompressedSize;
			const deflate64 = compressionMethod == COMPRESSION_METHOD_DEFLATE_64;
			let useCompressionStream = getOptionValue$1(zipEntry, options, OPTION_USE_COMPRESSION_STREAM);
			if (deflate64) {
				useCompressionStream = false;
			}
			const checkCrc32Option = getOptionValue$1(zipEntry, options, OPTION_CHECK_CRC32);
			const checkCrc32 = (checkCrc32Option === UNDEFINED_VALUE ?
				getOptionValue$1(zipEntry, options, OPTION_CHECK_SIGNATURE) :
				checkCrc32Option) && !passThroughCompression &&
				(!encrypted || zipCrypto || (extraFieldAES && extraFieldAES.vendorVersion == VENDOR_VERSION_AE_1$1));
			const workerOptions = {
				options: {
					codecType: CODEC_INFLATE,
					password,
					rawPassword,
					zipCrypto,
					encryptionStrength: extraFieldAES && extraFieldAES.strength,
					checkCrc32,
					checkAuthenticationCode: getOptionValue$1(zipEntry, options, OPTION_CHECK_AUTHENTICATION_CODE),
					passwordVerification: zipCrypto && (dataDescriptor ? ((rawLastModDate >>> 8) & MAX_8_BITS) : ((crc32 >>> 24) & MAX_8_BITS)),
					outputSize,
					crc32,
					compressed,
					encrypted,
					useWebWorkers: getOptionValue$1(zipEntry, options, OPTION_USE_WEB_WORKERS),
					useCompressionStream,
					deflate64,
					format: registeredCodec ? registeredCodec.format : UNDEFINED_VALUE,
					codecURI: registeredCodec ? registeredCodec.codecURI : UNDEFINED_VALUE,
					compressionMethod,
					rawBitFlag,
					checkPasswordOnly
				},
				config,
				streamOptions: { signal, size, onstart, onprogress, onend }
			};
			if (rejectOverlappingEntry) {
				await rejectOnAbort(detectOverlappingEntry({
					reader,
					fileEntry,
					index,
					offset: localHeaderOffset,
					crc32,
					compressedSize,
					uncompressedSize,
					dataOffset,
					dataDescriptor: checkOverlappingEntry && (dataDescriptor || localDirectory.bitFlag.dataDescriptor),
					extraFieldZip64: extraFieldZip64 || localDirectory.extraFieldZip64,
					readRanges: checkOverlappingEntry ? readRanges : defaultReadRanges
				}), signal);
			}
			if (checkOverlappingEntry) {
				validateDataDescriptor(zipEntry, localDirectory, checkLocalDirectory ? UNDEFINED_VALUE : warnings);
			}
			return { dataOffset, outputSize, compressed, workerOptions };
		}
	};

	function detectEncryptedCentralDirectory(directoryView) {
		return directoryView.byteLength >= 4 && getUint32$1(directoryView, 0) == ARCHIVE_EXTRA_DATA_SIGNATURE;
	}

	function getWrappedFilesLength(directoryView, directoryArray, offset) {
		let wrappedFilesLength = 0;
		while (offset + CENTRAL_FILE_HEADER_LENGTH <= directoryArray.length && getUint32$1(directoryView, offset) == CENTRAL_FILE_HEADER_SIGNATURE) {
			offset += CENTRAL_FILE_HEADER_LENGTH +
				getUint16$1(directoryView, offset + 28) + getUint16$1(directoryView, offset + 30) + getUint16$1(directoryView, offset + 32);
			wrappedFilesLength++;
		}
		return wrappedFilesLength % (MAX_16_BITS + 1) ? 0 : wrappedFilesLength;
	}

	function pointsAtDirectory(reader, offset) {
		return startsWithSignature(reader, offset, CENTRAL_FILE_HEADER_SIGNATURE);
	}

	async function startsWithSignature(reader, offset, signature) {
		if (offset < 0 || offset + 4 > reader.size) {
			return false;
		}
		const signatureArray = await readUint8Array(reader, offset, 4);
		return getUint32$1(getDataView(signatureArray), 0) == signature;
	}

	async function findDigitalSignatureRecordOffset(reader, endOffset) {
		const startOffset = Math.max(0, endOffset - (6 + MAX_16_BITS));
		const tailArray = await readUint8Array(reader, startOffset, endOffset - startOffset);
		const tailView = getDataView(tailArray);
		for (let indexByte = tailArray.length - 6; indexByte >= 0; indexByte--) {
			if (getUint32$1(tailView, indexByte) == DIGITAL_SIGNATURE_RECORD_SIGNATURE &&
				indexByte + 6 + getUint16$1(tailView, indexByte + 4) == tailArray.length) {
				return startOffset + indexByte;
			}
		}
	}

	async function findZip64EndOfDirectoryOffset(reader, endOffset) {
		const startOffset = Math.max(0, endOffset - (ZIP64_END_OF_CENTRAL_DIR_LENGTH + MAX_16_BITS));
		const tailArray = await readUint8Array(reader, startOffset, endOffset - startOffset);
		const tailView = getDataView(tailArray);
		for (let indexByte = tailArray.length - ZIP64_END_OF_CENTRAL_DIR_LENGTH; indexByte >= 0; indexByte--) {
			if (getUint32$1(tailView, indexByte) == ZIP64_END_OF_CENTRAL_DIR_SIGNATURE &&
				indexByte + 12 + Number(tailView.getBigUint64(indexByte + 4, true)) == tailArray.length) {
				return startOffset + indexByte;
			}
		}
	}

	function hasOtherZip64EndOfDirectory(arrays) {
		let lastBytes = 0;
		let signaturesLength = 0;
		for (const array of arrays) {
			for (const byteValue of array) {
				lastBytes = ((lastBytes >>> 8) | (byteValue << 24)) >>> 0;
				if (lastBytes == ZIP64_END_OF_CENTRAL_DIR_SIGNATURE) {
					signaturesLength++;
				}
			}
		}
		return signaturesLength > 1;
	}

	function endsWithRecord(array, signature, recordLength) {
		return array.length >= recordLength && getUint32$1(getDataView(array), array.length - recordLength) == signature;
	}

	async function hasRedundantZip64EndOfDirectory(reader, endOfDirectoryOffset, directoryEndOffset) {
		const locatorOffset = endOfDirectoryOffset - ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH;
		return directoryEndOffset <= locatorOffset - ZIP64_END_OF_CENTRAL_DIR_LENGTH &&
			await startsWithSignature(reader, locatorOffset, ZIP64_END_OF_CENTRAL_DIR_LOCATOR_SIGNATURE) &&
			await findZip64EndOfDirectoryOffset(reader, locatorOffset) !== UNDEFINED_VALUE;
	}

	async function probeLocalHeaders(reader, directoryArray, directoryView, offsetDelta) {
		let result = { localHeaderFound: false, shiftedLocalHeaderFound: false };
		let recordOffset = 0;
		while (recordOffset + CENTRAL_FILE_HEADER_LENGTH <= directoryArray.length &&
			getUint32$1(directoryView, recordOffset) == CENTRAL_FILE_HEADER_SIGNATURE) {
			const localHeaderOffset = getLocalHeaderOffset(directoryArray, directoryView, recordOffset);
			if (localHeaderOffset !== UNDEFINED_VALUE) {
				const localHeaderFound = await startsWithSignature(reader, localHeaderOffset, LOCAL_FILE_HEADER_SIGNATURE);
				const shiftedLocalHeaderFound = await startsWithSignature(reader, localHeaderOffset + offsetDelta, LOCAL_FILE_HEADER_SIGNATURE);
				if (!recordOffset) {
					result = { localHeaderFound, shiftedLocalHeaderFound };
				}
				if (localHeaderFound != shiftedLocalHeaderFound) {
					return { localHeaderFound, shiftedLocalHeaderFound };
				}
			}
			recordOffset += CENTRAL_FILE_HEADER_LENGTH + getUint16$1(directoryView, recordOffset + 28) +
				getUint16$1(directoryView, recordOffset + 30) + getUint16$1(directoryView, recordOffset + 32);
		}
		return result;
	}

	function getLocalHeaderOffset(directoryArray, directoryView, recordOffset) {
		const localHeaderOffset = getUint32$1(directoryView, recordOffset + 42);
		if (localHeaderOffset != MAX_32_BITS) {
			return localHeaderOffset;
		}
		let offsetExtraField = recordOffset + CENTRAL_FILE_HEADER_LENGTH + getUint16$1(directoryView, recordOffset + 28);
		const endExtraField = Math.min(offsetExtraField + getUint16$1(directoryView, recordOffset + 30), directoryArray.length);
		while (offsetExtraField + 4 <= endExtraField) {
			const type = getUint16$1(directoryView, offsetExtraField);
			const size = getUint16$1(directoryView, offsetExtraField + 2);
			if (type == EXTRAFIELD_TYPE_ZIP64) {
				let offsetValue = offsetExtraField + 4;
				if (getUint32$1(directoryView, recordOffset + 24) == MAX_32_BITS) {
					offsetValue += 8;
				}
				if (getUint32$1(directoryView, recordOffset + 20) == MAX_32_BITS) {
					offsetValue += 8;
				}
				return offsetValue + 8 <= endExtraField ? getBigUint64(directoryView, offsetValue) : UNDEFINED_VALUE;
			}
			offsetExtraField += 4 + size;
		}
		return UNDEFINED_VALUE;
	}

	function readDigitalSignature(signatureRecordArray) {
		if (signatureRecordArray.length >= 6) {
			const signatureRecordView = getDataView(signatureRecordArray);
			if (getUint32$1(signatureRecordView, 0) == DIGITAL_SIGNATURE_RECORD_SIGNATURE) {
				const signatureDataLength = getUint16$1(signatureRecordView, 4);
				if (6 + signatureDataLength <= signatureRecordArray.length) {
					return new Uint8Array(signatureRecordArray.subarray(6, 6 + signatureDataLength));
				}
			}
		}
	}

	function getEncryptedDirectoryDataLength(directoryEncryptionInfo, declaredDirectoryDataLength, directoryDataLength) {
		const encryptedDirectoryDataLength = directoryEncryptionInfo && directoryEncryptionInfo.compressedSize ?
			directoryEncryptionInfo.compressedSize :
			declaredDirectoryDataLength;
		return encryptedDirectoryDataLength > 0 && encryptedDirectoryDataLength <= directoryDataLength ?
			encryptedDirectoryDataLength :
			directoryDataLength;
	}

	function getDirectoryEncryptionInfo(rawExtensibleData) {
		const directoryEncryptionInfo = { rawExtensibleData };
		const extensibleDataView = getDataView(rawExtensibleData);
		if (rawExtensibleData.length >= 28 && hasSafeUint64(extensibleDataView, 2) && hasSafeUint64(extensibleDataView, 10)) {
			const hashDataLength = getUint16$1(extensibleDataView, 26);
			Object.assign(directoryEncryptionInfo, {
				compressionMethod: getUint16$1(extensibleDataView, 0),
				compressedSize: getBigUint64(extensibleDataView, 2),
				uncompressedSize: getBigUint64(extensibleDataView, 10),
				encryptionAlgorithm: getUint16$1(extensibleDataView, 18),
				bitLength: getUint16$1(extensibleDataView, 20),
				flags: getUint16$1(extensibleDataView, 22),
				hashAlgorithm: getUint16$1(extensibleDataView, 24),
				hashData: rawExtensibleData.subarray(28, 28 + hashDataLength)
			});
		}
		return directoryEncryptionInfo;
	}

	async function readLocalHeader(zipEntry, fileEntry, options, trailingDataLength = 0) {
		if (zipEntry.zip64ExtraFieldMissing) {
			throw new Error(ERR_EXTRAFIELD_ZIP64_NOT_FOUND);
		}
		const { reader, diskNumberStart, offset } = zipEntry;
		const localDirectory = fileEntry.localDirectory = {};
		const warnings = fileEntry.warnings = [];
		const localHeaderOffset = getDiskOffset$1(reader, diskNumberStart) + offset;
		const dataArray = await readUint8Array(reader, localHeaderOffset, HEADER_SIZE + trailingDataLength);
		const dataView = getDataView(dataArray);
		if (dataArray.length < HEADER_SIZE || getUint32$1(dataView, 0) != LOCAL_FILE_HEADER_SIGNATURE) {
			throw new Error(ERR_LOCAL_FILE_HEADER_NOT_FOUND);
		}
		readCommonHeader(localDirectory, dataView, 4);
		const {
			extraFieldLength,
			filenameLength
		} = localDirectory;
		localDirectory.dataOffset = localHeaderOffset + HEADER_SIZE + filenameLength + extraFieldLength;
		const checkLocalDirectoryOption = getOptionValue$1(zipEntry, options, OPTION_CHECK_LOCAL_DIRECTORY);
		const entryStrictness = getStrictness(options, zipEntry.options);
		const checkLocalDirectory = getCheckLocalDirectory(checkLocalDirectoryOption, entryStrictness);
		const checkLocalFilenameOption = getOptionValue$1(zipEntry, options, OPTION_CHECK_LOCAL_FILENAME);
		const checkLocalFilename = getCheckLocalFilename(
			checkLocalFilenameOption === UNDEFINED_VALUE ? checkLocalDirectoryOption : checkLocalFilenameOption, entryStrictness);
		let rawLocalFilename = EMPTY_UINT8_ARRAY;
		if (checkLocalFilename && (filenameLength || extraFieldLength)) {
			const headerLength = HEADER_SIZE + filenameLength + extraFieldLength;
			const trailingDataArray = dataArray.length >= headerLength ?
				dataArray.subarray(HEADER_SIZE, headerLength) :
				await readUint8Array(reader, localHeaderOffset + HEADER_SIZE, filenameLength + extraFieldLength);
			rawLocalFilename = trailingDataArray.subarray(0, filenameLength);
			localDirectory.rawExtraField = trailingDataArray.subarray(filenameLength);
		} else {
			localDirectory.rawExtraField = extraFieldLength ?
				await readUint8Array(reader, localHeaderOffset + HEADER_SIZE + filenameLength, extraFieldLength) :
				EMPTY_UINT8_ARRAY;
		}
		if (checkLocalFilename) {
			localDirectory.rawFilename = rawLocalFilename;
		}
		if (readCommonFooter(zipEntry, localDirectory, dataView, 4, true)) {
			addWarning(warnings, WARNING_MALFORMED_EXTRA_FIELD);
		}
		validateLocalDirectory(zipEntry, localDirectory, rawLocalFilename, {
			checkLocalFilename,
			reject: checkLocalDirectory,
			strict: entryStrictness == STRICTNESS_STRICT,
			warnings
		});
		const { lastAccessDate, creationDate, uid, gid } = localDirectory;
		if (lastAccessDate && fileEntry.lastAccessDate === UNDEFINED_VALUE) {
			fileEntry.lastAccessDate = lastAccessDate;
		}
		if (creationDate && fileEntry.creationDate === UNDEFINED_VALUE) {
			fileEntry.creationDate = creationDate;
		}
		if (uid !== UNDEFINED_VALUE && fileEntry.uid === UNDEFINED_VALUE) {
			fileEntry.uid = uid;
		}
		if (gid !== UNDEFINED_VALUE && fileEntry.gid === UNDEFINED_VALUE) {
			fileEntry.gid = gid;
		}
		return { offset: localHeaderOffset, checkLocalDirectory, localDirectory, warnings };
	}

	function readCommonHeader(directory, dataView, offset) {
		const rawBitFlag = directory.rawBitFlag = getUint16$1(dataView, offset + 2);
		const encrypted = (rawBitFlag & BITFLAG_ENCRYPTED) == BITFLAG_ENCRYPTED;
		const rawLastModDate = getUint32$1(dataView, offset + 6);
		Object.assign(directory, {
			encrypted,
			version: getUint16$1(dataView, offset),
			bitFlag: {
				level: (rawBitFlag & BITFLAG_LEVEL) >> 1,
				dataDescriptor: (rawBitFlag & BITFLAG_DATA_DESCRIPTOR) == BITFLAG_DATA_DESCRIPTOR,
				strongEncryption: Boolean(rawBitFlag & BITFLAG_STRONG_ENCRYPTION),
				languageEncodingFlag: (rawBitFlag & BITFLAG_LANG_ENCODING_FLAG) == BITFLAG_LANG_ENCODING_FLAG
			},
			rawLastModDate,
			lastModDate: getDate(rawLastModDate),
			filenameLength: getUint16$1(dataView, offset + 22),
			extraFieldLength: getUint16$1(dataView, offset + 24)
		});
	}

	function readCommonFooter(fileEntry, directory, dataView, offset, localDirectory) {
		const { rawExtraField } = directory;
		const extraField = directory.extraField = new Map();
		const rawExtraFieldView = getDataView(rawExtraField);
		let offsetExtraField = 0;
		let malformedExtraField = false;
		try {
			while (offsetExtraField < rawExtraField.length) {
				const type = getUint16$1(rawExtraFieldView, offsetExtraField);
				const size = getUint16$1(rawExtraFieldView, offsetExtraField + 2);
				extraField.set(type, {
					type,
					data: rawExtraField.slice(offsetExtraField + 4, offsetExtraField + 4 + size)
				});
				offsetExtraField += 4 + size;
			}
		} catch {
			malformedExtraField = true;
		}
		if (offsetExtraField > rawExtraField.length) {
			malformedExtraField = true;
		}
		const compressionMethod = getUint16$1(dataView, offset + 4);
		Object.assign(directory, {
			signature: getUint32$1(dataView, offset + HEADER_OFFSET_SIGNATURE),
			crc32: getUint32$1(dataView, offset + HEADER_OFFSET_SIGNATURE),
			compressedSize: getUint32$1(dataView, offset + HEADER_OFFSET_COMPRESSED_SIZE),
			uncompressedSize: getUint32$1(dataView, offset + HEADER_OFFSET_UNCOMPRESSED_SIZE)
		});
		const extraFieldZip64 = extraField.get(EXTRAFIELD_TYPE_ZIP64);
		let extraFieldZip64Missing;
		if (extraFieldZip64) {
			if (!readExtraFieldZip64(extraFieldZip64, directory, localDirectory)) {
				malformedExtraField = true;
			}
			directory.extraFieldZip64 = extraFieldZip64;
		} else if (ZIP64_PROPERTIES.some(([propertyName, max]) => directory[propertyName] == max)) {
			if (localDirectory) {
				malformedExtraField = true;
			} else {
				extraFieldZip64Missing = true;
			}
		}
		const extraFieldUnicodePath = extraField.get(EXTRAFIELD_TYPE_UNICODE_PATH);
		if (extraFieldUnicodePath) {
			readExtraFieldUnicode(extraFieldUnicodePath, PROPERTY_NAME_FILENAME, PROPERTY_NAME_RAW_FILENAME, directory, fileEntry);
			directory.extraFieldUnicodePath = extraFieldUnicodePath;
		}
		const extraFieldUnicodeComment = extraField.get(EXTRAFIELD_TYPE_UNICODE_COMMENT);
		if (extraFieldUnicodeComment) {
			readExtraFieldUnicode(extraFieldUnicodeComment, PROPERTY_NAME_COMMENT, PROPERTY_NAME_RAW_COMMENT, directory, fileEntry);
			directory.extraFieldUnicodeComment = extraFieldUnicodeComment;
		}
		const extraFieldAES = extraField.get(EXTRAFIELD_TYPE_AES);
		if (extraFieldAES && (compressionMethod == COMPRESSION_METHOD_AES || directory.encrypted) && extraFieldAES.data.length >= 7) {
			readExtraFieldAES(extraFieldAES, directory, compressionMethod);
			directory.extraFieldAES = extraFieldAES;
		} else {
			if (extraFieldAES) {
				malformedExtraField = true;
			}
			directory.compressionMethod = compressionMethod;
		}
		const extraFieldPkwareUnix = extraField.get(EXTRAFIELD_TYPE_PKWARE_UNIX);
		if (extraFieldPkwareUnix) {
			readExtraFieldUnixDates(extraFieldPkwareUnix, directory);
			directory.extraFieldPkwareUnix = extraFieldPkwareUnix;
		}
		const extraFieldUnixType1 = extraField.get(EXTRAFIELD_TYPE_UNIX_TYPE1);
		if (extraFieldUnixType1) {
			readExtraFieldUnixDates(extraFieldUnixType1, directory);
			directory.extraFieldUnixType1 = extraFieldUnixType1;
		}
		const extraFieldExtendedTimestamp = extraField.get(EXTRAFIELD_TYPE_EXTENDED_TIMESTAMP);
		if (extraFieldExtendedTimestamp) {
			readExtraFieldExtendedTimestamp(extraFieldExtendedTimestamp, directory, localDirectory);
			directory.extraFieldExtendedTimestamp = extraFieldExtendedTimestamp;
		}
		const extraFieldNTFS = extraField.get(EXTRAFIELD_TYPE_NTFS);
		if (extraFieldNTFS) {
			readExtraFieldNTFS(extraFieldNTFS, directory);
			directory.extraFieldNTFS = extraFieldNTFS;
		}
		const extraFieldInfoZip = extraField.get(EXTRAFIELD_TYPE_INFOZIP);
		let unixIdsRead;
		if (extraFieldInfoZip) {
			unixIdsRead = readExtraFieldUnix(extraFieldInfoZip, directory, true);
			directory.extraFieldInfoZip = extraFieldInfoZip;
		}
		const extraFieldUnix = extraField.get(EXTRAFIELD_TYPE_UNIX);
		if (extraFieldUnix) {
			readExtraFieldUnix(extraFieldUnix, unixIdsRead ? {} : directory, false);
			directory.extraFieldUnix = extraFieldUnix;
		}
		const extraFieldUSDZ = extraField.get(EXTRAFIELD_TYPE_USDZ);
		if (extraFieldUSDZ) {
			directory.extraFieldUSDZ = extraFieldUSDZ;
		}
		if (extraFieldZip64Missing) {
			throw new Error(ERR_EXTRAFIELD_ZIP64_NOT_FOUND);
		}
		return malformedExtraField;
	}

	function readExtraFieldZip64(extraFieldZip64, directory, localDirectory) {
		directory.zip64 = true;
		const extraFieldView = getDataView(extraFieldZip64.data);
		const missingProperties = ZIP64_PROPERTIES.filter(([propertyName, max]) => directory[propertyName] == max);
		const requiredLength = missingProperties.reduce((length, [, max]) => length + ZIP64_EXTRACTION[max].bytes, 0);
		if (extraFieldZip64.data.length < requiredLength) {
			if (localDirectory) {
				return false;
			}
			throw new Error(ERR_EXTRAFIELD_ZIP64_NOT_FOUND);
		}
		const values = [];
		try {
			for (let indexMissingProperty = 0, offset = 0; indexMissingProperty < missingProperties.length; indexMissingProperty++) {
				const [, max] = missingProperties[indexMissingProperty];
				const extraction = ZIP64_EXTRACTION[max];
				values.push(extraction.getValue(extraFieldView, offset));
				offset += extraction.bytes;
			}
		} catch (error) {
			if (localDirectory) {
				return false;
			}
			throw error;
		}
		missingProperties.forEach(([propertyName], indexMissingProperty) => {
			directory[propertyName] = extraFieldZip64[propertyName] = values[indexMissingProperty];
		});
		return true;
	}

	function readExtraFieldUnicode(extraFieldUnicode, propertyName, rawPropertyName, directory, fileEntry) {
		if (extraFieldUnicode.data.length < 5) {
			extraFieldUnicode.valid = false;
			return;
		}
		const extraFieldView = getDataView(extraFieldUnicode.data);
		const version = getUint8(extraFieldView, 0);
		Object.assign(extraFieldUnicode, {
			version,
			[propertyName]: decodeText(extraFieldUnicode.data.subarray(5)),
			valid: version == 1 && !fileEntry.bitFlag.languageEncodingFlag && matchesUnicodeFieldCrc32(extraFieldView, fileEntry[rawPropertyName])
		});
		if (extraFieldUnicode.valid) {
			directory[propertyName] = extraFieldUnicode[propertyName];
			directory[propertyName + PROPERTY_NAME_UTF8_SUFFIX] = true;
		}
	}

	function matchesUnicodeFieldCrc32(extraFieldView, rawValue) {
		const computedCrc32 = new Crc32();
		computedCrc32.append(rawValue);
		const computedCrc32View = getDataView(new Uint8Array(4));
		computedCrc32View.setUint32(0, computedCrc32.get(), true);
		return getUint32$1(extraFieldView, 1) == getUint32$1(computedCrc32View, 0);
	}

	function hasOtherUnicodePath({ extraFieldUnicodePath: lastExtraField, rawExtraField }, { extraFieldUnicodePath, rawFilename }) {
		if (!lastExtraField) {
			return false;
		}
		const rawSelectedFilename = extraFieldUnicodePath && extraFieldUnicodePath.valid ? extraFieldUnicodePath.data.subarray(5) : rawFilename;
		const rawExtraFieldView = getDataView(rawExtraField);
		let offset = 0;
		while (offset + 4 <= rawExtraField.length) {
			const dataOffset = offset + 4;
			const endOffset = dataOffset + getUint16$1(rawExtraFieldView, offset + 2);
			if (getUint16$1(rawExtraFieldView, offset) == EXTRAFIELD_TYPE_UNICODE_PATH) {
				const data = rawExtraField.subarray(dataOffset, endOffset);
				if (data.length >= 5 && matchesUnicodeFieldCrc32(getDataView(data), rawFilename) &&
					!equalBytes(data.subarray(5), rawSelectedFilename)) {
					return true;
				}
			}
			offset = endOffset;
		}
		return false;
	}

	function equalBytes(array, otherArray) {
		return array.length == otherArray.length && array.every((byteValue, indexByte) => byteValue == otherArray[indexByte]);
	}

	function readExtraFieldAES(extraFieldAES, directory, compressionMethod) {
		const extraFieldView = getDataView(extraFieldAES.data);
		const strength = getUint8(extraFieldView, 4);
		Object.assign(extraFieldAES, {
			vendorVersion: getUint8(extraFieldView, 0),
			vendorId: getUint8(extraFieldView, 2),
			strength,
			originalCompressionMethod: compressionMethod,
			compressionMethod: getUint16$1(extraFieldView, 5)
		});
		directory.compressionMethod = extraFieldAES.compressionMethod;
		if (extraFieldAES.vendorVersion != VENDOR_VERSION_AE_1$1) {
			directory.crc32 = UNDEFINED_VALUE;
		}
	}

	function readExtraFieldNTFS(extraFieldNTFS, directory) {
		const extraFieldView = getDataView(extraFieldNTFS.data);
		let offsetExtraField = 4;
		let tag1Data;
		try {
			while (offsetExtraField < extraFieldNTFS.data.length && !tag1Data) {
				const tagValue = getUint16$1(extraFieldView, offsetExtraField);
				const attributeSize = getUint16$1(extraFieldView, offsetExtraField + 2);
				if (tagValue == EXTRAFIELD_TYPE_NTFS_TAG1) {
					tag1Data = extraFieldNTFS.data.slice(offsetExtraField + 4, offsetExtraField + 4 + attributeSize);
				}
				offsetExtraField += 4 + attributeSize;
			}
		} catch {
			// ignored
		}
		if (tag1Data && tag1Data.length == 24) {
			const tag1View = getDataView(tag1Data);
			const rawLastModDate = tag1View.getBigUint64(0, true);
			const rawLastAccessDate = tag1View.getBigUint64(8, true);
			const rawCreationDate = tag1View.getBigUint64(16, true);
			Object.assign(extraFieldNTFS, {
				rawLastModDate,
				rawLastAccessDate,
				rawCreationDate
			});
			const extraFieldData = {};
			[
				[PROPERTY_NAME_LAST_MODIFICATION_DATE, rawLastModDate],
				[PROPERTY_NAME_LAST_ACCESS_DATE, rawLastAccessDate],
				[PROPERTY_NAME_CREATION_DATE, rawCreationDate]
			].forEach(([propertyName, rawDate]) => {
				if (!UNSET_NTFS_TIMES.includes(rawDate)) {
					extraFieldData[propertyName] = getDateNTFS$1(rawDate);
				}
			});
			Object.assign(extraFieldNTFS, extraFieldData);
			Object.assign(directory, extraFieldData, { rawLastAccessDate, rawCreationDate });
		}
	}

	function readExtraFieldUnixDates(extraField, directory) {
		if (extraField.data.length < 8) {
			return;
		}
		const extraFieldView = getDataView(extraField.data);
		const lastAccessDate = new Date((getUint32$1(extraFieldView, 0) | 0) * 1000);
		const lastModDate = new Date((getUint32$1(extraFieldView, 4) | 0) * 1000);
		const extraFieldData = { lastAccessDate, lastModDate };
		if (extraField.data.length >= 12) {
			extraFieldData.uid = getUint16$1(extraFieldView, 8);
			extraFieldData.gid = getUint16$1(extraFieldView, 10);
		}
		Object.assign(extraField, extraFieldData);
		Object.assign(directory, extraFieldData);
	}

	function readExtraFieldUnix(extraField, directory, isInfoZip) {
		try {
			const view = getDataView(extraField.data);
			let uid, gid;
			if (isInfoZip) {
				let offset = 0;
				const version = getUint8(view, offset++);
				const uidSize = getUint8(view, offset++);
				uid = unpackUnixId(extraField.data.subarray(offset, offset + uidSize));
				offset += uidSize;
				const gidSize = getUint8(view, offset++);
				gid = unpackUnixId(extraField.data.subarray(offset, offset + gidSize));
				Object.assign(extraField, { version, uid, gid });
			} else if (extraField.data.length >= 4) {
				uid = getUint16$1(view, 0);
				gid = getUint16$1(view, 2);
				Object.assign(extraField, { uid, gid });
			}
			if (uid !== UNDEFINED_VALUE) {
				directory.uid = uid;
			}
			if (gid !== UNDEFINED_VALUE) {
				directory.gid = gid;
			}
			return uid !== UNDEFINED_VALUE || gid !== UNDEFINED_VALUE;
		} catch {
			// ignored
		}
	}

	function unpackUnixId(bytes) {
		const buffer = new Uint8Array(4);
		buffer.set(bytes, 0);
		const view = new DataView(buffer.buffer, buffer.byteOffset, 4);
		return view.getUint32(0, true);
	}

	function readExtraFieldExtendedTimestamp(extraFieldExtendedTimestamp, directory, localDirectory) {
		if (!extraFieldExtendedTimestamp.data.length) {
			return;
		}
		const extraFieldView = getDataView(extraFieldExtendedTimestamp.data);
		const flags = getUint8(extraFieldView, 0);
		const timeProperties = [];
		const timeRawProperties = [];
		if (localDirectory) {
			if ((flags & 0x1) == 0x1) {
				timeProperties.push(PROPERTY_NAME_LAST_MODIFICATION_DATE);
				timeRawProperties.push(PROPERTY_NAME_RAW_LAST_MODIFICATION_DATE);
			}
			if ((flags & 0x2) == 0x2) {
				timeProperties.push(PROPERTY_NAME_LAST_ACCESS_DATE);
				timeRawProperties.push(PROPERTY_NAME_RAW_LAST_ACCESS_DATE);
			}
			if ((flags & 0x4) == 0x4) {
				timeProperties.push(PROPERTY_NAME_CREATION_DATE);
				timeRawProperties.push(PROPERTY_NAME_RAW_CREATION_DATE);
			}
		} else if (extraFieldExtendedTimestamp.data.length >= 5) {
			timeProperties.push(PROPERTY_NAME_LAST_MODIFICATION_DATE);
			timeRawProperties.push(PROPERTY_NAME_RAW_LAST_MODIFICATION_DATE);
		}
		let offset = 1;
		timeProperties.forEach((propertyName, indexProperty) => {
			if (extraFieldExtendedTimestamp.data.length >= offset + 4) {
				const time = getUint32$1(extraFieldView, offset);
				directory[propertyName] = extraFieldExtendedTimestamp[propertyName] = new Date((time | 0) * 1000);
				const rawPropertyName = timeRawProperties[indexProperty];
				extraFieldExtendedTimestamp[rawPropertyName] = time;
			}
			offset += 4;
		});
	}

	function createReadRanges() {
		return { indexes: new Set(), sortedRanges: [], pendingRanges: [] };
	}

	async function detectOverlappingEntry({
		reader,
		fileEntry,
		index,
		offset,
		crc32,
		compressedSize,
		uncompressedSize,
		dataOffset,
		dataDescriptor,
		extraFieldZip64,
		readRanges
	}) {
		let dataDescriptorLength = 0;
		if (dataDescriptor) {
			const zip64 = Boolean(extraFieldZip64);
			const localDataDescriptor = await readLocalDataDescriptor(reader, dataOffset + compressedSize, { crc32, compressedSize, uncompressedSize, zip64 });
			if (localDataDescriptor) {
				fileEntry.localDirectory.dataDescriptor = localDataDescriptor;
				dataDescriptorLength = getDataDescriptorLength(localDataDescriptor.zip64, localDataDescriptor.signature);
			} else {
				dataDescriptorLength = getDataDescriptorLength(zip64, false);
			}
		}
		const range = {
			start: offset,
			end: dataOffset + compressedSize + dataDescriptorLength,
			fileEntry
		};
		const { indexes, sortedRanges, pendingRanges } = readRanges;
		if (!indexes.has(index)) {
			const overlappingRange = findOverlappingRange(sortedRanges, range) || pendingRanges.find(otherRange => rangesOverlap(range, otherRange));
			if (overlappingRange) {
				const error = new Error(ERR_OVERLAPPING_ENTRY);
				error.overlappingEntry = overlappingRange.fileEntry;
				throw error;
			}
			indexes.add(index);
			pendingRanges.push(range);
			if (pendingRanges.length * pendingRanges.length > sortedRanges.length) {
				pendingRanges.sort((range, otherRange) => range.start - otherRange.start);
				readRanges.sortedRanges = mergeRanges(sortedRanges, pendingRanges);
				pendingRanges.length = 0;
			}
		}
	}

	function findOverlappingRange(sortedRanges, range) {
		let low = 0;
		let high = sortedRanges.length;
		while (low < high) {
			const middle = (low + high) >>> 1;
			if (sortedRanges[middle].start < range.start) {
				low = middle + 1;
			} else {
				high = middle;
			}
		}
		const previousRange = sortedRanges[low - 1];
		const nextRange = sortedRanges[low];
		if (previousRange && rangesOverlap(range, previousRange)) {
			return previousRange;
		}
		if (nextRange && rangesOverlap(range, nextRange)) {
			return nextRange;
		}
	}

	function rangesOverlap(range, otherRange) {
		return range.start < otherRange.end && otherRange.start < range.end;
	}

	function mergeRanges(sortedRanges, pendingRanges) {
		const mergedRanges = [];
		let indexSorted = 0;
		let indexPending = 0;
		while (indexSorted < sortedRanges.length || indexPending < pendingRanges.length) {
			if (indexPending == pendingRanges.length || (indexSorted < sortedRanges.length && sortedRanges[indexSorted].start < pendingRanges[indexPending].start)) {
				mergedRanges.push(sortedRanges[indexSorted++]);
			} else {
				mergedRanges.push(pendingRanges[indexPending++]);
			}
		}
		return mergedRanges;
	}

	async function readLocalDataDescriptor(reader, offset, { crc32, compressedSize, uncompressedSize, zip64 }) {
		const maxLength = DATA_DESCRIPTOR_RECORD_ZIP_64_LENGTH + DATA_DESCRIPTOR_RECORD_SIGNATURE_LENGTH;
		const length = Math.min(maxLength, Math.max(0, reader.size - offset));
		const dataDescriptorArray = length ? await readUint8Array(reader, offset, length) : EMPTY_UINT8_ARRAY;
		const dataDescriptorView = getDataView(dataDescriptorArray);
		const candidates = [[zip64, true], [zip64, false], [!zip64, true], [!zip64, false]]
			.map(([zip64Layout, signature]) => readDataDescriptor(dataDescriptorView, zip64Layout, signature))
			.filter(candidate => candidate && candidate.compressedSize == compressedSize && candidate.uncompressedSize == uncompressedSize);
		return candidates.find(candidate => candidate.crc32 == crc32) || candidates[0] ||
			readDataDescriptor(dataDescriptorView, zip64, true) || readDataDescriptor(dataDescriptorView, zip64, false);
	}

	async function getEntryDataDescriptorLength(reader, offset, { crc32, compressedSize, uncompressedSize, extraFieldZip64 }) {
		const dataDescriptor = await readLocalDataDescriptor(reader, offset, { crc32, compressedSize, uncompressedSize, zip64: Boolean(extraFieldZip64) });
		if (dataDescriptor && dataDescriptor.compressedSize == compressedSize && dataDescriptor.uncompressedSize == uncompressedSize) {
			return getDataDescriptorLength(dataDescriptor.zip64, dataDescriptor.signature);
		}
	}

	function readDataDescriptor(dataDescriptorView, zip64, signature) {
		const offset = signature ? DATA_DESCRIPTOR_RECORD_SIGNATURE_LENGTH : 0;
		if (dataDescriptorView.byteLength < getDataDescriptorLength(zip64, signature) ||
			(signature && getUint32$1(dataDescriptorView, 0) != DATA_DESCRIPTOR_RECORD_SIGNATURE)) {
			return UNDEFINED_VALUE;
		}
		const crc32 = getUint32$1(dataDescriptorView, offset);
		let compressedSize;
		let uncompressedSize;
		try {
			if (zip64) {
				compressedSize = getBigUint64(dataDescriptorView, offset + 4);
				uncompressedSize = getBigUint64(dataDescriptorView, offset + 12);
			} else {
				compressedSize = getUint32$1(dataDescriptorView, offset + 4);
				uncompressedSize = getUint32$1(dataDescriptorView, offset + 8);
			}
		} catch {
			return UNDEFINED_VALUE;
		}
		return { signature, zip64, crc32, compressedSize, uncompressedSize };
	}

	function getDataDescriptorLength(zip64, signature) {
		return (zip64 ? DATA_DESCRIPTOR_RECORD_ZIP_64_LENGTH : DATA_DESCRIPTOR_RECORD_LENGTH) + (signature ? DATA_DESCRIPTOR_RECORD_SIGNATURE_LENGTH : 0);
	}

	function getDiskOffset$1(reader, diskNumber) {
		return reader.getDiskOffset ? reader.getDiskOffset(diskNumber) : 0;
	}

	async function startsWithSplitZipSignature$1(reader) {
		return await getFirstSignature(reader) == SPLIT_ZIP_FILE_SIGNATURE;
	}

	async function startsWithSplitZipMarker(reader) {
		const signature = await getFirstSignature(reader);
		return signature == SPLIT_ZIP_FILE_SIGNATURE || signature == TEMPORARY_SPLIT_ZIP_FILE_SIGNATURE;
	}

	async function getFirstSignature(reader) {
		const signatureArray = await readUint8Array(reader, 0, SPLIT_ZIP_FILE_SIGNATURE_LENGTH);
		return getUint32$1(getDataView(signatureArray));
	}

	function isStrictnessValue(value) {
		return value === STRICTNESS_STRICT || value === STRICTNESS_BALANCED || value === STRICTNESS_TOLERANT;
	}

	function getDecodableOutputSize(outputSize, compressedSize, compressed) {
		return Math.min(outputSize, compressed ? compressedSize * MAX_DEFLATE_EXPANSION_RATIO : compressedSize);
	}

	function getStrictness(options, inheritedOptions) {
		return resolveStrictness(options, resolveStrictness(inheritedOptions, STRICTNESS_BALANCED));
	}

	function resolveStrictness(options, inheritedStrictness) {
		const strictness = options[OPTION_STRICTNESS];
		if (strictness !== UNDEFINED_VALUE) {
			if (!isStrictnessValue(strictness)) {
				throw new Error(ERR_INVALID_STRICTNESS);
			}
			return strictness;
		}
		const checkAmbiguity = options[OPTION_CHECK_AMBIGUITY];
		if (checkAmbiguity === UNDEFINED_VALUE) {
			return inheritedStrictness;
		}
		if (checkAmbiguity) {
			return STRICTNESS_STRICT;
		}
		return inheritedStrictness == STRICTNESS_TOLERANT ? STRICTNESS_TOLERANT : STRICTNESS_BALANCED;
	}

	function getCheckLocalDirectory(checkLocalDirectory, strictness) {
		if (checkLocalDirectory === UNDEFINED_VALUE) {
			return strictness != STRICTNESS_TOLERANT;
		}
		return Boolean(checkLocalDirectory);
	}

	function getCheckLocalFilename(checkLocalFilename, strictness) {
		if (checkLocalFilename === UNDEFINED_VALUE) {
			return strictness == STRICTNESS_STRICT;
		}
		return Boolean(checkLocalFilename);
	}

	function getFilenameValidation(filenameValidation, strictness) {
		if (filenameValidation === UNDEFINED_VALUE) {
			return strictness;
		}
		if (!isStrictnessValue(filenameValidation)) {
			throw new Error(ERR_INVALID_FILENAME_VALIDATION);
		}
		return filenameValidation;
	}

	function isUnsafeFilename(filename, filenameValidation) {
		if (filenameValidation == STRICTNESS_TOLERANT) {
			return false;
		}
		const pathParts = filename.split("/");
		if (pathParts.length > 1 && pathParts[pathParts.length - 1] === "") {
			pathParts.pop();
		}
		if (PARENT_DIRECTORY_REGEXP.test(filename) || filename.startsWith("/") || filename.startsWith("\\") || DRIVE_LETTER_REGEXP.test(filename)) {
			return true;
		}
		return filenameValidation == STRICTNESS_STRICT && (pathParts.some(pathPart => DOTS_AND_SPACES_REGEXP.test(pathPart)) || filename.includes("\0"));
	}

	function getMaxAppendedDataSize(maxAppendedDataSize, strictness) {
		if (maxAppendedDataSize !== UNDEFINED_VALUE) {
			const size = toNumber(maxAppendedDataSize);
			if (typeof size != NUMBER_TYPE || Number.isNaN(size) || size < 0) {
				throw new Error(ERR_INVALID_MAX_APPENDED_DATA_SIZE);
			}
			return size;
		}
		if (strictness == STRICTNESS_STRICT) {
			return 0;
		}
		if (strictness == STRICTNESS_TOLERANT) {
			return Infinity;
		}
		return MAX_16_BITS;
	}

	async function findEndOfCentralDirectory(reader, rejectAmbiguous, maxAppendedDataSize) {
		const { size } = reader;
		const anchoredLength = Math.min(size, END_OF_CENTRAL_DIR_LENGTH + MAX_16_BITS);
		const remoteProbeBudget = { remaining: MAX_END_OF_CENTRAL_DIR_PROBES };
		const recordsScanBudget = { remaining: MAX_PRECEDING_RECORDS_SCANS };
		let endOfDirectoryInfo;
		let plausibleEndOfDirectoryInfo;
		let endOfDirectoryReachingEndCount = 0;
		let lastSignatureOffset;
		for await (const [anchoredView, anchoredOffset, anchoredArray, indexByte, offset] of scanEndOfCentralDirectory(reader, anchoredLength)) {
			if (lastSignatureOffset === UNDEFINED_VALUE) {
				lastSignatureOffset = offset;
			}
			const commentLength = getUint16$1(anchoredView, indexByte + 20);
			if (offset + END_OF_CENTRAL_DIR_LENGTH + commentLength == size) {
				const reachability = await getCentralDirectoryReachability(reader, anchoredView, anchoredOffset, indexByte, offset, size, remoteProbeBudget, recordsScanBudget);
				if (reachability == CENTRAL_DIRECTORY_REACHABLE || (reachability == CENTRAL_DIRECTORY_UNDECIDED && endOfDirectoryInfo)) {
					if (!endOfDirectoryInfo) {
						endOfDirectoryInfo = getEndOfCentralDirectoryInfo(anchoredArray, indexByte, offset);
					}
					endOfDirectoryReachingEndCount++;
					if (!rejectAmbiguous || endOfDirectoryReachingEndCount > 1) {
						break;
					}
				} else if (reachability == CENTRAL_DIRECTORY_PLAUSIBLE && !plausibleEndOfDirectoryInfo) {
					plausibleEndOfDirectoryInfo = getEndOfCentralDirectoryInfo(anchoredArray, indexByte, offset);
				}
			}
		}
		if (!endOfDirectoryInfo) {
			endOfDirectoryInfo = plausibleEndOfDirectoryInfo;
		}
		if (!endOfDirectoryInfo) {
			endOfDirectoryInfo = await seekEndOfCentralDirectory(reader, maxAppendedDataSize, remoteProbeBudget, recordsScanBudget);
		}
		return { endOfDirectoryInfo, endOfDirectoryReachingEndCount, lastSignatureOffset };
	}

	async function seekEndOfCentralDirectory(reader, maxAppendedDataSize, remoteProbeBudget, recordsScanBudget) {
		const { size } = reader;
		const searchLength = Math.min(size, maxAppendedDataSize == Infinity ? size :
			END_OF_CENTRAL_DIR_LENGTH + MAX_16_BITS + maxAppendedDataSize);
		let firstSignatureInfo, plausibleInfo;
		for await (const [searchView, searchOffset, searchArray, indexByte, offset] of scanEndOfCentralDirectory(reader, searchLength)) {
			const record = getEndOfCentralDirectoryInfo(searchArray, indexByte, offset);
			if (!firstSignatureInfo) {
				firstSignatureInfo = record;
			}
			const reachability = await getCentralDirectoryReachability(reader, searchView, searchOffset, indexByte, offset, size, remoteProbeBudget, recordsScanBudget);
			if (reachability == CENTRAL_DIRECTORY_REACHABLE) {
				return record;
			}
			if (reachability == CENTRAL_DIRECTORY_PLAUSIBLE && !plausibleInfo) {
				plausibleInfo = record;
			}
		}
		return plausibleInfo || firstSignatureInfo;
	}

	async function* scanEndOfCentralDirectory(reader, scanLength) {
		const scanOffset = reader.size - scanLength;
		const scanArray = await readUint8Array(reader, scanOffset, scanLength);
		const scanView = getDataView(scanArray);
		for (let indexByte = scanArray.length - END_OF_CENTRAL_DIR_LENGTH; indexByte >= 0; indexByte--) {
			if (getUint32$1(scanView, indexByte) == END_OF_CENTRAL_DIR_SIGNATURE) {
				yield [scanView, scanOffset, scanArray, indexByte, scanOffset + indexByte];
			}
		}
	}

	function getEndOfCentralDirectoryInfo(scanArray, indexByte, offset) {
		return { offset, buffer: new Uint8Array(scanArray.subarray(indexByte, indexByte + END_OF_CENTRAL_DIR_LENGTH)).buffer };
	}

	async function getCentralDirectoryReachability(reader, view, anchoredOffset, indexByte, offset, size, remoteProbeBudget, recordsScanBudget) {
		const filesLength = getUint16$1(view, indexByte + 10);
		const directoryDataLength = getUint32$1(view, indexByte + 12);
		const directoryDataOffset = getUint32$1(view, indexByte + 16);
		if (filesLength == MAX_16_BITS || directoryDataLength == MAX_32_BITS || directoryDataOffset == MAX_32_BITS) {
			return await hasZip64Locator() ? CENTRAL_DIRECTORY_REACHABLE : getUnreachableResult();
		}
		if (!filesLength && !directoryDataLength) {
			return CENTRAL_DIRECTORY_PLAUSIBLE;
		}
		const directoryDiskNumber = getUint16$1(view, indexByte + 6);
		for (const centralDirectoryOffset of [offset - directoryDataLength, getDiskOffset$1(reader, directoryDiskNumber) + directoryDataOffset]) {
			if (await readSignature(reader, view, anchoredOffset, centralDirectoryOffset, size, remoteProbeBudget) == CENTRAL_FILE_HEADER_SIGNATURE) {
				return CENTRAL_DIRECTORY_REACHABLE;
			}
		}
		if (directoryDataLength <= offset && recordsScanBudget.remaining > 0) {
			recordsScanBudget.remaining--;
			const zip64EndOfDirectoryOffset = await hasZip64Locator() ?
				await findZip64EndOfDirectoryOffset(reader, offset - ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH) :
				UNDEFINED_VALUE;
			const recordsOffset = zip64EndOfDirectoryOffset === UNDEFINED_VALUE ? offset : zip64EndOfDirectoryOffset;
			if (await pointsAtDirectory(reader, recordsOffset - directoryDataLength)) {
				return CENTRAL_DIRECTORY_REACHABLE;
			}
			const signatureRecordOffset = await findDigitalSignatureRecordOffset(reader, recordsOffset);
			if (signatureRecordOffset !== UNDEFINED_VALUE && await pointsAtDirectory(reader, signatureRecordOffset - directoryDataLength)) {
				return CENTRAL_DIRECTORY_REACHABLE;
			}
		}
		return getUnreachableResult();

		async function hasZip64Locator() {
			const locatorOffset = offset - ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH;
			return await readSignature(reader, view, anchoredOffset, locatorOffset, size, remoteProbeBudget) == ZIP64_END_OF_CENTRAL_DIR_LOCATOR_SIGNATURE;
		}

		function getUnreachableResult() {
			return remoteProbeBudget.remaining > 0 && recordsScanBudget.remaining > 0 ? CENTRAL_DIRECTORY_UNREACHABLE : CENTRAL_DIRECTORY_UNDECIDED;
		}
	}

	async function readSignature(reader, view, anchoredOffset, signatureOffset, size, remoteProbeBudget) {
		if (signatureOffset < 0 || signatureOffset + 4 > size) {
			return UNDEFINED_VALUE;
		}
		if (signatureOffset >= anchoredOffset) {
			return getUint32$1(view, signatureOffset - anchoredOffset);
		}
		if (remoteProbeBudget.remaining > 0) {
			remoteProbeBudget.remaining--;
			const signatureArray = await readUint8Array(reader, signatureOffset, 4);
			return getUint32$1(getDataView(signatureArray), 0);
		}
		return UNDEFINED_VALUE;
	}

	function validateLocalDirectory(zipEntry, localDirectory, rawLocalFilename, { checkLocalFilename, reject, strict, warnings }) {
		const { rawFilename } = zipEntry;
		const maskedLocalDirectory = zipEntry.decryptedDirectory &&
			(localDirectory.rawBitFlag & BITFLAG_MASKED_LOCAL_HEADERS) == BITFLAG_MASKED_LOCAL_HEADERS;
		if (checkLocalFilename && !maskedLocalDirectory &&
			(!equalBytes(rawLocalFilename, rawFilename) || hasOtherUnicodePath(localDirectory, zipEntry))) {
			reportAmbiguity(reject, warnings, WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME);
		}
		if ((localDirectory.rawBitFlag & BITFLAG_AMBIGUITY_MASK) != (zipEntry.rawBitFlag & BITFLAG_AMBIGUITY_MASK)) {
			reportAmbiguity(reject, warnings, WARNING_MISMATCHED_LOCAL_FILE_HEADER_BIT_FLAG);
		}
		if (localDirectory.compressionMethod != zipEntry.compressionMethod) {
			reportAmbiguity(reject, warnings, WARNING_MISMATCHED_LOCAL_FILE_HEADER_COMPRESSION_METHOD);
		}
		const mismatchedValues = maskedLocalDirectory ? [] : CRC32_AND_SIZES_PROPERTIES
			.filter(propertyName => localDirectory[propertyName] != zipEntry[propertyName])
			.map(propertyName => localDirectory[propertyName]);
		if (mismatchedValues.length) {
			const { dataDescriptor } = localDirectory.bitFlag;
			if (!dataDescriptor && CRC32_AND_SIZES_PROPERTIES.some(propertyName => localDirectory[propertyName])) {
				reportAmbiguity(reject, warnings, WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES);
			} else if (!dataDescriptor || mismatchedValues.some(value => value && value != MAX_32_BITS)) {
				reportAmbiguity(reject && strict, warnings, WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES);
			}
		}
	}

	function validateDataDescriptor(zipEntry, localDirectory, warnings) {
		const { dataDescriptor } = localDirectory;
		const maskedLocalDirectory = zipEntry.decryptedDirectory &&
			(localDirectory.rawBitFlag & BITFLAG_MASKED_LOCAL_HEADERS) == BITFLAG_MASKED_LOCAL_HEADERS;
		if (dataDescriptor && !maskedLocalDirectory &&
			((zipEntry.crc32 !== UNDEFINED_VALUE && dataDescriptor.crc32 != zipEntry.crc32) ||
				dataDescriptor.compressedSize != zipEntry.compressedSize ||
				dataDescriptor.uncompressedSize != zipEntry.uncompressedSize)) {
			reportAmbiguity(!warnings, warnings, WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES);
		}
	}

	function reportAmbiguity(reject, warnings, reason, filename) {
		if (reject) {
			throwAmbiguousArchive(reason);
		} else {
			addWarning(warnings, reason, filename);
		}
	}

	function throwAmbiguousArchive(reason) {
		const error = new Error(ERR_AMBIGUOUS_ARCHIVE);
		error.reason = reason;
		throw error;
	}

	function getOptionValue$1(zipReader, options, name) {
		return options[name] === UNDEFINED_VALUE ? zipReader.options[name] : options[name];
	}

	function getFunctionOptionValue$1(zipReader, options, name) {
		return checkFunctionOption(getOptionValue$1(zipReader, options, name));
	}


	function getDate(timeRaw) {
		const date = (timeRaw & 0xffff0000) >> 16, time = timeRaw & MAX_16_BITS;
		const result = new Date(1980 + ((date & 0xFE00) >> 9), ((date & 0x01E0) >> 5) - 1, date & 0x001F, (time & 0xF800) >> 11, (time & 0x07E0) >> 5, (time & 0x001F) * 2, 0);
		return result < MIN_DATE ? MIN_DATE : result;
	}

	function getDateNTFS$1(timeRaw) {
		return new Date((Number((timeRaw / BigInt(10000)) - BigInt(11644473600000))));
	}

	function getUint8(view, offset) {
		return view.getUint8(offset);
	}

	function getUint16$1(view, offset) {
		return view.getUint16(offset, true);
	}

	function getUint32$1(view, offset) {
		return view.getUint32(offset, true);
	}

	function getBigUint64(view, offset) {
		if (!hasSafeUint64(view, offset)) {
			throw new Error(ERR_UNSUPPORTED_UINT64);
		}
		return Number(view.getBigUint64(offset, true));
	}

	function hasSafeUint64(view, offset) {
		return view.getBigUint64(offset, true) <= MAX_SAFE_UINT64;
	}

	var zipReader = /*#__PURE__*/Object.freeze({
		__proto__: null,
		ERR_AMBIGUOUS_ARCHIVE: ERR_AMBIGUOUS_ARCHIVE,
		ERR_BAD_FORMAT: ERR_BAD_FORMAT,
		ERR_CENTRAL_DIRECTORY_NOT_FOUND: ERR_CENTRAL_DIRECTORY_NOT_FOUND,
		ERR_CODEC_OUT_OF_MEMORY: ERR_CODEC_OUT_OF_MEMORY,
		ERR_ENCRYPTED: ERR_ENCRYPTED,
		ERR_ENCRYPTED_CENTRAL_DIRECTORY: ERR_ENCRYPTED_CENTRAL_DIRECTORY,
		ERR_ENTRY_DATA_OUT_OF_BOUNDS: ERR_ENTRY_DATA_OUT_OF_BOUNDS,
		ERR_EOCDR_LOCATOR_ZIP64_NOT_FOUND: ERR_EOCDR_LOCATOR_ZIP64_NOT_FOUND,
		ERR_EOCDR_NOT_FOUND: ERR_EOCDR_NOT_FOUND,
		ERR_EXTRAFIELD_ZIP64_NOT_FOUND: ERR_EXTRAFIELD_ZIP64_NOT_FOUND,
		ERR_INVALID_AUTHENTICATION_CODE: ERR_INVALID_AUTHENTICATION_CODE,
		ERR_INVALID_COMPRESSED_DATA: ERR_INVALID_COMPRESSED_DATA,
		ERR_INVALID_CRC32: ERR_INVALID_CRC32,
		ERR_INVALID_FILENAME_VALIDATION: ERR_INVALID_FILENAME_VALIDATION,
		ERR_INVALID_MAX_APPENDED_DATA_SIZE: ERR_INVALID_MAX_APPENDED_DATA_SIZE,
		ERR_INVALID_PASSWORD: ERR_INVALID_PASSWORD,
		ERR_INVALID_STRICTNESS: ERR_INVALID_STRICTNESS,
		ERR_INVALID_UNCOMPRESSED_SIZE: ERR_INVALID_UNCOMPRESSED_SIZE,
		ERR_LOCAL_FILE_HEADER_NOT_FOUND: ERR_LOCAL_FILE_HEADER_NOT_FOUND,
		ERR_OVERLAPPING_ENTRY: ERR_OVERLAPPING_ENTRY,
		ERR_SPLIT_ZIP_FILE: ERR_SPLIT_ZIP_FILE,
		ERR_UNSAFE_FILENAME: ERR_UNSAFE_FILENAME,
		ERR_UNSUPPORTED_COMPRESSION: ERR_UNSUPPORTED_COMPRESSION,
		ERR_UNSUPPORTED_ENCRYPTION: ERR_UNSUPPORTED_ENCRYPTION,
		ERR_UNSUPPORTED_UINT64: ERR_UNSUPPORTED_UINT64,
		ERR_WORKER_STARTUP_TIMEOUT: ERR_WORKER_STARTUP_TIMEOUT,
		WARNING_APPENDED_DATA: WARNING_APPENDED_DATA,
		WARNING_COMPRESSED_PATCHED_DATA: WARNING_COMPRESSED_PATCHED_DATA,
		WARNING_DIRECTORY_WITH_DATA: WARNING_DIRECTORY_WITH_DATA,
		WARNING_DUPLICATE_FILENAME: WARNING_DUPLICATE_FILENAME,
		WARNING_MALFORMED_EXTRA_FIELD: WARNING_MALFORMED_EXTRA_FIELD,
		WARNING_MISMATCHED_CENTRAL_DIRECTORY_OFFSET: WARNING_MISMATCHED_CENTRAL_DIRECTORY_OFFSET,
		WARNING_MISMATCHED_DISK_NUMBERS: WARNING_MISMATCHED_DISK_NUMBERS,
		WARNING_MISMATCHED_LOCAL_FILE_HEADER_BIT_FLAG: WARNING_MISMATCHED_LOCAL_FILE_HEADER_BIT_FLAG,
		WARNING_MISMATCHED_LOCAL_FILE_HEADER_COMPRESSION_METHOD: WARNING_MISMATCHED_LOCAL_FILE_HEADER_COMPRESSION_METHOD,
		WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES: WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES,
		WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME: WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME,
		WARNING_MISMATCHED_UNICODE_PATH: WARNING_MISMATCHED_UNICODE_PATH,
		WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY: WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY,
		WARNING_MISSING_ENCRYPTION_HEADER: WARNING_MISSING_ENCRYPTION_HEADER,
		WARNING_MISSING_ZIP64_EXTRA_FIELD: WARNING_MISSING_ZIP64_EXTRA_FIELD,
		WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY: WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY,
		WARNING_PREPENDED_CENTRAL_DIRECTORY: WARNING_PREPENDED_CENTRAL_DIRECTORY,
		WARNING_PREPENDED_DATA: WARNING_PREPENDED_DATA,
		WARNING_TRAILING_CENTRAL_DIRECTORY_DATA: WARNING_TRAILING_CENTRAL_DIRECTORY_DATA,
		WARNING_TRUNCATED_COMMENT: WARNING_TRUNCATED_COMMENT,
		WARNING_UNKNOWN_VERSION: WARNING_UNKNOWN_VERSION,
		WARNING_UNKNOWN_ZIP64_EXTENSIBLE_DATA: WARNING_UNKNOWN_ZIP64_EXTENSIBLE_DATA,
		WARNING_UNSORTED_CENTRAL_DIRECTORY: WARNING_UNSORTED_CENTRAL_DIRECTORY,
		WARNING_WRAPPED_ENTRIES_COUNT: WARNING_WRAPPED_ENTRIES_COUNT,
		ZipReader: ZipReader,
		ZipReaderStream: ZipReaderStream,
		getEntryDataDescriptorLength: getEntryDataDescriptorLength,
		getStrictness: getStrictness,
		isZipFile: isZipFile
	});

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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


	const ERR_DUPLICATED_NAME = "File already exists";
	const ERR_INVALID_COMMENT = "Zip file comment exceeds 64KB";
	const ERR_INVALID_COMMENT_TYPE = "Invalid zip file comment (must be a Uint8Array)";
	const ERR_INVALID_ENTRY_COMMENT = "File entry comment exceeds 64KB";
	const ERR_INVALID_ENTRY_COMMENT_TYPE = "Invalid file entry comment (must be a string)";
	const ERR_INVALID_DATE = "Invalid date (must be a valid Date instance)";
	const ERR_INVALID_ENTRY_NAME = "File entry name exceeds 64KB";
	const ERR_INVALID_VERSION = "Invalid version (must be integer 0..65535)";
	const ERR_INVALID_ENCRYPTION_STRENGTH = "The strength must equal 1, 2, or 3";
	const ERR_UNSUPPORTED_ENCRYPTION_USDZ = "Encryption is not supported in USDZ files";
	const ERR_UNSUPPORTED_SPLIT_USDZ = "Split zip files are not supported in USDZ files";
	const ERR_UNSUPPORTED_ENCRYPTION_PASS_THROUGH = "Encryption is not supported when the 'passThrough' option is set to true (use 'compressed' instead)";
	const ERR_INVALID_EXTRAFIELD = "Invalid extra field (must be a Map)";
	const ERR_INVALID_EXTRAFIELD_TYPE = "Invalid extra field type (must be integer 0..65535)";
	const ERR_INVALID_EXTRAFIELD_DATA_TYPE = "Invalid extra field data (must be a Uint8Array)";
	const ERR_INVALID_EXTRAFIELD_DATA = "Extra field data exceeds 64KB";
	const MIN_UNIX_TIME = -2147483648;
	const MAX_UNIX_TIME = 2147483647;
	const UNSET_NTFS_TIME = BigInt(0);
	const MIN_NTFS_TIME = BigInt(1);
	const MAX_NTFS_TIME = BigInt("0x7fffffffffffffff");
	const ERR_UNSUPPORTED_FORMAT = "Zip64 is not supported (set the 'zip64' option to 'true')";
	const ERR_UNDEFINED_UNCOMPRESSED_SIZE = "Undefined uncompressed size";
	const ERR_UNDEFINED_COMPRESSION_METHOD = "Undefined compression method";
	const ERR_UNDEFINED_CRC32 = "Undefined CRC32";
	const ERR_UNDETERMINED_SIZE = "Undetermined size";
	const ERR_UNDEFINED_READER = "Undefined reader";
	const ERR_INVALID_READER = "Invalid reader (must be a Reader instance, a ReadableStream instance, or an object with a 'readable' property)";
	const ERR_ZIP_WRITER_CLOSED = "Zip writer is closing or closed";
	const ERR_ZIP_NOT_EMPTY = "Zip file not empty";
	const ERR_INVALID_UID = "Invalid uid (must be integer 0..2^32-1)";
	const ERR_INVALID_GID = "Invalid gid (must be integer 0..2^32-1)";
	const ERR_INVALID_UNIX_MODE = "Invalid UNIX mode (must be integer 0..65535)";
	const ERR_INVALID_UNIX_EXTRA_FIELD_TYPE = "Invalid unixExtraFieldType (must be 'infozip' or 'unix')";
	const ERR_INVALID_UNIX_ID_SIZE = "uid/gid must be 0..65535 for unixExtraFieldType 'unix' (use 'infozip' for larger ids)";
	const ERR_INVALID_MSDOS_ATTRIBUTES = "Invalid msdosAttributesRaw (must be integer 0..255)";
	const ERR_INVALID_EXTERNAL_FILE_ATTRIBUTES = "Invalid externalFileAttributes (must be a 32-bit integer)";
	const ERR_INVALID_INTERNAL_FILE_ATTRIBUTES = "Invalid internalFileAttributes (must be integer 0..65535)";
	const ERR_INVALID_MSDOS_DATA = "Invalid msdosAttributes (must be an object with boolean flags)";
	const ERR_INVALID_DIRECTORY_ATTRIBUTES = "Invalid directory attributes (the entry has data but is not a directory)";
	const ERR_INVALID_LEVEL = "Invalid level (must be integer 0..9)";
	const ERR_INVALID_UNCOMPRESSED_SIZE_OPTION = "Invalid uncompressedSize option (must be a non-negative integer)";
	const ERR_INVALID_SIGNATURE_DATA = "Signature data exceeds 64KB";
	const ERR_INVALID_ENTRY = "Invalid entry option (must be an entry returned by ZipReader#getEntries())";
	const ERR_ZIP_CRYPTO_LAST_MOD_DATE = "The last modification date of an entry encrypted with ZipCrypto cannot be changed when passThrough is set";
	const MIN_INT32 = -2147483648;
	const WARNING_COMPRESSION_UNAVAILABLE = "compression unavailable";
	const WARNING_CLAMPED_LAST_MODIFICATION_DATE = "clamped last modification date";

	const EXTRAFIELD_DATA_AES = new Uint8Array([0x07, 0x00, 0x02, 0x00, 0x41, 0x45, 0x03, 0x00, 0x00]);
	const EXTRAFIELD_OFFSET_AES_VENDOR_VERSION = 4;
	const EXTRAFIELD_OFFSET_AES_COMPRESSION_METHOD = 9;
	const EXTRAFIELD_USDZ_MAX_LENGTH = 67;
	const MIN_PRINTABLE_ASCII_CHARACTER_CODE = 0x20;
	const MAX_PRINTABLE_ASCII_CHARACTER_CODE = 0x7e;
	const VENDOR_VERSION_AE_1 = 1;
	const INFOZIP_EXTRA_FIELD_TYPE = "infozip";
	const UNIX_EXTRA_FIELD_TYPE = "unix";
	const LEVEL_BY_BITFLAG_LEVEL = [8, 9, 5, 3];
	const MAX_LEVEL = 9;

	class ZipWriter {

		constructor(writer, options = {}) {
			writer = new GenericWriter(writer);
			const { availableSize = INFINITY_VALUE, maxSize = INFINITY_VALUE } = writer;
			const addSplitZipSignature =
				availableSize > 0 && availableSize !== INFINITY_VALUE &&
				maxSize > 0 && maxSize !== INFINITY_VALUE;
			if (addSplitZipSignature && options[OPTION_USDZ]) {
				throw new Error(ERR_UNSUPPORTED_SPLIT_USDZ);
			}
			Object.assign(this, {
				writer,
				addSplitZipSignature,
				options,
				fileEntries: new Map(),
				filenames: new Set(),
				offset: options[OPTION_OFFSET] === UNDEFINED_VALUE ? writer.size || writer.writable.size || 0 : options[OPTION_OFFSET],
				initialOffset: options[OPTION_OFFSET] === UNDEFINED_VALUE ? 0 : options[OPTION_OFFSET] - (writer.size || writer.writable.size || 0),
				pendingAddFileCalls: new Set(),
				pendingErrors: [],
				activeEntries: 0,
				pendingEntries: [],
				warnings: [],
				bufferedWrites: 0,
				directWrites: 0,
				lastFileEntry: UNDEFINED_VALUE,
				archiveClosed: false
			});
			this.creationOffset = this.offset;
		}

		prependZip(reader) {
			return watchPromiseError(this, prependZipEntries(this, reader));
		}

		appendZip(reader, options = {}) {
			return watchPromiseError(this, appendZipEntries(this, reader, options));
		}

		add(name = "", reader, options = {}) {
			const zipWriter = this;
			const { pendingAddFileCalls } = zipWriter;
			const promiseAddFile = addFileEntry(zipWriter, name, reader, options);
			pendingAddFileCalls.add(promiseAddFile);
			const deletePendingAddFileCall = () => pendingAddFileCalls.delete(promiseAddFile);
			Promise.prototype.then.call(promiseAddFile, deletePendingAddFileCall, deletePendingAddFileCall);
			return watchPromiseError(zipWriter, promiseAddFile);
		}

		remove(entry) {
			if (this.archiveClosed) {
				return false;
			}
			const { filenames, fileEntries } = this;
			// deno-lint-ignore valid-typeof
			if (typeof entry == STRING_TYPE) {
				entry = fileEntries.get(entry);
			}
			if (entry && entry.filename !== UNDEFINED_VALUE) {
				const filename = getStoredFilename(entry);
				if (filenames.has(filename) && fileEntries.has(filename)) {
					filenames.delete(filename);
					fileEntries.delete(filename);
					return true;
				}
			}
			return false;
		}

		close(comment = EMPTY_UINT8_ARRAY, options = {}) {
			const zipWriter = this;
			if (!zipWriter.pendingClose) {
				zipWriter.pendingClose = closeArchive(zipWriter, comment, options).catch(error => {
					if (!zipWriter.archiveClosed) {
						zipWriter.pendingClose = UNDEFINED_VALUE;
					}
					throw error;
				});
			}
			return zipWriter.pendingClose;
		}

		[SYMBOL_ASYNC_DISPOSE]() {
			return this.close();
		}
	}

	async function closeArchive(zipWriter, comment, options) {
		const { pendingAddFileCalls, writer } = zipWriter;
		const { writable } = writer;
		if (!(comment instanceof Uint8Array)) {
			throw new Error(ERR_INVALID_COMMENT_TYPE);
		}
		if (getLength(comment) > MAX_16_BITS) {
			throw new Error(ERR_INVALID_COMMENT);
		}
		while (pendingAddFileCalls.size) {
			await Promise.allSettled(Array.from(pendingAddFileCalls));
		}
		zipWriter.archiveClosed = true;
		await closeFile(zipWriter, comment, options);
		const preventClose = !ownsWritable(writer) && getOptionValue(zipWriter, options, OPTION_PREVENT_CLOSE);
		if (!preventClose) {
			await writable.getWriter().close();
		}
		return getWriterData(writer);
	}

	async function checkPendingErrors(zipWriter) {
		await Promise.allSettled(zipWriter.pendingErrors.map(watcher => watcher.recorded));
		const unobservedWatchers = zipWriter.pendingErrors.filter(watcher => watcher.failed && !watcher.observed);
		if (unobservedWatchers.length) {
			const unobservedErrors = unobservedWatchers.map(watcher => watcher.error);
			unobservedWatchers.forEach(watcher => watcher.observed = true);
			const [error] = unobservedErrors;
			try {
				error.entryErrors = unobservedErrors;
			} catch {
				// ignored
			}
			throw error;
		}
	}

	class ZipWriterStream {

		constructor(options = {}) {
			const { readable, writable } = new TransformStream();
			this.readable = readable;
			this.zipWriter = new ZipWriter(writable, options);
			this.pendingAddFileCalls = new Set();
		}

		transform(path) {
			const zipWriter = this.zipWriter;
			let streamController;
			const { readable, writable } = new TransformStream({
				start(controller) {
					streamController = controller;
				},
				flush: () => void closeArchive()
			});
			watchAddFileCall(this, this.zipWriter.add(path, readable), error => streamController.error(error));
			return { readable: this.readable, writable };

			async function closeArchive() {
				try {
					await zipWriter.close();
				} catch (error) {
					await abortWritable(zipWriter, error);
				}
			}
		}

		writable(path) {
			let streamController;
			const { readable, writable } = new TransformStream({
				start(controller) {
					streamController = controller;
				}
			});
			watchAddFileCall(this, this.zipWriter.add(path, readable), error => streamController.error(error));
			return writable;
		}

		async close(comment = UNDEFINED_VALUE, options = {}) {
			const { zipWriter } = this;
			const results = await Promise.allSettled(Array.from(this.pendingAddFileCalls));
			const entryErrors = results.filter(result => result.status == "rejected").map(result => result.reason);
			if (entryErrors.length) {
				const [error] = entryErrors;
				try {
					error.entryErrors = entryErrors;
				} catch {
					// ignored
				}
				await abortWritable(zipWriter, error);
				throw error;
			}
			try {
				return await zipWriter.close(comment, options);
			} catch (error) {
				await abortWritable(zipWriter, error);
				throw error;
			}
		}
	}

	class WatchedPromise extends Promise {

		then(onFulfilled, onRejected) {
			const { watcher } = this;
			if (watcher) {
				watcher.observed = true;
			}
			return super.then(onFulfilled, onRejected);
		}
	}

	function getWriterData(writer) {
		return writer.getData ? writer.getData() : writer.writable;
	}

	function watchPromiseError(zipWriter, promise) {
		const watchedPromise = new WatchedPromise((resolve, reject) => Promise.prototype.then.call(promise, resolve, reject));
		const watcher = {};
		watchedPromise.watcher = watcher;
		watcher.recorded = Promise.prototype.then.call(watchedPromise, UNDEFINED_VALUE,
			error => Object.assign(watcher, { failed: true, error }));
		zipWriter.pendingErrors.push(watcher);
		return watchedPromise;
	}

	async function appendZipEntries(zipWriter, reader, options = {}) {
		if (zipWriter.archiveClosed) {
			throw new Error(ERR_ZIP_WRITER_CLOSED);
		}
		const { pendingAddFileCalls, filenames, fileEntries } = zipWriter;
		const filter = checkFunctionOption(options.filter);
		const readerOptions = checkReaderOptionsObject(options.readerOptions);
		const signal = checkSignalOption(readerOptions && readerOptions.signal);
		throwIfAborted(signal);
		while (pendingAddFileCalls.size) {
			await rejectOnAbort(Promise.allSettled(Array.from(pendingAddFileCalls)), signal);
		}
		throwIfAborted(signal);
		let resolveAppendZip;
		const promiseAppendZip = new Promise(resolve => resolveAppendZip = resolve);
		pendingAddFileCalls.add(promiseAppendZip);
		const appendedFilenames = [];
		let releaseLockWriter;
		try {
			reader = await rejectOnAbort(initSeekableReader(reader, signal), signal);
			const { ZipReader, getStrictness, getEntryDataDescriptorLength } = await Promise.resolve().then(function () { return zipReader; });
			const zipReader$1 = new ZipReader(reader, readerOptions);
			const checkLocalHeaders = getStrictness({}, zipReader$1.options) == STRICTNESS_STRICT;
			const keptEntries = [];
			let entries;
			try {
				entries = await zipReader$1.getEntries({ [GET_LOCAL_METADATA]: checkLocalHeaders });
				for (const entry of entries) {
					const keep = !filter || await filter(entry, getExistingEntry(fileEntries, getStoredFilename(entry)));
					throwIfAborted(signal);
					if (keep) {
						if (entry[GET_LOCAL_METADATA]) {
							await rejectOnAbort(entry[GET_LOCAL_METADATA]({}), signal);
						}
						keptEntries.push(entry);
					}
				}
			} finally {
				await zipReader$1.close();
			}
			await initStream(zipWriter.writer);
			throwIfAborted(signal);
			const { directoryOffset, entriesMissingZip64ExtraField } = zipReader$1;
			keptEntries.forEach(entry => {
				const filename = getStoredFilename(entry);
				if (entriesMissingZip64ExtraField.has(entry)) {
					throw new Error(ERR_EXTRAFIELD_ZIP64_NOT_FOUND);
				}
				if (filenames.has(filename)) {
					throw new Error(ERR_DUPLICATED_NAME);
				}
				filenames.add(filename);
				appendedFilenames.push(filename);
			});
			zipWriter.writerLocked = true;
			const { lockWriter } = zipWriter;
			zipWriter.lockWriter = new Promise(resolve => releaseLockWriter = () => {
				zipWriter.writerLocked = false;
				resolve();
			});
			await lockWriter;
			if (zipWriter.addSplitZipSignature) {
				delete zipWriter.addSplitZipSignature;
				if (filter || !await startsWithSplitZipSignature(reader)) {
					await writeData(zipWriter.writer, getSplitZipSignatureArray());
					zipWriter.offset += SPLIT_ZIP_FILE_SIGNATURE_LENGTH;
				}
			}
			const entryPositions = await copyZipData(zipWriter, reader, entries, keptEntries, directoryOffset, Boolean(filter), getEntryDataDescriptorLength);
			const appendedEntries = keptEntries.map(entry => {
				const {
					version,
					rawLastModDate,
					rawFilename,
					rawBitFlag,
					uncompressedSize,
					compressedSize,
					extraFieldZip64
				} = entry;
				let {
					compressionMethod,
					rawExtraField,
				} = entry;
				rawExtraField = removeExtraFieldZip64(rawExtraField || EMPTY_UINT8_ARRAY);
				if (entry.extraFieldAES) {
					compressionMethod = COMPRESSION_METHOD_AES;
				}
				const extraFieldLength = getLength(rawExtraField);
				const zip64UncompressedSize = Boolean(extraFieldZip64) && extraFieldZip64.uncompressedSize !== UNDEFINED_VALUE;
				const zip64CompressedSize = Boolean(extraFieldZip64) && extraFieldZip64.compressedSize !== UNDEFINED_VALUE;
				const {
					headerArray,
					headerView
				} = getHeaderArrayData({
					version,
					bitFlag: rawBitFlag,
					compressionMethod,
					uncompressedSize,
					compressedSize,
					rawLastModDate,
					rawFilename,
					zip64CompressedSize,
					zip64UncompressedSize,
					extraFieldLength
				});
				const { crc32 } = entry;
				if (crc32 !== UNDEFINED_VALUE) {
					setUint32(headerView, HEADER_OFFSET_SIGNATURE, crc32);
				}
				const { offset, diskNumberStart } = entryPositions.get(entry);
				return Object.assign({}, entry, {
					filename: getStoredFilename(entry),
					zip64Enabled: true,
					zip64UncompressedSize,
					zip64CompressedSize,
					offset,
					diskNumberStart,
					zip64DiskNumberStart: false,
					rawExtraFieldZip64: EMPTY_UINT8_ARRAY,
					rawExtraFieldAES: EMPTY_UINT8_ARRAY,
					rawExtraFieldExtendedTimestamp: EMPTY_UINT8_ARRAY,
					rawExtraFieldNTFS: EMPTY_UINT8_ARRAY,
					rawExtraFieldUnix: EMPTY_UINT8_ARRAY,
					rawCentralExtraFieldUnix: EMPTY_UINT8_ARRAY,
					rawExtraField,
					rawCentralExtraField: EMPTY_UINT8_ARRAY,
					headerArray,
					headerView
				});
			});
			appendedEntries.forEach(entry => fileEntries.set(entry.filename, entry));
		} catch (error) {
			appendedFilenames.forEach(filename => filenames.delete(filename));
			throw error;
		} finally {
			resolveAppendZip();
			pendingAddFileCalls.delete(promiseAppendZip);
			if (releaseLockWriter) {
				releaseLockWriter();
			}
		}
	}

	function getStoredFilename(entry) {
		return originalFilenames.has(entry) ? originalFilenames.get(entry) : entry.filename;
	}

	function getExistingEntry(fileEntries, filename) {
		const fileEntry = fileEntries.get(filename);
		return fileEntry ? new Entry(fileEntry) : UNDEFINED_VALUE;
	}

	async function prependZipEntries(zipWriter, reader) {
		if (zipWriter.filenames.size) {
			throw new Error(ERR_ZIP_NOT_EMPTY);
		}
		await appendZipEntries(zipWriter, reader);
	}

	async function addFileEntry(zipWriter, name, reader, options) {
		if (zipWriter.archiveClosed) {
			throw new Error(ERR_ZIP_WRITER_CLOSED);
		}
		options = Object.assign({}, options);
		const entry = options[OPTION_ENTRY];
		if (entry !== UNDEFINED_VALUE) {
			options = getDefinedOptions(options);
			if (options[PROPERTY_NAME_LAST_MODIFICATION_DATE] === null) {
				delete options[PROPERTY_NAME_LAST_MODIFICATION_DATE];
			}
			const passThrough = checkPassThroughOption(getOptionValue(zipWriter, options, OPTION_PASS_THROUGH));
			const { entryOptions, passThroughOptions } = getSourceEntryOptions(entry, passThrough,
				getOptionValue(zipWriter, options, PROPERTY_NAME_LAST_MODIFICATION_DATE));
			delete options[OPTION_ENTRY];
			options = Object.assign(entryOptions, passThroughOptions, options);
			preserveLastModDate(zipWriter, entry, options);
			if (passThrough === true && options[PROPERTY_NAME_ENCRYPTED] && options[PROPERTY_NAME_ZIPCRYPTO]) {
				if (passThroughOptions.dataDescriptor !== UNDEFINED_VALUE) {
					options[OPTION_DATA_DESCRIPTOR] = passThroughOptions.dataDescriptor;
				}
				checkZipCryptoDate(zipWriter, entry, options);
			}
		}
		if (getOptionValue(zipWriter, options, PROPERTY_NAME_DIRECTORY) && !name.endsWith(DIRECTORY_SIGNATURE)) {
			name += DIRECTORY_SIGNATURE;
		}
		if (zipWriter.filenames.has(name)) {
			throw new Error(ERR_DUPLICATED_NAME);
		}
		zipWriter.filenames.add(name);
		if (zipWriter.activeEntries < getConfiguration().maxWorkers) {
			zipWriter.activeEntries++;
		} else {
			try {
				await waitPendingEntry(zipWriter, checkSignalOption(getOptionValue(zipWriter, options, OPTION_SIGNAL)));
			} catch (error) {
				zipWriter.filenames.delete(name);
				throw error;
			}
		}
		try {
			return await addFile(zipWriter, name, reader, options);
		} catch (error) {
			zipWriter.filenames.delete(name);
			throw error;
		} finally {
			const pendingEntry = zipWriter.pendingEntries.shift();
			if (pendingEntry) {
				pendingEntry();
			} else {
				zipWriter.activeEntries--;
			}
		}
	}

	function waitPendingEntry({ pendingEntries }, signal) {
		return new Promise((resolve, reject) => {
			const startEntry = () => {
				stopListening();
				resolve();
			};
			pendingEntries.push(startEntry);
			const stopListening = listenAbort(signal, reason => {
				pendingEntries.splice(pendingEntries.indexOf(startEntry), 1);
				reject(reason);
			});
		});
	}

	async function abortWritable(zipWriter, error) {
		try {
			await zipWriter.writer.writable.abort(error);
		} catch {
			// ignored
		}
	}

	function watchAddFileCall(zipWriterStream, promiseAddFile, onerror) {
		zipWriterStream.pendingAddFileCalls.add(promiseAddFile);
		promiseAddFile.catch(error => {
			try {
				onerror(error);
			} catch {
				// ignored
			}
		});
	}

	async function addFile(zipWriter, name, reader, options) {
		const attributesInfo = resolveAttributes(zipWriter, name, options, Boolean(reader));
		({ name } = attributesInfo);
		const metadataInfo = resolveMetadata(zipWriter, name, options);
		const { comment } = metadataInfo;
		const extraField = options[PROPERTY_NAME_EXTRA_FIELD];
		zipWriter.fileEntries.set(name, UNDEFINED_VALUE);
		const previousFileEntry = zipWriter.lastFileEntry;
		const pendingFileEntry = {};
		let releaseLockFileEntry;
		if (metadataInfo.resolvedOptions.keepOrder) {
			pendingFileEntry.lockFileEntry = new Promise(resolve => releaseLockFileEntry = resolve);
		}
		zipWriter.lastFileEntry = pendingFileEntry;
		let fileEntry;
		try {
			const { resolvedOptions } = metadataInfo;
			if (resolvedOptions.level != 0 && resolvedOptions.compressionMethod === UNDEFINED_VALUE &&
				!resolvedOptions.passThroughCompression && !(await supportsDeflate(getConfiguration()))) {
				resolvedOptions.level = 0;
				addWarning(zipWriter.warnings, WARNING_COMPRESSION_UNAVAILABLE, name);
			}
			const sizesInfo = await resolveSizes(zipWriter, reader, metadataInfo, options);
			({ reader } = sizesInfo);
			const diskOffset = getDiskOffset(zipWriter.writer);
			const diskNumber = getDiskNumber(zipWriter.writer);
			let crc32 = options.crc32 === UNDEFINED_VALUE ? options[PROPERTY_NAME_SIGNATURE] : options.crc32;
			const storesAE2 = sizesInfo.resolvedOptions.encrypted && !resolvedOptions.zipCrypto;
			if (resolvedOptions.passThroughCompression && !resolvedOptions.passThroughEncryption && storesAE2) {
				crc32 = UNDEFINED_VALUE;
			}
			if (resolvedOptions.passThroughCompression && reader && !storesAE2 && crc32 === UNDEFINED_VALUE) {
				throw new Error(ERR_UNDEFINED_CRC32);
			}
			options = Object.assign({}, options, attributesInfo.resolvedOptions, metadataInfo.resolvedOptions, sizesInfo.resolvedOptions, {
				signature: options[PROPERTY_NAME_SIGNATURE],
				crc32,
				offset: zipWriter.offset - diskOffset,
				diskNumberStart: diskNumber,
				[OPTION_USDZ]: zipWriter.options[OPTION_USDZ]
			});
			const headerInfo = getHeaderInfo(options);
			if (headerInfo.lastModDateClamped) {
				addWarning(zipWriter.warnings, WARNING_CLAMPED_LAST_MODIFICATION_DATE, name);
			}
			const dataDescriptorInfo = getDataDescriptorInfo(options);
			const metadataSize = getLength(headerInfo.localHeaderArray, dataDescriptorInfo.dataDescriptorArray);
			fileEntry = await getFileEntry(zipWriter, name, reader, {
				headerInfo,
				dataDescriptorInfo,
				metadataSize,
				fileEntry: pendingFileEntry,
				previousFileEntry,
				releaseLockFileEntry
			}, options);
		} catch (error) {
			zipWriter.fileEntries.delete(name);
			throw error;
		} finally {
			if (releaseLockFileEntry) {
				releaseLockFileEntry(previousFileEntry && previousFileEntry.lockFileEntry);
			}
		}
		Object.assign(fileEntry, {
			name,
			comment,
			extraField
		});
		return new Entry(fileEntry);
	}

	function getSourceEntryOptions(entry, passThrough, lastModDateOverride) {
		if (entry === null || typeof entry != OBJECT_TYPE || Array.isArray(entry)) {
			throw new Error(ERR_INVALID_ENTRY);
		}
		const {
			externalFileAttributes,
			versionMadeBy,
			comment,
			lastModDate,
			rawLastModDate,
			creationDate,
			lastAccessDate,
			uncompressedSize,
			encrypted,
			zipCrypto,
			crc32,
			compressionMethod,
			extraFieldAES,
			extraFieldUnix,
			internalFileAttributes,
			extraField,
			bitFlag,
			version,
			directory,
			uid,
			gid
		} = entry;
		const entryOptions = {
			externalFileAttributes,
			versionMadeBy,
			comment,
			lastModDate,
			creationDate,
			lastAccessDate,
			internalFileAttributes,
			directory
		};
		if (bitFlag && bitFlag.languageEncodingFlag) {
			entryOptions[OPTION_USE_UNICODE_FILE_NAMES] = true;
		}
		const userExtraField = getUserExtraField(extraField);
		if (userExtraField) {
			entryOptions[PROPERTY_NAME_EXTRA_FIELD] = userExtraField;
		}
		if (uid !== UNDEFINED_VALUE || gid !== UNDEFINED_VALUE) {
			Object.assign(entryOptions, {
				uid,
				gid,
				unixExtraFieldType: extraFieldUnix ? UNIX_EXTRA_FIELD_TYPE : INFOZIP_EXTRA_FIELD_TYPE
			});
		}
		const passThroughOptions = {};
		if (passThrough && !directory) {
			if (passThrough !== PASS_THROUGH_COMPRESSED || !encrypted) {
				entryOptions[PROPERTY_NAME_VERSION] = version;
			}
			Object.assign(passThroughOptions, {
				uncompressedSize,
				crc32,
				compressionMethod
			});
			if (passThrough !== PASS_THROUGH_COMPRESSED) {
				if (encrypted && (entry.rawBitFlag & BITFLAG_STRONG_ENCRYPTION)) {
					throw new Error(ERR_UNSUPPORTED_ENCRYPTION);
				}
				Object.assign(passThroughOptions, {
					encrypted,
					zipCrypto,
					encryptionStrength: extraFieldAES ? extraFieldAES.strength : UNDEFINED_VALUE
				});
			}
			if (bitFlag) {
				passThroughOptions.dataDescriptor = bitFlag.dataDescriptor;
				passThroughOptions[OPTION_LEVEL] = LEVEL_BY_BITFLAG_LEVEL[bitFlag.level];
			}
			if (lastModDateOverride === UNDEFINED_VALUE) {
				passThroughOptions.rawLastModDate = rawLastModDate;
			}
		}
		return { entryOptions, passThroughOptions };
	}

	function preserveLastModDate(zipWriter, { lastModDate }, options) {
		if (lastModDate instanceof Date && lastModDate.getTime() % 1000 && options[PROPERTY_NAME_LAST_MODIFICATION_DATE] === lastModDate &&
			getOptionValue(zipWriter, options, OPTION_NTFS_TIMESTAMP) === UNDEFINED_VALUE) {
			options[OPTION_NTFS_TIMESTAMP] = true;
		}
	}

	function checkZipCryptoDate(zipWriter, { rawLastModDate }, options) {
		if (options[OPTION_DATA_DESCRIPTOR] === false) {
			return;
		}
		const newRawLastModDate = getOptionValue(zipWriter, options, PROPERTY_NAME_RAW_LAST_MODIFICATION_DATE);
		const timeHighByte = newRawLastModDate === UNDEFINED_VALUE ?
			getDosTimeHighByte(getDateOptionValue(zipWriter, options, PROPERTY_NAME_LAST_MODIFICATION_DATE, new Date())) :
			(newRawLastModDate >>> 8) & MAX_8_BITS;
		if (rawLastModDate !== UNDEFINED_VALUE && timeHighByte != ((rawLastModDate >>> 8) & MAX_8_BITS)) {
			throw new Error(ERR_ZIP_CRYPTO_LAST_MOD_DATE);
		}
	}

	function getDosTimeHighByte(lastModDate) {
		let dosLastModDate = new Date(Math.ceil(Math.floor(lastModDate.getTime() / 1000) / 2) * 2000);
		if (dosLastModDate < MIN_DATE) {
			dosLastModDate = MIN_DATE;
		} else if (dosLastModDate > MAX_DATE) {
			dosLastModDate = MAX_DATE;
		}
		return ((dosLastModDate.getHours() << 3) | (dosLastModDate.getMinutes() >> 3)) & MAX_8_BITS;
	}

	function resolveAttributes(zipWriter, name, options, hasContent) {
		let msDosCompatible = getOptionValue(zipWriter, options, PROPERTY_NAME_MS_DOS_COMPATIBLE);
		let versionMadeBy = getNumberOptionValue(zipWriter, options, PROPERTY_NAME_VERSION_MADE_BY, msDosCompatible ? VERSION_MADE_BY_MSDOS : VERSION_MADE_BY_UNIX);
		const executable = getOptionValue(zipWriter, options, PROPERTY_NAME_EXECUTABLE);
		const uid = getNumberOptionValue(zipWriter, options, PROPERTY_NAME_UID);
		const gid = getNumberOptionValue(zipWriter, options, PROPERTY_NAME_GID);
		let unixMode = getNumberOptionValue(zipWriter, options, PROPERTY_NAME_UNIX_MODE);
		let unixExtraFieldType = getOptionValue(zipWriter, options, OPTION_UNIX_EXTRA_FIELD_TYPE);
		const setuid = getOptionValue(zipWriter, options, PROPERTY_NAME_SETUID);
		const setgid = getOptionValue(zipWriter, options, PROPERTY_NAME_SETGID);
		const sticky = getOptionValue(zipWriter, options, PROPERTY_NAME_STICKY);
		checkInteger(versionMadeBy, MAX_16_BITS, ERR_INVALID_VERSION);
		checkIntegerOption(uid, MAX_32_BITS, ERR_INVALID_UID);
		checkIntegerOption(gid, MAX_32_BITS, ERR_INVALID_GID);
		checkIntegerOption(unixMode, MAX_16_BITS, ERR_INVALID_UNIX_MODE);
		if (unixExtraFieldType !== UNDEFINED_VALUE && unixExtraFieldType !== INFOZIP_EXTRA_FIELD_TYPE && unixExtraFieldType !== UNIX_EXTRA_FIELD_TYPE) {
			throw new Error(ERR_INVALID_UNIX_EXTRA_FIELD_TYPE);
		}
		if (unixExtraFieldType === UNIX_EXTRA_FIELD_TYPE &&
			((uid !== UNDEFINED_VALUE && uid > MAX_16_BITS) || (gid !== UNDEFINED_VALUE && gid > MAX_16_BITS))) {
			throw new Error(ERR_INVALID_UNIX_ID_SIZE);
		}
		if (unixExtraFieldType === UNDEFINED_VALUE && (uid !== UNDEFINED_VALUE || gid !== UNDEFINED_VALUE)) {
			unixExtraFieldType = INFOZIP_EXTRA_FIELD_TYPE;
		}
		let msdosAttributesRaw = getNumberOptionValue(zipWriter, options, PROPERTY_NAME_MSDOS_ATTRIBUTES_RAW);
		let msdosAttributes = getOptionValue(zipWriter, options, PROPERTY_NAME_MSDOS_ATTRIBUTES) || UNDEFINED_VALUE;
		const hasUnixMetadata = uid !== UNDEFINED_VALUE || gid !== UNDEFINED_VALUE || unixMode !== UNDEFINED_VALUE || unixExtraFieldType || executable;
		const hasMsDosProvided = msdosAttributesRaw !== UNDEFINED_VALUE || msdosAttributes !== UNDEFINED_VALUE;
		if (hasUnixMetadata) {
			msDosCompatible = false;
			versionMadeBy = (versionMadeBy & MAX_8_BITS) | VERSION_MADE_BY_UNIX;
		} else if (hasMsDosProvided) {
			msDosCompatible = true;
			versionMadeBy = (versionMadeBy & MAX_8_BITS);
		}
		checkIntegerOption(msdosAttributesRaw, MAX_8_BITS, ERR_INVALID_MSDOS_ATTRIBUTES);
		if (msdosAttributes && (typeof msdosAttributes !== OBJECT_TYPE || Array.isArray(msdosAttributes))) {
			throw new Error(ERR_INVALID_MSDOS_DATA);
		}
		let externalFileAttributes = getNumberOptionValue(zipWriter, options, PROPERTY_NAME_EXTERNAL_FILE_ATTRIBUTES);
		const externalFileAttributesProvided = externalFileAttributes !== UNDEFINED_VALUE;
		if (externalFileAttributesProvided && (!Number.isInteger(externalFileAttributes) || externalFileAttributes < MIN_INT32 || externalFileAttributes > MAX_32_BITS)) {
			throw new Error(ERR_INVALID_EXTERNAL_FILE_ATTRIBUTES);
		}
		externalFileAttributes >>>= 0;
		if (!options[PROPERTY_NAME_DIRECTORY] && name.endsWith(DIRECTORY_SIGNATURE)) {
			options[PROPERTY_NAME_DIRECTORY] = true;
		}
		const directory = getOptionValue(zipWriter, options, PROPERTY_NAME_DIRECTORY);
		if (directory) {
			if (!name.endsWith(DIRECTORY_SIGNATURE)) {
				name += DIRECTORY_SIGNATURE;
			}
			if (!externalFileAttributesProvided) {
				externalFileAttributes = FILE_ATTR_MSDOS_DIR_MASK;
				if (!msDosCompatible) {
					externalFileAttributes |= (FILE_ATTR_UNIX_TYPE_DIR | FILE_ATTR_UNIX_EXECUTABLE_MASK | FILE_ATTR_UNIX_DEFAULT_MASK) << 16;
				}
			}
		} else if (!msDosCompatible && !externalFileAttributesProvided) {
			if (executable) {
				externalFileAttributes = (FILE_ATTR_UNIX_EXECUTABLE_MASK | FILE_ATTR_UNIX_DEFAULT_MASK) << 16;
			} else {
				externalFileAttributes = FILE_ATTR_UNIX_DEFAULT_MASK << 16;
			}
		}
		if (!msDosCompatible) {
			const unixModeProvided = unixMode !== UNDEFINED_VALUE || Boolean(setuid || setgid || sticky);
			const defaultUnixMode = (externalFileAttributes >> 16) & MAX_16_BITS;
			unixMode = unixMode === UNDEFINED_VALUE ? defaultUnixMode : (unixMode & MAX_16_BITS);
			if (setuid) {
				unixMode |= FILE_ATTR_UNIX_SETUID_MASK;
			}
			if (setgid) {
				unixMode |= FILE_ATTR_UNIX_SETGID_MASK;
			}
			if (sticky) {
				unixMode |= FILE_ATTR_UNIX_STICKY_MASK;
			}
			if (!externalFileAttributesProvided || unixModeProvided) {
				if (directory) {
					unixMode = (unixMode & ~FILE_ATTR_UNIX_TYPE_MASK) | FILE_ATTR_UNIX_TYPE_DIR;
				} else if (!(unixMode & FILE_ATTR_UNIX_TYPE_MASK)) {
					unixMode |= FILE_ATTR_UNIX_TYPE_FILE;
				}
				externalFileAttributes = (((unixMode & MAX_16_BITS) << 16) | (externalFileAttributes & MAX_16_BITS)) >>> 0;
			}
		}
		if (hasMsDosProvided) {
			if (msdosAttributesRaw === UNDEFINED_VALUE) {
				msdosAttributesRaw = encodeMsdosAttributes(msdosAttributes);
			}
			const preservedBits = directory ? ~MAX_8_BITS | FILE_ATTR_MSDOS_DIR_MASK : ~MAX_8_BITS;
			externalFileAttributes = ((externalFileAttributes & preservedBits) | msdosAttributesRaw) >>> 0;
		}
		msdosAttributesRaw = externalFileAttributes & MAX_8_BITS;
		msdosAttributes = decodeMsdosAttributes(msdosAttributesRaw);
		const unixExternalUpper = (externalFileAttributes >> 16) & MAX_16_BITS;
		const unixFileType = unixExternalUpper & FILE_ATTR_UNIX_TYPE_MASK;
		const symlink = unixFileType == FILE_ATTR_UNIX_TYPE_SYMLINK;
		msDosCompatible = versionMadeBy >> 8 == 0;
		if (hasContent && !directory && (unixFileType == FILE_ATTR_UNIX_TYPE_DIR || (msDosCompatible && msdosAttributes.directory))) {
			throw new Error(ERR_INVALID_DIRECTORY_ATTRIBUTES);
		}
		return {
			name,
			resolvedOptions: {
				executable: !directory && !symlink && unixFileType != FILE_ATTR_UNIX_TYPE_DIR &&
					Boolean(unixExternalUpper & FILE_ATTR_UNIX_EXECUTABLE_MASK),
				versionMadeBy,
				msDosCompatible,
				externalFileAttributes,
				unixExternalUpper,
				uid,
				gid,
				unixMode: unixExternalUpper || UNDEFINED_VALUE,
				unixExtraFieldType,
				symlink,
				setuid: Boolean(unixExternalUpper & FILE_ATTR_UNIX_SETUID_MASK),
				setgid: Boolean(unixExternalUpper & FILE_ATTR_UNIX_SETGID_MASK),
				sticky: Boolean(unixExternalUpper & FILE_ATTR_UNIX_STICKY_MASK),
				msdosAttributesRaw,
				msdosAttributes
			}
		};
	}

	function resolveMetadata(zipWriter, name, options) {
		const encode = getFunctionOptionValue(zipWriter, options, OPTION_ENCODE_TEXT) || encodeText;
		let rawFilename = encode(name, TEXT_TYPE_FILENAME);
		if (rawFilename === UNDEFINED_VALUE) {
			rawFilename = encodeText(name);
		}
		if (getLength(rawFilename) > MAX_16_BITS) {
			throw new Error(ERR_INVALID_ENTRY_NAME);
		}
		const comment = options[PROPERTY_NAME_COMMENT] || "";
		// deno-lint-ignore valid-typeof
		if (typeof comment != STRING_TYPE) {
			throw new Error(ERR_INVALID_ENTRY_COMMENT_TYPE);
		}
		let rawComment = encode(comment, TEXT_TYPE_COMMENT);
		if (rawComment === UNDEFINED_VALUE) {
			rawComment = encodeText(comment);
		}
		if (getLength(rawComment) > MAX_16_BITS) {
			throw new Error(ERR_INVALID_ENTRY_COMMENT);
		}
		const version = getNumberOptionValue(zipWriter, options, PROPERTY_NAME_VERSION);
		checkIntegerOption(version, MAX_16_BITS, ERR_INVALID_VERSION);
		const lastModDate = getDateOptionValue(zipWriter, options, PROPERTY_NAME_LAST_MODIFICATION_DATE, new Date());
		const rawLastModDate = getOptionValue(zipWriter, options, PROPERTY_NAME_RAW_LAST_MODIFICATION_DATE);
		const lastAccessDate = getDateOptionValue(zipWriter, options, PROPERTY_NAME_LAST_ACCESS_DATE);
		const creationDate = getDateOptionValue(zipWriter, options, PROPERTY_NAME_CREATION_DATE);
		const internalFileAttributes = getNumberOptionValue(zipWriter, options, PROPERTY_NAME_INTERNAL_FILE_ATTRIBUTES, 0);
		checkInteger(internalFileAttributes, MAX_16_BITS, ERR_INVALID_INTERNAL_FILE_ATTRIBUTES);
		const passThrough = checkPassThroughOption(getOptionValue(zipWriter, options, OPTION_PASS_THROUGH));
		const passThroughCompression = Boolean(passThrough);
		const passThroughEncryption = passThrough === true;
		let password = getOptionValue(zipWriter, options, OPTION_PASSWORD);
		let rawPassword = getOptionValue(zipWriter, options, OPTION_RAW_PASSWORD);
		checkPasswordOption(password, rawPassword);
		password = password && password.length ? password : UNDEFINED_VALUE;
		rawPassword = rawPassword && rawPassword.length ? rawPassword : UNDEFINED_VALUE;
		const encryptionStrength = getNumberOptionValue(zipWriter, options, OPTION_ENCRYPTION_STRENGTH, 3);
		const zipCrypto = getOptionValue(zipWriter, options, PROPERTY_NAME_ZIPCRYPTO);
		const extendedTimestamp = getOptionValue(zipWriter, options, OPTION_EXTENDED_TIMESTAMP, true);
		const ntfsTimestamp = getOptionValue(zipWriter, options, OPTION_NTFS_TIMESTAMP);
		const keepOrder = getOptionValue(zipWriter, options, OPTION_KEEP_ORDER, true);
		const useWebWorkers = getOptionValue(zipWriter, options, OPTION_USE_WEB_WORKERS);
		const bufferedWrite = getOptionValue(zipWriter, options, OPTION_BUFFERED_WRITE);
		const createTempStream = getFunctionOptionValue(zipWriter, options, OPTION_CREATE_TEMP_STREAM);
		const dataDescriptorSignature = getOptionValue(zipWriter, options, OPTION_DATA_DESCRIPTOR_SIGNATURE, true);
		const signal = checkSignalOption(getOptionValue(zipWriter, options, OPTION_SIGNAL));
		throwIfAborted(signal);
		const useUnicodeFileNames = getOptionValue(zipWriter, options, OPTION_USE_UNICODE_FILE_NAMES,
			!isPrintableASCIIText(rawFilename) || !isPrintableASCIIText(rawComment));
		const compressionMethod = getOptionValue(zipWriter, options, PROPERTY_NAME_COMPRESSION_METHOD);
		const registeredCodec = passThroughCompression || compressionMethod === UNDEFINED_VALUE ? UNDEFINED_VALUE : getRegisteredCodec(compressionMethod);
		if (!passThroughCompression && compressionMethod !== UNDEFINED_VALUE &&
			compressionMethod !== COMPRESSION_METHOD_STORE && compressionMethod !== COMPRESSION_METHOD_DEFLATE && !registeredCodec) {
			throw new Error(ERR_UNSUPPORTED_COMPRESSION);
		}
		let level = getNumberOptionValue(zipWriter, options, OPTION_LEVEL);
		checkIntegerOption(level, MAX_LEVEL, ERR_INVALID_LEVEL);
		if (zipWriter.options[OPTION_USDZ]) {
			if (password !== UNDEFINED_VALUE || rawPassword !== UNDEFINED_VALUE) {
				throw new Error(ERR_UNSUPPORTED_ENCRYPTION_USDZ);
			}
			if (level === UNDEFINED_VALUE && compressionMethod === UNDEFINED_VALUE) {
				level = 0;
			}
		}
		if (passThroughCompression) {
			level = toNumber(options[OPTION_LEVEL]);
		}
		let useCompressionStream = getOptionValue(zipWriter, options, OPTION_USE_COMPRESSION_STREAM);
		let dataDescriptor = getOptionValue(zipWriter, options, OPTION_DATA_DESCRIPTOR);
		if (bufferedWrite && dataDescriptor === UNDEFINED_VALUE) {
			dataDescriptor = false;
		}
		if (dataDescriptor === UNDEFINED_VALUE || (zipCrypto && !passThroughEncryption)) {
			dataDescriptor = true;
		}
		if (level !== UNDEFINED_VALUE && level != 6) {
			useCompressionStream = false;
		}
		const zip64 = getOptionValue(zipWriter, options, PROPERTY_NAME_ZIP64);
		if (!zipCrypto && (password !== UNDEFINED_VALUE || rawPassword !== UNDEFINED_VALUE) && !(Number.isInteger(encryptionStrength) && encryptionStrength >= 1 && encryptionStrength <= 3)) {
			throw new Error(ERR_INVALID_ENCRYPTION_STRENGTH);
		}
		const rawExtraField = serializeExtraField(options[PROPERTY_NAME_EXTRA_FIELD]);
		const rawLocalExtraField = serializeExtraField(options[OPTION_LOCAL_EXTRA_FIELD]);
		const rawCentralExtraField = serializeExtraField(options[OPTION_CENTRAL_EXTRA_FIELD]);
		return {
			comment,
			resolvedOptions: {
				rawFilename,
				rawComment,
				version,
				lastModDate,
				rawLastModDate,
				lastAccessDate,
				creationDate,
				internalFileAttributes,
				passThroughCompression,
				passThroughEncryption,
				password,
				rawPassword,
				encryptionStrength,
				zipCrypto,
				extendedTimestamp,
				ntfsTimestamp,
				keepOrder,
				useWebWorkers,
				bufferedWrite,
				createTempStream,
				dataDescriptorSignature,
				signal,
				useUnicodeFileNames,
				compressionMethod,
				format: registeredCodec ? registeredCodec.format : UNDEFINED_VALUE,
				codecURI: registeredCodec ? registeredCodec.codecURI : UNDEFINED_VALUE,
				codecVersionNeeded: registeredCodec ? registeredCodec.versionNeeded : UNDEFINED_VALUE,
				level,
				useCompressionStream,
				dataDescriptor,
				zip64,
				rawExtraField,
				rawLocalExtraField,
				rawCentralExtraField
			}
		};
	}

	function serializeExtraField(extraField) {
		if (!extraField) {
			return EMPTY_UINT8_ARRAY;
		}
		if (!(extraField instanceof Map)) {
			throw new Error(ERR_INVALID_EXTRAFIELD);
		}
		let extraFieldSize = 0;
		let offset = 0;
		extraField.forEach((data, type) => {
			checkInteger(type, MAX_16_BITS, ERR_INVALID_EXTRAFIELD_TYPE);
			if (!(data instanceof Uint8Array)) {
				throw new Error(ERR_INVALID_EXTRAFIELD_DATA_TYPE);
			}
			if (getLength(data) > MAX_16_BITS) {
				throw new Error(ERR_INVALID_EXTRAFIELD_DATA);
			}
			extraFieldSize += 4 + getLength(data);
		});
		const rawExtraField = new Uint8Array(extraFieldSize);
		const rawExtraFieldView = getDataView(rawExtraField);
		extraField.forEach((data, type) => {
			setUint16(rawExtraFieldView, offset, type);
			setUint16(rawExtraFieldView, offset + 2, getLength(data));
			arraySet(rawExtraField, data, offset + 4);
			offset += 4 + getLength(data);
		});
		return rawExtraField;
	}

	async function resolveSizes(zipWriter, reader, { resolvedOptions: metadata }, options) {
		if (metadata.passThroughCompression && !reader && !getOptionValue(zipWriter, options, PROPERTY_NAME_DIRECTORY)) {
			throw new Error(ERR_UNDEFINED_READER);
		}
		let contentSize;
		if (reader) {
			reader = new GenericReader(reader);
			await initStream(reader);
			if (!reader.readUint8Array && !reader.readable) {
				throw new Error(ERR_INVALID_READER);
			}
			({ size: contentSize } = reader);
		}
		return Object.assign({ reader }, resolveEntrySizes(zipWriter, Boolean(reader), contentSize, metadata, options));
	}

	function resolveEntrySizes(zipWriter, hasContent, contentSize, metadata, options) {
		const { passThroughCompression, passThroughEncryption, zipCrypto, password, rawPassword, encryptionStrength } = metadata;
		let { dataDescriptor, zip64, level, compressionMethod } = metadata;
		let maximumCompressedSize = 0;
		let uncompressedSize = 0;
		let unknownSize = false;
		const uncompressedSizeOption = toNumber(options[PROPERTY_NAME_UNCOMPRESSED_SIZE]);
		checkIntegerOption(uncompressedSizeOption, Number.MAX_SAFE_INTEGER, ERR_INVALID_UNCOMPRESSED_SIZE_OPTION);
		if (passThroughCompression && hasContent) {
			uncompressedSize = uncompressedSizeOption;
			if (uncompressedSize === UNDEFINED_VALUE) {
				throw new Error(ERR_UNDEFINED_UNCOMPRESSED_SIZE);
			}
			if (compressionMethod === UNDEFINED_VALUE) {
				throw new Error(ERR_UNDEFINED_COMPRESSION_METHOD);
			}
		}
		const zip64Enabled = zip64 === true;
		const encrypted = getOptionValue(zipWriter, options, PROPERTY_NAME_ENCRYPTED);
		if (hasContent && passThroughEncryption && !encrypted && getLength(password, rawPassword)) {
			throw new Error(ERR_UNSUPPORTED_ENCRYPTION_PASS_THROUGH);
		}
		const encryptedEntry = hasContent && (Boolean((password && getLength(password)) || (rawPassword && getLength(rawPassword))) || (passThroughEncryption && encrypted));
		if (!hasContent) {
			level = 0;
			compressionMethod = COMPRESSION_METHOD_STORE;
		}
		const encryptionOverhead = getEncryptionOverhead(encryptedEntry, zipCrypto, encryptionStrength);
		if (hasContent) {
			if (!passThroughCompression) {
				const expectedSize = contentSize === UNDEFINED_VALUE ? uncompressedSizeOption : contentSize;
				if (expectedSize === UNDEFINED_VALUE) {
					if (zip64 || zip64 === UNDEFINED_VALUE) {
						zip64 = unknownSize = true;
						maximumCompressedSize = MAX_32_BITS + 1;
					}
				} else {
					options.uncompressedSize = uncompressedSize = expectedSize;
					maximumCompressedSize = (isCompressed(compressionMethod, level) ? getMaximumCompressedSize(uncompressedSize) : uncompressedSize) + encryptionOverhead;
				}
			} else {
				options.uncompressedSize = uncompressedSize;
				maximumCompressedSize = contentSize === UNDEFINED_VALUE ?
					getMaximumCompressedSize(uncompressedSize) + encryptionOverhead :
					contentSize + (passThroughEncryption ? 0 : encryptionOverhead);
			}
		}
		const emptyEntry = !encryptedEntry && (!hasContent || (contentSize === 0 && !passThroughCompression)) && !isCompressed(compressionMethod, level);
		const crc32Provided = options.crc32 !== UNDEFINED_VALUE || options[PROPERTY_NAME_SIGNATURE] !== UNDEFINED_VALUE;
		const completeHeader = passThroughCompression && hasContent && contentSize !== UNDEFINED_VALUE &&
			!(encryptedEntry && zipCrypto) && (crc32Provided || (encryptedEntry && !zipCrypto));
		if ((emptyEntry || completeHeader) && getOptionValue(zipWriter, options, OPTION_DATA_DESCRIPTOR) === UNDEFINED_VALUE) {
			dataDescriptor = false;
		}
		const zip64UncompressedSize = zip64Enabled || unknownSize || uncompressedSize >= MAX_32_BITS;
		const zip64CompressedSize = zip64Enabled || maximumCompressedSize >= MAX_32_BITS;
		if (zip64UncompressedSize || zip64CompressedSize) {
			if (zip64 === false) {
				throw new Error(ERR_UNSUPPORTED_FORMAT);
			} else {
				zip64 = true;
			}
		}
		zip64 = zip64 || false;
		return {
			maximumCompressedSize,
			resolvedOptions: {
				dataDescriptor,
				emptyEntry,
				completeHeader,
				knownCompressedSize: completeHeader ? maximumCompressedSize : UNDEFINED_VALUE,
				zip64,
				zip64Enabled,
				unknownSize,
				zip64UncompressedSize,
				zip64CompressedSize,
				uncompressedSize,
				level,
				compressionMethod,
				encrypted: encryptedEntry
			}
		};
	}

	async function getEntriesSize(writerOptions, entries, writeOrderGuaranteed, comment) {
		const zipWriter = { options: writerOptions };
		if (checkFunctionOption(writerOptions[OPTION_SIGN_CENTRAL_DIRECTORY])) {
			throw new Error(ERR_UNDETERMINED_SIZE);
		}
		if (comment !== UNDEFINED_VALUE && !(comment instanceof Uint8Array)) {
			throw new Error(ERR_INVALID_COMMENT_TYPE);
		}
		const commentLength = getLength(comment);
		if (commentLength > MAX_16_BITS) {
			throw new Error(ERR_INVALID_COMMENT);
		}
		const usdz = writerOptions[OPTION_USDZ];
		const files = new Map();
		const initialOffset = writerOptions[OPTION_OFFSET] === UNDEFINED_VALUE ? 0 : writerOptions[OPTION_OFFSET];
		let offset = initialOffset;
		let minimumEntrySize = INFINITY_VALUE;
		const entrySizes = [];
		const entriesAlreadyZip64 = new Set();
		for (const entry of entries) {
			let { name } = entry;
			const { size } = entry;
			const options = Object.assign({}, entry.options);
			if (getOptionValue(zipWriter, options, PROPERTY_NAME_DIRECTORY) && !name.endsWith(DIRECTORY_SIGNATURE)) {
				name += DIRECTORY_SIGNATURE;
			}
			const attributesInfo = resolveAttributes(zipWriter, name, options, true);
			({ name } = attributesInfo);
			const { resolvedOptions: metadata } = resolveMetadata(zipWriter, name, options);
			if (metadata.level != 0 && metadata.compressionMethod === UNDEFINED_VALUE &&
				!metadata.passThroughCompression && !(await supportsDeflate(getConfiguration()))) {
				metadata.level = 0;
			}
			const hasContent = !getOptionValue(zipWriter, options, PROPERTY_NAME_DIRECTORY);
			if (hasContent && size === UNDEFINED_VALUE) {
				throw new Error(ERR_UNDETERMINED_SIZE);
			}
			const { maximumCompressedSize, resolvedOptions: sizes } = resolveEntrySizes(zipWriter, hasContent, size, metadata, options);
			if (hasContent && !metadata.passThroughCompression && isCompressed(sizes.compressionMethod, sizes.level)) {
				throw new Error(ERR_UNDETERMINED_SIZE);
			}
			const entryOptions = Object.assign({}, options, attributesInfo.resolvedOptions, metadata, sizes, { [OPTION_USDZ]: usdz });
			const headerInfo = getHeaderInfo(entryOptions);
			const dataDescriptorInfo = getDataDescriptorInfo(entryOptions);
			const entryInfo = {
				headerInfo,
				metadataSize: getLength(headerInfo.localHeaderArray, dataDescriptorInfo.dataDescriptorArray)
			};
			if (usdz) {
				appendExtraFieldUSDZ(entryInfo, offset);
			}
			const compressedSize = hasContent ? maximumCompressedSize : 0;
			files.set(name, Object.assign({}, entryOptions, headerInfo, {
				offset,
				diskNumberStart: 0,
				compressedSize
			}));
			const entrySize = entryInfo.metadataSize + compressedSize;
			entrySizes.push(entrySize);
			entriesAlreadyZip64.add(Boolean(entryOptions.zip64Enabled ||
				entryOptions.uncompressedSize >= MAX_32_BITS || compressedSize >= MAX_32_BITS));
			minimumEntrySize = Math.min(minimumEntrySize, entrySize);
			offset += entrySize;
		}
		const layoutDependsOnWriteOrder = files.size > 1 && (usdz ||
			(offset - minimumEntrySize >= MAX_32_BITS &&
				(entriesAlreadyZip64.size > 1 || countEntriesBefore4GB(entrySizes, initialOffset, true) != countEntriesBefore4GB(entrySizes, initialOffset, false))));
		if (layoutDependsOnWriteOrder && !writeOrderGuaranteed) {
			throw new Error(ERR_UNDETERMINED_SIZE);
		}
		const directory = createDirectoryRecords(files);
		const { directoryDataLength } = directory;
		const zip64 = getDirectoryZip64(getOptionValue(zipWriter, writerOptions, PROPERTY_NAME_ZIP64), directory, offset, files.size);
		return offset - initialOffset + directoryDataLength + commentLength + (zip64 ? ZIP64_END_OF_CENTRAL_DIR_TOTAL_LENGTH : END_OF_CENTRAL_DIR_LENGTH);
	}

	function countEntriesBefore4GB(entrySizes, initialOffset, largestFirst) {
		const ordered = entrySizes.slice().sort((first, second) => largestFirst ? second - first : first - second);
		let position = initialOffset;
		let count = 0;
		for (const entrySize of ordered) {
			if (position >= MAX_32_BITS) {
				break;
			}
			position += entrySize;
			count++;
		}
		return count;
	}

	async function getFileEntry(zipWriter, name, reader, entryInfo, options) {
		const {
			fileEntries,
			writer
		} = zipWriter;
		const {
			keepOrder,
			dataDescriptor,
			emptyEntry,
			completeHeader,
			signal
		} = options;
		const {
			headerInfo,
			fileEntry: pendingFileEntry,
			previousFileEntry,
			releaseLockFileEntry
		} = entryInfo;
		const usdz = zipWriter.options[OPTION_USDZ];
		let fileEntry = pendingFileEntry;
		let bufferedWrite;
		let directWrite;
		let releaseLockWriter;
		let writingBufferedEntryData;
		let writingEntryData;
		let writerSizeBeforeEntry;
		let flushedBufferedSize = 0;
		let fileWriter;
		const lockPreviousFileEntry = keepOrder && previousFileEntry ? previousFileEntry.lockFileEntry : UNDEFINED_VALUE;
		fileEntries.set(name, fileEntry);
		try {
			if (options.bufferedWrite || !keepOrder || zipWriter.writerLocked || zipWriter.bufferedWrites || zipWriter.directWrites || (!dataDescriptor && !emptyEntry && !completeHeader)) {
				bufferedWrite = true;
				zipWriter.bufferedWrites++;
				if (options.createTempStream) {
					fileWriter = await options.createTempStream();
				} else {
					fileWriter = new TransformStream(UNDEFINED_VALUE, UNDEFINED_VALUE, { highWaterMark: INFINITY_VALUE });
				}
				fileWriter.size = 0;
				await initStream(writer);
			} else {
				directWrite = true;
				zipWriter.directWrites++;
				fileWriter = writer;
				await rejectOnAbort(Promise.resolve(lockPreviousFileEntry), signal);
				await requestLockWriter();
			}
			await initStream(fileWriter);
			const diskOffset = getDiskOffset(writer);
			if (zipWriter.addSplitZipSignature && !bufferedWrite) {
				await writeSplitZipSignature(zipWriter, writer);
			}
			if (usdz && !bufferedWrite) {
				appendExtraFieldUSDZ(entryInfo, zipWriter.offset - diskOffset);
			}
			const { localHeaderArray } = headerInfo;
			if (!bufferedWrite) {
				await skipDiskIfNeeded();
			}
			const diskNumberStart = getDiskNumber(writer);
			const entryOffset = getSegmentOffset(zipWriter, writer);
			fileEntry.diskNumberStart = diskNumberStart;
			if (!bufferedWrite) {
				writingEntryData = true;
				writerSizeBeforeEntry = writer.size;
				await writeData(fileWriter, localHeaderArray);
			}
			fileEntry = await createFileEntry(reader, fileWriter, fileEntry, entryInfo, getConfiguration(), options);
			if (!bufferedWrite) {
				writingEntryData = false;
			}
			fileEntries.set(name, fileEntry);
			fileEntry.filename = name;
			if (bufferedWrite) {
				await Promise.all([fileWriter.writable.getWriter().close(), rejectOnAbort(Promise.resolve(lockPreviousFileEntry), signal)]);
				await requestLockWriter();
				if (zipWriter.addSplitZipSignature) {
					await writeSplitZipSignature(zipWriter, writer);
				}
				writingBufferedEntryData = true;
				writerSizeBeforeEntry = writer.size;
				await skipDiskIfNeeded();
				fileEntry.diskNumberStart = getDiskNumber(writer);
				fileEntry.offset = getSegmentOffset(zipWriter, writer);
				if (usdz) {
					const previousMetadataSize = entryInfo.metadataSize;
					appendExtraFieldUSDZ(entryInfo, zipWriter.offset - getDiskOffset(writer));
					fileEntry.size += entryInfo.metadataSize - previousMetadataSize;
				}
				updateLocalHeader(fileEntry, headerInfo.localHeaderView, options);
				await writeData(writer, headerInfo.localHeaderArray);
				await flushBufferedData(fileWriter.readable, writer, signal, chunkLength => flushedBufferedSize += chunkLength);
				writer.size += fileWriter.size;
				writingBufferedEntryData = false;
			} else {
				fileEntry.diskNumberStart = diskNumberStart;
				fileEntry.offset = entryOffset;
			}
			zipWriter.offset += fileEntry.size;
			return fileEntry;
		} catch (error) {
			if (writingBufferedEntryData || writingEntryData) {
				zipWriter.hasCorruptedEntries = true;
				if (error) {
					try {
						error.corruptedEntry = true;
					} catch {
						// ignored
					}
				}
				zipWriter.offset += writer.size - writerSizeBeforeEntry;
				if (bufferedWrite) {
					zipWriter.offset += flushedBufferedSize;
				}
			}
			fileEntries.delete(name);
			throw error;
		} finally {
			if (bufferedWrite) {
				zipWriter.bufferedWrites--;
			}
			if (directWrite) {
				zipWriter.directWrites--;
			}
			if (releaseLockFileEntry) {
				releaseLockFileEntry(lockPreviousFileEntry);
			}
			if (releaseLockWriter) {
				releaseLockWriter();
			}
			if (bufferedWrite && fileWriter && fileWriter.dispose) {
				try {
					await fileWriter.dispose();
				} catch {
					// ignored
				}
			}
		}

		async function requestLockWriter() {
			zipWriter.writerLocked = true;
			const { lockWriter } = zipWriter;
			let releaseLock;
			zipWriter.lockWriter = new Promise(resolve => releaseLock = resolve);
			try {
				await rejectOnAbort(Promise.resolve(lockWriter), signal);
			} catch (error) {
				releaseLock(lockWriter);
				throw error;
			}
			releaseLockWriter = () => {
				zipWriter.writerLocked = false;
				releaseLock();
			};
		}

		async function skipDiskIfNeeded() {
			if (exceedsAvailableSize(writer, getLength(headerInfo.localHeaderArray))) {
				await writer.closeDisk();
			}
		}
	}

	async function createFileEntry(reader, writer, { diskNumberStart, lockFileEntry }, entryInfo, config, options) {
		const {
			headerInfo,
			dataDescriptorInfo,
			metadataSize
		} = entryInfo;
		const {
			headerArray,
			headerView,
			lastModDate,
			lastAccessDate,
			creationDate,
			rawLastModDate,
			encrypted,
			compressed,
			version,
			compressionMethod,
			rawExtraFieldZip64,
			localExtraFieldZip64Length,
			rawExtraFieldExtendedTimestamp,
			extraFieldExtendedTimestampFlag,
			extraFieldExtendedTimestampTime,
			rawExtraFieldNTFS,
			rawExtraFieldUnix,
			rawCentralExtraFieldUnix,
			rawExtraFieldAES,
		} = headerInfo;
		const { dataDescriptorArray } = dataDescriptorInfo;
		const {
			rawFilename,
			password,
			rawPassword,
			level,
			useUnicodeFileNames,
			zip64,
			zip64Enabled,
			zip64UncompressedSize,
			zip64CompressedSize,
			zipCrypto,
			dataDescriptor,
			directory,
			executable,
			versionMadeBy,
			rawComment,
			rawExtraField,
			rawCentralExtraField,
			useWebWorkers,
			onstart,
			onprogress,
			onend,
			signal,
			encryptionStrength,
			extendedTimestamp,
			msDosCompatible,
			internalFileAttributes,
			externalFileAttributes,
			uid,
			gid,
			unixMode,
			symlink,
			setuid,
			setgid,
			sticky,
			unixExternalUpper,
			msdosAttributesRaw,
			msdosAttributes,
			useCompressionStream,
			passThroughCompression,
			passThroughEncryption,
			format,
			codecURI
		} = options;
		const fileEntry = {
			lockFileEntry,
			versionMadeBy,
			zip64,
			zip64Enabled,
			directory: Boolean(directory),
			executable: Boolean(executable),
			filenameUTF8: Boolean(useUnicodeFileNames),
			rawFilename,
			commentUTF8: Boolean(useUnicodeFileNames),
			rawComment,
			rawExtraFieldZip64,
			localExtraFieldZip64Length,
			rawExtraFieldExtendedTimestamp,
			rawExtraFieldNTFS,
			rawExtraFieldUnix,
			rawCentralExtraFieldUnix,
			rawExtraFieldAES,
			rawExtraField,
			rawCentralExtraField,
			extendedTimestamp,
			msDosCompatible,
			internalFileAttributes,
			externalFileAttributes,
			diskNumberStart,
			uid,
			gid,
			unixMode,
			symlink: Boolean(symlink),
			setuid,
			setgid,
			sticky,
			unixExternalUpper,
			msdosAttributesRaw,
			msdosAttributes
		};
		let {
			crc32,
			uncompressedSize
		} = options;
		let compressedSize = 0;
		if (!passThroughCompression) {
			uncompressedSize = 0;
		}
		const { writable } = writer;
		if (reader) {
			const size = reader.size;
			const readable = toCompatibleReadable(createReadable(reader, { size }));
			const workerOptions = {
				options: {
					codecType: CODEC_DEFLATE,
					inputSize: size,
					level,
					rawPassword,
					password,
					encryptionStrength,
					zipCrypto: encrypted && zipCrypto,
					passwordVerification: encrypted && zipCrypto && (rawLastModDate >> 8) & MAX_8_BITS,
					computeCrc32: !passThroughCompression,
					compressed: compressed && !passThroughCompression,
					encrypted: encrypted && !passThroughEncryption,
					useWebWorkers,
					useCompressionStream,
					format,
					codecURI,
					compressionMethod
				},
				config,
				streamOptions: { signal, size, onstart, onprogress, onend }
			};
			try {
				const result = await runWorker({ readable, writable }, workerOptions);
				compressedSize = result.outputSize;
				writer.size += compressedSize;
				throwIfAborted(signal);
				if (!passThroughCompression) {
					uncompressedSize = result.inputSize;
					if (!encrypted || zipCrypto) {
						crc32 = result.crc32;
					}
				}
				if ((!zip64CompressedSize && compressedSize >= MAX_32_BITS) ||
					(!zip64UncompressedSize && uncompressedSize >= MAX_32_BITS)) {
					throw new Error(ERR_UNSUPPORTED_FORMAT);
				}
			} catch (error) {
				const { outputSize: failedOutputSize } = workerOptions;
				if (failedOutputSize !== UNDEFINED_VALUE) {
					writer.size += failedOutputSize;
				} else if (isErrorObject(error) && error.outputSize !== UNDEFINED_VALUE) {
					writer.size += error.outputSize;
				}
				throw error;
			}

		}
		setEntryInfo({
			crc32,
			compressedSize,
			uncompressedSize,
			headerInfo,
			dataDescriptorInfo
		}, options);
		if (dataDescriptor) {
			await writeData(writer, dataDescriptorArray);
		}
		Object.assign(fileEntry, {
			uncompressedSize,
			compressedSize,
			lastModDate,
			rawLastModDate,
			creationDate,
			lastAccessDate,
			encrypted: Boolean(encrypted),
			zipCrypto: Boolean(encrypted && zipCrypto),
			size: metadataSize + compressedSize,
			compressionMethod,
			version,
			headerArray,
			headerView,
			signature: crc32,
			crc32: encrypted && !zipCrypto && !passThroughCompression ? UNDEFINED_VALUE : crc32,
			extraFieldExtendedTimestampFlag,
			extraFieldExtendedTimestampTime,
			zip64UncompressedSize,
			zip64CompressedSize
		});
		return fileEntry;
	}

	function getHeaderInfo(options) {
		const {
			rawFilename,
			lastModDate,
			rawLastModDate: rawLastModDateOption,
			lastAccessDate,
			creationDate,
			level,
			zip64,
			zipCrypto,
			useUnicodeFileNames,
			dataDescriptor,
			directory,
			rawExtraField,
			rawLocalExtraField,
			encryptionStrength,
			extendedTimestamp,
			ntfsTimestamp,
			passThroughCompression,
			encrypted,
			zip64UncompressedSize,
			zip64CompressedSize,
			uncompressedSize,
			knownCompressedSize,
			unknownSize,
			crc32
		} = options;
		let { version, compressionMethod } = options;
		const compressedSize = dataDescriptor ? UNDEFINED_VALUE : knownCompressedSize;
		const compressed = !directory && isCompressed(compressionMethod, level);
		let rawLocalExtraFieldZip64;
		const uncompressedFile = passThroughCompression || !compressed;
		const zip64ExtraFieldComplete = zip64 && (options.bufferedWrite || !dataDescriptor || ((!zip64UncompressedSize && !zip64CompressedSize) || (uncompressedFile && !unknownSize)));
		const writeLocalExtraFieldZip64 = zip64ExtraFieldComplete || (zip64 && dataDescriptor && (zip64UncompressedSize || zip64CompressedSize));
		if (zip64 && (zip64UncompressedSize || zip64CompressedSize)) {
			const length = 4 + 16;
			const extraFieldZip64 = createRecordWriter(length);
			extraFieldZip64.writeUint16(EXTRAFIELD_TYPE_ZIP64);
			extraFieldZip64.writeUint16(length - 4);
			rawLocalExtraFieldZip64 = extraFieldZip64.array;
			if (zip64ExtraFieldComplete) {
				extraFieldZip64.writeUint64(uncompressedSize);
				if (uncompressedFile) {
					const encryptionOverhead = getEncryptionOverhead(encrypted, zipCrypto, encryptionStrength);
					extraFieldZip64.writeUint64(passThroughCompression ? (compressedSize === UNDEFINED_VALUE ? 0 : compressedSize) : uncompressedSize + encryptionOverhead);
				}
			}
		} else {
			rawLocalExtraFieldZip64 = EMPTY_UINT8_ARRAY;
		}
		let rawExtraFieldAES;
		if (encrypted && !zipCrypto) {
			const extraFieldAES = createRecordWriter(getLength(EXTRAFIELD_DATA_AES) + 2);
			extraFieldAES.writeUint16(EXTRAFIELD_TYPE_AES);
			extraFieldAES.writeBytes(EXTRAFIELD_DATA_AES);
			rawExtraFieldAES = extraFieldAES.array;
			rawExtraFieldAES[8] = encryptionStrength;
		} else {
			rawExtraFieldAES = EMPTY_UINT8_ARRAY;
		}
		let rawExtraFieldNTFS;
		let rawExtraFieldExtendedTimestamp;
		let extraFieldExtendedTimestampFlag;
		let extraFieldExtendedTimestampTime;
		if (extendedTimestamp) {
			const lastModTimeUnix = getTimeUnix(lastModDate);
			const lastModTimeUnixInRange = inUnixTimeRange(lastModTimeUnix);
			if (lastModTimeUnixInRange) {
				const extraFieldTimestampLength = 9 + (lastAccessDate ? 4 : 0) + (creationDate ? 4 : 0);
				const extraFieldTimestamp = createRecordWriter(extraFieldTimestampLength);
				extraFieldExtendedTimestampFlag = 0x1 + (lastAccessDate ? 0x2 : 0) + (creationDate ? 0x4 : 0);
				extraFieldExtendedTimestampTime = lastModTimeUnix;
				extraFieldTimestamp.writeUint16(EXTRAFIELD_TYPE_EXTENDED_TIMESTAMP);
				extraFieldTimestamp.writeUint16(extraFieldTimestampLength - 4);
				extraFieldTimestamp.writeUint8(extraFieldExtendedTimestampFlag);
				extraFieldTimestamp.writeUint32(lastModTimeUnix);
				if (lastAccessDate) {
					extraFieldTimestamp.writeUint32(clampUnixTime(getTimeUnix(lastAccessDate)));
				}
				if (creationDate) {
					extraFieldTimestamp.writeUint32(clampUnixTime(getTimeUnix(creationDate)));
				}
				rawExtraFieldExtendedTimestamp = extraFieldTimestamp.array;
			} else {
				rawExtraFieldExtendedTimestamp = EMPTY_UINT8_ARRAY;
			}
			const writeExtraFieldNTFS = ntfsTimestamp === UNDEFINED_VALUE ?
				!lastModTimeUnixInRange || Boolean(lastAccessDate || creationDate) :
				ntfsTimestamp;
			if (writeExtraFieldNTFS) {
				try {
					const extraFieldNTFS = createRecordWriter(36);
					extraFieldNTFS.writeUint16(EXTRAFIELD_TYPE_NTFS);
					extraFieldNTFS.writeUint16(32);
					extraFieldNTFS.skip(4);
					extraFieldNTFS.writeUint16(EXTRAFIELD_TYPE_NTFS_TAG1);
					extraFieldNTFS.writeUint16(24);
					extraFieldNTFS.writeUint64(getTimeNTFS(lastModDate));
					extraFieldNTFS.writeUint64(getTimeNTFS(lastAccessDate));
					extraFieldNTFS.writeUint64(getTimeNTFS(creationDate));
					rawExtraFieldNTFS = extraFieldNTFS.array;
				} catch {
					rawExtraFieldNTFS = EMPTY_UINT8_ARRAY;
				}
			} else {
				rawExtraFieldNTFS = EMPTY_UINT8_ARRAY;
			}
		} else {
			rawExtraFieldNTFS = rawExtraFieldExtendedTimestamp = EMPTY_UINT8_ARRAY;
		}
		let rawExtraFieldUnix;
		let rawCentralExtraFieldUnix;
		try {
			const { uid, gid, unixExtraFieldType } = options;
			if (unixExtraFieldType == INFOZIP_EXTRA_FIELD_TYPE && (uid !== UNDEFINED_VALUE || gid !== UNDEFINED_VALUE)) {
				const uidBytes = packUnixId(uid === UNDEFINED_VALUE ? 0 : uid);
				const gidBytes = packUnixId(gid === UNDEFINED_VALUE ? 0 : gid);
				const payloadLength = 3 + uidBytes.length + gidBytes.length;
				const extraFieldUnix = createRecordWriter(4 + payloadLength);
				extraFieldUnix.writeUint16(EXTRAFIELD_TYPE_INFOZIP);
				extraFieldUnix.writeUint16(payloadLength);
				extraFieldUnix.writeUint8(1);
				extraFieldUnix.writeUint8(uidBytes.length);
				extraFieldUnix.writeBytes(uidBytes);
				extraFieldUnix.writeUint8(gidBytes.length);
				extraFieldUnix.writeBytes(gidBytes);
				rawExtraFieldUnix = rawCentralExtraFieldUnix = extraFieldUnix.array;
			} else if (unixExtraFieldType == UNIX_EXTRA_FIELD_TYPE && (uid !== UNDEFINED_VALUE || gid !== UNDEFINED_VALUE)) {
				const extraFieldUnix = createRecordWriter(8);
				extraFieldUnix.writeUint16(EXTRAFIELD_TYPE_UNIX);
				extraFieldUnix.writeUint16(4);
				extraFieldUnix.writeUint16((uid === UNDEFINED_VALUE ? 0 : uid) & MAX_16_BITS);
				extraFieldUnix.writeUint16((gid === UNDEFINED_VALUE ? 0 : gid) & MAX_16_BITS);
				rawExtraFieldUnix = extraFieldUnix.array;
				const centralExtraFieldUnix = createRecordWriter(4);
				centralExtraFieldUnix.writeUint16(EXTRAFIELD_TYPE_UNIX);
				centralExtraFieldUnix.writeUint16(0);
				rawCentralExtraFieldUnix = centralExtraFieldUnix.array;
			} else {
				rawExtraFieldUnix = rawCentralExtraFieldUnix = EMPTY_UINT8_ARRAY;
			}
		} catch {
			rawExtraFieldUnix = rawCentralExtraFieldUnix = EMPTY_UINT8_ARRAY;
		}
		if (compressionMethod === UNDEFINED_VALUE) {
			compressionMethod = compressed ? COMPRESSION_METHOD_DEFLATE : COMPRESSION_METHOD_STORE;
		}
		if (version === UNDEFINED_VALUE) {
			version = compressionMethod == COMPRESSION_METHOD_STORE && !directory && !encrypted ? VERSION_STORE : VERSION_DEFLATE;
		}
		let headerCompressionMethod = compressionMethod;
		const { codecVersionNeeded } = options;
		if (compressed && codecVersionNeeded !== UNDEFINED_VALUE) {
			version = version > codecVersionNeeded ? version : codecVersionNeeded;
		}
		if (zip64) {
			version = version > VERSION_ZIP64 ? version : VERSION_ZIP64;
		}
		if (encrypted && !zipCrypto) {
			version = version > VERSION_AES ? version : VERSION_AES;
			if (passThroughCompression && crc32 !== UNDEFINED_VALUE) {
				rawExtraFieldAES[EXTRAFIELD_OFFSET_AES_VENDOR_VERSION] = VENDOR_VERSION_AE_1;
			}
			setUint16(getDataView(rawExtraFieldAES), EXTRAFIELD_OFFSET_AES_COMPRESSION_METHOD, compressionMethod);
			headerCompressionMethod = COMPRESSION_METHOD_AES;
		}
		const levelDeclared = passThroughCompression ? compressionMethod != COMPRESSION_METHOD_STORE : headerCompressionMethod == COMPRESSION_METHOD_DEFLATE;
		const localExtraFieldZip64Length = writeLocalExtraFieldZip64 ? getLength(rawLocalExtraFieldZip64) : 0;
		const extraFieldLength = localExtraFieldZip64Length + getLength(rawExtraFieldAES, rawExtraFieldExtendedTimestamp, rawExtraFieldNTFS, rawExtraFieldUnix, rawExtraField, rawLocalExtraField);
		const maximumUsdzExtraFieldLength = options[OPTION_USDZ] ? EXTRAFIELD_USDZ_MAX_LENGTH : 0;
		if (extraFieldLength + maximumUsdzExtraFieldLength > MAX_16_BITS) {
			throw new Error(ERR_INVALID_EXTRAFIELD_DATA);
		}
		const dosLastModDate = new Date(Math.ceil(Math.floor(lastModDate.getTime() / 1000) / 2) * 2000);
		const clampedLastModDate = dosLastModDate < MIN_DATE ? MIN_DATE : dosLastModDate > MAX_DATE ? MAX_DATE : dosLastModDate;
		let storedLastModDate = clampedLastModDate;
		let storedLastAccessDate, storedCreationDate;
		if (getLength(rawExtraFieldNTFS)) {
			storedLastModDate = getDateNTFS(lastModDate);
			storedLastAccessDate = lastAccessDate && getDateNTFS(lastAccessDate);
			storedCreationDate = creationDate && getDateNTFS(creationDate);
		} else if (getLength(rawExtraFieldExtendedTimestamp)) {
			storedLastModDate = getDateUnix(lastModDate);
			storedLastAccessDate = lastAccessDate && getDateUnix(lastAccessDate);
			storedCreationDate = creationDate && getDateUnix(creationDate);
		}
		const {
			headerArray,
			headerView,
			rawLastModDate
		} = getHeaderArrayData({
			version,
			bitFlag: getBitFlag(level, useUnicodeFileNames, dataDescriptor, encrypted, levelDeclared),
			compressionMethod: headerCompressionMethod,
			uncompressedSize,
			compressedSize,
			lastModDate: clampedLastModDate,
			rawLastModDate: rawLastModDateOption,
			rawFilename,
			zip64CompressedSize,
			zip64UncompressedSize,
			extraFieldLength
		});
		if (compressedSize !== UNDEFINED_VALUE && passThroughCompression && crc32 !== UNDEFINED_VALUE) {
			setUint32(headerView, HEADER_OFFSET_SIGNATURE, crc32);
		}
		const localHeader = createRecordWriter(HEADER_SIZE + getLength(rawFilename) + extraFieldLength);
		const localHeaderArray = localHeader.array;
		const localHeaderView = getDataView(localHeaderArray);
		localHeader.writeUint32(LOCAL_FILE_HEADER_SIGNATURE);
		localHeader.writeBytes(headerArray);
		localHeader.writeBytes(rawFilename);
		if (writeLocalExtraFieldZip64) {
			localHeader.writeBytes(rawLocalExtraFieldZip64);
		}
		localHeader.writeBytes(rawExtraFieldAES);
		localHeader.writeBytes(rawExtraFieldExtendedTimestamp);
		localHeader.writeBytes(rawExtraFieldNTFS);
		localHeader.writeBytes(rawExtraFieldUnix);
		localHeader.writeBytes(rawExtraField);
		localHeader.writeBytes(rawLocalExtraField);
		if (dataDescriptor) {
			if (!zip64CompressedSize) {
				setUint32(localHeaderView, HEADER_OFFSET_COMPRESSED_SIZE + LOCAL_HEADER_COMMON_OFFSET, 0);
			}
			if (!zip64UncompressedSize) {
				setUint32(localHeaderView, HEADER_OFFSET_UNCOMPRESSED_SIZE + LOCAL_HEADER_COMMON_OFFSET, 0);
			}
		}
		return {
			localHeaderArray,
			localHeaderView,
			headerArray,
			headerView,
			lastModDate: storedLastModDate,
			lastAccessDate: storedLastAccessDate,
			creationDate: storedCreationDate,
			lastModDateClamped: storedLastModDate === clampedLastModDate && dosLastModDate.getTime() != clampedLastModDate.getTime(),
			rawLastModDate,
			encrypted,
			compressed,
			version,
			compressionMethod,
			extraFieldExtendedTimestampFlag,
			extraFieldExtendedTimestampTime,
			rawExtraFieldZip64: EMPTY_UINT8_ARRAY,
			localExtraFieldZip64Length,
			rawExtraFieldExtendedTimestamp,
			rawExtraFieldNTFS,
			rawExtraFieldUnix,
			rawCentralExtraFieldUnix,
			rawExtraFieldAES,
			extraFieldLength
		};
	}

	function appendExtraFieldUSDZ(entryInfo, zipWriterOffset) {
		const { headerInfo } = entryInfo;
		let { localHeaderArray, extraFieldLength } = headerInfo;
		let extraBytesLength = 64 - ((zipWriterOffset + getLength(localHeaderArray)) % 64);
		if (extraBytesLength < 4) {
			extraBytesLength += 64;
		}
		const rawExtraFieldUSDZ = new Uint8Array(extraBytesLength);
		const extraFieldUSDZView = getDataView(rawExtraFieldUSDZ);
		setUint16(extraFieldUSDZView, 0, EXTRAFIELD_TYPE_USDZ);
		setUint16(extraFieldUSDZView, 2, extraBytesLength - 4);
		const previousLocalHeaderArray = localHeaderArray;
		headerInfo.localHeaderArray = localHeaderArray = new Uint8Array(getLength(previousLocalHeaderArray) + extraBytesLength);
		arraySet(localHeaderArray, previousLocalHeaderArray);
		arraySet(localHeaderArray, rawExtraFieldUSDZ, getLength(previousLocalHeaderArray));
		const localHeaderArrayView = getDataView(localHeaderArray);
		setUint16(localHeaderArrayView, 28, extraFieldLength + extraBytesLength);
		headerInfo.localHeaderView = localHeaderArrayView;
		entryInfo.metadataSize += extraBytesLength;
	}

	function packUnixId(id) {
		const dataArray = new Uint8Array(4);
		const dataView = getDataView(dataArray);
		dataView.setUint32(0, id, true);
		let length = 4;
		while (length > 1 && dataArray[length - 1] === 0) {
			length--;
		}
		return dataArray.subarray(0, length);
	}

	function encodeMsdosAttributes({ readOnly, hidden, system, directory, archive }) {
		return (readOnly ? FILE_ATTR_MSDOS_READONLY_MASK : 0) |
			(hidden ? FILE_ATTR_MSDOS_HIDDEN_MASK : 0) |
			(system ? FILE_ATTR_MSDOS_SYSTEM_MASK : 0) |
			(directory ? FILE_ATTR_MSDOS_DIR_MASK : 0) |
			(archive ? FILE_ATTR_MSDOS_ARCHIVE_MASK : 0);
	}

	function decodeMsdosAttributes(msdosAttributesRaw) {
		return {
			readOnly: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_READONLY_MASK),
			hidden: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_HIDDEN_MASK),
			system: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_SYSTEM_MASK),
			directory: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_DIR_MASK),
			archive: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_ARCHIVE_MASK)
		};
	}

	function getDataDescriptorInfo({
		zip64,
		dataDescriptor,
		dataDescriptorSignature
	}) {
		let dataDescriptorArray = EMPTY_UINT8_ARRAY;
		let dataDescriptorView, dataDescriptorOffset = 0;
		let dataDescriptorLength = zip64 ? DATA_DESCRIPTOR_RECORD_ZIP_64_LENGTH : DATA_DESCRIPTOR_RECORD_LENGTH;
		if (dataDescriptorSignature) {
			dataDescriptorLength += DATA_DESCRIPTOR_RECORD_SIGNATURE_LENGTH;
		}
		if (dataDescriptor) {
			dataDescriptorArray = new Uint8Array(dataDescriptorLength);
			dataDescriptorView = getDataView(dataDescriptorArray);
			if (dataDescriptorSignature) {
				dataDescriptorOffset = DATA_DESCRIPTOR_RECORD_SIGNATURE_LENGTH;
				setUint32(dataDescriptorView, 0, DATA_DESCRIPTOR_RECORD_SIGNATURE);
			}
		}
		return {
			dataDescriptorArray,
			dataDescriptorView,
			dataDescriptorOffset
		};
	}

	function setEntryInfo({
		crc32,
		compressedSize,
		uncompressedSize,
		headerInfo,
		dataDescriptorInfo
	}, {
		zip64,
		zipCrypto,
		passThroughCompression,
		dataDescriptor
	}) {
		const {
			headerView,
			encrypted
		} = headerInfo;
		const {
			dataDescriptorView,
			dataDescriptorOffset
		} = dataDescriptorInfo;
		if ((!encrypted || zipCrypto || passThroughCompression) && crc32 !== UNDEFINED_VALUE) {
			setUint32(headerView, HEADER_OFFSET_SIGNATURE, crc32);
			if (dataDescriptor) {
				setUint32(dataDescriptorView, dataDescriptorOffset, crc32);
			}
		}
		if (zip64) {
			if (dataDescriptor) {
				setBigUint64(dataDescriptorView, dataDescriptorOffset + 4, BigInt(compressedSize));
				setBigUint64(dataDescriptorView, dataDescriptorOffset + 12, BigInt(uncompressedSize));
			}
		} else {
			setUint32(headerView, HEADER_OFFSET_COMPRESSED_SIZE, compressedSize);
			setUint32(headerView, HEADER_OFFSET_UNCOMPRESSED_SIZE, uncompressedSize);
			if (dataDescriptor) {
				setUint32(dataDescriptorView, dataDescriptorOffset + 4, compressedSize);
				setUint32(dataDescriptorView, dataDescriptorOffset + 8, uncompressedSize);
			}
		}
	}

	function updateLocalHeader({
		rawFilename,
		encrypted,
		zip64,
		localExtraFieldZip64Length,
		crc32,
		compressedSize,
		uncompressedSize,
		zip64UncompressedSize,
		zip64CompressedSize
	}, localHeaderView, { dataDescriptor, passThroughCompression }) {
		if (!dataDescriptor) {
			if (!encrypted || (passThroughCompression && crc32 !== UNDEFINED_VALUE)) {
				setUint32(localHeaderView, HEADER_OFFSET_SIGNATURE + LOCAL_HEADER_COMMON_OFFSET, crc32);
			}
			if (!zip64CompressedSize) {
				setUint32(localHeaderView, HEADER_OFFSET_COMPRESSED_SIZE + LOCAL_HEADER_COMMON_OFFSET, compressedSize);
			}
			if (!zip64UncompressedSize) {
				setUint32(localHeaderView, HEADER_OFFSET_UNCOMPRESSED_SIZE + LOCAL_HEADER_COMMON_OFFSET, uncompressedSize);
			}
		}
		if (zip64 && localExtraFieldZip64Length) {
			const localHeaderOffset = HEADER_SIZE + getLength(rawFilename) + 4;
			setBigUint64(localHeaderView, localHeaderOffset, BigInt(uncompressedSize));
			setBigUint64(localHeaderView, localHeaderOffset + 8, BigInt(compressedSize));
		}
	}


	async function closeFile(zipWriter, comment, options) {
		const { writer, fileEntries } = zipWriter;
		const recordLengths = writer.closeDisk ? [] : UNDEFINED_VALUE;
		let directoryArray, signatureRecord, zip64;
		try {
			await checkPendingErrors(zipWriter);
			const sign = getFunctionOptionValue(zipWriter, options, OPTION_SIGN_CENTRAL_DIRECTORY);
			const directory = createDirectoryRecords(fileEntries);
			await initStream(writer);
			directoryArray = await buildDirectoryRecords(fileEntries, directory.directoryDataLength, options, recordLengths);
			const offset = recordLengths && exceedsAvailableSize(writer, recordLengths[0]) ? 0 : getSegmentOffset(zipWriter, writer);
			const lastDiskNumber = getDiskNumber(writer) + Number(exceedsAvailableSize(writer, directoryArray.length + END_OF_CENTRAL_DIR_LENGTH + comment.length));
			zip64 = getDirectoryZip64(getOptionValue(zipWriter, options, PROPERTY_NAME_ZIP64), directory, offset, fileEntries.size, lastDiskNumber);
			if (zip64 === UNDEFINED_VALUE && !fileEntries.size && zipWriter.offset != zipWriter.creationOffset) {
				zip64 = true;
			}
			if (sign) {
				signatureRecord = createDigitalSignatureRecord(await sign(directoryArray.slice()));
			}
		} catch (error) {
			zipWriter.archiveClosed = false;
			throw error;
		}
		const { directoryStart, directoryEnd } = await writeDirectoryRecords(writer, directoryArray, recordLengths, fileEntries.size);
		const signatureLength = getLength(signatureRecord);
		if (signatureRecord) {
			if (exceedsAvailableSize(writer, signatureLength)) {
				await writer.closeDisk();
			}
			await writeData(writer, signatureRecord);
		}
		await writeEndOfDirectoryRecord(zipWriter, comment, options, { directoryStart, directoryEnd, directoryDataLength: directoryArray.length, signatureLength, zip64 });
	}

	function getDirectoryZip64(zip64, { directoryDataLength, zip64Entries, zip64LocatorEnding }, offset, entriesLength, diskNumber = 0) {
		if (offset >= MAX_32_BITS || directoryDataLength >= MAX_32_BITS || entriesLength >= MAX_16_BITS || diskNumber >= MAX_16_BITS || zip64LocatorEnding) {
			if (zip64 === false) {
				throw new Error(ERR_UNSUPPORTED_FORMAT);
			}
			return true;
		}
		return zip64 === UNDEFINED_VALUE && zip64Entries ? true : zip64;
	}

	function createDirectoryRecords(files) {
		let directoryDataLength = 0;
		let zip64Entries = false;
		let lastFileEntry;
		for (const [, fileEntry] of files) {
			const {
				rawFilename,
				rawExtraFieldAES,
				rawComment,
				rawExtraFieldNTFS,
				rawCentralExtraFieldUnix,
				rawExtraField,
				rawCentralExtraField,
				extraFieldExtendedTimestampFlag,
				extraFieldExtendedTimestampTime,
				zip64Enabled,
				uncompressedSize,
				compressedSize
			} = fileEntry;
			let { zip64UncompressedSize, zip64CompressedSize } = fileEntry;
			if (!zip64Enabled) {
				if (zip64UncompressedSize && uncompressedSize < MAX_32_BITS) {
					zip64UncompressedSize = fileEntry.zip64UncompressedSize = false;
				}
				if (zip64CompressedSize && compressedSize < MAX_32_BITS) {
					zip64CompressedSize = fileEntry.zip64CompressedSize = false;
				}
			}
			zip64Entries = zip64Entries || zip64UncompressedSize || zip64CompressedSize;
			const zip64Offset = fileEntry.offset >= MAX_32_BITS;
			const zip64DiskNumberStart = fileEntry.diskNumberStart >= MAX_16_BITS;
			let rawExtraFieldZip64;
			if (zip64Offset || zip64DiskNumberStart || zip64UncompressedSize || zip64CompressedSize) {
				const length = 4 + (zip64UncompressedSize ? 8 : 0) + (zip64CompressedSize ? 8 : 0) + (zip64Offset ? 8 : 0) + (zip64DiskNumberStart ? 4 : 0);
				const extraFieldZip64 = createRecordWriter(length);
				extraFieldZip64.writeUint16(EXTRAFIELD_TYPE_ZIP64);
				extraFieldZip64.writeUint16(length - 4);
				if (zip64UncompressedSize) {
					extraFieldZip64.writeUint64(uncompressedSize);
				}
				if (zip64CompressedSize) {
					extraFieldZip64.writeUint64(compressedSize);
				}
				if (zip64Offset) {
					extraFieldZip64.writeUint64(fileEntry.offset);
				}
				if (zip64DiskNumberStart) {
					extraFieldZip64.writeUint32(fileEntry.diskNumberStart);
				}
				rawExtraFieldZip64 = extraFieldZip64.array;
			} else {
				rawExtraFieldZip64 = EMPTY_UINT8_ARRAY;
			}
			fileEntry.rawExtraFieldZip64 = rawExtraFieldZip64;
			fileEntry.zip64Offset = zip64Offset;
			fileEntry.zip64DiskNumberStart = zip64DiskNumberStart;
			let rawExtraFieldTimestamp;
			if (extraFieldExtendedTimestampTime === UNDEFINED_VALUE) {
				rawExtraFieldTimestamp = EMPTY_UINT8_ARRAY;
			} else {
				const extraFieldTimestamp = createRecordWriter(9);
				extraFieldTimestamp.writeUint16(EXTRAFIELD_TYPE_EXTENDED_TIMESTAMP);
				extraFieldTimestamp.writeUint16(5);
				extraFieldTimestamp.writeUint8(extraFieldExtendedTimestampFlag);
				extraFieldTimestamp.writeUint32(extraFieldExtendedTimestampTime);
				rawExtraFieldTimestamp = extraFieldTimestamp.array;
			}
			fileEntry.rawExtraFieldExtendedTimestamp = rawExtraFieldTimestamp;
			const extraFieldLength = getLength(
				rawExtraFieldZip64,
				rawExtraFieldAES,
				rawExtraFieldNTFS,
				rawCentralExtraFieldUnix,
				rawExtraFieldTimestamp,
				rawExtraField,
				rawCentralExtraField);
			if (extraFieldLength > MAX_16_BITS) {
				throw new Error(ERR_INVALID_EXTRAFIELD_DATA);
			}
			directoryDataLength += CENTRAL_FILE_HEADER_LENGTH + getLength(rawFilename, rawComment) + extraFieldLength;
			lastFileEntry = fileEntry;
		}
		return {
			directoryDataLength,
			zip64Entries,
			zip64LocatorEnding: Boolean(lastFileEntry) && endsWithZip64Locator(lastFileEntry)
		};
	}

	function endsWithZip64Locator({
		externalFileAttributes,
		offset,
		zip64Offset,
		rawFilename,
		rawExtraFieldZip64,
		rawExtraFieldAES,
		rawExtraFieldExtendedTimestamp,
		rawExtraFieldNTFS,
		rawCentralExtraFieldUnix,
		rawExtraField,
		rawCentralExtraField,
		rawComment
	}) {
		const values = [
			rawFilename,
			rawExtraFieldZip64,
			rawExtraFieldAES,
			rawExtraFieldExtendedTimestamp,
			rawExtraFieldNTFS,
			rawCentralExtraFieldUnix,
			rawExtraField,
			rawCentralExtraField,
			rawComment
		];
		const recordEnding = createRecordWriter(8 + getLength(...values));
		recordEnding.writeUint32(externalFileAttributes);
		recordEnding.writeUint32(zip64Offset ? MAX_32_BITS : offset);
		values.forEach(value => recordEnding.writeBytes(value));
		const { array } = recordEnding;
		const locatorOffset = getLength(array) - ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH;
		return locatorOffset >= 0 && getUint32(getDataView(array), locatorOffset) == ZIP64_END_OF_CENTRAL_DIR_LOCATOR_SIGNATURE;
	}

	async function buildDirectoryRecords(fileEntries, directoryDataLength, options, recordLengths) {
		const directoryArray = new Uint8Array(directoryDataLength);
		let offset = 0;
		for (const [indexFileEntry, fileEntry] of Array.from(fileEntries.values()).entries()) {
			const {
				offset: fileEntryOffset,
				rawFilename,
				rawExtraFieldZip64,
				rawExtraFieldAES,
				rawExtraFieldExtendedTimestamp,
				rawExtraFieldNTFS,
				rawCentralExtraFieldUnix,
				rawExtraField,
				rawCentralExtraField,
				rawComment,
				versionMadeBy,
				headerArray,
				headerView,
				zip64UncompressedSize,
				zip64CompressedSize,
				zip64DiskNumberStart,
				zip64Offset,
				internalFileAttributes,
				externalFileAttributes,
				diskNumberStart,
				uncompressedSize,
				compressedSize
			} = fileEntry;
			const extraFieldLength = getLength(rawExtraFieldZip64, rawExtraFieldAES, rawExtraFieldExtendedTimestamp, rawExtraFieldNTFS, rawCentralExtraFieldUnix, rawExtraField, rawCentralExtraField);
			const directoryRecordLength = CENTRAL_FILE_HEADER_LENGTH + getLength(rawFilename, rawComment) + extraFieldLength;
			if (recordLengths) {
				recordLengths.push(directoryRecordLength);
			}
			if (!zip64UncompressedSize) {
				setUint32(headerView, HEADER_OFFSET_UNCOMPRESSED_SIZE, uncompressedSize);
			}
			if (!zip64CompressedSize) {
				setUint32(headerView, HEADER_OFFSET_COMPRESSED_SIZE, compressedSize);
			}
			if ((zip64Offset || zip64DiskNumberStart) && fileEntry.version < VERSION_ZIP64) {
				setUint16(headerView, HEADER_OFFSET_VERSION, VERSION_ZIP64);
			}
			const directoryRecord = createRecordWriter(directoryRecordLength);
			directoryRecord.writeUint32(CENTRAL_FILE_HEADER_SIGNATURE);
			directoryRecord.writeUint16(versionMadeBy);
			directoryRecord.writeBytes(headerArray.subarray(0, HEADER_SIZE - 4 - 2));
			directoryRecord.writeUint16(extraFieldLength);
			directoryRecord.writeUint16(getLength(rawComment));
			directoryRecord.writeUint16(zip64DiskNumberStart ? MAX_16_BITS : diskNumberStart);
			directoryRecord.writeUint16(internalFileAttributes);
			directoryRecord.writeUint32(externalFileAttributes);
			directoryRecord.writeUint32(zip64Offset ? MAX_32_BITS : fileEntryOffset);
			directoryRecord.writeBytes(rawFilename);
			directoryRecord.writeBytes(rawExtraFieldZip64);
			directoryRecord.writeBytes(rawExtraFieldAES);
			directoryRecord.writeBytes(rawExtraFieldExtendedTimestamp);
			directoryRecord.writeBytes(rawExtraFieldNTFS);
			directoryRecord.writeBytes(rawCentralExtraFieldUnix);
			directoryRecord.writeBytes(rawExtraField);
			directoryRecord.writeBytes(rawCentralExtraField);
			directoryRecord.writeBytes(rawComment);
			arraySet(directoryArray, directoryRecord.array, offset);
			offset += directoryRecordLength;
			if (options.onprogress) {
				try {
					await options.onprogress(indexFileEntry + 1, fileEntries.size, new Entry(fileEntry));
				} catch {
					// ignored
				}
			}
		}
		return directoryArray;
	}

	async function writeDirectoryRecords(writer, directoryArray, recordLengths, entriesLength) {
		let offset = 0, diskOffset = 0;
		let directoryStart = { diskNumber: getDiskNumber(writer), diskOffset: getDiskOffset(writer) };
		for (const [index, length] of (recordLengths || []).entries()) {
			if (exceedsAvailableSize(writer, offset + length - diskOffset)) {
				await writeData(writer, directoryArray.slice(diskOffset, offset));
				await writer.closeDisk();
				diskOffset = offset;
				entriesLength = recordLengths.length - index;
				if (!index) {
					directoryStart = { diskNumber: getDiskNumber(writer), diskOffset: getDiskOffset(writer) };
				}
			}
			offset += length;
		}
		await writeData(writer, diskOffset ? directoryArray.slice(diskOffset) : directoryArray);
		return {
			directoryStart,
			directoryEnd: { diskNumber: getDiskNumber(writer), entriesLength }
		};
	}

	function createDigitalSignatureRecord(signatureData) {
		const signatureDataLength = getLength(signatureData);
		if (signatureDataLength > MAX_16_BITS) {
			throw new Error(ERR_INVALID_SIGNATURE_DATA);
		}
		const signatureRecord = createRecordWriter(6 + signatureDataLength);
		signatureRecord.writeUint32(DIGITAL_SIGNATURE_RECORD_SIGNATURE);
		signatureRecord.writeUint16(signatureDataLength);
		signatureRecord.writeBytes(signatureData);
		return signatureRecord.array;
	}

	async function writeEndOfDirectoryRecord(zipWriter, comment, options, cdInfo) {
		const { writer } = zipWriter;
		const { directoryStart, directoryEnd, signatureLength } = cdInfo;
		let { directoryDataLength } = cdInfo;
		let fileEntriesLength = zipWriter.fileEntries.size;
		let diskNumber = directoryStart.diskNumber;
		let directoryOffset = getSegmentOffset(zipWriter, directoryStart);
		const commentLength = getLength(comment);
		if (commentLength > MAX_16_BITS) {
			throw new Error(ERR_INVALID_COMMENT);
		}
		let { zip64 } = cdInfo;
		let lastDiskNumber = getDiskNumber(writer);
		if (exceedsAvailableSize(writer, END_OF_CENTRAL_DIR_LENGTH + commentLength)) {
			lastDiskNumber++;
		}
		if (lastDiskNumber >= MAX_16_BITS) {
			if (zip64 === false) {
				throw new Error(ERR_UNSUPPORTED_FORMAT);
			}
			zip64 = true;
		}
		const endOfdirectoryRecord = createRecordWriter(zip64 ? ZIP64_END_OF_CENTRAL_DIR_TOTAL_LENGTH : END_OF_CENTRAL_DIR_LENGTH);
		if (exceedsAvailableSize(writer, getLength(endOfdirectoryRecord.array) + commentLength)) {
			await writer.closeDisk();
		}
		lastDiskNumber = getDiskNumber(writer);
		let diskFileEntriesLength = lastDiskNumber == directoryEnd.diskNumber ? directoryEnd.entriesLength : 0;
		if (zip64) {
			endOfdirectoryRecord.writeUint32(ZIP64_END_OF_CENTRAL_DIR_SIGNATURE);
			endOfdirectoryRecord.writeUint64(44);
			endOfdirectoryRecord.writeUint16(45);
			endOfdirectoryRecord.writeUint16(45);
			endOfdirectoryRecord.writeUint32(lastDiskNumber);
			endOfdirectoryRecord.writeUint32(diskNumber);
			endOfdirectoryRecord.writeUint64(diskFileEntriesLength);
			endOfdirectoryRecord.writeUint64(fileEntriesLength);
			endOfdirectoryRecord.writeUint64(directoryDataLength);
			endOfdirectoryRecord.writeUint64(directoryOffset);
			endOfdirectoryRecord.writeUint32(ZIP64_END_OF_CENTRAL_DIR_LOCATOR_SIGNATURE);
			endOfdirectoryRecord.writeUint32(lastDiskNumber);
			endOfdirectoryRecord.writeUint64(BigInt(getSegmentOffset(zipWriter, writer)) + BigInt(directoryDataLength) + BigInt(signatureLength));
			endOfdirectoryRecord.writeUint32(lastDiskNumber + 1);
			const supportZip64SplitFile = getOptionValue(zipWriter, options, OPTION_SUPPORT_ZIP64_SPLIT_FILE, true);
			if (supportZip64SplitFile) {
				lastDiskNumber = MAX_16_BITS;
				diskNumber = MAX_16_BITS;
			}
			diskFileEntriesLength = MAX_16_BITS;
			fileEntriesLength = MAX_16_BITS;
			directoryOffset = MAX_32_BITS;
			directoryDataLength = MAX_32_BITS;
		}
		endOfdirectoryRecord.writeUint32(END_OF_CENTRAL_DIR_SIGNATURE);
		endOfdirectoryRecord.writeUint16(lastDiskNumber);
		endOfdirectoryRecord.writeUint16(diskNumber);
		endOfdirectoryRecord.writeUint16(diskFileEntriesLength);
		endOfdirectoryRecord.writeUint16(fileEntriesLength);
		endOfdirectoryRecord.writeUint32(directoryDataLength);
		endOfdirectoryRecord.writeUint32(directoryOffset);
		endOfdirectoryRecord.writeUint16(commentLength);
		await writeData(writer, endOfdirectoryRecord.array);
		if (commentLength) {
			await writeData(writer, comment);
		}
	}

	function createRecordWriter(length) {
		const array = new Uint8Array(length);
		const view = getDataView(array);
		let offset = 0;
		return {
			array,
			writeUint8: value => { setUint8(view, offset, value); offset += 1; },
			writeUint16: value => { setUint16(view, offset, value); offset += 2; },
			writeUint32: value => { setUint32(view, offset, value); offset += 4; },
			writeUint64: value => { setBigUint64(view, offset, BigInt(value)); offset += 8; },
			writeBytes: value => { arraySet(array, value, offset); offset += getLength(value); },
			skip: count => offset += count
		};
	}

	function getDiskNumber(writer) {
		const { diskNumber = 0 } = writer;
		return diskNumber;
	}

	function getDiskOffset(writer) {
		const { diskOffset = 0 } = writer;
		return diskOffset;
	}

	function exceedsAvailableSize(writer, length) {
		const { availableSize = INFINITY_VALUE } = writer;
		return length > availableSize;
	}

	function getSegmentOffset(zipWriter, { diskNumber = 0, diskOffset = 0 }) {
		return zipWriter.offset - diskOffset - (diskNumber ? zipWriter.initialOffset : 0);
	}

	async function startsWithSplitZipSignature(reader) {
		const signatureArray = await readUint8Array(reader, 0, SPLIT_ZIP_FILE_SIGNATURE_LENGTH);
		return getUint32(getDataView(signatureArray), 0) == SPLIT_ZIP_FILE_SIGNATURE;
	}

	function removeExtraFieldZip64(rawExtraField) {
		const rawExtraFieldView = getDataView(rawExtraField);
		const extraFieldLength = getLength(rawExtraField);
		const result = new Uint8Array(extraFieldLength);
		let resultLength = 0;
		let offsetExtraField = 0;
		while (offsetExtraField < extraFieldLength) {
			const completeHeader = offsetExtraField + 4 <= extraFieldLength;
			const nextOffset = completeHeader ?
				Math.min(offsetExtraField + 4 + getUint16(rawExtraFieldView, offsetExtraField + 2), extraFieldLength) :
				extraFieldLength;
			if (!completeHeader || getUint16(rawExtraFieldView, offsetExtraField) != EXTRAFIELD_TYPE_ZIP64) {
				arraySet(result, rawExtraField.subarray(offsetExtraField, nextOffset), resultLength);
				resultLength += nextOffset - offsetExtraField;
			}
			offsetExtraField = nextOffset;
		}
		return result.subarray(0, resultLength);
	}

	async function copyZipData(zipWriter, reader, entries, keptEntries, directoryOffset, compact, getEntryDataDescriptorLength) {
		const { writer } = zipWriter;
		const entryPositions = new Map();
		if (writer.closeDisk || compact) {
			const sortedEntries = Array.from(entries).sort((firstEntry, secondEntry) =>
				getSourceOffset(reader, firstEntry) - getSourceOffset(reader, secondEntry));
			const regionEnds = getRegionEnds(reader, sortedEntries, directoryOffset);
			const keptEntrySet = new Set(keptEntries);
			const localHeaderLengths = new Map();
			for (let indexEntry = 0; indexEntry < sortedEntries.length; indexEntry++) {
				const entry = sortedEntries[indexEntry];
				if (keptEntrySet.has(entry)) {
					const sourceOffset = getSourceOffset(reader, entry);
					const localHeaderLength = await getLocalHeaderLength(reader, sourceOffset);
					if (localHeaderLength === UNDEFINED_VALUE) {
						throw new Error(ERR_LOCAL_FILE_HEADER_NOT_FOUND);
					}
					let entryEnd = sourceOffset + localHeaderLength + entry.compressedSize;
					if (entry.bitFlag.dataDescriptor) {
						const dataDescriptorLength = await getEntryDataDescriptorLength(reader, entryEnd, entry);
						entryEnd = dataDescriptorLength === UNDEFINED_VALUE ? Math.max(entryEnd, regionEnds[indexEntry]) : entryEnd + dataDescriptorLength;
					}
					if (entryEnd > regionEnds[indexEntry]) {
						throw new Error(ERR_OVERLAPPING_ENTRY);
					}
					regionEnds[indexEntry] = entryEnd;
					localHeaderLengths.set(entry, localHeaderLength);
				}
			}
			let copiedOffset = 0;
			let lastPosition;
			for (let indexEntry = 0; indexEntry < sortedEntries.length; indexEntry++) {
				const entry = sortedEntries[indexEntry];
				if (keptEntrySet.has(entry)) {
					const sourceOffset = getSourceOffset(reader, entry);
					if (sourceOffset < copiedOffset) {
						entryPositions.set(entry, lastPosition);
					} else {
						if (!compact) {
							await copyData(zipWriter, reader, copiedOffset, sourceOffset - copiedOffset);
						}
						if (writer.closeDisk && exceedsAvailableSize(writer, localHeaderLengths.get(entry))) {
							await writer.closeDisk();
						}
						lastPosition = {
							offset: getSegmentOffset(zipWriter, writer),
							diskNumberStart: getDiskNumber(writer)
						};
						entryPositions.set(entry, lastPosition);
						await copyData(zipWriter, reader, sourceOffset, regionEnds[indexEntry] - sourceOffset);
						copiedOffset = regionEnds[indexEntry];
					}
				}
			}
			if (!compact) {
				await copyData(zipWriter, reader, copiedOffset, directoryOffset - copiedOffset);
			}
		} else {
			const baseOffset = zipWriter.offset;
			await copyData(zipWriter, reader, 0, directoryOffset);
			entries.forEach(entry => entryPositions.set(entry, {
				offset: baseOffset + getSourceOffset(reader, entry),
				diskNumberStart: 0
			}));
		}
		return entryPositions;
	}

	function getRegionEnds(reader, sortedEntries, directoryOffset) {
		const regionEnds = new Array(sortedEntries.length);
		let regionEnd = directoryOffset;
		for (let indexEntry = sortedEntries.length - 1; indexEntry >= 0; indexEntry--) {
			const sourceOffset = getSourceOffset(reader, sortedEntries[indexEntry]);
			const nextEntry = sortedEntries[indexEntry + 1];
			if (nextEntry && getSourceOffset(reader, nextEntry) > sourceOffset) {
				regionEnd = Math.min(getSourceOffset(reader, nextEntry), directoryOffset);
			}
			regionEnds[indexEntry] = regionEnd;
		}
		return regionEnds;
	}

	async function copyData(zipWriter, reader, offset, size) {
		if (size > 0) {
			const { writer } = zipWriter;
			let copiedLength = 0;
			try {
				await flushBufferedData(createReadable(reader, { offset, size }), writer, UNDEFINED_VALUE, chunkLength => copiedLength += chunkLength);
			} catch (error) {
				if (copiedLength) {
					zipWriter.hasCorruptedEntries = true;
					try {
						error.corruptedEntry = true;
					} catch {
						// ignored
					}
				}
				throw error;
			} finally {
				writer.size += copiedLength;
				zipWriter.offset += copiedLength;
			}
		}
	}

	async function getLocalHeaderLength(reader, offset) {
		const headerArray = offset >= 0 && offset + HEADER_SIZE <= reader.size ?
			await readUint8Array(reader, offset, HEADER_SIZE) :
			EMPTY_UINT8_ARRAY;
		if (getLength(headerArray) < HEADER_SIZE) {
			return UNDEFINED_VALUE;
		}
		const headerView = getDataView(headerArray);
		if (getUint32(headerView, 0) != LOCAL_FILE_HEADER_SIGNATURE) {
			return UNDEFINED_VALUE;
		}
		return HEADER_SIZE +
			getUint16(headerView, HEADER_OFFSET_FILENAME_LENGTH + LOCAL_HEADER_COMMON_OFFSET) +
			getUint16(headerView, HEADER_OFFSET_EXTRAFIELD_LENGTH + LOCAL_HEADER_COMMON_OFFSET);
	}

	function getSourceOffset(reader, { offset, diskNumberStart }) {
		return offset + (reader.getDiskOffset ? reader.getDiskOffset(diskNumberStart) : 0);
	}

	function getSplitZipSignatureArray() {
		const signatureArray = new Uint8Array(SPLIT_ZIP_FILE_SIGNATURE_LENGTH);
		setUint32(getDataView(signatureArray), 0, SPLIT_ZIP_FILE_SIGNATURE);
		return signatureArray;
	}

	async function writeSplitZipSignature(zipWriter, writer) {
		delete zipWriter.addSplitZipSignature;
		await writeData(writer, getSplitZipSignatureArray());
		zipWriter.offset += SPLIT_ZIP_FILE_SIGNATURE_LENGTH;
	}

	async function writeData(writer, array) {
		const { writable } = writer;
		const streamWriter = writable.getWriter();
		try {
			await streamWriter.ready;
			writer.size += getLength(array);
			await streamWriter.write(array);
		} finally {
			streamWriter.releaseLock();
		}
	}

	async function flushBufferedData(readable, writer, signal, onChunkWritten) {
		const streamWriter = writer.writable.getWriter();
		try {
			await readable.pipeTo(new WritableStream({
				async write(chunk) {
					await streamWriter.ready;
					await streamWriter.write(chunk);
					onChunkWritten(getLength(chunk));
				}
			}), { preventClose: true, preventAbort: true, signal });
		} finally {
			streamWriter.releaseLock();
		}
	}

	function getTimeNTFS(date) {
		if (!date) {
			return UNSET_NTFS_TIME;
		}
		const timeNTFS = ((BigInt(date.getTime()) + BigInt(11644473600000)) * BigInt(10000));
		return timeNTFS < MIN_NTFS_TIME ? MIN_NTFS_TIME : timeNTFS > MAX_NTFS_TIME ? MAX_NTFS_TIME : timeNTFS;
	}

	function getDateNTFS(date) {
		return new Date(Number(getTimeNTFS(date) / BigInt(10000) - BigInt(11644473600000)));
	}

	function getTimeUnix(date) {
		return Math.floor(date.getTime() / 1000);
	}

	function getDateUnix(date) {
		return new Date(clampUnixTime(getTimeUnix(date)) * 1000);
	}

	function inUnixTimeRange(timeUnix) {
		return timeUnix >= MIN_UNIX_TIME && timeUnix <= MAX_UNIX_TIME;
	}

	function clampUnixTime(timeUnix) {
		return Math.min(MAX_UNIX_TIME, Math.max(MIN_UNIX_TIME, timeUnix));
	}

	function getOptionValue(zipWriter, options, name, defaultValue) {
		const result = options[name] === UNDEFINED_VALUE ? zipWriter.options[name] : options[name];
		return result === UNDEFINED_VALUE ? defaultValue : result;
	}

	function getDateOptionValue(zipWriter, options, name, defaultValue) {
		const date = getOptionValue(zipWriter, options, name, defaultValue);
		if (date === null) {
			return defaultValue;
		}
		if (date !== UNDEFINED_VALUE && (typeof date.getTime != FUNCTION_TYPE || Number.isNaN(date.getTime()))) {
			throw new Error(ERR_INVALID_DATE);
		}
		return date;
	}

	function getFunctionOptionValue(zipWriter, options, name) {
		return checkFunctionOption(getOptionValue(zipWriter, options, name));
	}

	function getNumberOptionValue(zipWriter, options, name, defaultValue) {
		return toNumber(getOptionValue(zipWriter, options, name, defaultValue));
	}


	function getMaximumCompressedSize(uncompressedSize) {
		return uncompressedSize + (5 * (Math.floor(uncompressedSize / 16383) + 1));
	}

	function isCompressed(compressionMethod, level) {
		return compressionMethod === UNDEFINED_VALUE
			? (level === UNDEFINED_VALUE || level > 0)
			: compressionMethod !== COMPRESSION_METHOD_STORE;
	}

	function getUint16(view, offset) {
		return view.getUint16(offset, true);
	}

	function getUint32(view, offset) {
		return view.getUint32(offset, true);
	}

	function setUint8(view, offset, value) {
		view.setUint8(offset, value);
	}

	function setUint16(view, offset, value) {
		view.setUint16(offset, value, true);
	}

	function setUint32(view, offset, value) {
		view.setUint32(offset, value, true);
	}

	function setBigUint64(view, offset, value) {
		view.setBigUint64(offset, value, true);
	}

	function arraySet(array, typedArray, offset) {
		array.set(typedArray, offset);
	}


	function getLength(...arrayLikes) {
		let result = 0;
		arrayLikes.forEach(arrayLike => arrayLike && (result += arrayLike.length));
		return result;
	}

	function getHeaderArrayData({
		version,
		bitFlag,
		compressionMethod,
		uncompressedSize,
		compressedSize,
		lastModDate,
		rawLastModDate,
		rawFilename,
		zip64CompressedSize,
		zip64UncompressedSize,
		extraFieldLength
	}) {
		const headerRecord = createRecordWriter(HEADER_SIZE - 4);
		const headerArray = headerRecord.array;
		const headerView = getDataView(headerArray);
		headerRecord.writeUint16(version);
		headerRecord.writeUint16(bitFlag);
		headerRecord.writeUint16(compressionMethod);
		if (rawLastModDate === UNDEFINED_VALUE) {
			const dateArray = new Uint32Array(1);
			const dateView = getDataView(dateArray);
			setUint16(dateView, 0, (((lastModDate.getHours() << 6) | lastModDate.getMinutes()) << 5) | lastModDate.getSeconds() / 2);
			setUint16(dateView, 2, ((((lastModDate.getFullYear() - 1980) << 4) | (lastModDate.getMonth() + 1)) << 5) | lastModDate.getDate());
			rawLastModDate = dateArray[0];
		}
		headerRecord.writeUint32(rawLastModDate);
		headerRecord.skip(4);
		if (zip64CompressedSize || compressedSize !== UNDEFINED_VALUE) {
			headerRecord.writeUint32(zip64CompressedSize ? MAX_32_BITS : compressedSize);
		} else {
			headerRecord.skip(4);
		}
		if (zip64UncompressedSize || uncompressedSize !== UNDEFINED_VALUE) {
			headerRecord.writeUint32(zip64UncompressedSize ? MAX_32_BITS : uncompressedSize);
		} else {
			headerRecord.skip(4);
		}
		headerRecord.writeUint16(getLength(rawFilename));
		headerRecord.writeUint16(extraFieldLength);
		return {
			headerArray,
			headerView,
			rawLastModDate
		};
	}

	function isPrintableASCIIText(rawText) {
		return rawText.every(characterCode =>
			characterCode >= MIN_PRINTABLE_ASCII_CHARACTER_CODE && characterCode <= MAX_PRINTABLE_ASCII_CHARACTER_CODE);
	}

	function getBitFlag(level, useUnicodeFileNames, dataDescriptor, encrypted, levelDeclared) {
		let bitFlag = 0;
		if (useUnicodeFileNames) {
			bitFlag = bitFlag | BITFLAG_LANG_ENCODING_FLAG;
		}
		if (dataDescriptor) {
			bitFlag = bitFlag | BITFLAG_DATA_DESCRIPTOR;
		}
		if (levelDeclared) {
			if (level >= 0 && level <= 3) {
				bitFlag = bitFlag | BITFLAG_LEVEL_SUPER_FAST_MASK;
			}
			if (level > 3 && level <= 5) {
				bitFlag = bitFlag | BITFLAG_LEVEL_FAST_MASK;
			}
			if (level == 9) {
				bitFlag = bitFlag | BITFLAG_LEVEL_MAX_MASK;
			}
		}
		if (encrypted) {
			bitFlag = bitFlag | BITFLAG_ENCRYPTED;
		}
		return bitFlag;
	}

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


	function getMimeType$1() {
		return "application/octet-stream";
	}

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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


	function getSupportedCompressionMethods() {
		const { CompressionStream, DecompressionStream, CompressionStreamFallback, DecompressionStreamFallback } = getConfiguration();
		const supportedMethods = [{
			compressionMethod: COMPRESSION_METHOD_STORE,
			compression: true,
			decompression: true,
			registered: false
		}, {
			compressionMethod: COMPRESSION_METHOD_DEFLATE,
			compression: formatSupported(CompressionStreamFallback, FORMAT_DEFLATE_RAW) ||
				formatSupported(CompressionStream, FORMAT_DEFLATE_RAW) || formatSupported(CompressionStream, FORMAT_GZIP),
			decompression: formatSupported(DecompressionStreamFallback, FORMAT_DEFLATE_RAW) ||
				formatSupported(DecompressionStream, FORMAT_DEFLATE_RAW) || formatSupported(DecompressionStream, FORMAT_GZIP),
			registered: false
		}, {
			compressionMethod: COMPRESSION_METHOD_DEFLATE_64,
			compression: false,
			decompression: formatSupported(DecompressionStreamFallback, FORMAT_DEFLATE64_RAW) ||
				formatSupported(DecompressionStream, FORMAT_DEFLATE64_RAW),
			registered: false
		}];
		for (const codec of getRegisteredCodecs()) {
			const codecStreams = getCodecStreams(codec.format);
			supportedMethods.push({
				compressionMethod: codec.compressionMethod,
				// deno-lint-ignore valid-typeof
				compression: codecStreams ? typeof codecStreams.CompressionStream == FUNCTION_TYPE : UNDEFINED_VALUE,
				// deno-lint-ignore valid-typeof
				decompression: codecStreams ? typeof codecStreams.DecompressionStream == FUNCTION_TYPE : UNDEFINED_VALUE,
				registered: true
			});
		}
		return supportedMethods;
	}

	function formatSupported(StreamClass, format) {
		if (!StreamClass) {
			return false;
		}
		const { supportedFormats } = StreamClass;
		if (supportedFormats) {
			return supportedFormats.includes(format);
		}
		return supportsFormat(StreamClass, format);
	}

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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

	const VERSION = "2.41.0";

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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


	const DEFAULT_THRESHOLD$2 = 1024 * 1024;
	const DEFAULT_DIRECTORY_NAME$1 = ".zip.js-temp";

	function createOPFSTempStream(options = {}) {
		const {
			thresholdBytes = DEFAULT_THRESHOLD$2,
			directoryName = DEFAULT_DIRECTORY_NAME$1,
			getDirectory = () => navigator.storage.getDirectory()
		} = options;
		let directoryHandlePromise;
		function getTempDirectory() {
			if (!directoryHandlePromise) {
				directoryHandlePromise = openTempDirectory();
			}
			return directoryHandlePromise;
		}
		async function openTempDirectory() {
			const rootHandle = await getDirectory();
			const directoryHandle = await rootHandle.getDirectoryHandle(directoryName, { create: true });
			return directoryHandle;
		}
		return function () {
			const memoryChunks = [];
			let bufferedSize = 0;
			let spilled = false;
			let fileName, fileHandle, fileWriter, fileReader;

			async function spillToFile() {
				const directoryHandle = await getTempDirectory();
				fileName = getRandomFileName$1();
				fileHandle = await directoryHandle.getFileHandle(fileName, { create: true });
				fileWriter = (await fileHandle.createWritable()).getWriter();
				spilled = true;
				for (const chunk of memoryChunks) {
					await fileWriter.write(chunk);
				}
				memoryChunks.length = 0;
			}

			const writable = new WritableStream({
				async write(chunk) {
					if (spilled) {
						await fileWriter.write(chunk);
					} else {
						memoryChunks.push(chunk);
						bufferedSize += chunk.length;
						if (bufferedSize > thresholdBytes) {
							await spillToFile();
						}
					}
				},
				async close() {
					if (fileWriter) {
						await fileWriter.close();
						fileWriter = null;
					}
				}
			});

			let memoryIndex = 0;
			const readable = new ReadableStream({
				async pull(controller) {
					if (spilled) {
						if (!fileReader) {
							const file = await fileHandle.getFile();
							fileReader = file.stream().getReader();
						}
						const { value, done } = await fileReader.read();
						if (done) {
							controller.close();
						} else {
							controller.enqueue(value);
						}
					} else if (memoryIndex < memoryChunks.length) {
						controller.enqueue(memoryChunks[memoryIndex++]);
					} else {
						controller.close();
					}
				},
				async cancel(reason) {
					if (fileReader) {
						await fileReader.cancel(reason);
					}
				}
			}, { highWaterMark: 0 });
			async function dispose() {
				if (fileWriter) {
					try {
						await fileWriter.close();
					} catch {
						// ignored
					}
					fileWriter = null;
				}
				if (fileName) {
					try {
						const directoryHandle = await getTempDirectory();
						await directoryHandle.removeEntry(fileName);
					} catch {
						// ignored
					}
					fileHandle = fileName = null;
				}
				memoryChunks.length = 0;
			}

			return { writable, readable, dispose };
		};
	}

	function getRandomFileName$1() {
		if (crypto.randomUUID) {
			return crypto.randomUUID();
		}
		return Array.from(crypto.getRandomValues(new Uint8Array(16)), byteValue => byteValue.toString(16).padStart(2, "0")).join("");
	}

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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


	const DEFAULT_THRESHOLD$1 = 1024 * 1024;

	function createBlobTempStream(options = {}) {
		const {
			thresholdBytes = DEFAULT_THRESHOLD$1
		} = options;
		return function () {
			const memoryChunks = [];
			let bufferedSize = 0;
			let spilled = false;
			let blobWriter, blobPromise, blobReader;

			async function spillToBlob() {
				const transformStream = new TransformStream();
				blobPromise = streamToBlob(transformStream.readable);
				blobWriter = transformStream.writable.getWriter();
				spilled = true;
				for (const chunk of memoryChunks) {
					await blobWriter.write(chunk);
				}
				memoryChunks.length = 0;
			}

			const writable = new WritableStream({
				async write(chunk) {
					if (spilled) {
						await blobWriter.write(chunk);
					} else {
						memoryChunks.push(chunk);
						bufferedSize += chunk.length;
						if (bufferedSize > thresholdBytes) {
							await spillToBlob();
						}
					}
				},
				async close() {
					if (blobWriter) {
						await blobWriter.close();
						blobWriter = null;
					}
				}
			});

			let memoryIndex = 0;
			const readable = new ReadableStream({
				async pull(controller) {
					if (spilled) {
						if (!blobReader) {
							const blob = await blobPromise;
							blobReader = blob.stream().getReader();
						}
						const { value, done } = await blobReader.read();
						if (done) {
							controller.close();
						} else {
							controller.enqueue(value);
						}
					} else if (memoryIndex < memoryChunks.length) {
						controller.enqueue(memoryChunks[memoryIndex++]);
					} else {
						controller.close();
					}
				},
				async cancel(reason) {
					if (blobReader) {
						await blobReader.cancel(reason);
					}
				}
			}, { highWaterMark: 0 });
			async function dispose() {
				if (blobWriter) {
					try {
						await blobWriter.abort();
					} catch {
						// ignored
					}
					blobWriter = null;
				}
				if (blobPromise) {
					blobPromise.catch(() => {
						// ignored
					});
					blobPromise = null;
				}
				memoryChunks.length = 0;
			}

			return { writable, readable, dispose };
		};
	}

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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


	const DEFAULT_THRESHOLD = 1024 * 1024;
	const DEFAULT_DIRECTORY_NAME = ".zip.js-temp";
	const READ_CHUNK_SIZE = 512 * 1024;
	const ERR_UNSUPPORTED_CONTEXT = "createSyncAccessHandle is only available in dedicated workers";

	function createSyncAccessHandleTempStream(options = {}) {
		const {
			thresholdBytes = DEFAULT_THRESHOLD,
			directoryName = DEFAULT_DIRECTORY_NAME,
			getDirectory
		} = options;
		if (!getDirectory &&
			(typeof FileSystemFileHandle == "undefined" || !FileSystemFileHandle.prototype.createSyncAccessHandle)) {
			throw new Error(ERR_UNSUPPORTED_CONTEXT);
		}
		const getRootDirectory = getDirectory || (() => navigator.storage.getDirectory());
		let directoryHandlePromise;
		function getTempDirectory() {
			if (!directoryHandlePromise) {
				directoryHandlePromise = Promise.resolve(getRootDirectory())
					.then(root => root.getDirectoryHandle(directoryName, { create: true }));
			}
			return directoryHandlePromise;
		}
		return function () {
			const memoryChunks = [];
			let bufferedSize = 0;
			let spilled = false;
			let fileName, accessHandle;
			let writeOffset = 0;
			let readOffset = 0;

			async function spillToFile() {
				const directoryHandle = await getTempDirectory();
				fileName = getRandomFileName();
				const fileHandle = await directoryHandle.getFileHandle(fileName, { create: true });
				accessHandle = await fileHandle.createSyncAccessHandle();
				spilled = true;
				for (const chunk of memoryChunks) {
					accessHandle.write(chunk, { at: writeOffset });
					writeOffset += chunk.length;
				}
				memoryChunks.length = 0;
			}

			const writable = new WritableStream({
				async write(chunk) {
					if (spilled) {
						accessHandle.write(chunk, { at: writeOffset });
						writeOffset += chunk.length;
					} else {
						memoryChunks.push(chunk);
						bufferedSize += chunk.length;
						if (bufferedSize > thresholdBytes) {
							await spillToFile();
						}
					}
				},
				close() {
					if (accessHandle) {
						accessHandle.flush();
					}
				}
			});

			let memoryIndex = 0;
			const readable = new ReadableStream({
				pull(controller) {
					if (spilled) {
						const remaining = writeOffset - readOffset;
						if (remaining <= 0) {
							controller.close();
							return;
						}
						const buffer = new Uint8Array(Math.min(READ_CHUNK_SIZE, remaining));
						const read = accessHandle.read(buffer, { at: readOffset });
						if (read) {
							readOffset += read;
							controller.enqueue(buffer.subarray(0, read));
						} else {
							controller.close();
						}
					} else if (memoryIndex < memoryChunks.length) {
						controller.enqueue(memoryChunks[memoryIndex++]);
					} else {
						controller.close();
					}
				}
			}, { highWaterMark: 0 });
			async function dispose() {
				if (accessHandle) {
					try {
						accessHandle.close();
					} catch {
						// ignored
					}
					accessHandle = null;
				}
				if (fileName) {
					try {
						const directoryHandle = await getTempDirectory();
						await directoryHandle.removeEntry(fileName);
					} catch {
						// ignored
					}
					fileName = null;
				}
				memoryChunks.length = 0;
			}

			return { writable, readable, dispose };
		};
	}

	function getRandomFileName() {
		if (crypto.randomUUID) {
			return crypto.randomUUID();
		}
		return Array.from(crypto.getRandomValues(new Uint8Array(16)), byteValue => byteValue.toString(16).padStart(2, "0")).join("");
	}

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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


	try {
		setDefaultConfiguration({ baseURI: (typeof document === 'undefined' && typeof location === 'undefined' ? require('u' + 'rl').pathToFileURL(__filename).href : typeof document === 'undefined' ? location.href : (_documentCurrentScript && _documentCurrentScript.tagName.toUpperCase() === 'SCRIPT' && _documentCurrentScript.src || new URL('zip-fs-native.js', document.baseURI).href)) });
	} catch {
		// ignored
	}

	var{Uint8Array:g,Uint16Array:w,Int32Array:L,TransformStream:Z,Math:H,Error:C,Array:z}=globalThis,pe=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],M=new g(0),qe=new w(0),de=[];for(let e=0;e<6;e++)de.push(e,0==e?8:4);de.push(0,1);var Se=[];for(let e=0;e<14;e++)Se.push(e,0==e?4:2);var Ee=new w([0,1,2,3,4,6,8,12,16,24,32,48,64,96,128,192,256,384,512,768,1024,1536,2048,3072,4096,6144,8192,12288,16384,24576]),ge=new w([0,1,2,3,4,5,6,7,8,10,12,14,16,20,24,28,32,40,48,56,64,80,96,112,128,160,192,224,0]);function W(e,t,n,r,i){if(0==i)return;let f=e instanceof g?e:new g(e.buffer,e.byteOffset,e.byteLength),l=n instanceof g?n.subarray(r,r+i):new g(n.buffer,n.byteOffset+r,i);f.set(l,t);}function Ve(e,t,n){0!=n&&(e instanceof g?e:new g(e.buffer,e.byteOffset,e.byteLength)).fill(0,t,t+n);}function je(){return {next_in:M,next_in_index:0,avail_in:0,total_in:0,next_out:M,next_out_index:0,avail_out:0,total_out:0,msg:"",t:0,i:0,l:0,_:void 0}}function $e(e,t){let n=1<<t;return {o:e,u:new g(n),h:n,k:t,m:0,v:0,A:0,p:0}}function te(e){let t=[];for(let n=0;n<e.length;n+=2){let r=e[n],i=e[n+1];for(let e=0;e<i;e++)t.push(r);}return new w(t)}var ne=class{constructor(e,t){this.M=e,this.R=t,this.B=0;}},re=class{constructor(e,t,n,r,i){this.W=e,this.G=t,this.V=n,this.S=r,this.C=i;}};function D_(e){return J_[e<-6||e>2?9:2-e]||""}function we(e,t){try{e.msg=D_(t);}catch(n){e.msg="zlib error "+String(t)+" ("+n+")";}return t}function Qe(e,t){let n=e>>>0,r=0;for(let e=0;e<t;e++)r=r<<1|1&n,n>>>=1;return r}function A(e,t){e.D[e.H++]=t;}function Ae(e,t){A(e,255&t),A(e,t>>>8&255);}function e_(e,t,n){let r=255&n,i=65535&t,f=e.j+e.I;return e.D[f]=255&i,e.D[f+1]=i>>>8&255,e.D[f+2]=r,e.I+=3,i=i-1&65535,e.N[__[r]+ie+1].L++,e.Z[y_(i)].L++,e.I==e.J}function De(e,t){let n=255&t,r=e.j+e.I;return e.D[r]=0,e.D[r+1]=0,e.D[r+2]=n,e.I+=3,e.N[n].L++,e.I==e.J}function ye(e){return e.h-ae}function y_(e){return e<256?A_[e]:A_[256+(e>>7)]}function v_(e){let t=Ce+7,n=1<<t,r=(1<<t)-1,i=H.floor((t+R-1)/R),f=1<<8+Ce;return {...$e(e,15),o:e,P:42,O:0,T:void 0,U:32767,q:t,X:n,F:r,Y:i,$:new w(32768),K:new w(n),ee:f,D:new g(32768),te:0,ne:32768,H:0,re:0,ie:0,fe:0,le:0,_e:0,oe:-2,ae:0,ue:0,ce:0,se:0,he:0,we:0,de:0,be:0,ge:0,ke:0,me:0,ve:0,xe:0,Ae:0,pe:new L(2*Te+1),ye:new g(2*Te+1),ze:new w(be+1),I:0,J:0,Me:M,j:0,Re:0,Be:0,We:8,Ge:32768,Ve:0,Se:0,Ce:0,N:new z(fe).fill(0).map(()=>J()),Z:new z(2*me+1).fill(0).map(()=>J()),De:new z(2*oe+1).fill(0).map(()=>J()),He:w_(),je:w_(),Ie:w_()}}function I_(e){let t=[];for(let n=0;n<e.length;n+=2){let r=e[n],i=e[n+1],f=J();f.Qe=r,f.Le=i,t.push(f);}return t}function J(){return {L:0,Qe:0,Ne:0,Le:0}}function w_(){return new ne([],bn(null,M,0,0,0))}function bn(e,t,n,r,i){return new re(e,t,n,r,i)}function Q_(){let e=new z(288).fill(0);for(let t=0;t<=143;t++)e[t]=8;for(let t=144;t<=255;t++)e[t]=9;for(let t=256;t<=279;t++)e[t]=7;for(let t=280;t<=287;t++)e[t]=8;return e}function k_(e){let{code:t,length:n}=sn(e),r=new w(2*e.length),i=0;for(let f=0;f<e.length;f++){let e=n[f]||0,l=t[f]||0;r[i++]=e?Qe(l,e):0,r[i++]=e;}return new w(r)}function et(e,t,n){let r=0;for(let n=0;n<e.length;n++){let i=t[n]?1<<t[n]:1,f=e[n]+i-1;f>r&&(r=f);}r<n&&(r=n);let i=new g(r+1);for(let n=0;n<=r;n++)for(let r=0;r<e.length;r++){let f=t[r]?1<<t[r]:1,l=e[r];if(n>=l&&n<=l+f-1){i[n]=r;break}}let f=0;for(let n=0;n<e.length-1;n++){let r=t[n]?1<<t[n]:1,i=e[n]+r-1;i>f&&(f=i);}return i[f]=e.length-1,i}function _t(e,t){let n=0;for(let r=0;r<e.length;r++){let i=t[r]?1<<t[r]:1,f=e[r]+i-1;f>n&&(n=f);}let r=new g(n+1);for(let i=0;i<=n;i++)for(let n=0;n<e.length;n++){let f=t[n]?1<<t[n]:1,l=e[n];if(i>=l&&i<=l+f-1){r[i]=n;break}}return r}function tt(e){let t=new g(512),n=e.length-1;for(let r=0;r<256;r++)t[r]=r<=n?e[r]:e[n];for(let r=256;r<=n;r++){let n=r>>7;t[256+(n>255?255:n)]=e[r];}for(let e=257;e<512;e++)0==t[e]&&(t[e]=t[e-1]);return t}function sn(e){let t=H.max(...e),n=new z(t+1).fill(0);for(let t of e)t>0&&n[t]++;let r=new z(e.length).fill(0),i=new z(t+1).fill(0),f=0;for(let e=1;e<=t;e++)f=f+n[e-1]<<1,i[e]=f;for(let t=0;t<e.length;t++){let n=e[t];0!=n&&(r[t]=i[n]++);}return {code:r,length:e}}var Ce=8,R=3,ee=258,ae=ee+R+1,nt=4096,Ue=16,He=ee,hn=29,ie=256,Te=ie+1+hn,me=30,oe=19,fe=2*Te+1,be=15,rt=9,at=255,it=32,ot=4,ve=256,t_=16,n_=17,r_=18,ft=0,N_=1,lt=2,Q=-1,J_=["need dictionary","stream end","","file error","stream error","data error","insufficient memory","buffer error",""],a_=te(de),i_=te(Se),Be=new w(19);Be[16]=2,Be[17]=3,Be[18]=7;var xn=k_(Q_()),pn=k_(new z(30).fill(5)),Fe=I_(xn),R_=I_(pn),__=et(ge,a_,ee),A_=tt(_t(Ee,i_));function se(e,t,n){if(void 0===t||void 0===n)return 1;let r=65535&e,i=e>>>16&65535,f=0;for(;n>0;){let e=n>2e3?2e3:n;n-=e;do{r=r+t[f++]|0,i=i+r|0;}while(--e);r%=65521,i%=65521;}return (i<<16|r)>>>0}var Pe=[[],[],[],[],[],[],[],[]];for(let e=0;e<256;e++){let t=e;for(let e=0;e<8;e++)t=1&t?3988292384^t>>>1:t>>>1;Pe[0][e]=t;}for(let e=0;e<256;e++)for(let t=1;t<8;t++){let n=Pe[t-1][e];Pe[t][e]=n>>>8^Pe[0][255&n];}var[ut,Sn,En,gn,Tn,wn,An,Dn]=Pe;function G(e=0,t,n){if(!t)return 0;void 0===n&&(n=t.length);let r=0|~e,i=0;if((n=H.min(n,t.length))>=8){let e=new DataView(t.buffer,t.byteOffset,n),f=n-8;for(;i<=f;i+=8){let t=r^e.getInt32(i,true),n=e.getInt32(i+4,true);r=Dn[255&t]^An[t>>>8&255]^wn[t>>>16&255]^Tn[t>>>24&255]^gn[255&n]^En[n>>>8&255]^Sn[n>>>16&255]^ut[n>>>24&255];}}for(;i<n;i++)r=r>>>8^ut[255&(r^t[i])];return (4294967295^r)>>>0}function xt(e){16==e.p?(Ae(e,e.A),e.A=0,e.p=0):e.p>=8&&(A(e,e.A),e.A>>=8,e.p-=8);}function pt(e){e.p>8?Ae(e,e.A):e.p>0&&A(e,e.A),e.Re=1+(e.p-1&7),e.A=0,e.p=0;}function yn(e,t,n){let r,i,f=[],l=0;for(r=1;r<=be;r++)l=l+n[r-1]<<1,f[r]=l;for(i=0;i<=t;i++){let t=e[i].Le;0!=t&&(e[i].Qe=Qe(f[t]++,t));}}function B(e,t,n){e.p>Ue-n?(e.A=65535&(e.A|t<<e.p),Ae(e,e.A),e.A=t>>Ue-e.p&65535,e.p+=n-Ue):(e.A=65535&(e.A|t<<e.p),e.p+=n);}function St(e){for(let t=0;t<e.N.length;t++)e.N[t].L=0;for(let t=0;t<e.Z.length;t++)e.Z[t].L=0;for(let t=0;t<e.De.length;t++)e.De[t].L=0;e.N[ve].L=1,e.ie=e.fe=0,e.I=e.le=0;}function Et(e){if(e.N&&e.N.length>=fe)for(let t=0;t<fe;t++)e.N[t]=J();else {e.N=[];for(let t=0;t<fe;t++)e.N.push(J());}if(e.Z&&e.Z.length>=2*me+1)for(let t=0;t<2*me+1;t++)e.Z[t]=J();else {e.Z=[];for(let t=0;t<2*me+1;t++)e.Z.push(J());}if(e.De&&e.De.length>=2*oe+1)for(let t=0;t<2*oe+1;t++)e.De[t]=J();else {e.De=[];for(let t=0;t<2*oe+1;t++)e.De.push(J());}e.He=new ne(e.N,new re(Fe,a_,ie+1,Te,be)),e.je=new ne(e.Z,new re(R_,i_,0,me,be)),e.Ie=new ne(e.De,new re(null,Be,0,oe,7)),e.A=0,e.p=0,e.Re=0,St(e);}var he=1;function vn(e,t,n){return n=e.pe[he],e.pe[he]=e.pe[e.Se--],z_(e,t,he),n}function mt(e,t,n,r){return e[t].L<e[n].L||e[t].L==e[n].L&&r[t]<=r[n]}function z_(e,t,n){let r=e.pe[n],i=n<<1;for(;i<=e.Se&&(i<e.Se&&mt(t,e.pe[i+1],e.pe[i],e.ye)&&i++,!mt(t,r,e.pe[i],e.ye));)e.pe[n]=e.pe[i],n=i,i<<=1;e.pe[n]=r;}function In(e,t){let n,r,i,f,l,_,o=t.M,a=t.B,u=t.R.W,c=t.R.G,s=t.R.V,h=t.R.C,w=0;for(f=0;f<=be;f++)e.ze[f]=0;for(o[e.pe[e.Ce]].Le=0,n=e.Ce+1;n<fe;n++)r=e.pe[n],f=o[o[r].Ne].Le+1,f>h&&(f=h,w++),o[r].Le=f,!(r>a)&&(e.ze[f]++,l=0,r>=s&&(l=c[r-s]),_=o[r].L,e.ie+=_*(f+l),u&&(e.fe+=_*(u[r].Le+l)));if(0!=w){do{for(f=h-1;0==e.ze[f];)f--;e.ze[f]--,e.ze[f+1]+=2,e.ze[h]--,w-=2;}while(w>0);for(f=h;0!=f;f--)for(r=e.ze[f];0!=r;)i=e.pe[--n],!(i>a)&&(o[i].Le!=f&&(e.ie+=(f-o[i].Le)*o[i].L,o[i].Le=f),r--);}}function O_(e,t){let n,r,i,f=t.M,l=t.R.W,_=t.R.S,o=-1;for(e.Se=0,e.Ce=fe,n=0;n<_;n++)0!=f[n].L?(e.pe[++e.Se]=o=n,e.ye[n]=0):f[n].Le=0;for(;e.Se<2;)i=e.pe[++e.Se]=o<2?++o:0,f[i].L=1,e.ye[i]=0,e.ie--,l&&(e.fe-=l[i].Le);for(t.B=o,n=H.floor(e.Se/2);n>=1;n--)z_(e,f,n);i=_;do{n=vn(e,f,n),r=e.pe[he],e.pe[--e.Ce]=n,e.pe[--e.Ce]=r,f[i].L=f[n].L+f[r].L,e.ye[i]=(e.ye[n]>=e.ye[r]?e.ye[n]:e.ye[r])+1,f[n].Ne=f[r].Ne=i,e.pe[he]=i++,z_(e,f,he);}while(e.Se>=2);e.pe[--e.Ce]=e.pe[he],In(e,t),yn(f,t.B,e.ze);}function bt(e,t,n){let r,i,f=-1,l=t[0].Le,_=0,o=7,a=4;for(0==l&&(o=138,a=3),t[n+1].Le=65535,r=0;r<=n;r++)i=l,l=t[r+1].Le,!(++_<o&&i==l)&&(_<a?e.De[i].L+=_:0!=i?(i!=f&&e.De[i].L++,e.De[t_].L++):_<=10?e.De[n_].L++:e.De[r_].L++,_=0,f=i,0==l?(o=138,a=3):i==l?(o=6,a=3):(o=7,a=4));}function st(e,t,n){let r,i=-1,f=t[0].Le,l=0,_=7,o=4;0==f&&(_=138,o=3);for(let a=0;a<=n;a++)if(r=f,f=t[a+1].Le,!(++l<_&&r==f)){if(l<o)do{B(e,e.De[r].Qe,e.De[r].Le);}while(0!=--l);else 0!=r?(r!=i&&(B(e,e.De[r].Qe,e.De[r].Le),l--),B(e,e.De[t_].Qe,e.De[t_].Le),B(e,l-3,2)):l<=10?(B(e,e.De[n_].Qe,e.De[n_].Le),B(e,l-3,3)):(B(e,e.De[r_].Qe,e.De[r_].Le),B(e,l-11,7));l=0,i=r,0==f?(_=138,o=3):r==f?(_=6,o=3):(_=7,o=4);}}function kn(e){let t;for(bt(e,e.N,e.He.B),bt(e,e.Z,e.je.B),O_(e,e.Ie),t=oe-1;t>=3&&0==e.De[pe[t]].Le;t--);return e.ie+=3*(t+1)+5+5+4,t}function Nn(e,t,n,r){let i;for(B(e,t-257,5),B(e,n-1,5),B(e,r-4,4),i=0;i<r;i++)B(e,e.De[pe[i]].Le,3);st(e,e.N,t-1),st(e,e.Z,n-1);}function Ze(e,t,n,r,i=0){B(e,(ft<<1)+r,3),pt(e),Ae(e,n),Ae(e,~n),n&&t&&W(e.D,e.H,t,i,n),e.H+=n;}function gt(e){xt(e);}function Tt(e){B(e,N_<<1,3),B(e,Fe[ve].Qe,Fe[ve].Le),xt(e);}function ht(e,t,n){let r,i,f,l,_=0;if(0!=e.I)do{r=255&e.Me[_],r+=(255&e.Me[_+1])<<8,i=e.Me[_+2],_+=3,0==r?B(e,t[i].Qe,t[i].Le):(f=__[i],B(e,t[f+ie+1].Qe,t[f+ie+1].Le),l=a_[f],0!=l&&(i-=ge[f],B(e,i,l)),r--,f=y_(r),B(e,n[f].Qe,n[f].Le),l=i_[f],0!=l&&(r-=Ee[f],B(e,r,l)));}while(_<e.I);B(e,t[ve].Qe,t[ve].Le);}function Rn(e){let t,n=4093624447;for(t=0;t<=31;t++,n>>=1)if(1&n&&0!=e.N[t].L)return 0;if(0!=e.N[9].L||0!=e.N[10].L||0!=e.N[13].L)return 1;for(t=32;t<ie;t++)if(0!=e.N[t].L)return 1;return 0}function wt(e,t,n,r,i=0){let f,l,_=0;e.ge>0?(2==e.o.t&&(e.o.t=Rn(e)),O_(e,e.He),O_(e,e.je),_=kn(e),f=e.ie+3+7>>3,l=e.fe+3+7>>3,(l<=f||4==e.ke)&&(f=l)):f=l=n+5,n+4<=f&&t?Ze(e,t,n,r,i):l==f?(B(e,(N_<<1)+r,3),ht(e,Fe,R_)):(B(e,(lt<<1)+r,3),Nn(e,e.He.B+1,e.je.B+1,_+1),ht(e,e.N,e.Z)),St(e),r&&pt(e);}function vt(){let e=je();return e._=v_(e),e}var We=[{Ze:Ot,Je:0,Pe:0,Oe:0,Te:0},{Ze:U_,Je:4,Pe:4,Oe:8,Te:4},{Ze:U_,Je:4,Pe:5,Oe:16,Te:8},{Ze:U_,Je:4,Pe:6,Oe:32,Te:32},{Ze:Ne,Je:4,Pe:4,Oe:16,Te:16},{Ze:Ne,Je:8,Pe:16,Oe:32,Te:32},{Ze:Ne,Je:8,Pe:16,Oe:128,Te:128},{Ze:Ne,Je:8,Pe:32,Oe:128,Te:256},{Ze:Ne,Je:32,Pe:128,Oe:258,Te:1024},{Ze:Ne,Je:32,Pe:258,Oe:258,Te:4096}];function At(e){return 2*e-(e>4?9:0)}function l_(e,t,n){return ((t<<e.Y^n)&e.F)>>>0}function u_(e,t){e.be=l_(e,e.be,e.u[t+(R-1)]);let n=e.$[t&e.U]=e.K[e.be];return e.K[e.be]=t,n}function It(e){e.K[e.X-1]=0,Ve(e.K,0,(e.X-1)*e.K.BYTES_PER_ELEMENT);}function Bn(e){let t,n,r=e.h;for(t=e.X;t>0;)t--,n=e.K[t],e.K[t]=n>=r?n-r:0;for(t=r;t>0;)t--,n=e.$[t],e.$[t]=n>=r?n-r:0;}function H_(e,t,n,r){let i=e.avail_in;return i>r&&(i=r),0==i?0:(e.avail_in-=i,W(t,n,e.next_in,e.next_in_index,i),1==e._.O?e.i=se(e.i,new g(t.buffer,t.byteOffset+n,i),i):2==e._.O&&(e.i=G(e.i,new g(t.buffer,t.byteOffset+n,i),i)),e.next_in_index+=i,e.total_in+=i,i)}function c_(e){let t,n,r=e.h;do{if(n=e.Ge-e.ce-e.ue,0==n&&0==e.ue&&0==e.ce?n=r:-1==n&&n--,e.ue>=r+ye(e)&&(W(e.u,0,e.u,r,r-n),e.Ve-=r,e.ue-=r,e.ae-=r,e._e>e.ue&&(e._e=e.ue),Bn(e),n+=r),0==e.o.avail_in)break;if(t=H_(e.o,e.u,e.ue+e.ce,n),e.ce+=t,e.ce+e._e>=R){let t=e.ue-e._e;for(e.be=e.u[t],e.be=l_(e,e.be,e.u[t+1]);e._e&&(e.be=l_(e,e.be,e.u[t+R-1]),e.$[t&e.U]=e.K[e.be],e.K[e.be]=t,t++,e._e--,!(e.ce+e._e<R)););}}while(e.ce<ae&&0!=e.o.avail_in);if(e.m<e.Ge){let t,n=e.ue+e.ce;e.m<n?(t=e.Ge-n,t>He&&(t=He),Ve(e.u,n,t),e.m=n+t):e.m<n+He&&(t=n+He-e.m,t>e.Ge-e.m&&(t=e.Ge-e.m),Ve(e.u,e.m,t),e.m+=t);}}function kt(e,t,n=8,r=15,i=Ce,f=0){let l=1;if(!e)return  -2;if(e.msg="",-1==t&&(t=6),r<0){if(l=0,r<-15)return  -2;r=-r;}else r>15&&(l=2,r-=16);if(i<1||i>rt||8!=n||r<8||r>15||t<0||t>9||f<0||f>4||8==r&&1!=l)return  -2;8==r&&(r=9);let _=v_(e);return _?(e._=_,_.o=e,_.P=42,_.O=l,_.T=void 0,_.k=r,_.h=1<<_.k,_.U=_.h-1,_.q=i+7,_.X=1<<_.q,_.F=_.X-1,_.Y=(_.q+R-1)/R,_.u=new g(2*_.h),_.$=new w(_.h),_.K=new w(_.X),_.m=0,_.ee=1<<i+6,_.D=new g(_.ee*ot),_.ne=4*_.ee,_.u&&_.$&&_.K&&_.D?(_.Me=_.D.subarray(_.ee),_.j=_.te+_.ee,_.J=3*(_.ee-1),_.ge=t,_.ke=f,_.We=n,Zn(e)):(_.P=666,e.msg=D_(-4),Z_(e),-4)):-4}function P_(e){if(null==e)return  true;let t=e._;return !t||t.o!=e||42!=t.P&&57!=t.P&&69!=t.P&&73!=t.P&&91!=t.P&&103!=t.P&&113!=t.P&&666!=t.P}function Fn(e){let t;return P_(e)?-2:(e.total_in=e.total_out=0,e.msg="",e.t=2,t=e._,t.H=0,t.re=t.te,t.O<0&&(t.O=-t.O),t.P=2==t.O?57:42,e.i=2==t.O?G(0):se(0),t.oe=-2,Et(t),0)}function Pn(e){e.Ge=2*e.h,It(e),e.Ae=We[e.ge].Pe,e.me=We[e.ge].Je,e.ve=We[e.ge].Oe,e.xe=We[e.ge].Te,e.ue=0,e.ae=0,e.ce=0,e._e=0,e.se=e.he=R-1,e.de=0,e.be=0;}function Zn(e){let t=Fn(e);return 0==t&&Pn(e._),t}function Me(e,t){A(e,t>>8),A(e,255&t);}function V(e){let t,n=e._;gt(n),t=n.H,t>e.avail_out&&(t=e.avail_out),0!=t&&(W(e.next_out,e.next_out_index,n.D,n.re,t),e.next_out_index+=t,n.re+=t,e.total_out+=t,e.avail_out-=t,n.H-=t,0==n.H&&(n.re=n.te));}function Ie(e,t){let n=e._;n.T&&n.T.Ue&&(e.i=G(e.i,new g(n.D.buffer,n.te+t,n.H-t),n.H-t));}function Nt(e,t){let n,r=e._;if(P_(e)||t>5||t<0)return we(e,-2);if(!e.next_out||0!=e.avail_in&&!e.next_in||666==r.P&&4!=t)return we(e,-2);if(0==e.avail_out)return we(e,-5);if(n=r.oe,r.oe=t,0!=r.H){if(V(e),0==e.avail_out)return r.oe=Q,0}else if(0==e.avail_in&&At(t)<=At(n)&&4!=t)return we(e,-5);if(666==r.P&&0!=e.avail_in)return we(e,-5);if(42==r.P&&0==r.O&&(r.P=113),42==r.P){let t,n=8+(r.k-8<<4)<<8;if(t=r.ke>=2||r.ge<2?0:r.ge<6?1:6==r.ge?2:3,n|=t<<6,0!=r.ue&&(n|=it),n+=31-n%31,Me(r,n),0!=r.ue&&(Me(r,e.i>>16),Me(r,65535&e.i)),e.i=1,r.P=113,V(e),0!=r.H)return r.oe=Q,0}if(57==r.P)if(e.i=G(0),A(r,31),A(r,139),A(r,8),r.T)A(r,(r.T.Ee?1:0)+(r.T.Ue?2:0)+(null==r.T.qe?0:4)+(null==r.T.Xe?0:8)+(null==r.T.Fe?0:16)),A(r,255&r.T.Ye),A(r,r.T.Ye>>>8&255),A(r,r.T.Ye>>>16&255),A(r,r.T.Ye>>>24&255),A(r,9==r.ge?2:r.ke>=2||r.ge<2?4:0),A(r,255&r.T.$e),null!=r.T.qe&&(A(r,255&r.T.Ke),A(r,r.T.Ke>>>8&255)),r.T.Ue&&(e.i=G(e.i,r.D,r.H)),r.Be=0,r.P=69;else if(A(r,0),A(r,0),A(r,0),A(r,0),A(r,0),A(r,9==r.ge?2:r.ke>=2||r.ge<2?4:0),A(r,at),r.P=113,V(e),0!=r.H)return r.oe=Q,0;if(69==r.P){if(r.T&&null!=r.T.qe){let t=r.H,n=(65535&r.T.Ke)-r.Be;for(;r.H+n>r.ne;){let i=r.ne-r.H;if(W(r.D,r.H,r.T.qe,r.Be,i),r.H=r.ne,Ie(e,t),r.Be+=i,V(e),0!=r.H)return r.oe=Q,0;t=0,n-=i;}W(r.D,r.H,r.T.qe,r.Be,n),r.H+=n,Ie(e,t),r.Be=0;}r.P=73;}if(73==r.P){if(r.T&&r.T.Xe&&r.T.Xe.length){let t,n=r.H;do{if(r.H==r.ne){if(Ie(e,n),V(e),0!=r.H)return r.oe=Q,0;n=0;}t=r.T.Xe[r.Be++],A(r,t);}while(0!=t);Ie(e,n),r.Be=0;}r.P=91;}if(91==r.P){if(r.T&&r.T.Fe&&r.T.Fe.length){let t,n=r.H;do{if(r.H==r.ne){if(Ie(e,n),V(e),0!=r.H)return r.oe=Q,0;n=0;}t=r.T.Fe[r.Be++],A(r,t);}while(0!=t);Ie(e,n);}r.P=103;}if(103==r.P){if(r.T&&r.T.Ue){if(r.H+2>r.ne&&(V(e),0!=r.H))return r.oe=Q,0;A(r,255&e.i),A(r,e.i>>>8&255),e.i=G(0);}if(r.P=113,V(e),0!=r.H)return r.oe=Q,0}if(0!=e.avail_in||0!=r.ce||0!=t&&666!=r.P){let n=0==r.ge?Ot(r,t):2==r.ke?Wn(r,t):3==r.ke?Mn(r,t):We[r.ge].Ze(r,t);if((2==n||3==n)&&(r.P=666),0==n||2==n)return 0==e.avail_out&&(r.oe=Q),0;if(1==n&&(1==t?Tt(r):5!=t&&(Ze(r,null,0,0),3==t&&(It(r),0==r.ce&&(r.ue=0,r.ae=0,r._e=0))),V(e),0==e.avail_out))return r.oe=Q,0}return 4!=t?0:r.O<=0?1:(2==r.O?(A(r,255&e.i),A(r,e.i>>>8&255),A(r,e.i>>>16&255),A(r,e.i>>>24&255),A(r,255&e.total_in),A(r,e.total_in>>>8&255),A(r,e.total_in>>>16&255),A(r,e.total_in>>>24&255)):(Me(r,e.i>>>16&65535),Me(r,65535&e.i)),V(e),r.O>0&&(r.O=-r.O),0!=r.H?0:1)}function Z_(e){if(P_(e))return  -2;let t=e._,n=t.P;return t.u=M,t.$=qe,t.K=qe,t.D=M,t.Me=M,t.pe=new L(0),t.ye=M,t.ze=qe,t.N.length=0,t.Z.length=0,t.De.length=0,t.T=void 0,t.te=0,t.re=0,t.j=0,113==n?-3:0}function Rt(e,t){let n,r,i=e.xe,f=e.ue,l=e.he,_=e.ve,o=e.ue>ye(e)?e.ue-ye(e):0,a=e.$,u=e.U,c=e.u,s=e.ce,h=ee<s?ee:s,w=c[f],d=c[f+1],b=c[f+l-1],g=c[f+l];l>=e.me&&(i>>=2),_>s&&(_=s);do{if(n=t,c[n+l]!=g||c[n+l-1]!=b||c[n]!=w||c[n+1]!=d)continue;let i=2;for(;i<h&&c[f+i]==c[n+i];)i++;if(r=i,r>l){if(e.Ve=t,l=r,r>=_)break;b=c[f+l-1],g=c[f+l];}}while((t=a[t&u])>o&&0!=--i);return l<=s?l:s}function zt(e,t){wt(e,e.u,e.ue-e.ae,t,e.ae),e.ae=e.ue,V(e.o);}function j(e,t){return zt(e,t?1:0),0==e.o.avail_out?t?2:0:null}var Dt=65535;function ke(e,t){return e<t?e:t}function Ot(e,t){let n,r,i,f=ke(e.ne-5,e.h),l=0,_=e.o.avail_in;do{if(n=Dt,i=e.p+42>>3,e.o.avail_out<i||(i=e.o.avail_out-i,r=e.ue-e.ae,n>r+e.o.avail_in&&(n=r+e.o.avail_in),n>i&&(n=i),n<f&&(0==n&&4!=t||0==t||n!=r+e.o.avail_in)))break;l=4==t&&n==r+e.o.avail_in?1:0,Ze(e,null,0,l),e.D[e.H-4]=n,e.D[e.H-3]=n>>8,e.D[e.H-2]=~n,e.D[e.H-1]=~n>>8,V(e.o),r&&(r>n&&(r=n),W(e.o.next_out,e.o.next_out_index,e.u,e.ae,r),e.o.next_out_index+=r,e.o.avail_out-=r,e.o.total_out+=r,e.ae+=r,n-=r),n&&(H_(e.o,e.o.next_out,e.o.next_out_index,n),e.o.next_out_index+=n,e.o.avail_out-=n,e.o.total_out+=n);}while(0==l);if(_-=e.o.avail_in,_){if(_>=e.h){e.le=2;let t=e.o.next_in_index-e.h;W(e.u,0,e.o.next_in,t,e.h),e.ue=e.h,e._e=e.ue;}else e.Ge-e.ue<=_&&(e.ue-=e.h,W(e.u,0,e.u,e.h,e.ue),e.le<2&&e.le++,e._e>e.ue&&(e._e=e.ue)),W(e.u,e.ue,e.o.next_in,e.o.next_in_index-_,_),e.ue+=_,e._e+=ke(_,e.h-e._e);e.ae=e.ue;}return e.m<e.ue&&(e.m=e.ue),l?(e.Re=8,3):0!=t&&4!=t&&0==e.o.avail_in&&e.ue==e.ae?1:(i=e.Ge-e.ue,e.o.avail_in>i&&e.ae>=e.h&&(e.ae-=e.h,e.ue-=e.h,W(e.u,0,e.u,e.h,e.ue),e.le<2&&e.le++,i+=e.h,e._e>e.ue&&(e._e=e.ue)),i>e.o.avail_in&&(i=e.o.avail_in),i&&(H_(e.o,e.u,e.ue,i),e.ue+=i,e._e+=ke(i,e.h-e._e)),e.m<e.ue&&(e.m=e.ue),i=e.p+42>>3,i=ke(e.ne-i,Dt),f=ke(i,e.h),r=e.ue-e.ae,(r>=f||(r||4==t)&&0!=t&&0==e.o.avail_in&&r<=i)&&(n=ke(r,i),l=4==t&&0==e.o.avail_in&&n==r?1:0,Ze(e,e.u,n,l,e.ae),e.ae+=n,V(e.o)),l&&(e.Re=8),l?2:0)}function U_(e,t){let n,r=false;for(;;){if(e.ce<ae){if(c_(e),e.ce<ae&&0==t)return 0;if(0==e.ce)break}if(n=0,e.ce>=R&&(n=u_(e,e.ue)),0!=n&&e.ue-n<=ye(e)&&(e.se=Rt(e,n)),e.se>=R)if(e.ue,e.Ve,e.se,r=e_(e,e.ue-e.Ve,e.se-R),e.ce-=e.se,e.se<=e.Ae&&e.ce>=R){e.se--;do{e.ue++,n=u_(e,e.ue);}while(0!=--e.se);e.ue++;}else e.ue+=e.se,e.se=0,e.be=e.u[e.ue],e.be=l_(e,e.be,e.u[e.ue+1]);else r=De(e,e.u[e.ue]),e.ce--,e.ue++;if(r){let t=j(e,false);if(null!=t)return t}}if(e._e=e.ue<R-1?e.ue:R-1,4==t){let t=j(e,true);return null!=t?t:3}if(e.I){let t=j(e,false);if(null!=t)return t}return 1}function Ne(e,t){let n,r=false;for(;;){if(e.ce<ae){if(c_(e),e.ce<ae&&0==t)return 0;if(0==e.ce)break}if(n=0,e.ce>=R&&(n=u_(e,e.ue)),e.he=e.se,e.we=e.Ve,e.se=R-1,0!=n&&e.he<e.Ae&&e.ue-n<=ye(e)&&(e.se=Rt(e,n),e.se<=5&&(1==e.ke||e.se==R&&e.ue-e.Ve>nt)&&(e.se=R-1)),e.he>=R&&e.se<=e.he){let t=e.ue+e.ce-R;e.ue,e.we,e.he,r=e_(e,e.ue-1-e.we,e.he-R),e.ce-=e.he-1,e.he-=2;do{++e.ue<=t&&(n=u_(e,e.ue));}while(0!=--e.he);if(e.de=0,e.se=R-1,e.ue++,r){let t=j(e,false);if(null!=t)return t}}else if(e.de){if(r=De(e,e.u[e.ue-1]),r&&zt(e,0),e.ue++,e.ce--,0==e.o.avail_out)return 0}else e.de=1,e.ue++,e.ce--;}if(e.de&&(r=De(e,e.u[e.ue-1]),e.de=0),e._e=e.ue<R-1?e.ue:R-1,4==t){let t=j(e,true);return null!=t?t:3}if(e.I){let t=j(e,false);if(null!=t)return t}return 1}function Mn(e,t){let n,r,i,f;for(;;){if(e.ce<=ee){if(c_(e),e.ce<=ee&&0==t)return 0;if(0==e.ce)break}if(e.se=0,e.ce>=R&&e.ue>0&&(i=e.ue-1,r=e.u[i],r==++i&&r==++i&&r==++i)){f=e.ue+ee;do{}while(r==++i&&r==++i&&r==++i&&r==++i&&r==++i&&r==++i&&r==++i&&r==++i&&i<f);e.se=ee-(f-i),e.se>e.ce&&(e.se=e.ce);}if(e.se>=R?(e.ue,e.ue,e.se,n=e_(e,1,e.se-R),e.ce-=e.se,e.ue+=e.se,e.se=0):(n=De(e,e.u[e.ue]),e.ce--,e.ue++),n){let t=j(e,false);if(null!=t)return t}}if(e._e=0,4==t){let t=j(e,true);return null!=t?t:3}if(e.I){let t=j(e,false);if(null!=t)return t}return 1}function Wn(e,t){let n=false;for(;;){if(0==e.ce&&(c_(e),0==e.ce)){if(0==t)return 0;break}if(e.se=0,n=De(e,e.u[e.ue]),e.ce--,e.ue++,n){let t=j(e,false);if(null!=t)return t}}if(e._e=0,4==t){let t=j(e,true);return null!=t?t:3}if(e.I){let t=j(e,false);if(null!=t)return t}return 1}var ue=852,d_=592,m_=594,Lt=Ee.map(e=>e+1),Ct=ge.subarray(0,-1).map(e=>e+3),Yn=[16,1,73,1,200,1],Xn=[144,1,72,1,78,1],Ut=Se.map(qt),Ht=Se.map(Vt);Ut.push(64,2),Ht.push(142,2);var Bt=de.slice(0,-2).map(qt),Ft=de.slice(0,-2).map(Vt);Bt.push(...Yn),Ft.push(...Xn);var Pt=new w([...Ct,258,0,0]),Zt=new w([...Ct,3,0,0]),Mt=te(Bt),Wt=te(Ft),Yt=new w([...Lt,0,0]),Xt=new w([...Lt,32769,49153]),Gt=te(Ut),Kt=te(Ht);function qt(e,t){return t%2?e:e+16}function Vt(e,t){return t%2?e:e+128}function $t(e,t){let n,r=e._,i=e.next_in_index,f=e.next_out_index,l=e.next_in,_=e.next_out,o=r.u,a=r.A>>>0,u=r.p>>>0,c=r.et,s=r.tt,h=(1<<r.nt)-1,w=(1<<r.rt)-1,d=r.h>>>0,b=r.m>>>0,g=r.v>>>0,k=r.it,m=f-(t-e.avail_out),v=f+(e.avail_out-257),x=i+(e.avail_in-5),A=0,p=0,y=0,z=0;e:do{for(;u<15;){if(!(i<l.length))break e;a+=l[i++]<<u,u+=8;}n=c[a&h];t:for(;;){if(y=n>>>16&255,a>>>=y,u-=y,y=n>>>24,0==y){_[f++]=65535&n;break}if(16&y){if(A=65535&n,y&=15,y){for(;u<y;){if(!(i<l.length)){r.ft=16200;break e}a+=l[i++]<<u,u+=8;}A+=a&(1<<y)-1,a>>>=y,u-=y;}for(;u<15;){if(!(i<l.length)){r.ft=16200;break e}a+=l[i++]<<u,u+=8;}n=s[a&w];n:for(;;){if(y=n>>>16&255,a>>>=y,u-=y,y=n>>>24,16&y){if(p=65535&n,y&=15,y){for(;u<y;){if(!(i<l.length)){r.ft=16200;break e}a+=l[i++]<<u,u+=8;}p+=a&(1<<y)-1,a>>>=y,u-=y;}let t=A,c=f-m;if(p>c){let n=p-c;if(n>b&&k){e.msg="invalid distance too far back",r.ft=16209;break e}if(0==g){if(z=d-n,!(n<t)){for(let e=0;e<t;++e)_[f++]=o[z++];continue e}for(let e=0;e<n;++e)_[f++]=o[z++];t-=n,z=f-p;}else if(g<n){z=d+g-n;let e=n-g;if(!(e<t)){for(let e=0;e<t;++e)_[f++]=o[z++];continue e}for(let t=0;t<e;++t)_[f++]=o[z++];if(t-=e,z=0,!(g<t)){for(let e=0;e<t;++e)_[f++]=o[z++];continue e}for(let e=0;e<g;++e)_[f++]=o[z++];t-=g,z=f-p;}else {if(z=g-n,!(n<t)){for(let e=0;e<t;++e)_[f++]=o[z++];continue e}for(let e=0;e<n;++e)_[f++]=o[z++];t-=n,z=f-p;}for(;t>2;)_[f++]=_[z++],_[f++]=_[z++],_[f++]=_[z++],t-=3;t&&(_[f++]=_[z++],t>1&&(_[f++]=_[z++]));}else {for(z=f-p;t>2;)_[f++]=_[z++],_[f++]=_[z++],_[f++]=_[z++],t-=3;t&&(_[f++]=_[z++],t>1&&(_[f++]=_[z++]));}break}if(64&y){e.msg="invalid distance code",r.ft=16209;break e}n=s[(65535&n)+(a&(1<<y)-1)];continue n}break}if(64&y){if(32&y){r.ft=16191;break e}e.msg="invalid literal/length code",r.ft=16209;break e}n=c[(65535&n)+(a&(1<<y)-1)];continue t}}while(i<x&&f<v);let M=u>>3;i-=M,u-=M<<3,a&=(1<<u)-1,e.next_in_index=i,e.next_out_index=f,e.avail_in=i<x?x-i+5:5-(i-x),e.avail_out=f<v?v-f+257:257-(f-v),r.A=a>>>0,r.p=u>>>0;}var Gn=new L(0);function M_(e,t){let n=Gn,r=t?ue+m_:ue+d_;return {...$e(e,0),o:e,ft:16180,lt:false,O:0,_t:false,ot:0,ut:0,ct:0,st:0,u:M,ht:0,wt:0,qe:0,et:n,tt:n,nt:0,rt:0,dt:0,bt:0,gt:0,kt:0,vt:n,xt:new w(320),At:new w(288),yt:new L(r),zt:0,it:true,Mt:0,Rt:0,Bt:t}}function Xe(e,t,n){return e<<24|t<<16|n}function b_(e=0,t=0,n=0){return Xe(e,t,n)}function s_(e=1){return Xe(64,e,0)}function Jt(e=0){return Xe(96,e,0)}function W_(e){return ((255&e)<<24|(e>>8&255)<<16|(e>>16&255)<<8|e>>24&255)>>>0}var Oe=15,qn={Bt:false,Wt:Pt,Gt:Mt,Vt:Yt,St:Gt,Ct:20,Dt:257,Ht:0,jt:d_,It:false,Qt:true},Vn={Bt:true,Wt:Zt,Gt:Wt,Vt:Xt,St:Kt,Ct:19,Dt:256,Ht:-1,jt:m_,It:true,Qt:false};function Le(e,t,n,r,i,f,l,_){let o,a,u,c,s,h,d,b,g,k,m,v,x,A,p,y,z,M,R,B=new w(Oe+1),W=new w(Oe+1),G=_?Vn:qn;for(o=0;o<=Oe;o++)B[o]=0;for(a=0;a<n;a++)B[t[a]]++;for(s=i.Lt,c=Oe;c>=1&&0==B[c];c--);if(s>c&&(s=c),0==c)return G.Qt?(p=s_(1),r.Lt[0]=p,r.Lt[1]=p,i.Lt=1,0):-1;for(u=1;u<c&&0==B[u];u++);for(s<u&&(s=u),b=1,o=1;o<=Oe;o++)if(b<<=1,b-=B[o],b<0)return  -1;if(b>0&&(0==e||1!=c))return  -1;for(W[1]=0,o=1;o<Oe;o++)W[o+1]=W[o]+B[o];for(a=0;a<n;a++)0!=t[a]&&(f[W[t[a]]++]=a);switch(e){case 0:z=M=f,R=G.Ct;break;case 1:z=G.Wt,M=G.Gt,R=G.Dt;break;default:z=G.Vt,M=G.St,R=G.Ht;}if(k=0,a=0,o=u,y=l.Lt,h=s,d=0,x=-1,g=1<<s,A=g-1,1==e&&(G.It?g>=ue:g>ue)||2==e&&(G.It?g>=G.jt:g>G.jt))return 1;for(;;){p=jn(f,a,o,d,e,z,M,R,G.Bt),m=1<<o-d,v=1<<h,u=v;do{v-=m;let e=(k>>d)+v;r.Lt[y+e]=p;}while(0!=v);for(m=1<<o-1;k&m;)m>>=1;if(0!=m?(k&=m-1,k+=m):k=0,a++,0==--B[o]){if(o==c)break;o=t[f[a]];}if(o>s&&(k&A)!=x){for(0==d&&(d=s),y+=1<<h,h=o-d,b=1<<h;h+d<c&&(b-=B[h+d],!(b<=0));)h++,b<<=1;if(g+=1<<h,1==e&&(G.It?g>=ue:g>ue)||2==e&&(G.It?g>=G.jt:g>G.jt))return 1;x=k&A,r.Lt[l.Lt+x]=Xe(h,s,y-l.Lt);}}if(0!=k)for(p=s_(o-d);0!=k;){for(0!=d&&(k&A)!=x&&(d=0,o=s,y=l.Lt,h=s,p=s_(o)),r.Lt[y+(k>>d)]=p,m=1<<o-1;k&m;)m>>=1;0!=m?(k&=m-1,k+=m):k=0;}return l.Lt+=g,i.Lt=s,0}function jn(e,t,n,r,i,f,l,_,o){let a;if(o?e[t]<_:e[t]+1<_)a=b_(0,n-r,e[t]);else if(o?e[t]>_:e[t]>=_)if(o&&1==i){let i=e[t]-257;a=b_(l[i],n-r,f[i]);}else {let i=o?e[t]:e[t]-_;a=b_(l[i],n-r,f[i]);}else a=Jt(n-r);return a}var p_=new L(0),er={Nt:true,Zt:new L(544),Jt:p_,Pt:p_},_r={Nt:true,Zt:new L(544),Jt:p_,Pt:p_};function Qt(){let e=je();return e._=M_(e,false),e}function Ge(e){let t;return !(e&&(t=e._,!(!t||t.o!=e||t.Bt&&(t.ft<16191||t.ft>16209)||!t.Bt&&(t.ft<16180||t.ft>16211))))}function tr(e){let t;return Ge(e)?-2:(t=e._,e.total_in=e.total_out=t.st=0,e.msg="",t.O&&(e.i=1&t.O),t.ft=t.Bt?16191:16180,t.lt=false,t._t=false,t.ot=-1,t.ut=t.Bt?65536:32768,delete t.T,t.A=0,t.p=0,t.et=t.yt,t.tt=t.yt,t.vt=t.yt,t.it=true,t.Mt=-1,0)}function nr(e){let t;return Ge(e)?-2:(t=e._,t.h=0,t.m=0,t.v=0,tr(e))}function rr(e,t){let n,r;if(Ge(e))return  -2;if(r=e._,t<0){if(t<-16)return  -2;n=0,r.Bt=-16==t,t=-t;}else n=5+(t>>4),r.Bt=false,t<48&&(t&=15);let i=r.Bt?16:15;return t&&(t<8||t>i)?-2:(r.u.length>0&&r.k!=t&&(r.u=M),r.O=n,r.k=t,nr(e))}function en(e,t){let n,r;if(!e)return  -2;e.msg="";let i=-16==t;return r=M_(e,i),e._=r,r.o=e,r.ft=i?16191:16180,n=rr(e,t),n}function ar(e){let t=e.Bt?_r:er,n={Lt:0};if(t.Nt){let r,i,f;for(r=0;r<144;)e.xt[r++]=8;for(;r<256;)e.xt[r++]=9;for(;r<280;)e.xt[r++]=7;for(;r<288;)e.xt[r++]=8;t.Zt.fill(0),f=t.Zt,t.Jt=f,i=9;let l={Lt:f},_={Lt:i},o={Lt:0};for(Le(1,e.xt,288,l,_,e.At,o,e.Bt),f=l.Lt,i=_.Lt,e.zt=o.Lt,r=0;r<32;)e.xt[r++]=5;i=5;let a=o.Lt,u={Lt:f},c={Lt:i};n.Lt=a,Le(2,e.xt,32,u,c,e.At,n,e.Bt),t.Pt=f.slice(a),t.Nt=false;}e.et=t.Jt,e.nt=9,e.tt=t.Pt,e.rt=5,e.zt=n.Lt;}function ir(e,t,n){let r=e._;if(!(r.u&&0!=r.u.length||(r.u=new g(1<<r.k),r.u)))return 1;if(0==r.h&&(r.h=1<<r.k,r.v=0,r.m=0),n>=r.h)W(r.u,0,t,t.length-r.h,r.h),r.v=0,r.m=r.h;else {let e=r.h-r.v;e>n&&(e=n),W(r.u,r.v,t,t.length-n,e),(n-=e)?(W(r.u,0,t,t.length-n,n),r.v=n,r.m=r.h):(r.v+=e,r.v==r.h&&(r.v=0),r.m<r.h&&(r.m+=e));}return 0}var S_=class extends C{constructor(){super("Need more input");}};function _n(e,t){let n,r,i,f,l,_,o,a,u,c,s,h,w,d,b,k,m,v=new g(4);if(Ge(e)||!e.next_out||!e.next_in&&0!=e.avail_in)return  -2;_=0,a=0,o=0,u=0,r=M,i=0,f=M,l=0,n=e._,16191==n.ft&&(n.ft=16192),z(),c=_,s=o,m=0;try{for(;;)switch(n.ft){case 16180:if(0==n.O){n.ft=16192;break}if(S(16),2&n.O&&35615==a){0==n.k&&(n.k=15),n.ct=G(0),n.ct=p(n.ct,a),B(),n.ft=16181;break}if(n.T&&(n.T.Ot=-1),!(1&n.O)||((C(8)<<8)+(a>>8))%31){e.msg="incorrect header check",n.ft=16209;break}if(8!=C(4)){e.msg="unknown compression method",n.ft=16209;break}if(D(4),k=C(4)+8,0==n.k&&(n.k=k),k>15||k>n.k){e.msg="invalid window size",n.ft=16209;break}n.ut=1<<k,n.ot=0,e.i=n.ct=se(0),n.ft=512&a?16189:16191,B();break;case 16181:if(S(16),n.ot=a,8!=(255&n.ot)){e.msg="unknown compression method",n.ft=16209;break}if(57344&n.ot){e.msg="unknown header flags set",n.ft=16209;break}n.T&&(n.T.Ee=a>>8&1),512&n.ot&&4&n.O&&(n.ct=p(n.ct,a)),B(),n.ft=16182;case 16182:S(32),n.T&&(n.T.Ye=a),512&n.ot&&4&n.O&&(n.ct=y(n.ct,a)),B(),n.ft=16183;case 16183:S(16),n.T&&(n.T.Tt=255&a,n.T.$e=a>>8),512&n.ot&&4&n.O&&(n.ct=p(n.ct,a)),B(),n.ft=16184;case 16184:1024&n.ot?(S(16),n.ht=a,n.T&&(n.T.Ke=a),512&n.ot&&4&n.O&&(n.ct=p(n.ct,a)),B()):n.T&&(n.T.qe=M),n.ft=16185;case 16185:if(1024&n.ot&&(h=n.ht,h>_&&(h=_),h&&(n.T&&n.T.qe&&n.T.Ut&&(k=n.T.Ke-n.ht)<n.T.Ut&&W(n.T.qe,k,r,i,h),512&n.ot&&4&n.O&&(n.ct=G(n.ct,r.subarray(i,i+h),h)),_-=h,i+=h,n.ht-=h),n.ht))return x();n.ht=0,n.ft=16186;case 16186:if(2048&n.ot){if(0==_)return x();h=0;do{k=r[i+h++],n.T&&n.T.Et&&n.ht<n.T.Et&&(n.T.Xe[n.ht++]=k);}while(k&&h<_);if(512&n.ot&&4&n.O&&(n.ct=G(n.ct,r.subarray(i,i+h),h)),_-=h,i+=h,k)return x()}else n.T&&(n.T.Xe=M);n.ht=0,n.ft=16187;case 16187:if(4096&n.ot){if(0==_)return x();h=0;do{k=r[i+h++],n.T&&n.T.qt&&n.ht<n.T.qt&&(n.T.Fe[n.ht++]=k);}while(k&&h<_);if(512&n.ot&&4&n.O&&(n.ct=G(n.ct,r.subarray(i,i+h),h)),_-=h,i+=h,k)return x()}else n.T&&(n.T.Fe=M);n.ft=16188;case 16188:if(512&n.ot){if(S(16),4&n.O&&a!=(65535&n.ct)){e.msg="header crc mismatch",n.ft=16209;break}B();}n.T&&(n.T.Ue=n.ot>>9&1,n.T.Ot=1),e.i=n.ct=G(0),n.ft=16191;break;case 16189:S(32),e.i=n.ct=W_(a),B(),n.ft=16190;case 16190:if(!n._t)return R(),2;e.i=n.ct=se(0),n.ft=16191;case 16191:if(5==t||6==t)return x();case 16192:if(n.lt){H(),n.ft=16206;break}switch(S(3),n.lt=!!C(1),D(1),C(2)){case 0:n.ft=16193;break;case 1:if(ar(n),n.ft=16199,6==t)return D(2),x();break;case 2:n.ft=16196;break;case 3:e.msg="invalid block type",n.ft=16209;}D(2);break;case 16193:if(H(),S(32),(65535&a)!=(a>>>16^65535)){e.msg="invalid stored block lengths",n.ft=16209;break}if(n.ht=65535&a,B(),n.ft=16194,6==t)return x();case 16194:n.ft=16195;case 16195:if(h=n.ht,h){if(h>_&&(h=_),h>o&&(h=o),0==h)return x();W(f,l,r,i,h),_-=h,i+=h,o-=h,l+=h,n.ht-=h;break}n.ft=16191;break;case 16196:if(S(14),n.bt=C(5)+257,D(5),n.gt=C(5)+1,D(5),n.dt=C(4)+4,D(4),n.bt>286||!n.Bt&&n.gt>30){e.msg=n.Bt?"too many length":"too many length or distance symbols",n.ft=16209;break}n.kt=0,n.ft=16197;case 16197:for(;n.kt<n.dt;)S(3),n.xt[pe[n.kt++]]=C(3),D(3);for(;n.kt<19;)n.xt[pe[n.kt++]]=0;n.vt=n.yt,n.et=n.tt=n.vt,n.nt=7;let c={Lt:n.vt},g={Lt:n.nt},v={Lt:0};if(m=Le(0,n.xt,19,c,g,n.At,v,n.Bt),n.vt=c.Lt,n.nt=g.Lt,m){e.msg="invalid code lengths set",n.ft=16209;break}n.kt=0,n.ft=16198;case 16198:for(;n.kt<n.bt+n.gt;){for(;d=n.et[C(n.nt)],!((d>>>16&255)<=u);)V();if((65535&d)<16)D(d>>>16&255),n.xt[n.kt++]=65535&d;else {if(16==(65535&d)){if(S(2+(d>>>16&255)),D(d>>>16&255),0==n.kt){e.msg="invalid bit length repeat",n.ft=16209;break}k=n.xt[n.kt-1],h=3+C(2),D(2);}else 17==(65535&d)?(S(3+(d>>>16&255)),D(d>>>16&255),k=0,h=3+C(3),D(3)):(S(7+(d>>>16&255)),D(d>>>16&255),k=0,h=11+C(7),D(7));if(n.kt+h>n.bt+n.gt){e.msg="invalid bit length repeat",n.ft=16209;break}for(;h--;)n.xt[n.kt++]=k;}}if(16209==n.ft)break;if(0==n.xt[256]){e.msg="invalid code -- missing end-of-block",n.ft=16209;break}n.vt=n.yt,n.nt=9;let j={Lt:n.vt},I={Lt:n.nt},Q={Lt:0};m=Le(1,n.xt,n.bt,j,I,n.At,Q,n.Bt),n.vt=j.Lt,n.nt=I.Lt;let L=Q.Lt;if(n.et=n.vt.slice(0,L),m){e.msg="invalid literal/lengths set",n.ft=16209;break}n.rt=6;let N=n.xt.subarray(n.bt,n.bt+n.gt),Z={Lt:n.vt},J={Lt:n.rt},P={Lt:L};if(m=Le(2,N,n.gt,Z,J,n.At,P,n.Bt),n.vt=Z.Lt,n.rt=J.Lt,n.tt=n.vt.slice(L),m){e.msg="invalid distances set",n.ft=16209;break}if(n.ft=16199,6==t)return x();case 16199:n.ft=16200;case 16200:if(!n.Bt&&_>=6&&o>=258){R(),$t(e,s),z(),16191==n.ft&&(n.Mt=-1);break}for(n.Mt=0;d=n.et[C(n.nt)],!((d>>>16&255)<=u);)V();if(d>>>24&&!(d>>>24&240)){for(b=d;d=n.et[(65535&b)+(C((b>>>16&255)+(b>>>24))>>(b>>>16&255))],!((b>>>16&255)+(d>>>16&255)<=u);)V();D(b>>>16&255),n.Mt+=b>>>16&255;}if(D(d>>>16&255),n.Mt+=d>>>16&255,n.ht=65535&d,!(d>>>24)){n.ft=16205;break}if(d>>>24&32){n.Mt=-1,n.ft=16191;break}if(d>>>24&64){e.msg="invalid literal/length code",n.ft=16209;break}n.qe=d>>>24&(n.Bt?31:15),n.ft=16201;case 16201:n.qe&&(S(n.qe),n.ht+=C(n.qe),D(n.qe),n.Mt+=n.qe),n.Rt=n.ht,n.ft=16202;case 16202:for(;d=n.tt[C(n.rt)],!((d>>>16&255)<=u);)V();if(!(d>>>24&240)){for(b=d;d=n.tt[(65535&b)+(C((b>>>16&255)+(b>>>24))>>(b>>>16&255))],!((b>>>16&255)+(d>>>16&255)<=u);)V();D(b>>>16&255),n.Mt+=b>>>16&255;}if(D(d>>>16&255),n.Mt+=d>>>16&255,d>>>24&64){e.msg="invalid distance code",n.ft=16209;break}n.wt=65535&d,n.qe=d>>>24&15,n.ft=16203;case 16203:n.qe&&(S(n.qe),n.wt+=C(n.qe),D(n.qe),n.Mt+=n.qe),n.ft=16204;case 16204:if(0==o)return x();if(h=s-o,n.wt>h){if(h=n.wt-h,h>n.m&&n.it){e.msg="invalid distance too far back",n.ft=16209;break}h>n.v?(h-=n.v,w=n.h-h):w=n.v-h,h>n.ht&&(h=n.ht),h>o&&(h=o);for(let e=0;e<h;++e)f[l]=255&n.u[w],++l,++w;}else {w=l-n.wt,h=n.ht,h>o&&(h=o);for(let e=0;e<h;++e)f[l]=f[w],++l,++w;}h>o&&(h=o),o-=h,n.ht-=h,0==n.ht&&(n.ft=16200);break;case 16205:if(0==o)return x();f[l++]=n.ht,o--,n.ft=16200;break;case 16206:if(n.O){if(S(32),s-=o,e.total_out+=s,n.st+=s,4&n.O&&s){let t=f.subarray(l-s,l);e.i=n.ct=A(n.ct,t,s);}if(s=o,4&n.O&&(n.ot?a:W_(a)>>>0)!=n.ct){e.msg="incorrect data check",n.ft=16209;break}B();}n.ft=16207;case 16207:if(n.O&&n.ot){if(S(32),4&n.O&&a!=(4294967295&n.st)){e.msg="incorrect length check",n.ft=16209;break}B();}n.ft=16208;case 16208:return m=1,x();case 16209:return m=-3,x();case 16210:return -4;default:return -2}}catch(e){if(e instanceof S_)return x();throw e}function x(){if(R(),n.h||s!=e.avail_out&&n.ft<16209&&((n.Bt?n.ft<16208:n.ft<16206)||4!=t)){let t=s-e.avail_out;if(ir(e,e.next_out.subarray(e.next_out_index-t,e.next_out_index),t))return n.ft=16210,-4}return c-=e.avail_in,s-=e.avail_out,e.total_in+=c,e.total_out+=s,n.st+=s,4&n.O&&s&&(e.i=n.ct=A(n.ct,e.next_out.subarray(e.next_out_index-s,e.next_out_index),s)),e.t=n.p+(n.lt?64:0)+(16191==n.ft?128:0)+(16199==n.ft||16194==n.ft?256:0),(0==c&&0==s&&0==m||4==t&&0==m)&&(m=-5),m}function A(e,t,r){return n.ot?G(e,t,r):se(e,t,r)}function p(e,t){return v[0]=255&t,v[1]=t>>>8&255,G(e,v,2)>>>0}function y(e,t){return v[0]=255&t,v[1]=t>>>8&255,v[2]=t>>>16&255,v[3]=t>>>24&255,G(e,v,4)>>>0}function z(){f=e.next_out,l=e.next_out_index,o=e.avail_out,r=e.next_in,i=e.next_in_index,_=e.avail_in,a=n.A,u=n.p;}function R(){e.next_out=f,e.next_out_index=l,e.avail_out=o,e.next_in=r,e.next_in_index=i,e.avail_in=_,n.A=a,n.p=u;}function B(){a=0,u=0;}function V(){if(0==_)throw new S_;_--,a+=(255&r[i])<<u,i++,a>>>=0,u+=8;}function S(e){for(;u<e;)V();}function C(e){return a&(1<<e)-1}function D(e){a>>>=e,u-=e;}function H(){a>>>=7&u,u-=7&u;}}function tn(e){return Ge(e)?-2:0}var Y_=65536,or=32768,fr=1048576,nn="trailing data after the end of the stream",X_=class{constructor(e=16,t=Y_){this.Xt=[],this.Ft=e;for(let n=0;n<H.min(e,4);n++)this.Xt.push(new g(t));}acquire(e=Y_){for(let t=this.Xt.length-1;t>=0;t--){let n=this.Xt[t];if(n.length>=e)return this.Xt.splice(t,1),n}return new g(e)}release(e){this.Xt.length<this.Ft&&this.Xt.push(e);}};function rn(e){let t,n,r,i=new X_(32,Y_),f=null,l=null,_=false;return {readable:new ReadableStream({start(e){t=e;},pull(){s();},cancel(e){n.error(e),c(e);}},{highWaterMark:fr,size:e=>e.Yt.length}),writable:new WritableStream({start(e){n=e;let{signal:t}=e;t&&t.addEventListener("abort",()=>c(t.reason));},async write(e){try{await async function(e){f||(f=o());let t=f.o;if(f.$t){if(e.length)throw new C(nn);return}let n=0;for(;n<e.length;){let i=H.min(e.length-n,or);for(t.next_in=e.subarray(n,n+i),t.next_in_index=0,t.avail_in=i;t.avail_in>0;){if(await u(),_)throw r;let e=a(t,0);if(1==e){f.$t=!0;break}if(0!=e)throw new C("process error: "+e)}if(f.$t){if(t.avail_in>0||n+i<e.length)throw new C(nn);break}n+=i;}}(e);}catch(e){throw t.error(e),e}},async close(){if(!_){try{await async function(){if(f&&f.$t)return;f||(f=o());let t=f.o;for(;;){if(await u(),_)throw r;let e=a(t,4);if(1==e)break;if(0!=e)throw new C("finalization error: "+e)}let n=e.Kt(t);if(0!=n&&0!=n)throw new C("end failed: "+n)}();}catch(e){throw t.error(e),e}t.close();}},abort(e){t.error(e);}})};function o(){let t=e.en(),n=e.tn(t);if(0!=n&&0!=n)throw new C("init failed: "+n);return {o:t}}function a(n,r){let f=i.acquire(),l=false;try{n.next_out=f,n.next_out_index=0,n.avail_out=f.length;let _=e.nn(n,r),o=f.length-n.avail_out;return o>0&&(l=!0,t.enqueue(function(e,t){let n=!1;return {Yt:e.subarray(0,t),release:()=>{n||(n=!0,i.release(e));}}}(f,o))),_}finally{l||i.release(f);}}async function u(){for(;t.desiredSize<=0&&!_;)await new Promise(e=>l=e);}function c(e){_=true,r=e,s();}function s(){if(l){let e=l;l=null,e();}}}function an(){return new Z({start(){},transform(e,t){try{t.enqueue(e.Yt.slice(0));}finally{e.release();}},flush(){}})}var lr=new Map([["deflate",15],["gzip",31],["deflate-raw",-15]]),ur=new Map([["deflate",15],["gzip",31],["deflate-raw",-15],["deflate64-raw",-16]]);function on(e,t){let n=e.get(t);if(void 0===n)throw new TypeError(`Unsupported format: ${t}`);return n}function cr(e="deflate",t){let n=on(lr,e),r=t&&"number"==typeof t.level?t.level:-1;return rn({en:()=>vt(),tn:e=>kt(e,r,8,n,8,0),nn:Nt,Kt:Z_})}function dr(e="deflate"){let t=on(ur,e);return rn({en:()=>Qt(),tn:e=>en(e,t),nn:_n,Kt:tn})}var E_=class{constructor(e="deflate",t){let n=cr(e,t);this.writable=n.writable,this.readable=n.readable.pipeThrough(an());}},g_=class{constructor(e="deflate"){let t=dr(e);this.writable=t.writable,this.readable=t.readable.pipeThrough(an());}};

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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


	setDefaultConfiguration({
		workerURI: "./core/web-worker-native.js",
		wasmURI: null,
		CompressionStreamFallback: E_,
		DecompressionStreamFallback: g_
	});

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
	const FAILED_IMPORTS = new WeakMap();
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
			this.options = getDefinedOptions(Object.assign({}, this.options, options));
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
			let reader;
			try {
				const signal = checkSignalOption(options.signal);
				throwIfAborted(signal);
				if (!writer || (writer.constructor == zipEntry.Writer && zipEntry.data && keepsContentType(writer, zipEntry.data))) {
					return zipEntry.data;
				}
				writer = new GenericWriter(writer);
				reader = zipEntry.reader = createReader(zipEntry.Reader, zipEntry.data, options);
				const dataSize = getExtractedSize(zipEntry, options) || reader.size;
				const imported = zipEntry.data instanceof Entry;
				if (imported && (!zipEntry.data.encrypted || getPassThrough(zipEntry, options) === true)) {
					reader.size = dataSize;
					return await reader.getData(writer);
				}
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
			} catch (error) {
				await abortWriter(writer, error, options.preventClose);
				throw error;
			} finally {
				if (reader && reader.dispose) {
					reader.dispose();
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
			replaceContent(this, getBlobContent(blob));
		}

		replaceText(text) {
			replaceContent(this, getTextContent(text));
		}

		replaceData64URI(dataURI) {
			replaceContent(this, getData64URIContent(dataURI));
		}

		replaceUint8Array(array) {
			replaceContent(this, getUint8ArrayContent(array));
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
			return addChild(this, name, Object.assign(getTextContent(text), { options }));
		}

		addBlob(name, blob, options = {}) {
			return addChild(this, name, Object.assign(getBlobContent(blob), { options }));
		}

		addData64URI(name, dataURI, options = {}) {
			return addChild(this, name, Object.assign(getData64URIContent(dataURI), { options }));
		}

		addUint8Array(name, array, options = {}) {
			return addChild(this, name, Object.assign(getUint8ArrayContent(array), { options }));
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
			return addFileChild(this, file, options);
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
			const release = listenAbort(checkSignalOption(options.signal), reason => controller.abort(reason));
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
			const { fs } = this;
			checkTree(fs, this);
			const fsEntries = fs.entries;
			const suppliedReader = reader && typeof reader.getEntries == FUNCTION_TYPE;
			options = Object.assign({}, suppliedReader && reader.options, getDefinedOptions(options));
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
			checkTree(fs, this);
			const { entryIdCounter } = fs;
			const entriesLength = fsEntries.length;
			const removedEntries = [];
			const directoryRecords = new Map();
			for (const entry of entries) {
				let parent = this;
				try {
					const include = !filter || await filter(entry);
					throwIfAborted(signal);
					checkTree(fs, this);
					if (!include) {
						continue;
					}
					const path = getPathParts(entry.filename);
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
					removeEntry(fsEntries, importedEntry);
					importedEntry[TREE_ID] = UNDEFINED_VALUE;
				}
				for (const { entry: child, parent, index } of removedEntries.reverse()) {
					attach(parent, child, index);
					registerEntries(fsEntries, child);
				}
				for (const [directory, data] of directoryRecords) {
					directory.data = data;
				}
				if (fs.entries == fsEntries && fs.entryIdCounter == entryIdCounter + importedEntries.length) {
					fsEntries.length = entriesLength;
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
			const readers = new Map();
			let zipWriter;
			try {
				await Promise.all([
					initReaders(zipEntry, selectedEntries, readerOptions, readers),
					zipWriterProvided ? UNDEFINED_VALUE : initStream(writer)
				]);
				zipWriter = zipWriterProvided ? writer : new ZipWriter(writer, options);
				const totalSize = getSelectedSize(selectedEntries, child => child.directory ? 0 : getExtractedSize(child, readerOptions));
				await exportZip(zipWriter, zipEntry, selectedEntries, totalSize, options, readers);
			} finally {
				for (const reader of readers.values()) {
					if (reader.dispose) {
						reader.dispose();
					}
				}
			}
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
			if (entry[TREE_ID] === this.root[TREE_ID] && entry != this.root) {
				removeEntry(this.entries, entry);
			}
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
			let read;
			return {
				get readable() {
					read = true;
					return readable;
				},
				dispose() {
					consumed = read;
				}
			};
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
				const readerOptions = Object.assign({}, options, getDefinedOptions(this.options));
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

	async function initReaders(entry, selectedEntries, options, readers) {
		const fileEntries = Array.from(selectedEntries).filter(child => !child.directory && !(child.data instanceof Entry));
		await Promise.all(fileEntries.map(async child => {
			const reader = child.reader = createReader(child.Reader, child.data, options);
			readers.set(child, reader);
			await initEntryReader(reader, child, entry);
			updateReaderSize(child, reader);
		}));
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
		const lastModDate = [childOptions.lastModDate, options.lastModDate].find(date => date !== UNDEFINED_VALUE && date !== null);
		let zipEntryMetadata = {};
		let passThroughOptions = {};
		if (child.data instanceof Entry) {
			let passThrough = !child.directory && getPassThrough(child, options.readerOptions);
			if (passThrough === true && !source.encrypted) {
				passThrough = PASS_THROUGH_COMPRESSED;
			}
			({ entryOptions: zipEntryMetadata, passThroughOptions } = getSourceEntryOptions(source, passThrough, lastModDate));
			if (passThrough) {
				passThroughOptions.passThrough = passThrough;
			}
		}
		const entryOptions = Object.assign({}, zipEntryMetadata, getDefinedOptions(options), getDefinedOptions(childOptions), {
			lastModDate: lastModDate === UNDEFINED_VALUE ? zipEntryMetadata.lastModDate || child.defaultLastModDate : lastModDate
		}, passThroughOptions, { directory: child.directory });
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

	function getTextContent(text) {
		return {
			data: text,
			Reader: TextReader,
			Writer: TextWriter,
			uncompressedSize: getTextSize(text)
		};
	}

	function getBlobContent(blob) {
		return {
			data: blob,
			Reader: BlobReader,
			Writer: BlobWriter,
			uncompressedSize: blob.size
		};
	}

	function getData64URIContent(dataURI) {
		return {
			data: dataURI,
			Reader: Data64URIReader,
			Writer: Data64URIWriter,
			uncompressedSize: new Data64URIReader(dataURI).size
		};
	}

	function getUint8ArrayContent(array) {
		return {
			data: array,
			Reader: Uint8ArrayReader,
			Writer: Uint8ArrayWriter,
			uncompressedSize: array.length
		};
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
		const { entries } = zipEntry.fs;
		const addedEntries = [];
		try {
			await addFile(zipEntry, handle);
			throwIfAborted(signal);
			return addedEntries;
		} catch (error) {
			addedEntries.reverse().forEach(addedEntry => removeEntry(entries, addedEntry));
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
						addedEntries.push(addFileChild(parentEntry, file, options));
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
		const getDataOptions = Object.assign({}, options, getDefinedOptions(readerOptions), {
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
		const releaseSignal = listenAbort(sourceSignal, reason => abortController.abort(reason));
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
						await abortWriter(writable, error);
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
		let previousState = { entries: fs.entries, entryIdCounter: fs.entryIdCounter, root: fs.root };
		resetFS(fs);
		const { root } = fs;
		try {
			return await importFunction(root);
		} catch (error) {
			FAILED_IMPORTS.set(root, previousState);
			if (fs.root == root) {
				while (FAILED_IMPORTS.has(previousState.root)) {
					previousState = FAILED_IMPORTS.get(previousState.root);
				}
				Object.assign(fs, previousState);
			}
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

	function* walkTree(entry) {
		yield entry;
		for (const [child] of walkChildren(entry)) {
			yield child;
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

	function registerEntries(entries, entry) {
		for (const registeredEntry of walkTree(entry)) {
			entries[registeredEntry.id] = registeredEntry;
		}
	}

	function removeEntry(entries, entry) {
		detach(entry);
		for (const removedEntry of walkTree(entry)) {
			if (entries[removedEntry.id] === removedEntry) {
				entries[removedEntry.id] = null;
			}
		}
		entry.parent = UNDEFINED_VALUE;
	}

	function addChild(parent, name, params, directory) {
		if (parent.directory) {
			checkEntryName(parent, name);
		}
		return createChild(parent, name, params, directory);
	}

	function addFileChild(parent, file, options) {
		options = Object.assign({}, options);
		if (!options.lastModDate) {
			options.lastModDate = new Date(file.lastModified);
		}
		return addChild(parent, file.name, {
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

	function createChild(parent, name, params, directory) {
		if (parent.directory) {
			const path = getPathParts(name);
			name = path.pop();
			parent = getPathParent(parent, path);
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
		const [firstPathPart] = getPathParts(name || "");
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

	function getPathParts(name) {
		return name.split("/").filter(pathPart => pathPart != "" && pathPart != ".");
	}

	function moveEntry(entry, parent, name) {
		const path = getPathParts(name);
		name = path.pop();
		parent = getPathParent(parent, path, entry);
		const existingChild = parent.getChildByName(name);
		if (existingChild && existingChild != entry) {
			throw new Error(ERR_ENTRY_EXISTS);
		}
		if (parent != entry.parent) {
			detach(entry);
			attach(parent, entry);
			registerEntries(entry.fs.entries, entry);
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

	const encodedMimeTypes = "application:0andrew-inset ez,2nodex anx,1pplixware aw,1tom!,4cat!,4serv! atomsrv,5vc!,0bbolin lin,0ccxml!,1dmi-capability cdmia,6ontainer cdmic,5domain cdmid,5object cdmio,5queue cdmiq,1u-seeme cu,0davmount!,1ocbook! dbk,1sptype tsp,2sc+der,4! xdssc,0ecmascript es ecma,1mma!,1nvoy evy,1pub+zip,1xi,0font-tdpfr pfr,1ractals fif,1uturesplash spl,0gml!,1px!,1xf,1zip gz tgz,0hta,1yperstudio stk,0inkml! ink inkml,2ternet-property-stream acx,1pfix,0java-archive jar,5serialized-object ser,5vm class,1son,4ml+json,0lost! lostxml,0m3g,1ac-binhex40 hqx,2ds!,2rc mrc,4xml! mrcx,2thematica nb ma mb,4ml! mathml mml,1box,1ediaservercontrol! mscml,2talink!,84! meta4,3s!,1ods!,1p21 m21 mp21,24 mp4s,1saccess mdb,2word doc dot wiz,1xf,0oda,1ebps-package! opf,1gg ogx,1lescript axs,1mdoc!,1nenote onetoc onetoc2 onetmp onepkg,1xps,0patch-ops-error! xer,1df,1gp-encrypted pgp,4keys key,4signature asc sig,1ics-rules prf,1kcs10 p10,47-mime p7m p7c,6signature p7s,48 p8,2ix-attr-cert ac,5crl crl,5pkipath pkipath,4cmp pki,1ls!,1ostscript ps ai eps epsi epsf eps2 eps3,1rs.cww cww,1skc! pskcxml,0rar,1df!,1eginfo! rif,2lax-ng-compact-syntax rnc,2source-lists! rl,e-diff! rld,1ls-services! rs,1pki-ghostbusters gbr,5manifest mft,5roa roa,1sd!,2s!,1tf,0sbml!,1cvp-cv-request scq,asponse scs,5vp-request spq,asponse spp,1dp,1et-payment-initiation setpay,4registration-initiation setreg,1hf!,1mil! smi smil,1parql-query rq,7results! srx,1rgs gram,4! grxml,2u!,1sdl!,2ml!,0tei! tei teicorpus,1hraud! tfi,1imestamped-data tsd,1oml,0vnd.3gpp.pic-bw-large plb,gsmall psb,gvar pvb,82.tcap tcap,5m.post-it-notes pwn,4accpac.simply.aso aso,iimp imp,6ucobol acu,9rp atc acutc,5dobe.air-application-installer-package+zip air,aformscentral.fcdt fcdt,bxp fxp fxpl,axdp! xdp,bfdf xfdf,5head.space ahead,5irzip.filesecure.azf azf,os azs,5mazon.ebook azw,6ericandynamics.acc acc,6iga.ami ami,5ndroid.package-archive apk,6ser-web-certificate-issue-initiation cii,efunds-transfer-initiation fti,6tix.game-component atx,5pple.installer! mpkg,ampegurl m3u8,5ristanetworks.swi swi,5straea-software.iota iota,5udiograph aep,4blueice.multipass mpm,5mi bmi,5usinessobjects rep,4chemdraw! cdxml,6ipnuts.karaoke-mmd mmd,5inderella cdy,5laymore cla,6oanto.rp9 rp9,7nk.c4group c4g c4d c4f c4p c4u,6uetrust.cartomobile-config c11amc,w-pkg c11amz,5ommonspace csp,6ntact.cmsg cdbcmsg,6smocaller cmc,5rick.clicker clkx,h.keyboard clkk,ipalette clkp,itemplate clkt,iwordbank clkw,7ticaltools.wbs! wbs,5tc-posml pml,5ups-ppd ppd,6rl.car car,9pcurl pcurl,4dart dart,6ta-vision.rdz rdz,5ebian.binary-package deb udeb,6ce.data uvf uvvf uvd uvvd,9ttml! uvt uvvt,9unspecified uvx uvvx,9zip uvz uvvz,6novo.fcselayout-link fe_launch,5na dna,5olby.mlp mlp,5pgraph dpg,5reamfactory dfac,5s-keypoint kpxx,5vb.ait ait,8service svc,5ynageo geo,4ecowin.chart mag,5nliven nml,5pson.esf esf,amsf msf,aquickanime qam,asalt slt,bsf ssf,5szigno3! es3 et3,5zpix-album ez2,apackage ez3,4fdf fdf,6sn.mseed mseed,9seed seed dataless,5lographit gph,6uxtime.clip ftc,5ramemaker fm frame maker book,6ogans.fnc fnc,cltf ltf,5sc.weblaunch fsc,5ujitsu.oasys oas,h2 oa2,h3 oa3,hgp fg5,hprs bh2,8xerox.ddd ddd,focuworks xdw,n.binder xbd,6zzysheet fzs,4genomatix.tuxedo txd,6ogebra.file ggb,dslides ggs,dtool ggt,7metry-explorer gex gre,7next gxt,7plan g2w,7space g3w,5mx gmx,5oogle-earth.kml! kml,jz kmz,5rafeq gqf gqs,6oove-account gac,bhelp ghf,bidentity-message gim,cnjector grv,btool-message gtm,gtemplate tpl,bvcard vcg,4hal! hal,6ndheld-entertainment! zmm,5bci hbci,5he.lesson-player les,5p-hpgl hpgl,9id hpid,9s hps,7jlyt jlt,7pcl pcl,axl pclxl,5ydrostatix.sof-data sfd-hdstx,4ibm.minipay mpy,9odcap afp listafp list3820,8rights-management irm,8secure-container sc,5ccprofile icc icm,5gloader igl,5mmervision-ivp ivp,iu ivu,5nsors.igm igm,6tercon.formnet xpw xpx,9geo i2g,7u.qbo qbo,afx qfx,5punplugged.rcprofile rcprofile,5repository.package! irp,5s-xpr xpr,6ac.fcs fcs,4jam jam,5cp.javame.midlet-rms rms,5isp jisp,5oost.joda-archive joda,4kahootz ktz ktr,5de.karbon karbon,9chart chrt,9formula kfo,9ivio flw,9ontour kon,9presenter kpr kpt,9spread ksp,9word kwd kwt,5enameaapp htke,5idspiration kia,6nar kne knp,5oan skp skd skt skm,6dak-descriptor sse,4las.las! lasxml,5lamagraphics.life-balance.desktop lbd,vexchange! lbe,5otus-1-2-3 123,aapproach apr,afreelance pre,anotes nsf,aorganizer org,ascreencam scm,awordpro lwp,4macports.portpkg portpkg,5cd mcd,5edcalcdata mc1,7iastation.cdkey cdkey,5fer mwf,6mp mfm,5icrografx.flo flo,figx igx,6f mif,5obius.daf daf,cis dis,bmbk mbk,cqy mqy,csl msl,bplc plc,btxf txf,6phun.application mpn,bcertificate mpc,6zilla.xul! xul,5s-artgalry cil,7cab-compressed cab,7excel xls xlb xlt xlm xla xlc xlw,c.addin.macroenabled.12 xlam,dsheet.binary.macroenabled.12 xlsb,jmacroenabled.12 xlsm,dtemplate.macroenabled.12 xltm,7fontobject eot,7htmlhelp chm,7ims ims,7lrm lrm,7officetheme thmx,8utlook msg,7pki.seccat cat,ctl stl,acertstore sst,8owerpoint ppt pps pot ppa pwz,h.addin.macroenabled.12 ppam,ipresentation.macroenabled.12 pptm,islide.macroenabled.12 sldm,nshow.macroenabled.12 ppsm,itemplate.macroenabled.12 potm,8roject mpp mpt,7word.document.macroenabled.12 docm,ctemplate.macroenabled.12 dotm,aks wps wks wcm wdb,8pl wpl,7xpsdocument xps,6eq mseq,5usician mus,6vee.style msty,5ynfc taglet,4neurolanguage.nlu nlu,5itf ntf nitf,5oblenet-directory nnd,dsealer nns,dweb nnw,6kia.n-gage.data ngdat,hsymbian.install n-gage,aradio-preset rpst,ms rpss,6vadigm.edm edm,fx edx,ext ext,4oasis.opendocument.chart odc,s-template otc,ndatabase odb,nformula odf,u-template odft,ngraphics odg,v-template otg,nimage odi,s-template oti,npresentation odp,z-template otp,nspreadsheet ods,y-template ots,ntext odt,r-master odm otm,stemplate ott,sweb oth,5lpc-sugar xo,5ma.dd2! dd2,5penofficeorg.extension oxt,8xmlformats-officedocument.presentationml.presentation pptx,zresentationml.slide sldx,zresentationml.slideshow ppsx,zresentationml.template potx,yspreadsheetml.sheet xlsx,zpreadsheetml.template xltx,ywordprocessingml.document docx,zordprocessingml.template dotx,5sgeo.mapguide.package mgp,7i.dp dp,9subsystem esa,4palm pdb pqa oprc,6waafile paw,5g.format str,7osasli ei6,5icsel efif,5mi.widget wg,5ocketlearn plf,6werbuilder6 pbd,5reviewsystems.box box,6oteus.magazine mgz,5ublishare-delta-tree qps,5vi.ptid1 ptid,4quark.quarkxpress qxd qxt qwd qwt qxl qxb,4realvnc.bed bed,6cordare.musicxml mxl,m! musicxml,5ig.cryptonote cryptonote,5n-realmedia rm,g-vbr rmvb,5oute66.link66! link66,4sailingtracker.track st,5eemail see,6ma sema,7d semd,7f semf,5hana.informed.formdata ifm,ntemplate itp,jinterchange iif,jpackage ipk,5imtech-mindmapper twd twds,5maf mmf,7rt.teacher teacher,5olent.sdkm! sdkm sdkd,5potfire.dxp dxp,dsfs sfs,5qlite3 db sqlite sqlite3 db-wal sqlite-wal db-shm sqlite-shm,5tardivision.calc sdc,ihart sds,hdraw sda,himpress sdd,hmath sdf smf,hwriter sdw vor,n-global sgl,6epmania.package smzip,estepchart sm,5un.xml.calc sxc,g.template stc,cdraw sxd,g.template std,cimpress sxi,j.template sti,cmath sxm,cwriter sxw,i.global sxg,jtemplate stw,6s-calendar sus susp,5vd svd,5ymbian.install sis sisx,6ncml! xsm,a.dm+wbxml bdm,d! xdm,4tao.intent-module-archive tao,5cpdump.pcap pcap cap dmp,5mobile-livetv tmo,5rid.tpt tpt,7scape.mxs mxs,6ueapp tra,4ufdl ufd ufdl,5iq.theme utz,5majin umj,5nity unityweb,5oml! uoml,4vcx vcx,5isio vsd vst vss vsw vsdx vssx vstx vssm vstm,9nary vis,5sf vsf,4wap.sic sic,9lc slc,8wbxml wbxml,9mlc wmlc,bscriptc wmlsc,5ebturbo wtb,5olfram.player nbp,6rdperfect wpd,f5.1 wp5,5qd wqd,5t.stf stf,4xara xar,5fdl xfdl,4yamaha.hv-dic hvd,escript hvs,evoice hvp,bopenscoreformat osf,q.osfpvg! osfpvg,bsmaf-audio saf,gphrase spf,5ellowriver-custom-menu cmp,4zul zir zirz,5zazz.deck! zaz,1oicexml! vxml,0wasm,1idget wgt,2nhlp hlp,1sdl!,2policy!,0x-123 wk,27z-compressed 7z,2abiword abw,3ce-compressed ace,3pple-diskimage dmg,3uthorware-bin aab x32 u32 vox,dmap aam,dseg aas,2bcpio bcpio,3ittorrent torrent,3lorb blb blorb,3zip bz,62 bz2 boz,2cbr cbr cba cbt cb7,4z cbz,3df cdf cda,4link vcd,3fs-compressed cfs,3hat chat,4ess-pgn pgn,3ompress z,4nference nsc,3pio cpio,3sh csh,2dgc-compressed dgc,3irector dir dxr cst cct cxt w3d fgd swa,3ms dms,3oom wad,3tbncx! ncx,5ook! dtb,5resource! res,3vi dvi,2eva eva,2font-bdf bdf,7ghostscript gsf,7linux-psf psf,7pcf pcf,7snf snf,7type1 pfa pfb pfm afm,3reearc arc,6mind mm,2gca-compressed gca,3lulx ulx,3numeric gnumeric,3o-sgf sgf,3ramps-xml gramps,5phing-calculator gcf,3tar gtar taz,2hdf hdf,3ttpd-eruby rhtml,8php phtml pht php,b-source phps,b3 php3,c-preprocessed php3p,b4 php4,b5 php5,2ica ica,3nfo info,4stall-instructions install,4ternet-signup ins isp,3phone iii,3so9660-image iso,2java-jnlp-file jnlp,3mol jmz,2killustrator kil,3rita kra krz,2latex latex,3yx lyx,3zh-compressed lzh lha,4x lzx,2maker frm fb fbdoc,3ie mie,3obipocket-ebook prc mobi,3s-application application,5installer msi,5shortcut lnk,5wmd wmd,5xbap xbap,4binder obd,4cardfile crd,5lip clp,4dos-program com exe bat dll,4mediaview mvb m13 m14,6tafile wmf wmz emf emz,5oney mny,4publisher pub,4schedule scd,4terminal trm,4write wri,2netcdf nc,3s-proxy-autoconfig pac dat,3wc nwc,3zb nzb,2object o,3z-application oza,2perfmon pma pmc pmr pmw,5l pm pl,3kcs12 p12 pfx,67-certificates p7b spc,creqresp p7r,3ython-code pyc pyo,2qgis qgs shp shx,3uicktimeplayer qtl,2redhat-package-manager rpm rpa,4search-info-systems ris,3uby rb,2sh sh,4ar shar,4ockwave-flash swf swfl,3ilverlight scr,d-app xap,3ql sql,3tuffit sit,9x sitx,3ubrip srt,3v4cpio sv4cpio,6rc sv4crc,2t3vm-image t3,3ar tar,3ex-gf gf,6pk pk,6tfm tfm,5info texinfo texi,3gif obj,3rash ~ % bak old sik,2ustar ustar,2wais-source src,3ingz wz,2x509-ca-cert crt der cer,3cf xcf,3fig fig,3liff! xlf,3pinstall xpi,3z xz,2zmachine z1 z2 z3 z4 z5 z6 z7 z8,1aml!,1cap-diff! xdf,1enc!,1html! xhtml xht,1ml xml xsl xsd xpdl,3-dtd dtd,1op!,1proc! xpl,1slt!,2pf!,1v! mxml xhvml xvml xvm,0yaml yaml yml,2ng,1in!,1nd.ms-pkipko pko,0zip;audio:0aac,1dpcm adp,1iff aiff aif aff,1mr,3-wb awb,1nnodex axa,0basic au snd,0flac,0midi mid midi kar rmi,1p4 m4a mp4a,2eg mpga mpega mp3 mp2 mp2a m2a m3a,4url m3u,0ogg oga ogg spx,1pus,0prs.sid sid,0s3m,1ilk sil,0vnd.dece.audio uva uvva,5igital-winds eol,5ra dra,5ts dts,7.hd dtshd,4lucent.voice lvp,4ms-playready.media.pya pya,4nuera.ecelp4800 ecelp4800,f7470 ecelp7470,f9600 ecelp9600,4rip rip,0wav,1ebm weba,0x-aiff aifc,2caf caf,2gsm gsm,2matroska mka,3s-wax wax,6ma wma,2pn-realaudio ram,e-plugin rmp,2realaudio ra,2sd2 sd2,1m;chemical:0x-alchemy alc,2cache cac cache,7-csf csf,5tvs-binary cbin cascii ctab,3dx cdx,3hem3d c3d,3if cif,3mdf cmdf,4l cml,3ompass cpa,3rossfire bsd,3sml csml csm,3tx ctx,3xf cxf cef,2embl-dl-nucleotide emb embl,2gamess-input inp gam gamin,4ussian-checkpoint fch fchk,cube cub,binput gau gjc gjf,blog gal,3cg8-sequence gcg,3enbank gen,2hin hin,2isostar istr ist,2jcamp-dx jdx dx,2kinemage kin,2macmolecule mcm,5romodel-input mmod,3dl-molfile mol,6rdfile rd,7xnfile rxn,6sdfile sd,6tgf tgf,3mcif mcif,3ol2 mol2,5conn-Z b,4pac-graph gpt,8input mop mopcrt zmt,8out moo,2ncbi-asn1 asn,b-ascii prt ent,cbinary val,2rosdal ros,2swissprot sw,2vamas-iso14976 vms,3md vmd,2xtel xtel,3yz xyz;font:0collection ttc,0otf,0ttf,0woff,42;image:0avif avif avifs,0bmp,0cgm,1is-cod cod,0g3fax g3,1if,0heic,4-sequence heics,3f,4-sequence heifs,0ief,0jpeg jpeg jpg jpe jfif jfif-tbnl jif,1xl,0ktx,0pcx,1jpeg pjpg,1ng,1rs.btif btif,0sgi,1vg! svg svgz,0tiff tiff tif,0vnd.adobe.photoshop psd,4dece.graphic uvi uvvi uvg uvvg,5jvu djvu djv,5wg dwg,5xf dxf,4fastbidsheet fbs,5px fpx,5st fst,5ujixerox.edmics-mmr mmr,lrlc rlc,4ms-modi mdi,7photo wdp,4net-fpx npx,4wap.wbmp wbmp,4xiff xif,0webp,0x-3ds 3ds,2adobe-dng dng,2canon-cr2 cr2,aw crw,3mu-raster ras,4x cmx,3oreldraw cdr,bpattern pat,btemplate cdt,7photopaint cpt,2epson-erf erf,2freehand fh fhc fh4 fh5 fh7,3uji-raf raf,2icns icns,4on ico,2jg art,3ng jng,2kodak-dcr dcr,8k25 k25,9dc kdc,2minolta-mrw mrw,2nikon-nef nef,2olympus-orf orf,2panasonic-raw raw rw2 rwl,3entax-pef pef ptx,3ict pic pct,3ortable-anymap pnm,bbitmap pbm,bgraymap pgm,bpixmap ppm,2rgb rgb,2sigma-x3f x3f,3ony-arw arw,7sr2 sr2,9f srf,2tga tga,2xbitmap xbm,3pixmap xpm,3windowdump xwd;message:0rfc822 eml mime mht mhtml nws;model:0gltf+json,4-binary glb,0iges igs iges,0mesh msh mesh silo,0vnd.collada! dae,4dwf dwf,4gdl gdl,5tw gtw,4mts mts,4usdz+zip usdz,4vtu vtu,1rml wrl vrml,0x3d+binary x3db x3dbz,4vrml x3dv x3dvz,3! x3d x3dz;text:0cache-manifest manifest appcache,2lendar ics icz ifb,1ss,2v,0h323 323,1tml html htm shtml stm,0iuls uls,0javascript js mjs cjs,0markdown md markdown mdown markdn,0n3,0plain txt text brf conf def list log in bas diff ksh,1rs.lines.tag dsc,0richtext rtx,0scriptlet sct wsc,1gml sgml sgm,0tab-separated-values tsv,1exmacs tm,1roff t tr roff man me ms,1urtle ttl,0uri-list uri uris urls,0vcard,1nd.curl curl,8.dcurl dcurl,9mcurl mcurl,9scurl scurl,4dvb.subtitle sub,4fly fly,5mi.flexstor flx,4graphviz gv,4in3d.3dml 3dml,9spot spot,4sun.j2me.app-descriptor jad,4wap.si si,9l sl,8wml wml,bscript wmls,0webviewhtml htt,0x-asm s asm,2bibtex bib,3oo boo,2c c h dic,3++hdr h++ hpp hxx hh,5src c++ cpp cxx cc,3omponent htc,2diff patch,3src d,2fortran f for f77 f90,2haskell hs,2java java,2literate-haskell lhs,2moc moc,2nfo nfo,2opml opml,2pascal p pas pp inc,3cs-gcd gcd,3ython py,2scala scala,3etext etx,3fv sfv,2tcl tcl tk,3ex tex ltx sty cls,2uuencode uu,2vcalendar vcs,5rd vcf;video:03gpp 3gp,42 3g2,0annodex axv,0dl,1v dif dv,0fli,0gl,0h261,33,34,0jpeg jpgv,2m jpm jpgm,0mj2 mj2 mjp2,1p2t ts m2t m2ts,24 mp4 mp4v mpg4,2eg mpeg mpg mpe m1v m2v mpa mpv2,0ogg ogv,0quicktime qt mov,0vnd.dece.hd uvh uvvh,9mobile uvm uvvm,9pd uvp uvvp,9sd uvs uvvs,9video uvv uvvv,5vb.file dvb,4fvt fvt,4mpegurl mxu m4u,5s-playready.media.pyv pyv,4uvvu.mp4 uvu uvvu,4vivo viv,0webm,0x-f4v f4v,3lv flv,2la-asf lsf lsx,2m4v m4v,3atroska mpv mkv mk3d mks,3ng mng,3s-asf asf asx asr,5vob vob,5wm wm,7v wmv,7x wmx,6vx wvx,4video avi,2sgi-movie movie,3mv smv;x-conference:0x-cooltalk ice;x-world:0x-vrml vrm flr wrz xaf xof";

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


	let mimeTypes;

	function getMimeType(filename) {
		return filename && getMimeTypes()[filename.split(".").pop().toLowerCase()] || getMimeType$1();
	}

	function getMimeTypes() {
		if (!mimeTypes) {
			mimeTypes = decodeMimeTypes(encodedMimeTypes);
		}
		return mimeTypes;
	}

	function decodeMimeTypes(data) {
		const mimeTypes = Object.create(null);
		for (const block of data.split(";")) {
			const colonIndex = block.indexOf(":");
			const type = block.slice(0, colonIndex);
			let previousSubtype = "";
			for (const entry of block.slice(colonIndex + 1).split(",")) {
				const tokens = entry.split(" ");
				const subtype = previousSubtype.slice(0, Number.parseInt(tokens[0][0], 36)) + tokens[0].slice(1);
				previousSubtype = subtype;
				const expandedSubtype = subtype.replace(/!/g, "+xml");
				const extensions = tokens.length > 1 ? tokens.slice(1) : [expandedSubtype.split("+")[0]];
				for (const extension of extensions) {
					mimeTypes[extension] = type + "/" + expandedSubtype;
				}
			}
		}
		return mimeTypes;
	}

	/*
	 Copyright (c) 2025 Gildas Lormeau. All rights reserved.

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


	Y(setDefaultConfiguration);

	exports.BlobReader = BlobReader;
	exports.BlobWriter = BlobWriter;
	exports.Data64URIReader = Data64URIReader;
	exports.Data64URIWriter = Data64URIWriter;
	exports.ERR_ABORTED = ERR_ABORTED;
	exports.ERR_AMBIGUOUS_ARCHIVE = ERR_AMBIGUOUS_ARCHIVE;
	exports.ERR_ANCESTOR_ENTRY = ERR_ANCESTOR_ENTRY;
	exports.ERR_BAD_FORMAT = ERR_BAD_FORMAT;
	exports.ERR_CENTRAL_DIRECTORY_NOT_FOUND = ERR_CENTRAL_DIRECTORY_NOT_FOUND;
	exports.ERR_CODEC_OUT_OF_MEMORY = ERR_CODEC_OUT_OF_MEMORY;
	exports.ERR_DUPLICATED_NAME = ERR_DUPLICATED_NAME;
	exports.ERR_DUPLICATE_IMPORTED_ENTRY = ERR_DUPLICATE_IMPORTED_ENTRY;
	exports.ERR_ENCRYPTED = ERR_ENCRYPTED;
	exports.ERR_ENCRYPTED_CENTRAL_DIRECTORY = ERR_ENCRYPTED_CENTRAL_DIRECTORY;
	exports.ERR_ENTRY_DATA_OUT_OF_BOUNDS = ERR_ENTRY_DATA_OUT_OF_BOUNDS;
	exports.ERR_ENTRY_EXISTS = ERR_ENTRY_EXISTS;
	exports.ERR_EOCDR_LOCATOR_ZIP64_NOT_FOUND = ERR_EOCDR_LOCATOR_ZIP64_NOT_FOUND;
	exports.ERR_EOCDR_NOT_FOUND = ERR_EOCDR_NOT_FOUND;
	exports.ERR_EXTRAFIELD_ZIP64_NOT_FOUND = ERR_EXTRAFIELD_ZIP64_NOT_FOUND;
	exports.ERR_HTTP_RANGE = ERR_HTTP_RANGE;
	exports.ERR_HTTP_RESOURCE_CHANGED = ERR_HTTP_RESOURCE_CHANGED;
	exports.ERR_HTTP_STATUS = ERR_HTTP_STATUS;
	exports.ERR_INCOMPLETE_DISK = ERR_INCOMPLETE_DISK;
	exports.ERR_INVALID_AUTHENTICATION_CODE = ERR_INVALID_AUTHENTICATION_CODE;
	exports.ERR_INVALID_BASE_URI = ERR_INVALID_BASE_URI;
	exports.ERR_INVALID_CODEC_DEFINITION = ERR_INVALID_CODEC_DEFINITION;
	exports.ERR_INVALID_CODEC_MODULE = ERR_INVALID_CODEC_MODULE;
	exports.ERR_INVALID_COMMENT = ERR_INVALID_COMMENT;
	exports.ERR_INVALID_COMMENT_TYPE = ERR_INVALID_COMMENT_TYPE;
	exports.ERR_INVALID_COMPRESSED_DATA = ERR_INVALID_COMPRESSED_DATA;
	exports.ERR_INVALID_CRC32 = ERR_INVALID_CRC32;
	exports.ERR_INVALID_DATE = ERR_INVALID_DATE;
	exports.ERR_INVALID_DIRECTORY_ATTRIBUTES = ERR_INVALID_DIRECTORY_ATTRIBUTES;
	exports.ERR_INVALID_DUPLICATES = ERR_INVALID_DUPLICATES;
	exports.ERR_INVALID_ENCRYPTION_STRENGTH = ERR_INVALID_ENCRYPTION_STRENGTH;
	exports.ERR_INVALID_ENTRY = ERR_INVALID_ENTRY;
	exports.ERR_INVALID_ENTRY_COMMENT = ERR_INVALID_ENTRY_COMMENT;
	exports.ERR_INVALID_ENTRY_COMMENT_TYPE = ERR_INVALID_ENTRY_COMMENT_TYPE;
	exports.ERR_INVALID_ENTRY_NAME = ERR_INVALID_ENTRY_NAME;
	exports.ERR_INVALID_EXTERNAL_FILE_ATTRIBUTES = ERR_INVALID_EXTERNAL_FILE_ATTRIBUTES;
	exports.ERR_INVALID_EXTRAFIELD = ERR_INVALID_EXTRAFIELD;
	exports.ERR_INVALID_EXTRAFIELD_DATA = ERR_INVALID_EXTRAFIELD_DATA;
	exports.ERR_INVALID_EXTRAFIELD_DATA_TYPE = ERR_INVALID_EXTRAFIELD_DATA_TYPE;
	exports.ERR_INVALID_EXTRAFIELD_TYPE = ERR_INVALID_EXTRAFIELD_TYPE;
	exports.ERR_INVALID_FILENAME_VALIDATION = ERR_INVALID_FILENAME_VALIDATION;
	exports.ERR_INVALID_FS_ENTRY = ERR_INVALID_FS_ENTRY;
	exports.ERR_INVALID_FUNCTION_OPTION = ERR_INVALID_FUNCTION_OPTION;
	exports.ERR_INVALID_GID = ERR_INVALID_GID;
	exports.ERR_INVALID_INTERNAL_FILE_ATTRIBUTES = ERR_INVALID_INTERNAL_FILE_ATTRIBUTES;
	exports.ERR_INVALID_LEVEL = ERR_INVALID_LEVEL;
	exports.ERR_INVALID_MAX_APPENDED_DATA_SIZE = ERR_INVALID_MAX_APPENDED_DATA_SIZE;
	exports.ERR_INVALID_MAX_WORKERS = ERR_INVALID_MAX_WORKERS;
	exports.ERR_INVALID_MSDOS_ATTRIBUTES = ERR_INVALID_MSDOS_ATTRIBUTES;
	exports.ERR_INVALID_MSDOS_DATA = ERR_INVALID_MSDOS_DATA;
	exports.ERR_INVALID_PASSWORD = ERR_INVALID_PASSWORD;
	exports.ERR_INVALID_PASSWORDS = ERR_INVALID_PASSWORDS;
	exports.ERR_INVALID_PASSWORD_TYPE = ERR_INVALID_PASSWORD_TYPE;
	exports.ERR_INVALID_PASS_THROUGH = ERR_INVALID_PASS_THROUGH;
	exports.ERR_INVALID_PASS_THROUGH_VALUE = ERR_INVALID_PASS_THROUGH_VALUE;
	exports.ERR_INVALID_READER = ERR_INVALID_READER;
	exports.ERR_INVALID_READER_OPTIONS = ERR_INVALID_READER_OPTIONS;
	exports.ERR_INVALID_REQUEST_PASSWORD = ERR_INVALID_REQUEST_PASSWORD;
	exports.ERR_INVALID_SIGNAL = ERR_INVALID_SIGNAL;
	exports.ERR_INVALID_SIGNATURE_DATA = ERR_INVALID_SIGNATURE_DATA;
	exports.ERR_INVALID_STRICTNESS = ERR_INVALID_STRICTNESS;
	exports.ERR_INVALID_UID = ERR_INVALID_UID;
	exports.ERR_INVALID_UNCOMPRESSED_SIZE = ERR_INVALID_UNCOMPRESSED_SIZE;
	exports.ERR_INVALID_UNCOMPRESSED_SIZE_OPTION = ERR_INVALID_UNCOMPRESSED_SIZE_OPTION;
	exports.ERR_INVALID_UNIX_EXTRA_FIELD_TYPE = ERR_INVALID_UNIX_EXTRA_FIELD_TYPE;
	exports.ERR_INVALID_UNIX_ID_SIZE = ERR_INVALID_UNIX_ID_SIZE;
	exports.ERR_INVALID_UNIX_MODE = ERR_INVALID_UNIX_MODE;
	exports.ERR_INVALID_URI = ERR_INVALID_URI;
	exports.ERR_INVALID_VERSION = ERR_INVALID_VERSION;
	exports.ERR_ITERATOR_COMPLETED_TOO_SOON = ERR_ITERATOR_COMPLETED_TOO_SOON;
	exports.ERR_LOCAL_FILE_HEADER_NOT_FOUND = ERR_LOCAL_FILE_HEADER_NOT_FOUND;
	exports.ERR_OVERLAPPING_ENTRY = ERR_OVERLAPPING_ENTRY;
	exports.ERR_PARENT_NOT_DIRECTORY = ERR_PARENT_NOT_DIRECTORY;
	exports.ERR_READABLE_CONSUMED = ERR_READABLE_CONSUMED;
	exports.ERR_RESERVED_COMPRESSION_METHOD = ERR_RESERVED_COMPRESSION_METHOD;
	exports.ERR_ROOT_DIRECTORY_NOT_MOVABLE = ERR_ROOT_DIRECTORY_NOT_MOVABLE;
	exports.ERR_SPLIT_ZIP_FILE = ERR_SPLIT_ZIP_FILE;
	exports.ERR_TARGET_NOT_DIRECTORY = ERR_TARGET_NOT_DIRECTORY;
	exports.ERR_UNDEFINED_COMPRESSION_METHOD = ERR_UNDEFINED_COMPRESSION_METHOD;
	exports.ERR_UNDEFINED_CRC32 = ERR_UNDEFINED_CRC32;
	exports.ERR_UNDEFINED_READER = ERR_UNDEFINED_READER;
	exports.ERR_UNDEFINED_UNCOMPRESSED_SIZE = ERR_UNDEFINED_UNCOMPRESSED_SIZE;
	exports.ERR_UNDETERMINED_SIZE = ERR_UNDETERMINED_SIZE;
	exports.ERR_UNSAFE_FILENAME = ERR_UNSAFE_FILENAME;
	exports.ERR_UNSUPPORTED_COMPRESSION = ERR_UNSUPPORTED_COMPRESSION;
	exports.ERR_UNSUPPORTED_CONTEXT = ERR_UNSUPPORTED_CONTEXT;
	exports.ERR_UNSUPPORTED_CRYPTO_API = ERR_UNSUPPORTED_CRYPTO_API;
	exports.ERR_UNSUPPORTED_ENCRYPTION = ERR_UNSUPPORTED_ENCRYPTION;
	exports.ERR_UNSUPPORTED_ENCRYPTION_PASS_THROUGH = ERR_UNSUPPORTED_ENCRYPTION_PASS_THROUGH;
	exports.ERR_UNSUPPORTED_ENCRYPTION_USDZ = ERR_UNSUPPORTED_ENCRYPTION_USDZ;
	exports.ERR_UNSUPPORTED_FORMAT = ERR_UNSUPPORTED_FORMAT;
	exports.ERR_UNSUPPORTED_PASS_THROUGH_VALUE = ERR_UNSUPPORTED_PASS_THROUGH_VALUE;
	exports.ERR_UNSUPPORTED_SPLIT_USDZ = ERR_UNSUPPORTED_SPLIT_USDZ;
	exports.ERR_UNSUPPORTED_UINT64 = ERR_UNSUPPORTED_UINT64;
	exports.ERR_WORKER_STARTUP_TIMEOUT = ERR_WORKER_STARTUP_TIMEOUT;
	exports.ERR_WRITER_NOT_INITIALIZED = ERR_WRITER_NOT_INITIALIZED;
	exports.ERR_WRITER_SIZE_NOT_WRITABLE = ERR_WRITER_SIZE_NOT_WRITABLE;
	exports.ERR_ZIP_CRYPTO_LAST_MOD_DATE = ERR_ZIP_CRYPTO_LAST_MOD_DATE;
	exports.ERR_ZIP_NOT_EMPTY = ERR_ZIP_NOT_EMPTY;
	exports.ERR_ZIP_WRITER_CLOSED = ERR_ZIP_WRITER_CLOSED;
	exports.HttpRangeReader = HttpRangeReader;
	exports.HttpReader = HttpReader;
	exports.Reader = Reader;
	exports.SplitDataReader = SplitDataReader;
	exports.SplitDataWriter = SplitDataWriter;
	exports.TextReader = TextReader;
	exports.TextWriter = TextWriter;
	exports.Uint8ArrayReader = Uint8ArrayReader;
	exports.Uint8ArrayWriter = Uint8ArrayWriter;
	exports.VERSION = VERSION;
	exports.WARNING_APPENDED_DATA = WARNING_APPENDED_DATA;
	exports.WARNING_CLAMPED_LAST_MODIFICATION_DATE = WARNING_CLAMPED_LAST_MODIFICATION_DATE;
	exports.WARNING_COMPRESSED_PATCHED_DATA = WARNING_COMPRESSED_PATCHED_DATA;
	exports.WARNING_COMPRESSION_UNAVAILABLE = WARNING_COMPRESSION_UNAVAILABLE;
	exports.WARNING_DIRECTORY_WITH_DATA = WARNING_DIRECTORY_WITH_DATA;
	exports.WARNING_DUPLICATE_FILENAME = WARNING_DUPLICATE_FILENAME;
	exports.WARNING_MALFORMED_EXTRA_FIELD = WARNING_MALFORMED_EXTRA_FIELD;
	exports.WARNING_MISMATCHED_CENTRAL_DIRECTORY_OFFSET = WARNING_MISMATCHED_CENTRAL_DIRECTORY_OFFSET;
	exports.WARNING_MISMATCHED_DISK_NUMBERS = WARNING_MISMATCHED_DISK_NUMBERS;
	exports.WARNING_MISMATCHED_LOCAL_FILE_HEADER_BIT_FLAG = WARNING_MISMATCHED_LOCAL_FILE_HEADER_BIT_FLAG;
	exports.WARNING_MISMATCHED_LOCAL_FILE_HEADER_COMPRESSION_METHOD = WARNING_MISMATCHED_LOCAL_FILE_HEADER_COMPRESSION_METHOD;
	exports.WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES = WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES;
	exports.WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME = WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME;
	exports.WARNING_MISMATCHED_UNICODE_PATH = WARNING_MISMATCHED_UNICODE_PATH;
	exports.WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY = WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY;
	exports.WARNING_MISSING_ENCRYPTION_HEADER = WARNING_MISSING_ENCRYPTION_HEADER;
	exports.WARNING_MISSING_ZIP64_EXTRA_FIELD = WARNING_MISSING_ZIP64_EXTRA_FIELD;
	exports.WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY = WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY;
	exports.WARNING_PREPENDED_CENTRAL_DIRECTORY = WARNING_PREPENDED_CENTRAL_DIRECTORY;
	exports.WARNING_PREPENDED_DATA = WARNING_PREPENDED_DATA;
	exports.WARNING_TRAILING_CENTRAL_DIRECTORY_DATA = WARNING_TRAILING_CENTRAL_DIRECTORY_DATA;
	exports.WARNING_TRUNCATED_COMMENT = WARNING_TRUNCATED_COMMENT;
	exports.WARNING_UNKNOWN_VERSION = WARNING_UNKNOWN_VERSION;
	exports.WARNING_UNKNOWN_ZIP64_EXTENSIBLE_DATA = WARNING_UNKNOWN_ZIP64_EXTENSIBLE_DATA;
	exports.WARNING_UNSORTED_CENTRAL_DIRECTORY = WARNING_UNSORTED_CENTRAL_DIRECTORY;
	exports.WARNING_WRAPPED_ENTRIES_COUNT = WARNING_WRAPPED_ENTRIES_COUNT;
	exports.Writer = Writer;
	exports.ZipDirectoryEntry = ZipDirectoryEntry;
	exports.ZipEntry = ZipEntry;
	exports.ZipFS = ZipFS;
	exports.ZipFileEntry = ZipFileEntry;
	exports.ZipReader = ZipReader;
	exports.ZipReaderStream = ZipReaderStream;
	exports.ZipWriter = ZipWriter;
	exports.ZipWriterStream = ZipWriterStream;
	exports.configure = configure;
	exports.createBlobTempStream = createBlobTempStream;
	exports.createOPFSTempStream = createOPFSTempStream;
	exports.createSyncAccessHandleTempStream = createSyncAccessHandleTempStream;
	exports.fs = fs;
	exports.getMimeType = getMimeType;
	exports.getRegisteredCodecs = getRegisteredCodecs;
	exports.getSupportedCompressionMethods = getSupportedCompressionMethods;
	exports.isZipFile = isZipFile;
	exports.registerCodec = registerCodec;
	exports.resetConfiguration = resetConfiguration;
	exports.terminateWorkers = terminateWorkers;
	exports.unregisterCodec = unregisterCodec;

}));
