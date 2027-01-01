# Checks the zip files described in <folder>/index.json with the zipfile module, and writes the errors found:
# python3 check_zip.py <folder> <output JSON file>

import hashlib
import json
import os
import sys
import zipfile

UTF8_FLAG = 0x800


def get_filename(info):
	# the names that are not flagged are encoded in UTF-8 as well, but Python decodes them in CP437
	return info.filename if info.flag_bits & UTF8_FLAG else info.filename.encode("cp437").decode()


def check_archive(path, password, entries):
	with zipfile.ZipFile(path) as archive:
		archive.setpassword(password.encode())
		infos = {get_filename(info): info for info in archive.infolist()}
		if sorted(infos) != sorted(entries):
			return f"wrong filenames: {list(infos)}"
		for filename, content_hash in entries.items():
			if hashlib.sha256(archive.read(infos[filename])).hexdigest() != content_hash:
				return f"wrong content: {filename}"


folder, output_path = sys.argv[1:]
errors = {}
with open(os.path.join(folder, "index.json")) as index:
	for archive in json.load(index):
		if archive["aes"]:
			continue
		try:
			error = check_archive(os.path.join(folder, archive["name"]), archive["password"], archive["entries"])
		except Exception as exception:
			error = f"{type(exception).__name__}: {exception}"
		if error:
			errors[archive["name"]] = error
with open(output_path, "w") as output:
	json.dump(errors, output)
