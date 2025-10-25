#
# Python version 3.11
#

from pathlib import Path
from flask import Flask, render_template, send_from_directory
from .utils.env import *

BASE_DIR = Path(__file__).resolve().parent

app = Flask(
    __name__,
    static_folder=str(BASE_DIR / "static"),
    template_folder=str(BASE_DIR / "templates"),
)

app.config.update(
    ETAG_DISABLED=True,
    SEND_FILE_MAX_AGE_DEFAULT=0
)

@app.route("/static/<path:filename>")
def custom_static(filename):
    return send_from_directory(
        app.static_folder,
        filename,
        conditional=False,
        max_age=0
    )

@app.route("/")
def index_handler():
    return render_template("index.html")

if __name__ == "__main__":
    app.run(host=HOST, port=PORT, debug=DEBUG)