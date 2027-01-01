// Lists the entries of the zip files of a folder with java.util.zip.ZipFile:
// java ReadZip.java <folder> <output JSON file>

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;

public class ReadZip {
	public static void main(String[] args) throws Exception {
		List<String> results = new ArrayList<>();
		for (File file : new File(args[0]).listFiles((folder, name) -> name.endsWith(".zip"))) {
			results.add(toJSON(file.getName().replace(".zip", "")) + ":" + readArchive(file));
		}
		Files.writeString(Path.of(args[1]), "{" + String.join(",", results) + "}");
	}

	private static String readArchive(File file) {
		try (ZipFile archive = new ZipFile(file)) {
			List<String> entries = new ArrayList<>();
			for (ZipEntry entry : archive.stream().toList()) {
				entries.add("[" + toJSON(entry.getName()) + "," + toJSON(readEntry(archive, entry)) + "]");
			}
			return "[" + String.join(",", entries) + "]";
		} catch (Exception error) {
			return toJSON(error.toString());
		}
	}

	private static String readEntry(ZipFile archive, ZipEntry entry) throws Exception {
		if (entry.isDirectory()) {
			return "directory";
		}
		byte[] content = archive.getInputStream(entry).readAllBytes();
		return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(content));
	}

	private static String toJSON(String text) {
		StringBuilder result = new StringBuilder("\"");
		for (char character : text.toCharArray()) {
			if (character < ' ' || character > '~' || character == '"' || character == '\\') {
				result.append(String.format("\\u%04x", (int) character));
			} else {
				result.append(character);
			}
		}
		return result.append('"').toString();
	}
}
