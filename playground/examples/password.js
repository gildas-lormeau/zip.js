import {
  BlobReader,
  BlobWriter,
  TextReader,
  TextWriter,
  ZipReader,
  ZipWriter,
  ERR_INVALID_PASSWORD,
} from "@zip.js/zip.js";

// ----
// Write an encrypted zip file
// ----

// Creates a ZipWriter object which encrypts every entry with AES-256 (i.e.
// `encryptionStrength` set to 3) and the password "password".
const zipWriter = new ZipWriter(new BlobWriter("application/zip"), {
  password: "password",
  encryptionStrength: 3,
});
await zipWriter.add("secret.txt", new TextReader("Hello secret world!"));
const zipFileBlob = await zipWriter.close();

// ----
// Read the zip file
// ----

const zipReader = new ZipReader(new BlobReader(zipFileBlob));
const [entry] = await zipReader.getEntries();
console.log(entry.filename, "encrypted:", entry.encrypted);

// Tries a wrong password first. zip.js throws an error whose message is
// `ERR_INVALID_PASSWORD`.
try {
  await entry.getData(new TextWriter(), { password: "wrong password" });
} catch (error) {
  if (error.message === ERR_INVALID_PASSWORD) {
    console.warn("Wrong password:", error.message);
  } else {
    throw error;
  }
}

// Then reads the content with the right password.
const text = await entry.getData(new TextWriter(), { password: "password" });
await zipReader.close();

// Displays "Hello secret world!".
console.log(text);
