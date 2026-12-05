import { BlobReader, BlobWriter, ZipReader } from "@zip.js/zip.js";

// Adds a file input in the page. Choose a zip file on your computer to list
// its entries.
const fileInput = document.body.appendChild(Object.assign(document.createElement("input"), {
  type: "file",
  accept: ".zip,application/zip",
}));
console.log("Choose a zip file in the page panel.");

fileInput.addEventListener("change", async () => {
  const [file] = fileInput.files;
  console.clear();
  console.log(file.name, file.size, "bytes");

  // Creates a ZipReader object reading `file`, and reads the entries one by
  // one, without waiting for the whole list.
  const zipReader = new ZipReader(new BlobReader(file));
  let firstFileEntry;
  for await (const entry of zipReader.getEntriesGenerator()) {
    console.log(
      entry.directory ? "[dir]" : "[file]",
      entry.filename,
      entry.uncompressedSize,
      "bytes,",
      entry.encrypted ? "encrypted," : "",
      entry.lastModDate,
    );
    if (!firstFileEntry && !entry.directory && !entry.encrypted) {
      firstFileEntry = entry;
    }
  }

  // Extracts the first file into a Blob object and adds a link to download it.
  if (firstFileEntry) {
    const blob = await firstFileEntry.getData(new BlobWriter());
    const name = firstFileEntry.filename.split("/").pop();
    const paragraph = document.body.appendChild(document.createElement("p"));
    paragraph.appendChild(Object.assign(document.createElement("a"), {
        download: name,
        href: URL.createObjectURL(blob),
        textContent: "Download " + name,
      }));
  }
  await zipReader.close();
});
