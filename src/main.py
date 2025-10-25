#
# Python version 3.11
#

from .utils.env import *

from flask import Flask, render_template

from .utils.API import API

app = Flask(__name__)

@app.route("/")
def index_handler():
    return render_template("index.html")

if __name__ == "__main__":
    app.run(host=HOST, port=PORT, debug=DEBUG)