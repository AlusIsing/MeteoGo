from flask import Flask, render_template

host = "0.0.0.0"
port = 8080

app = Flask(__name__)

@app.route("/")
def index_handler():
    return render_template("index.html")

if __name__ == "__main__":
    app.run(host=host, port=port, debug=True)