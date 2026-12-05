import { BlobWriter, Uint8ArrayReader, ZipWriter } from "@zip.js/zip.js";

// Creates 64MB of data to compress: random bytes, which do not compress, and
// zeros, which compress well.
const SIZE = 64 * 1024 * 1024;
const data = new Uint8Array(SIZE);
for (let offset = 0; offset < SIZE / 2; offset += 65536) {
  crypto.getRandomValues(data.subarray(offset, offset + 65536));
}

// Adds a progress bar in the page.
const progressBar = document.body.appendChild(Object.assign(document.createElement("progress"), {
  max: SIZE,
  value: 0,
}));
progressBar.style.width = "100%";

// Adds the entry and updates the progress bar from the `onprogress` callback.
// `progress` is the number of bytes read so far, and `total` the size of the
// data.
const start = performance.now();
const zipWriter = new ZipWriter(new BlobWriter("application/zip"));
await zipWriter.add("data.bin", new Uint8ArrayReader(data), {
  onprogress(progress, total) {
    progressBar.value = progress;
    progressBar.max = total;
  },
});
const zipFileBlob = await zipWriter.close();

console.log(
  "Compressed", SIZE, "bytes into", zipFileBlob.size, "bytes in",
  Math.round(performance.now() - start), "ms",
);
