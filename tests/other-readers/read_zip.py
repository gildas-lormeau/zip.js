# Lists the entries of the zip files of a folder with the zipfile module:
# python3 read_zip.py <folder> <output JSON file>

import hashlib
import json
import os
import sys
import zipfile


def read_entry(archive, info):
	if info.filename.endswith("/"):
		return "directory"
	return hashlib.sha256(archive.read(info)).hexdigest()


def read_archive(path):
	try:
		with zipfile.ZipFile(path) as archive:
			return [[info.filename, read_entry(archive, info)] for info in archive.infolist()]
	except Exception as error:
		return f"{type(error).__name__}: {error}"


folder, output_path = sys.argv[1:]
results = {
	name[:-len(".zip")]: read_archive(os.path.join(folder, name))
	for name in os.listdir(folder) if name.endswith(".zip")
}
with open(output_path, "w") as output:
	json.dump(results, output)
