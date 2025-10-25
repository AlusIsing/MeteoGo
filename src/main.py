#
# Python version 3.11
#

from .utils.env import *

import os
from flask import Flask, render_template

app = Flask(__name__)

@app.route("/")
def index_handler():
    return render_template("index.html")

if __name__ == "__main__":
    real_port = int(os.environ.get("PORT", PORT))
    app.run(host=HOST, port=real_port, debug=DEBUG)