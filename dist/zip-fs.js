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

	const t$1=new Uint8Array(288);t$1.fill(8,0,144),t$1.fill(9,144,256),t$1.fill(7,256,280),t$1.fill(8,280,288),new Uint8Array(30).fill(5);const n$1="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",e$1=t=>t({workerURI:t=>{const e="text/javascript";let r='!function(t){"function"==typeof define&&define.amd?define(t):t()}(function(){"use strict";const{Array:t,Object:n,Number:e,Math:o,Error:r,Uint8Array:c,Uint16Array:s,Uint32Array:a,Int32Array:i,Map:f,DataView:u,Promise:w,TextEncoder:l,crypto:d,postMessage:p,TransformStream:h,ReadableStream:y,WritableStream:m,CompressionStream:S,DecompressionStream:g}=self,v=void 0,b="undefined",k="function",z=new c,C=[[],[],[],[],[],[],[],[]];for(let t=0;t<256;t++){let n=t;for(let t=0;t<8;t++)n=1&n?n>>>1^3988292384:n>>>1;C[0][t]=n}for(let t=0;t<256;t++)for(let n=1;n<8;n++){const e=C[n-1][t];C[n][t]=e>>>8^C[0][255&e]}const[I,M,A,E,R,x,P,D]=C;class F{constructor(t){this.o=t||-1}append(t){let n=0|this.o;const e=0|t.length;let o=0;if(e>=8&&t.buffer){const r=new u(t.buffer,t.byteOffset,e),c=e-8;for(;o<=c;o+=8){const t=n^r.getInt32(o,!0),e=r.getInt32(o+4,!0);n=D[255&t]^P[t>>>8&255]^x[t>>>16&255]^R[t>>>24&255]^E[255&e]^A[e>>>8&255]^M[e>>>16&255]^I[e>>>24&255]}}for(;o<e;o++)n=n>>>8^I[255&(n^t[o])];this.o=n}get(){return~this.o}}class U extends h{constructor(){let t;const n=new F;super({transform(t,e){n.append(t),e.enqueue(t)},flush(){const e=new c(4);new u(e.buffer).setUint32(0,n.get()),t.value=e}}),t=this}}function B(t){if(typeof l==b){t=unescape(encodeURIComponent(t));const n=new c(t.length);for(let e=0;e<n.length;e++)n[e]=t.charCodeAt(e);return n}return(new l).encode(t)}function W(t,n){const e=new c(t.length+n.length);return e.set(t),e.set(n,t.length),e}function O(t){return new u(t.buffer,t.byteOffset,t.byteLength)}const V=64,K=20,T=new c([128]),_=new c(1),j=new i([1732584193,4023233417,2562383102,271733878,3285377520]),H=new c(256),L=new i(256),Z=new i(256),N=new i(256),q=new i(256);let G=!1;function J(t,n){!function(){if(!G){let t=1,n=1;do{t=255&(t^t<<1^(128&t?27:0)),n=255&(n^n<<1),n=255&(n^n<<2),n=255&(n^n<<4),128&n&&(n^=9),H[t]=255&(n^(n<<1|n>>7)^(n<<2|n>>6)^(n<<3|n>>5)^(n<<4|n>>4)^99)}while(1!=t);H[0]=99;for(let t=0;t<256;t++){const n=H[t],e=$(n),o=e<<24|n<<16|n<<8|e^n;L[t]=o,Z[t]=o>>>8|o<<24,N[t]=o>>>16|o<<16,q[t]=o>>>24|o<<8}G=!0}}();const e=new i(60),o=function(t,n){const e=t.length>>2,o=e+6,r=4*(o+1);let c=1;for(let o=0;o<e;o++)n[o]=t[4*o]<<24|t[4*o+1]<<16|t[4*o+2]<<8|t[4*o+3];for(let t=e;t<r;t++){let o=n[t-1];t%e==0?(o=X(o<<8|o>>>24)^c<<24,c=$(c)):e>6&&t%e==4&&(o=X(o)),n[t]=n[t-e]^o}return o}(t,e),r=new i(4),c=Q(n);let s=0,a=0,f=0,w=0;return{process(t,n){n&&c.update(t,0,t.length),function(t){const n=new u(t.buffer,t.byteOffset,t.byteLength),e=t.length;let o=0;for(;o+16<=e;o+=16)l(),n.setInt32(o,n.getInt32(o)^r[0]),n.setInt32(o+4,n.getInt32(o+4)^r[1]),n.setInt32(o+8,n.getInt32(o+8)^r[2]),n.setInt32(o+12,n.getInt32(o+12)^r[3]);if(o<e){l();for(let n=0;o<e;o++,n++)t[o]^=r[n>>2]>>>24-8*(3&n)}}(t),n||c.update(t,0,t.length)},digest:()=>c.digest()};function l(){s=s+1|0,s||(a=a+1|0,a||(f=f+1|0,f||(w=w+1|0)));let t=Y(s)^e[0],n=Y(a)^e[1],c=Y(f)^e[2],i=Y(w)^e[3],u=L[t>>>24]^Z[n>>>16&255]^N[c>>>8&255]^q[255&i]^e[4],l=L[n>>>24]^Z[c>>>16&255]^N[i>>>8&255]^q[255&t]^e[5],d=L[c>>>24]^Z[i>>>16&255]^N[t>>>8&255]^q[255&n]^e[6],p=L[i>>>24]^Z[t>>>16&255]^N[n>>>8&255]^q[255&c]^e[7];t=L[u>>>24]^Z[l>>>16&255]^N[d>>>8&255]^q[255&p]^e[8],n=L[l>>>24]^Z[d>>>16&255]^N[p>>>8&255]^q[255&u]^e[9],c=L[d>>>24]^Z[p>>>16&255]^N[u>>>8&255]^q[255&l]^e[10],i=L[p>>>24]^Z[u>>>16&255]^N[l>>>8&255]^q[255&d]^e[11],u=L[t>>>24]^Z[n>>>16&255]^N[c>>>8&255]^q[255&i]^e[12],l=L[n>>>24]^Z[c>>>16&255]^N[i>>>8&255]^q[255&t]^e[13],d=L[c>>>24]^Z[i>>>16&255]^N[t>>>8&255]^q[255&n]^e[14],p=L[i>>>24]^Z[t>>>16&255]^N[n>>>8&255]^q[255&c]^e[15],t=L[u>>>24]^Z[l>>>16&255]^N[d>>>8&255]^q[255&p]^e[16],n=L[l>>>24]^Z[d>>>16&255]^N[p>>>8&255]^q[255&u]^e[17],c=L[d>>>24]^Z[p>>>16&255]^N[u>>>8&255]^q[255&l]^e[18],i=L[p>>>24]^Z[u>>>16&255]^N[l>>>8&255]^q[255&d]^e[19],u=L[t>>>24]^Z[n>>>16&255]^N[c>>>8&255]^q[255&i]^e[20],l=L[n>>>24]^Z[c>>>16&255]^N[i>>>8&255]^q[255&t]^e[21],d=L[c>>>24]^Z[i>>>16&255]^N[t>>>8&255]^q[255&n]^e[22],p=L[i>>>24]^Z[t>>>16&255]^N[n>>>8&255]^q[255&c]^e[23],t=L[u>>>24]^Z[l>>>16&255]^N[d>>>8&255]^q[255&p]^e[24],n=L[l>>>24]^Z[d>>>16&255]^N[p>>>8&255]^q[255&u]^e[25],c=L[d>>>24]^Z[p>>>16&255]^N[u>>>8&255]^q[255&l]^e[26],i=L[p>>>24]^Z[u>>>16&255]^N[l>>>8&255]^q[255&d]^e[27],u=L[t>>>24]^Z[n>>>16&255]^N[c>>>8&255]^q[255&i]^e[28],l=L[n>>>24]^Z[c>>>16&255]^N[i>>>8&255]^q[255&t]^e[29],d=L[c>>>24]^Z[i>>>16&255]^N[t>>>8&255]^q[255&n]^e[30],p=L[i>>>24]^Z[t>>>16&255]^N[n>>>8&255]^q[255&c]^e[31],t=L[u>>>24]^Z[l>>>16&255]^N[d>>>8&255]^q[255&p]^e[32],n=L[l>>>24]^Z[d>>>16&255]^N[p>>>8&255]^q[255&u]^e[33],c=L[d>>>24]^Z[p>>>16&255]^N[u>>>8&255]^q[255&l]^e[34],i=L[p>>>24]^Z[u>>>16&255]^N[l>>>8&255]^q[255&d]^e[35],u=L[t>>>24]^Z[n>>>16&255]^N[c>>>8&255]^q[255&i]^e[36],l=L[n>>>24]^Z[c>>>16&255]^N[i>>>8&255]^q[255&t]^e[37],d=L[c>>>24]^Z[i>>>16&255]^N[t>>>8&255]^q[255&n]^e[38],p=L[i>>>24]^Z[t>>>16&255]^N[n>>>8&255]^q[255&c]^e[39];let h=40;o>10&&(t=L[u>>>24]^Z[l>>>16&255]^N[d>>>8&255]^q[255&p]^e[40],n=L[l>>>24]^Z[d>>>16&255]^N[p>>>8&255]^q[255&u]^e[41],c=L[d>>>24]^Z[p>>>16&255]^N[u>>>8&255]^q[255&l]^e[42],i=L[p>>>24]^Z[u>>>16&255]^N[l>>>8&255]^q[255&d]^e[43],u=L[t>>>24]^Z[n>>>16&255]^N[c>>>8&255]^q[255&i]^e[44],l=L[n>>>24]^Z[c>>>16&255]^N[i>>>8&255]^q[255&t]^e[45],d=L[c>>>24]^Z[i>>>16&255]^N[t>>>8&255]^q[255&n]^e[46],p=L[i>>>24]^Z[t>>>16&255]^N[n>>>8&255]^q[255&c]^e[47],h=48),o>12&&(t=L[u>>>24]^Z[l>>>16&255]^N[d>>>8&255]^q[255&p]^e[48],n=L[l>>>24]^Z[d>>>16&255]^N[p>>>8&255]^q[255&u]^e[49],c=L[d>>>24]^Z[p>>>16&255]^N[u>>>8&255]^q[255&l]^e[50],i=L[p>>>24]^Z[u>>>16&255]^N[l>>>8&255]^q[255&d]^e[51],u=L[t>>>24]^Z[n>>>16&255]^N[c>>>8&255]^q[255&i]^e[52],l=L[n>>>24]^Z[c>>>16&255]^N[i>>>8&255]^q[255&t]^e[53],d=L[c>>>24]^Z[i>>>16&255]^N[t>>>8&255]^q[255&n]^e[54],p=L[i>>>24]^Z[t>>>16&255]^N[n>>>8&255]^q[255&c]^e[55],h=56),r[0]=(H[u>>>24]<<24|H[l>>>16&255]<<16|H[d>>>8&255]<<8|H[255&p])^e[h],r[1]=(H[l>>>24]<<24|H[d>>>16&255]<<16|H[p>>>8&255]<<8|H[255&u])^e[h+1],r[2]=(H[d>>>24]<<24|H[p>>>16&255]<<16|H[u>>>8&255]<<8|H[255&l])^e[h+2],r[3]=(H[p>>>24]<<24|H[u>>>16&255]<<16|H[l>>>8&255]<<8|H[255&d])^e[h+3]}}function Q(t){const n=function(){const t=new i(j),n=new i(16),e=new c(V),r=new u(e.buffer),s=new c(8);let a=0,f=0;return{update:w,digest:function(){const n=8*f,e=o.floor(n/4294967296),r=n>>>0;for(w(T,0,1);56!=a;)w(_,0,1);s[0]=e>>>24,s[1]=e>>>16,s[2]=e>>>8,s[3]=e,s[4]=r>>>24,s[5]=r>>>16,s[6]=r>>>8,s[7]=r,w(s,0,8);const i=new c(K),l=new u(i.buffer);for(let n=0;n<t.length;n++)l.setInt32(4*n,t[n]);return t.set(j),a=0,f=0,i}};function w(t,n,o){const c=n+o;if(f+=o,a){for(;n<c&&a<V;)e[a++]=t[n++];a==V&&(l(r,0),a=0)}if(n+V<=c){const e=new u(t.buffer,t.byteOffset,t.byteLength);for(;n+V<=c;n+=V)l(e,n)}for(;n<c;)e[a++]=t[n++]}function l(e,o){for(let t=0;t<16;t++)n[t]=e.getInt32(o+4*t);let r,c=t[0],s=t[1],a=t[2],i=t[3],f=t[4];for(let t=0;t<15;t+=5)f=(c<<5|c>>>27)+((a^i)&s^i)+f+1518500249+n[t]|0,s=s<<30|s>>>2,i=(f<<5|f>>>27)+((s^a)&c^a)+i+1518500249+n[t+1]|0,c=c<<30|c>>>2,a=(i<<5|i>>>27)+((c^s)&f^s)+a+1518500249+n[t+2]|0,f=f<<30|f>>>2,s=(a<<5|a>>>27)+((f^c)&i^c)+s+1518500249+n[t+3]|0,i=i<<30|i>>>2,c=(s<<5|s>>>27)+((i^f)&a^f)+c+1518500249+n[t+4]|0,a=a<<30|a>>>2;f=(c<<5|c>>>27)+((a^i)&s^i)+f+1518500249+n[15]|0,s=s<<30|s>>>2,r=n[13]^n[8]^n[2]^n[0],r=r<<1|r>>>31,n[0]=r,i=(f<<5|f>>>27)+((s^a)&c^a)+i+1518500249+r|0,c=c<<30|c>>>2,r=n[14]^n[9]^n[3]^n[1],r=r<<1|r>>>31,n[1]=r,a=(i<<5|i>>>27)+((c^s)&f^s)+a+1518500249+r|0,f=f<<30|f>>>2,r=n[15]^n[10]^n[4]^n[2],r=r<<1|r>>>31,n[2]=r,s=(a<<5|a>>>27)+((f^c)&i^c)+s+1518500249+r|0,i=i<<30|i>>>2,r=n[0]^n[11]^n[5]^n[3],r=r<<1|r>>>31,n[3]=r,c=(s<<5|s>>>27)+((i^f)&a^f)+c+1518500249+r|0,a=a<<30|a>>>2;for(let t=20;t<40;t+=5)r=n[t-3&15]^n[t-8&15]^n[t-14&15]^n[15&t],r=r<<1|r>>>31,n[15&t]=r,f=(c<<5|c>>>27)+(s^a^i)+f+1859775393+r|0,s=s<<30|s>>>2,r=n[t-2&15]^n[t-7&15]^n[t-13&15]^n[t+1&15],r=r<<1|r>>>31,n[t+1&15]=r,i=(f<<5|f>>>27)+(c^s^a)+i+1859775393+r|0,c=c<<30|c>>>2,r=n[t-1&15]^n[t-6&15]^n[t-12&15]^n[t+2&15],r=r<<1|r>>>31,n[t+2&15]=r,a=(i<<5|i>>>27)+(f^c^s)+a+1859775393+r|0,f=f<<30|f>>>2,r=n[15&t]^n[t-5&15]^n[t-11&15]^n[t+3&15],r=r<<1|r>>>31,n[t+3&15]=r,s=(a<<5|a>>>27)+(i^f^c)+s+1859775393+r|0,i=i<<30|i>>>2,r=n[t+1&15]^n[t-4&15]^n[t-10&15]^n[t+4&15],r=r<<1|r>>>31,n[t+4&15]=r,c=(s<<5|s>>>27)+(a^i^f)+c+1859775393+r|0,a=a<<30|a>>>2;for(let t=40;t<60;t+=5)r=n[t-3&15]^n[t-8&15]^n[t-14&15]^n[15&t],r=r<<1|r>>>31,n[15&t]=r,f=(c<<5|c>>>27)+(s&a|(s|a)&i)+f+2400959708+r|0,s=s<<30|s>>>2,r=n[t-2&15]^n[t-7&15]^n[t-13&15]^n[t+1&15],r=r<<1|r>>>31,n[t+1&15]=r,i=(f<<5|f>>>27)+(c&s|(c|s)&a)+i+2400959708+r|0,c=c<<30|c>>>2,r=n[t-1&15]^n[t-6&15]^n[t-12&15]^n[t+2&15],r=r<<1|r>>>31,n[t+2&15]=r,a=(i<<5|i>>>27)+(f&c|(f|c)&s)+a+2400959708+r|0,f=f<<30|f>>>2,r=n[15&t]^n[t-5&15]^n[t-11&15]^n[t+3&15],r=r<<1|r>>>31,n[t+3&15]=r,s=(a<<5|a>>>27)+(i&f|(i|f)&c)+s+2400959708+r|0,i=i<<30|i>>>2,r=n[t+1&15]^n[t-4&15]^n[t-10&15]^n[t+4&15],r=r<<1|r>>>31,n[t+4&15]=r,c=(s<<5|s>>>27)+(a&i|(a|i)&f)+c+2400959708+r|0,a=a<<30|a>>>2;for(let t=60;t<80;t+=5)r=n[t-3&15]^n[t-8&15]^n[t-14&15]^n[15&t],r=r<<1|r>>>31,n[15&t]=r,f=(c<<5|c>>>27)+(s^a^i)+f+3395469782+r|0,s=s<<30|s>>>2,r=n[t-2&15]^n[t-7&15]^n[t-13&15]^n[t+1&15],r=r<<1|r>>>31,n[t+1&15]=r,i=(f<<5|f>>>27)+(c^s^a)+i+3395469782+r|0,c=c<<30|c>>>2,r=n[t-1&15]^n[t-6&15]^n[t-12&15]^n[t+2&15],r=r<<1|r>>>31,n[t+2&15]=r,a=(i<<5|i>>>27)+(f^c^s)+a+3395469782+r|0,f=f<<30|f>>>2,r=n[15&t]^n[t-5&15]^n[t-11&15]^n[t+3&15],r=r<<1|r>>>31,n[t+3&15]=r,s=(a<<5|a>>>27)+(i^f^c)+s+3395469782+r|0,i=i<<30|i>>>2,r=n[t+1&15]^n[t-4&15]^n[t-10&15]^n[t+4&15],r=r<<1|r>>>31,n[t+4&15]=r,c=(s<<5|s>>>27)+(a^i^f)+c+3395469782+r|0,a=a<<30|a>>>2;t[0]=t[0]+c|0,t[1]=t[1]+s|0,t[2]=t[2]+a|0,t[3]=t[3]+i|0,t[4]=t[4]+f|0}}(),e=new c(V),r=new c(V);t.length>V&&(n.update(t,0,t.length),t=n.digest());for(let n=0;n<V;n++){const o=n<t.length?t[n]:0;e[n]=54^o,r[n]=92^o}return n.update(e,0,V),{update(t,e,o){n.update(t,e,o)},digest(){const t=n.digest();n.update(r,0,V),n.update(t,0,K);const o=n.digest();return n.update(e,0,V),o}}}function X(t){return H[t>>>24]<<24|H[t>>>16&255]<<16|H[t>>>8&255]<<8|H[255&t]}function Y(t){return t<<24|(65280&t)<<8|t>>>8&65280|t>>>24}function $(t){return 255&(t<<1^27*(t>>7))}const tt=typeof d!=b&&typeof d.getRandomValues==k,nt="Invalid password",et="zipjs-abort-check-password";function ot(t){if(tt)return d.getRandomValues(t);throw new r("Crypto API not supported")}const rt={name:"PBKDF2"},ct=n.assign({hash:{name:"HMAC"}},rt),st=n.assign({iterations:1e3,hash:{name:"SHA-1"}},rt),at=["deriveBits"],it=[8,12,16],ft=[16,24,32],ut=10,wt=typeof d!=b,lt=wt&&d.subtle;let dt=wt&&typeof lt!=b&&typeof lt.importKey==k&&typeof lt.deriveBits==k,pt=J;class ht extends h{constructor({password:t,rawPassword:n,encryptionStrength:e,checkPasswordOnly:o,checkAuthenticationCode:s=!0}){const a={};super({start(){mt(a,t,n,e)},async transform(t,n){const{password:e,strength:s,l:i,ready:f}=a;if(e?(await async function(t,n,e,o){const c=await kt(t,n,e,Ct(o,0,it[n])),s=Ct(o,it[n]);if(c[0]!=s[0]||c[1]!=s[1])throw vt(t),new r(nt)}(a,s,e,Ct(t,0,it[s]+2)),t=Ct(t,it[s]+2),o?(vt(a),n.error(new r(et))):i()):await f,a.h)return;const u=new c(t.length-ut-(t.length-ut)%16);n.enqueue(gt(a,t,u,0,ut,!0))},async flush(t){const{m:n,S:e,ready:o}=a;if(n){if(await o,a.h)return;const i=Ct(e,e.length-ut),f=new c(Ct(e,0,e.length-ut));n.process(f,!0);const u=n.digest();let w=e.length<ut?1:0;for(let t=0;t<ut;t++)w|=u[t]^i[t];if(w&&s)return void t.error(new r("Invalid authentication code"));t.enqueue(f)}}}),St(this,a)}}class yt extends h{constructor({password:t,rawPassword:n,encryptionStrength:e}){const o={};super({start(){mt(o,t,n,e)},async transform(t,n){const{password:e,strength:r,l:s,ready:a}=o;let i=z;if(e?(i=await bt(o,r,e),s()):await a,o.h)return;const f=new c(i.length+t.length-t.length%16);f.set(i,0),n.enqueue(gt(o,t,f,i.length,0,!1))},async flush(t){let n=z;o.password&&(n=await bt(o,o.strength,o.password),o.l());const{m:e,S:r,ready:s}=o;if(e){if(await s,o.h)return;const a=new c(r);e.process(a,!1);const i=Ct(e.digest(),0,ut);t.enqueue(W(n,W(a,i)))}}}),St(this,o)}}function mt(t,e,o,r){n.assign(t,{ready:new w(n=>t.l=n),password:zt(e,o),strength:r-1,S:z,h:!1})}function St(t,e){const o=t.readable.getReader(),r=new y({async pull(t){try{const{value:n,done:e}=await o.read();e?t.close():t.enqueue(n)}catch(t){throw vt(e),o.cancel(t).catch(()=>{}),t}},cancel:t=>(vt(e),o.cancel(t))});n.defineProperty(t,"readable",{get:()=>r})}function gt(t,n,e,o,r,s){const{m:a,S:i}=t;i.length&&(n=W(i,n));const f=n.length-r,u=f-f%16;if(e=function(t,n){if(n&&n>t.length){const e=t;(t=new c(n)).set(e,0)}return t}(e,o+u),u){const t=Ct(e,o,o+u);t.set(Ct(n,0,u)),a.process(t,s)}return t.S=Ct(n,u),e}function vt(t){const{m:n}=t;t.h=!0,n&&n.dispose&&n.dispose()}async function bt(t,n,e){const o=ot(new c(it[n]));return W(o,await kt(t,n,e,o))}async function kt(t,e,r,s){t.password=null;const a=ft[e],i=await async function(t,e,r){if(dt)try{const o=await lt.importKey("raw",t,ct,!1,at);return new c(await lt.deriveBits(n.assign({salt:e},st),o,8*r))}catch{dt=!1}return function(t,n,e,r){const s=Q(t),a=new c(r),i=new c(n.length+4),f=new u(i.buffer);i.set(n);for(let t=1,e=0;e<r;t++,e+=K){f.setUint32(n.length,t),s.update(i,0,i.length);let c=s.digest();const u=c.slice();for(let t=1;t<1e3;t++){s.update(c,0,K),c=s.digest();for(let t=0;t<K;t++)u[t]^=c[t]}a.set(u.subarray(0,o.min(K,r-e)),e)}return a}(t,e,0,r)}(r,s,2*a+2);return t.m=pt(Ct(i,0,a),Ct(i,a,2*a)),t.h&&vt(t),Ct(i,2*a)}function zt(t,n){return n===v?B(t):n}function Ct(t,n,e){return t.subarray(n,e)}class It extends h{constructor({password:t,rawPassword:n,passwordVerification:e,checkPasswordOnly:o}){super({start(){At(this,t,n,e)},transform(e,s){const a=this;if(a.password||a.rawPassword){const o=e.subarray(0,12);if(a.password=a.rawPassword=null,!Et(a,o)&&(n||!function(t,n,e){return Dt(t,function(t){const n=new c(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n}(e)),Et(t,n)}(a,o,t)))throw new r(nt);e=e.subarray(12)}o?s.error(new r(et)):s.enqueue(xt(a,e))}})}}class Mt extends h{constructor({password:t,rawPassword:n,passwordVerification:e}){super({start(){At(this,t,n,e)},transform(t,n){const e=this;let o,r;if(e.password||e.rawPassword){const n=Rt(e);o=new c(t.length+n.length),o.set(n,0),r=12}else o=new c(t.length),r=0;o.set(Pt(e,t),r),n.enqueue(o)},flush(t){const n=this;(n.password||n.rawPassword)&&t.enqueue(Rt(n))}})}}function At(t,e,o,r){n.assign(t,{password:e,rawPassword:o,passwordVerification:r}),Dt(t,o||B(e))}function Et(t,n){return xt(t,n)[11]==t.passwordVerification}function Rt(t){t.password=t.rawPassword=null;const n=ot(new c(12));return n[11]=t.passwordVerification,Pt(t,n)}function xt(t,n){const e=new c(n.length);for(let o=0;o<n.length;o++)e[o]=Ut(t)^n[o],Ft(t,e[o]);return e}function Pt(t,n){const e=new c(n.length);for(let o=0;o<n.length;o++)e[o]=Ut(t)^n[o],Ft(t,n[o]);return e}function Dt(t,e){const o=[305419896,591751049,878082192];n.assign(t,{v:o,C:new F(o[0]),I:new F(o[2])});for(let n=0;n<e.length;n++)Ft(t,e[n])}function Ft(t,n){let[,e]=t.v;t.C.append([n]);const r=~t.C.get();e=Wt(o.imul(Wt(e+Bt(r)),134775813)+1),t.I.append([e>>>24]);const c=~t.I.get();t.v=[r,e,c]}function Ut(t){const n=2|t.v[2];return Bt(o.imul(n,1^n)>>>8)}function Bt(t){return 255&t}function Wt(t){return 4294967295&t}function Ot(t){return Boolean(t)&&"object"==typeof t}const Vt=new f;function Kt(t){return Vt.get(t)}const Tt="Invalid uncompressed size",_t="Codec out of memory",jt="Invalid CRC32",Ht="deflate-raw",Lt="gzip",Zt=[31,139,8];class Nt extends h{constructor(t,{chunkSize:n,CompressionStreamFallback:e,CompressionStream:o}){super({});const{compressed:r,encrypted:c,useCompressionStream:s,zipCrypto:a,computeCrc32:i,level:f,deflate64:w,format:l,compressionMethod:d,inputSize:p}=t,h=this;let y,m,S,g=super.readable;const v=l&&Kt(l),b=Yt(s,o,e),k=i&&r&&!w&&!v&&(!c||a)&&Boolean(b);if(c&&!a||!i||k||(y=new U,g=tn(g,y)),r)if(v)g=nn(g,Xt(v.CompressionStream,l,{level:f,chunkSize:n,compressionMethod:d,uncompressedSize:p}));else if(k)S=new qt,g=nn(g,new b(Lt,{level:f,chunkSize:n})),g=tn(g,S);else try{g=$t(g,s,{level:f,chunkSize:n},o,e)}catch(t){if(!s&&e)throw an(t);let n;try{n=new o(Lt)}catch{throw an(t)}g=nn(g,n),g=tn(g,new qt)}c&&(a?g=tn(g,new Mt(t)):(m=new yt(t),g=tn(g,m))),Qt(h,g,()=>{c&&!a||!i||(h.crc32=k?S.crc32:new u(y.value.buffer).getUint32(0))})}}class qt extends h{constructor(){let t,n=10,e=new c(0);super({transform(t,r){if(n){const e=o.min(n,t.length);if(n-=e,!(t=t.subarray(e)).length)return}const c=e.length+t.length;if(c<=8)return void(e=W(e,t));const s=c-8,a=o.min(s,e.length);r.enqueue(W(e.subarray(0,a),t.subarray(0,s-a))),e=W(e.subarray(a),t.subarray(s-a))},flush(){const n=O(e);t.crc32=n.getUint32(0,!0),t.uncompressedSize=n.getUint32(4,!0)}}),t=this}}class Gt extends h{constructor(t,{chunkSize:n,DecompressionStreamFallback:e,DecompressionStream:o}){super({});const{zipCrypto:s,encrypted:a,checkCrc32:i,crc32:f,compressed:l,useCompressionStream:d,deflate64:p,format:h,compressionMethod:m,rawBitFlag:S,outputSize:g}=t;let b,k,z,C=super.readable;if(a&&(s?C=tn(C,new It(t)):(k=new ht(t),C=tn(C,k))),l){const t=new Set,s=h&&Kt(h);let a;if(s)C=nn(C,Xt(s.DecompressionStream,h,{chunkSize:n,compressionMethod:m,rawBitFlag:S,uncompressedSize:g}),t);else{const r=Yt(d,o,e);if(i&&!p&&f!==v&&g!==v&&r)try{a=new r(Lt,{chunkSize:n})}catch{a=v}if(!a)try{C=$t(C,d,{chunkSize:n,deflate64:p},o,e,t,65536)}catch(t){if(p||g===v||!d&&e)throw an(t);try{a=new o(Lt)}catch{throw an(t)}}}a?(z=!0,C=function(t,n,e,o,s){const a=n.writable.getWriter(),i=n.readable.getReader(),f=o===v?new F:v;let u,l,d=0,p=!1,h=!1;const m=new y({start(t){l=t},pull(){b()},cancel:t=>(h=!0,b(),i.cancel(t))});return async function(){const n=t.getReader();try{const t=new c(10);for(t.set(Zt),await a.write(t);;){await g(),await a.ready;const{value:t,done:e}=await cn(n,s);if(e)break;for(const n of en(t,65536))await g(),await a.write(n),await a.write(new c(0))}const r=new c(8),i=O(r);i.setUint32(0,f?f.get():o,!0),i.setUint32(4,e,!0),p=!0,await a.write(r),await a.close()}catch(t){await on(a,t),await rn(n,t)}}(),async function(){try{for(;;){const{value:t,done:n}=await S();if(n)break;if(d+=t.length,d>e)throw new r(Tt);f&&f.append(t),l.enqueue(t)}h||(h=!0,l.close())}catch(t){!function(t){h||(h=!0,l.error(t),b())}(t),await rn(i,t)}}(),m;function S(){return i.read().catch(t=>{if(p){if(!f)throw un(t,jt);if(d!=e)throw un(t,Tt);return{done:!0}}throw sn(t,s)})}function g(){if(!h&&l.desiredSize<=0)return new w(t=>u=t)}function b(){if(u){const t=u;u=v,t()}}}(C,a,g,f,t)):C=function(t,n){const e=t.getReader();return new y({async pull(t){try{const{value:n,done:o}=await e.read();o?t.close():t.enqueue(n)}catch(t){throw await rn(e,t),sn(t,n)}},cancel:t=>e.cancel(t)})}(C,t)}i&&!z&&(b=new U,C=tn(C,b)),Qt(this,C,()=>{if(b){const t=new u(b.value.buffer).getUint32(0,!1);if(f!=t)throw new r(jt)}})}}const Jt=new f;function Qt(t,e,o){e=tn(e,new h({flush:o})),n.defineProperty(t,"readable",{get:()=>e})}function Xt(t,n,e){if(!t)throw new r("Compression method not supported");return new t(n,e)}function Yt(t,n,e){return t&&n?n:e&&e.requiresModule?e:void 0}function $t(t,n,e,o,r,c,s){const a=n&&o?o:r||o,i=e.deflate64?"deflate64-raw":Ht;let f;try{f=new a(i,e)}catch(t){if(!n||!r||a==r)throw t;f=new r(i,e)}return nn(t,f,c,s)}function tn(t,n){return function(t){if(t instanceof y)return t;const n=t.getReader();return new y({async pull(t){try{const{value:e,done:o}=await n.read();o?t.close():t.enqueue(e)}catch(t){throw n.cancel(t).catch(()=>{}),t}},cancel:t=>n.cancel(t)})}(t).pipeThrough(n)}function nn(t,n,e,o){const r=n.writable.getWriter(),c=t.getReader();return async function(){try{for(;;){await r.ready;const t=await cn(c,e);if(t.done){await r.close();break}for(const n of en(t.value,o))await r.write(n)}}catch(t){await on(r,t),await rn(c,t)}}(),n.readable}function en(t,n){if(!n||t.length<=n)return[t];const e=[];for(let o=0;o<t.length;o+=n)e.push(t.subarray(o,o+n));return e}async function on(t,n){try{await t.abort(n)}catch{}}async function rn(t,n){try{await t.cancel(n)}catch{}}function cn(t,n){const e=t.read();return n?e.catch(t=>{throw n.add(t),t}):e}function sn(t,n){return n.has(t)?t:un(t,fn(t)?_t:"Invalid compressed data")}function an(t){return fn(t)?un(t,_t):t}function fn(t){return Ot(t)&&"Z_MEM_ERROR"==t.code}function un(t,n){const e=new r(n);return e.cause=t,e}const wn="data",ln="deflate";class dn extends h{constructor(t,e){super({});const o=this,{codecType:c}=t;let s;c.startsWith(ln)?s=Nt:c.startsWith("inflate")&&(s=Gt),o.outputSize=0;let a=0;const i=new s(t,e),f=super.readable,u=new h({transform(t,n){t&&t.length&&(a+=t.length,n.enqueue(t))},flush(){n.assign(o,{inputSize:a})}}),w=new h({transform(n,e){if(n&&n.length&&(e.enqueue(n),o.outputSize+=n.length,t.outputSize!==v&&o.outputSize>t.outputSize))throw new r(Tt)},flush(){const{crc32:t}=i;n.assign(o,{crc32:t,inputSize:a})}});n.defineProperty(o,"readable",{get:()=>f.pipeThrough(u).pipeThrough(i).pipeThrough(w)})}}class pn extends h{constructor(t){const o=[];let r=0,s=0;function a(){const n=new c(t);let e=0;for(;e<t;){const r=o[0],c=t-e;r.length<=c?(n.set(r,e),e+=r.length,o.shift()):(n.set(r.subarray(0,c),e),o[0]=r.subarray(c),e+=c)}return r-=t,n}(!e.isFinite(t)||t<1)&&(t=262144),super({transform(n,e){for(o.push(n),r+=n.length;r>t;)s+=t,e.enqueue(a())},flush(t){r&&(s+=r,t.enqueue(function(t,n){const e=new c(n);let o=0;for(const n of t)e.set(n,o),o+=n.length;return e}(o,r)))}}),n.defineProperty(this,"outputSize",{get:()=>s})}}let hn=2;try{typeof navigator!=b&&navigator.hardwareConcurrency&&(hn=navigator.hardwareConcurrency)}catch{}const yn=new f,mn=new f,Sn=function(){try{return structuredClone(new r)instanceof r}catch{return!1}}();let gn=0;async function vn(t){let n,c,s;try{const{options:a,config:i}=t;if(a.format)try{await async function(t,n){!Vt.has(t)&&n&&function(t,n){const{CompressionStream:e,DecompressionStream:o}=n;if(typeof e!=k&&typeof o!=k)throw new r("Invalid codec module");Vt.set(t,{CompressionStream:e,DecompressionStream:o})}(t,await(import(n)))}(a.format,a.codecURI)}catch(t){if(Ot(t))try{t.codecImportFailed=!0}catch{}throw t}if(i.CompressionStream=self.CompressionStream,i.DecompressionStream=self.DecompressionStream,a.compressed&&!a.format)if(a.useCompressionStream){if(!function(t,n){if(!t)return!1;let e=Jt.get(t);e||(e=new f,Jt.set(t,e));let o=e.get(n);if(o===v){try{new t(n),o=!0}catch{o=!1}e.set(n,o)}return o}(a.codecType.startsWith(ln)?i.CompressionStream:i.DecompressionStream,Ht))try{await self.initModule(t.config)}catch{}}else try{await self.initModule(t.config)}catch{a.useCompressionStream=!0}if(a.encrypted&&!a.zipCrypto)try{await self.initModule(t.config)}catch{}!i.CompressionStreamFallback&&i.CompressionStreamZlib&&(i.CompressionStreamFallback=i.CompressionStreamZlib),!i.DecompressionStreamFallback&&i.DecompressionStreamZlib&&(i.DecompressionStreamFallback=i.DecompressionStreamZlib);const u={highWaterMark:1},l=new y({async pull(t){const n=new w(t=>yn.set(gn,t));bn({type:"pull",messageId:gn}),gn=(gn+1)%e.MAX_SAFE_INTEGER;const{value:o,done:r}=await n;t.enqueue(o),r&&t.close()}},u);s=new m({async write(t){let n;const o=new w(t=>n=t);mn.set(gn,n),bn({type:wn,value:t,messageId:gn}),gn=(gn+1)%e.MAX_SAFE_INTEGER,await o}},u),n=new dn(a,i),c=new pn(function(t){return r="string"==typeof(n=r=t.chunkSize)&&n.trim()?e(n):n,e.isInteger(r)&&r>=1?o.max(r,64):262144;var n,r}(i)),await l.pipeThrough(n).pipeThrough(c).pipeTo(s,{preventClose:!0,preventAbort:!0}),await s.getWriter().close();const{crc32:d,inputSize:p,outputSize:h}=n;bn({type:"close",result:{crc32:d,inputSize:p,outputSize:h}})}catch(t){const n=c?c.outputSize:0;if(Ot(t))try{t.outputSize=n}catch{}if(s&&!s.locked)try{await s.getWriter().close()}catch{}kn(t,n)}}function bn(t){const{value:n}=t;if(n)if(n.length)try{t.value=(e=n,e.byteOffset||e.byteLength!=e.buffer.byteLength?new c(e):e).buffer,p(t,[t.value])}catch{p(t)}else p(t);else p(t);var e}function kn(t,n){const{message:e,stack:o,code:c,name:s,outputSize:a,cause:i,codecImportFailed:f}=function(t=new r("Unknown error")){return Ot(t)?t:new r(String(t))}(t),u={message:e,stack:o,code:c,name:s,outputSize:a===v?n:a};if(Ot(i)&&(u.cause={name:i.name,message:i.message,code:i.code}),f&&(u.codecImportFailed=!0),Sn)try{return void p({error:u,errorValue:{value:t}})}catch{}p({error:u})}addEventListener("message",({data:t})=>{const{type:n,messageId:e,value:o,done:r}=t;try{if("start"==n&&vn(t),n==wn){const t=yn.get(e);yn.delete(e),t({value:o||new c,done:r})}if("ack"==n){const t=mn.get(e);mn.delete(e),t()}}catch(t){kn(t)}}),p({type:"ready"});const zn="deflate",Cn="deflate-raw",In="deflate64-raw",Mn="gzip",An=[zn,Cn,Mn],En=[zn,Cn,Mn,In];let Rn,xn,Pn,Dn,Fn;function Un(t,n){return-4===n&&(t.code="Z_MEM_ERROR"),t}function Bn(t,n,e={}){if(!(t?An:En).includes(n))throw new TypeError("Unsupported format: "+n);if(!Rn){const t=new r("WASM module not loaded");throw t.cause=Fn,t}const s="number"==typeof e.level?e.level:-1,a="number"==typeof e.outBuffer?e.outBuffer:65536,i="number"==typeof e.inBufferSize?e.inBufferSize:65536,f={M:0,in:0,inBufferSize:0,A:0,R:!1};let u,l,d,p,h=!1;return function(){try{let e;if(f.M=xn(a),f.in=xn(i),f.inBufferSize=i,!f.M||!f.in)throw Un(new r("allocation failed"),-4);if(t?(f.P=Rn.deflate_process,f.D=Rn.deflate_last_consumed,f.F=Rn.deflate_end,f.A=Rn.deflate_new(),e=n===Mn?Rn.deflate_init_gzip(f.A,s):n===Cn?Rn.deflate_init_raw(f.A,s):Rn.deflate_init(f.A,s)):n===In?(f.P=Rn.inflate9_process,f.D=Rn.inflate9_last_consumed,f.F=Rn.inflate9_end,f.A=Rn.inflate9_new(),e=Rn.inflate9_init_raw(f.A)):(f.P=Rn.inflate_process,f.D=Rn.inflate_last_consumed,f.F=Rn.inflate_end,f.A=Rn.inflate_new(),e=n===Cn?Rn.inflate_init_raw(f.A):n===Mn?Rn.inflate_init_gzip(f.A):Rn.inflate_init(f.A)),0!==e)throw Un(new r("init failed:"+e),e)}catch(t){throw b(f),t}}(),{readable:new y({start(t){u=t},pull(){v()},cancel(t){b(f),l.error(t),g(t)}},{highWaterMark:1048576,size:t=>t.length}),writable:new m({start(t){l=t;const{signal:n}=t;n&&n.addEventListener("abort",()=>g(n.reason))},async write(t){try{await async function(t){const n=new c(Dn.buffer),e=f.P,s=f.D,i=f.M;let w=0;for(;w<t.length;){if(await S(),h)throw p;if(f.R)throw new r("trailing data after the end of the stream");const c=o.min(t.length-w,32768);if((!f.in||f.inBufferSize<c)&&(f.in&&Pn&&(Pn(f.in),f.in=0),f.in=xn(c),f.inBufferSize=c,!f.in))throw Un(new r("allocation failed"),-4);n.set(t.subarray(w,w+c),f.in);const l=e(f.A,f.in,c,i,a,0),d=l>>24&255,y=128&d?d-256:d;if(y<0)throw Un(new r("process error:"+y),y);const m=16777215&l;m&&u.enqueue(n.slice(i,i+m));const g=s(f.A);if(1===d)f.R=!0;else if(0===g&&0===m)break;w+=g}}(t)}catch(t){throw b(f),u.error(t),t}},async close(){if(h)return;try{await async function(){const t=new c(Dn.buffer),n=f.P,e=f.M;for(;;){if(await S(),h)throw p;const o=n(f.A,0,0,e,a,4),c=o>>24&255,s=128&c?c-256:c;if(s<0)throw Un(new r("process error:"+s),s);const i=16777215&o;if(i&&u.enqueue(t.slice(e,e+i)),1===c||0===i)break}}()}catch(t){throw b(f),u.error(t),t}const t=b(f);if(0!==t){const n=Un(new r("end error:"+t),t);throw u.error(n),n}u.close()},abort(t){b(f),u.error(t)}},{highWaterMark:1})};async function S(){for(;u.desiredSize<=0&&!h;)await new w(t=>d=t)}function g(t){h=!0,p=t,v()}function v(){if(d){const t=d;d=null,t()}}function b(t){let n=0;return t.A&&t.F&&(n=t.F(t.A)),t.A=0,t.in&&Pn&&Pn(t.in),t.in=0,t.M&&Pn&&Pn(t.M),t.M=0,n}}class Wn{constructor(t=zn,n){return Bn(!0,t,n)}}class On{constructor(t=zn,n){return Bn(!1,t,n)}}Wn.requiresModule=!0,On.requiresModule=!0,Wn.supportedFormats=An,On.supportedFormats=En;const Vn=65536;let Kn,Tn;function _n(t){return new c(t.memory.buffer)}let jn=!1;!function(t={}){const{init:n,U:e}=t,o=t.CompressionStreamFallback||t.CompressionStreamZlib,r=t.DecompressionStreamFallback||t.DecompressionStreamZlib;e&&(pt=e||J),self.initModule=async t=>{n&&await n(t),o&&(t.CompressionStreamFallback=o),r&&(t.DecompressionStreamFallback=r)}}({CompressionStreamFallback:Wn,DecompressionStreamFallback:On,U:function(t,n){const e=Kn;let o=e?function(t,n,e){Tn||(Tn=t.malloc(Vn));const o=Tn?t.aes_hmac_new():0;if(o){const r=_n(t);if(r.set(n,Tn),r.set(e,Tn+n.length),t.aes_hmac_init(o,Tn,n.length,Tn+n.length,e.length))return t.aes_hmac_end(o,0),0}return o}(e,t,n):0;if(!o)return J(t,n);const r=Tn;return{process(t,n){for(let c=0;c<t.length;c+=Vn){const s=t.subarray(c,c+Vn),a=_n(e);a.set(s,r),e.aes_hmac_process(o,r,s.length,n?1:0),s.set(a.subarray(r,r+s.length))}},digest:()=>(e.aes_hmac_end(o,r),o=0,_n(e).slice(r,r+20)),dispose(){o&&(e.aes_hmac_end(o,0),o=0)}}},init:t=>async function(t,{baseURI:n}){if(!jn)try{await async function(t,n){let e,o;try{try{o=new URL(t,n)}catch{}const r=await fetch(o);e=await r.arrayBuffer()}catch(n){if(!t.startsWith("data:application/wasm;base64,"))throw n;e=function(t){const n=t.split(",")[1],e=atob(n),o=e.length,r=new c(o);for(let t=0;t<o;++t)r[t]=e.charCodeAt(t);return r.buffer}(t)}const s=await WebAssembly.instantiate(e);var a;(function(t){if(Rn=t,({malloc:xn,free:Pn,memory:Dn}=Rn),"function"!=typeof xn||"function"!=typeof Pn||!Dn)throw Rn=xn=Pn=Dn=null,new r("Invalid WASM module")})(s.instance.exports),typeof(a=s.instance.exports).aes_hmac_new==k&&(Kn=a,Tn=0)}(t,n),jn=!0}catch(t){throw function(t){Fn=t}(t),t}}(t.wasmURI,t)})});\n';if("string"==typeof r&&(r=(new TextEncoder).encode(r)),t){const t=new Blob([r],{type:e});return URL.createObjectURL(t)}return "data:"+e+";base64,"+function(t){let e="";const r=t.length;let o=0;for(;o+2<r;o+=3){const r=t[o]<<16|t[o+1]<<8|t[o+2];e+=n$1[r>>18&63]+n$1[r>>12&63]+n$1[r>>6&63]+n$1[63&r];}const s=r-o;if(1===s){const r=t[o]<<16;e+=n$1[r>>18&63]+n$1[r>>12&63]+"==";}else if(2===s){const r=t[o]<<16|t[o+1]<<8;e+=n$1[r>>18&63]+n$1[r>>12&63]+n$1[r>>6&63]+"=";}return e}(r)}});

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

	function createEngine$2(key, authenticationKey) {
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
	let createEngine$1 = createEngine$2;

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

	function setAESEngine(createEngineFunction) {
		createEngine$1 = createEngineFunction || createEngine$2;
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
		aesCrypto.engine = createEngine$1(subarray(compositeKey, 0, keyLength), subarray(compositeKey, keyLength, keyLength * 2));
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
	const Z_MEM_ERROR_CODE$1 = "Z_MEM_ERROR";
	const FORMAT_DEFLATE_RAW$1 = "deflate-raw";
	const FORMAT_DEFLATE64_RAW$1 = "deflate64-raw";
	const FORMAT_GZIP$1 = "gzip";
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
					readable = pipeThroughBackpressured(readable, new GzipCompressionStream(FORMAT_GZIP$1, { level, chunkSize }));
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
							gzipStream = new CompressionStream(FORMAT_GZIP$1);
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
							gzipStream = new GzipDecompressionStream(FORMAT_GZIP$1, { chunkSize });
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
								gzipStream = new DecompressionStream(FORMAT_GZIP$1);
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
		return supportsFormat(StreamClass, FORMAT_DEFLATE_RAW$1);
	}

	function supportsGzip(StreamClass) {
		return supportsFormat(StreamClass, FORMAT_GZIP$1);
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
		const format = options.deflate64 ? FORMAT_DEFLATE64_RAW$1 : FORMAT_DEFLATE_RAW$1;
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
		return isErrorObject(error) && error.code == Z_MEM_ERROR_CODE$1;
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
	let initModule$1 = () => { };

	function configureWorker({ initModule: initModuleFunction }) {
		initModule$1 = initModuleFunction;
	}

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
		if (initModule$1) {
			try {
				await initModule$1(config);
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
			compression: formatSupported(CompressionStreamFallback, FORMAT_DEFLATE_RAW$1) ||
				formatSupported(CompressionStream, FORMAT_DEFLATE_RAW$1) || formatSupported(CompressionStream, FORMAT_GZIP$1),
			decompression: formatSupported(DecompressionStreamFallback, FORMAT_DEFLATE_RAW$1) ||
				formatSupported(DecompressionStream, FORMAT_DEFLATE_RAW$1) || formatSupported(DecompressionStream, FORMAT_GZIP$1),
			registered: false
		}, {
			compressionMethod: COMPRESSION_METHOD_DEFLATE_64,
			compression: false,
			decompression: formatSupported(DecompressionStreamFallback, FORMAT_DEFLATE64_RAW$1) ||
				formatSupported(DecompressionStream, FORMAT_DEFLATE64_RAW$1),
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

	const VERSION = "2.40.0";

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
		setDefaultConfiguration({ baseURI: (typeof document === 'undefined' && typeof location === 'undefined' ? require('u' + 'rl').pathToFileURL(__filename).href : typeof document === 'undefined' ? location.href : (_documentCurrentScript && _documentCurrentScript.tagName.toUpperCase() === 'SCRIPT' && _documentCurrentScript.src || new URL('zip-fs.js', document.baseURI).href)) });
	} catch {
		// ignored
	}

	const e=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],n=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],t=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],l=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],o=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],f=new Uint8Array(288);f.fill(8,0,144),f.fill(9,144,256),f.fill(7,256,280),f.fill(8,280,288);const b=new Uint8Array(30).fill(5);function i(e){const n=new Uint16Array(16);for(const t of e)n[t]++;n[0]=0;const t=new Uint16Array(17);for(let e=1;e<=15;e++)t[e+1]=t[e]+n[e];const l=new Uint16Array(e.length);for(let n=0;n<e.length;n++)e[n]&&(l[t[e[n]]++]=n);return {lengthCounts:n,symbols:l}}const y="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";function r(r){let a;r({wasmURI:()=>(a||(a="data:application/wasm;base64,"+function(e){let n="";const t=e.length;let l=0;for(;l+2<t;l+=3){const t=e[l]<<16|e[l+1]<<8|e[l+2];n+=y[t>>18&63]+y[t>>12&63]+y[t>>6&63]+y[63&t];}const o=t-l;if(1===o){const t=e[l]<<16;n+=y[t>>18&63]+y[t>>12&63]+"==";}else if(2===o){const t=e[l]<<16|e[l+1]<<8;n+=y[t>>18&63]+y[t>>12&63]+y[t>>6&63]+"=";}return n}(function(y){let r=0,a=0,G=0,w=new Uint8Array(1024),z=0,q=0;for(;!q;){q=Y(1);const e=Y(2);if(0==e)u();else if(1==e)E(i(f),i(b));else {if(2!=e)throw new Error("invalid deflate block type");E(...C());}}return w.subarray(0,z);function D(){if(r>=y.length)throw new Error("unexpected end of deflate data");return y[r++]}function Y(e){for(;G<e;)a|=D()<<G,G+=8;const n=a&(1<<e)-1;return a>>>=e,G-=e,n}function u(){a=0,G=0;const e=D()|D()<<8;r+=2,I(z+e);for(let n=0;n<e;n++)w[z++]=D();}function E(o,f){let b=H(o);for(;256!=b;){if(b<256)I(z+1),w[z++]=b;else {const o=b-257,i=e[o]+Y(n[o]),y=H(f),r=t[y]+Y(l[y]);I(z+i);const a=z-r;for(let e=0;e<i;e++)w[z++]=w[a+e];}b=H(o);}}function C(){const e=Y(5)+257,n=Y(5)+1,t=Y(4)+4,l=new Uint8Array(19);for(let e=0;e<t;e++)l[o[e]]=Y(3);const f=i(l),b=new Uint8Array(e+n);let y=0;for(;y<b.length;){const e=H(f);if(e<16)b[y++]=e;else if(16==e){const e=b[y-1];let n=Y(2)+3;for(;n--;)b[y++]=e;}else y+=17==e?Y(3)+3:Y(7)+11;}return [i(b.subarray(0,e)),i(b.subarray(e))]}function H(e){const{lengthCounts:n,symbols:t}=e;let l=0,o=0,f=0;for(let e=1;e<=15;e++){l|=Y(1);const b=n[e];if(l-o<b)return t[f+(l-o)];f+=b,o=o+b<<1,l<<=1;}throw new Error("invalid huffman code")}function I(e){if(w.length<e){let n=2*w.length;for(;n<e;)n*=2;const t=new Uint8Array(n);t.set(w.subarray(0,z)),w=t;}}}(function(e){const n=(e=String(e).replace(/[^A-Za-z0-9+/=]/g,"")).length,t=[];for(let l=0;l<n;l+=4){const n=y.indexOf(e[l])<<18|y.indexOf(e[l+1])<<12|(63&y.indexOf(e[l+2]))<<6|63&y.indexOf(e[l+3]);t.push(n>>16&255),"="!==e[l+2]&&t.push(n>>8&255),"="!==e[l+3]&&t.push(255&n);}return new Uint8Array(t)}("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")))),a)});}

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

	/* global ReadableStream, WritableStream */

	const FORMAT_DEFLATE = "deflate";
	const FORMAT_DEFLATE_RAW = "deflate-raw";
	const FORMAT_DEFLATE64_RAW = "deflate64-raw";
	const FORMAT_GZIP = "gzip";
	const Z_MEM_ERROR = -4;
	const Z_MEM_ERROR_CODE = "Z_MEM_ERROR";
	const COMPRESSION_FORMATS = [FORMAT_DEFLATE, FORMAT_DEFLATE_RAW, FORMAT_GZIP];
	const DECOMPRESSION_FORMATS = [FORMAT_DEFLATE, FORMAT_DEFLATE_RAW, FORMAT_GZIP, FORMAT_DEFLATE64_RAW];
	const OUTPUT_HIGH_WATER_MARK = 1024 * 1024;

	let wasm$1, malloc, free, memory, initError;

	function setWasmExports$1(wasmAPI) {
		wasm$1 = wasmAPI;
		({ malloc, free, memory } = wasm$1);
		if (typeof malloc !== "function" || typeof free !== "function" || !memory) {
			wasm$1 = malloc = free = memory = null;
			throw new Error("Invalid WASM module");
		}
	}

	function setInitError(error) {
		initError = error;
	}

	function resetWasmExports$1() {
		wasm$1 = malloc = free = memory = initError = null;
	}

	function setZlibCode(error, result) {
		if (result === Z_MEM_ERROR) {
			error.code = Z_MEM_ERROR_CODE;
		}
		return error;
	}

	function _make(isCompress, type, options = {}) {
		if (!(isCompress ? COMPRESSION_FORMATS : DECOMPRESSION_FORMATS).includes(type)) {
			throw new TypeError("Unsupported format: " + type);
		}
		if (!wasm$1) {
			const error = new Error("WASM module not loaded");
			error.cause = initError;
			throw error;
		}
		const level = (typeof options.level === "number") ? options.level : -1;
		const outBufferSize = (typeof options.outBuffer === "number") ? options.outBuffer : 64 * 1024;
		const inBufferSize = (typeof options.inBufferSize === "number") ? options.inBufferSize : 64 * 1024;
		const state = { out: 0, in: 0, inBufferSize: 0, streamHandle: 0, streamEnded: false };
		let readableController, writableController, resolveWrite, cancelReason;
		let cancelled = false;
		initStream();
		const readable = new ReadableStream({
			start(controller) {
				readableController = controller;
			},
			pull() {
				resumeWrite();
			},
			cancel(reason) {
				disposeStream(state);
				writableController.error(reason);
				cancelWrite(reason);
			}
		}, { highWaterMark: OUTPUT_HIGH_WATER_MARK, size: chunk => chunk.length });
		const writable = new WritableStream({
			start(controller) {
				writableController = controller;
				const { signal } = controller;
				if (signal) {
					signal.addEventListener("abort", () => cancelWrite(signal.reason));
				}
			},
			async write(chunk) {
				try {
					await processChunk(chunk);
				} catch (error) {
					disposeStream(state);
					readableController.error(error);
					throw error;
				}
			},
			async close() {
				if (cancelled) {
					return;
				}
				try {
					await flushStream();
				} catch (error) {
					disposeStream(state);
					readableController.error(error);
					throw error;
				}
				const result = disposeStream(state);
				if (result !== 0) {
					const error = setZlibCode(new Error("end error:" + result), result);
					readableController.error(error);
					throw error;
				}
				readableController.close();
			},
			abort(reason) {
				disposeStream(state);
				readableController.error(reason);
			}
		}, { highWaterMark: 1 });
		return { readable, writable };

		function initStream() {
			try {
				let result;
				state.out = malloc(outBufferSize);
				state.in = malloc(inBufferSize);
				state.inBufferSize = inBufferSize;
				if (!state.out || !state.in) {
					throw setZlibCode(new Error("allocation failed"), Z_MEM_ERROR);
				}
				if (isCompress) {
					state._process = wasm$1.deflate_process;
					state._last_consumed = wasm$1.deflate_last_consumed;
					state._end = wasm$1.deflate_end;
					state.streamHandle = wasm$1.deflate_new();
					if (type === FORMAT_GZIP) {
						result = wasm$1.deflate_init_gzip(state.streamHandle, level);
					} else if (type === FORMAT_DEFLATE_RAW) {
						result = wasm$1.deflate_init_raw(state.streamHandle, level);
					} else {
						result = wasm$1.deflate_init(state.streamHandle, level);
					}
				} else {
					if (type === FORMAT_DEFLATE64_RAW) {
						state._process = wasm$1.inflate9_process;
						state._last_consumed = wasm$1.inflate9_last_consumed;
						state._end = wasm$1.inflate9_end;
						state.streamHandle = wasm$1.inflate9_new();
						result = wasm$1.inflate9_init_raw(state.streamHandle);
					} else {
						state._process = wasm$1.inflate_process;
						state._last_consumed = wasm$1.inflate_last_consumed;
						state._end = wasm$1.inflate_end;
						state.streamHandle = wasm$1.inflate_new();
						if (type === FORMAT_DEFLATE_RAW) {
							result = wasm$1.inflate_init_raw(state.streamHandle);
						} else if (type === FORMAT_GZIP) {
							result = wasm$1.inflate_init_gzip(state.streamHandle);
						} else {
							result = wasm$1.inflate_init(state.streamHandle);
						}
					}
				}
				if (result !== 0) {
					throw setZlibCode(new Error("init failed:" + result), result);
				}
			} catch (error) {
				disposeStream(state);
				throw error;
			}
		}

		async function processChunk(chunk) {
			const heap = new Uint8Array(memory.buffer);
			const process = state._process;
			const last_consumed = state._last_consumed;
			const out = state.out;
			let offset = 0;
			while (offset < chunk.length) {
				await waitForDemand();
				if (cancelled) {
					throw cancelReason;
				}
				if (state.streamEnded) {
					throw new Error("trailing data after the end of the stream");
				}
				const toRead = Math.min(chunk.length - offset, 32 * 1024);
				if (!state.in || state.inBufferSize < toRead) {
					if (state.in && free) {
						free(state.in);
						state.in = 0;
					}
					state.in = malloc(toRead);
					state.inBufferSize = toRead;
					if (!state.in) {
						throw setZlibCode(new Error("allocation failed"), Z_MEM_ERROR);
					}
				}
				heap.set(chunk.subarray(offset, offset + toRead), state.in);
				const result = process(state.streamHandle, state.in, toRead, out, outBufferSize, 0);
				// checked before the byte count is used, so a status code can never be read as one
				const code = (result >> 24) & 0xff;
				const signedCode = (code & 0x80) ? code - 256 : code;
				if (signedCode < 0) {
					throw setZlibCode(new Error("process error:" + signedCode), signedCode);
				}
				const prod = result & 0x00ffffff;
				if (prod) {
					readableController.enqueue(heap.slice(out, out + prod));
				}
				const consumed = last_consumed(state.streamHandle);
				if (code === 1) {
					state.streamEnded = true;
				} else if (consumed === 0 && prod === 0) {
					break;
				}
				offset += consumed;
			}
		}

		async function flushStream() {
			const heap = new Uint8Array(memory.buffer);
			const process = state._process;
			const out = state.out;
			while (true) {
				await waitForDemand();
				if (cancelled) {
					throw cancelReason;
				}
				const result = process(state.streamHandle, 0, 0, out, outBufferSize, 4);
				const code = (result >> 24) & 0xff;
				const signedCode = (code & 0x80) ? code - 256 : code;
				if (signedCode < 0) {
					throw setZlibCode(new Error("process error:" + signedCode), signedCode);
				}
				const produced = result & 0x00ffffff;
				if (produced) {
					readableController.enqueue(heap.slice(out, out + produced));
				}
				if (code === 1 || produced === 0) {
					break;
				}
			}
		}

		async function waitForDemand() {
			while (readableController.desiredSize <= 0 && !cancelled) {
				await new Promise(resolve => resolveWrite = resolve);
			}
		}

		function cancelWrite(reason) {
			cancelled = true;
			cancelReason = reason;
			resumeWrite();
		}

		function resumeWrite() {
			if (resolveWrite) {
				const resolve = resolveWrite;
				resolveWrite = null;
				resolve();
			}
		}

		function disposeStream(state) {
			let endResult = 0;
			if (state.streamHandle && state._end) {
				endResult = state._end(state.streamHandle);
			}
			state.streamHandle = 0;
			if (state.in && free) {
				free(state.in);
			}
			state.in = 0;
			if (state.out && free) {
				free(state.out);
			}
			state.out = 0;
			return endResult;
		}
	}

	class CompressionStreamZlib {
		constructor(type = FORMAT_DEFLATE, options) {
			return _make(true, type, options);
		}
	}
	class DecompressionStreamZlib {
		constructor(type = FORMAT_DEFLATE, options) {
			return _make(false, type, options);
		}
	}
	// These codecs are backed by the WASM module; they are unusable until setWasmExports() has run.
	// The worker uses this flag to know it must fall back to the native CompressionStream when the
	// module fails to load, rather than discarding a self-contained codec supplied through config.
	CompressionStreamZlib.requiresModule = true;
	DecompressionStreamZlib.requiresModule = true;
	// Constructing these classes before the module is loaded throws, so capability probes cannot rely
	// on trying the constructor; the formats are declared instead, the lists _make() checks a format
	// against before anything else.
	CompressionStreamZlib.supportedFormats = COMPRESSION_FORMATS;
	DecompressionStreamZlib.supportedFormats = DECOMPRESSION_FORMATS;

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


	const BUFFER_LENGTH = 64 * 1024;
	const DIGEST_LENGTH = 20;

	let wasm, buffer;

	function setWasmExports(wasmAPI) {
		// deno-lint-ignore valid-typeof
		if (typeof wasmAPI.aes_hmac_new == FUNCTION_TYPE) {
			wasm = wasmAPI;
			buffer = 0;
		}
	}

	function resetWasmExports() {
		wasm = null;
		buffer = 0;
	}

	function createEngine(key, authenticationKey) {
		const exports = wasm;
		let context = exports ? createContext(exports, key, authenticationKey) : 0;
		if (!context) {
			return createEngine$2(key, authenticationKey);
		}
		const scratch = buffer;
		return {
			process(data, decrypt) {
				for (let offset = 0; offset < data.length; offset += BUFFER_LENGTH) {
					const chunk = data.subarray(offset, offset + BUFFER_LENGTH);
					const heap = getHeap(exports);
					heap.set(chunk, scratch);
					exports.aes_hmac_process(context, scratch, chunk.length, decrypt ? 1 : 0);
					chunk.set(heap.subarray(scratch, scratch + chunk.length));
				}
			},
			digest() {
				exports.aes_hmac_end(context, scratch);
				context = 0;
				return getHeap(exports).slice(scratch, scratch + DIGEST_LENGTH);
			},
			dispose() {
				if (context) {
					exports.aes_hmac_end(context, 0);
					context = 0;
				}
			}
		};
	}

	function createContext(exports, key, authenticationKey) {
		if (!buffer) {
			buffer = exports.malloc(BUFFER_LENGTH);
		}
		const context = buffer ? exports.aes_hmac_new() : 0;
		if (context) {
			const heap = getHeap(exports);
			heap.set(key, buffer);
			heap.set(authenticationKey, buffer + key.length);
			if (exports.aes_hmac_init(context, buffer, key.length, buffer + key.length, authenticationKey.length)) {
				exports.aes_hmac_end(context, 0);
				return 0;
			}
		}
		return context;
	}

	function getHeap(exports) {
		return new Uint8Array(exports.memory.buffer);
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


	let initializedModule = false;

	async function initModule(wasmURI, { baseURI }) {
		if (!initializedModule) {
			try {
				await instantiateModule(wasmURI, baseURI);
				initializedModule = true;
			} catch (error) {
				setInitError(error);
				throw error;
			}
		}
	}

	async function instantiateModule(wasmURI, baseURI) {
		let arrayBuffer, uri;
		try {
			try {
				uri = new URL(wasmURI, baseURI);
			} catch {
				// ignored
			}
			const response = await fetch(uri);
			arrayBuffer = await response.arrayBuffer();
		} catch (error) {
			if (wasmURI.startsWith("data:application/wasm;base64,")) {
				arrayBuffer = arrayBufferFromDataURI(wasmURI);
			} else {
				throw error;
			}
		}
		const wasmInstance = await WebAssembly.instantiate(arrayBuffer);
		setWasmExports$1(wasmInstance.instance.exports);
		setWasmExports(wasmInstance.instance.exports);
	}

	function resetWasmModule() {
		initializedModule = false;
		resetWasmExports$1();
		resetWasmExports();
	}

	function arrayBufferFromDataURI(dataURI) {
		const base64 = dataURI.split(",")[1];
		const binary = atob(base64);
		const len = binary.length;
		const bytes = new Uint8Array(len);
		for (let i = 0; i < len; ++i) {
			bytes[i] = binary.charCodeAt(i);
		}
		return bytes.buffer;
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


	let modulePromise;

	setAESEngine(createEngine);
	configureWorker({
		initModule: config => {
			if (!modulePromise) {
				let { wasmURI } = config;
				// deno-lint-ignore valid-typeof
				if (typeof wasmURI == FUNCTION_TYPE) {
					wasmURI = wasmURI();
				}
				modulePromise = initModule(wasmURI, config).catch(error => {
					modulePromise = null;
					throw error;
				});
			}
			return modulePromise;
		}
	});
	setDefaultConfiguration({
		CompressionStreamFallback: CompressionStreamZlib,
		DecompressionStreamFallback: DecompressionStreamZlib
	});

	async function terminateWorkersAndModule() {
		await terminateWorkers();
		modulePromise = null;
		resetWasmModule();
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


	r(setDefaultConfiguration);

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


	e$1(setDefaultConfiguration);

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
	exports.terminateWorkers = terminateWorkersAndModule;
	exports.unregisterCodec = unregisterCodec;

}));
