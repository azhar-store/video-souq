const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const express = require("express");
const send = require("send");

const HOST = "0.0.0.0";
const PORT = 8080;
const ROOT = __dirname;
const VIDEO_DIR = path.join(ROOT, "videos");
const VIDEO_SOURCES = [
  {
    file: "p1.mp4",
    url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
  },
  {
    file: "p2.mp4",
    url: "https://www.w3schools.com/html/mov_bbb.mp4",
  },
  {
    file: "p3.mp4",
    url: "https://media.w3.org/2010/05/sintel/trailer.mp4",
  },
  {
    file: "p4.mp4",
    url: "https://media.w3.org/2010/05/bunny/trailer.mp4",
  },
  {
    file: "p5.mp4",
    url: "https://media.w3.org/2010/05/video/movie_300.mp4",
  },
];

function fetchToFile(url, dest) {
  return new Promise(function (resolve, reject) {
    const result = spawnSync(
      "curl.exe",
      ["-L", "--fail", "--retry", "2", "-A", "Mozilla/5.0", "-o", dest, url],
      { encoding: "utf8" }
    );
    if (result.status !== 0) {
      fs.unlink(dest, function () {});
      reject(new Error((result.stderr || result.stdout || "curl failed").trim()));
      return;
    }
    resolve();
  });
}

async function ensureVideos() {
  fs.mkdirSync(VIDEO_DIR, { recursive: true });
  for (const source of VIDEO_SOURCES) {
    const dest = path.join(VIDEO_DIR, source.file);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) {
      continue;
    }
    process.stdout.write("Downloading " + source.file + "...\n");
    await fetchToFile(source.url, dest);
  }
}

const app = express();

app.get("/videos/:name", function (req, res) {
  const name = path.basename(req.params.name);
  if (!name.toLowerCase().endsWith(".mp4")) {
    res.status(404).end("Not found");
    return;
  }

  send(req, name, {
    root: VIDEO_DIR,
    acceptRanges: true,
  })
    .on("headers", function (streamRes) {
      streamRes.setHeader("Accept-Ranges", "bytes");
      streamRes.setHeader("Content-Type", "video/mp4");
    })
    .on("error", function (error) {
      res.status(error.statusCode || 500).end(error.message);
    })
    .pipe(res);
});

app.use(
  express.static(ROOT, {
    acceptRanges: true,
    index: "index.html",
    dotfiles: "ignore",
  })
);

ensureVideos()
  .then(function () {
    app.listen(PORT, HOST, function () {
      console.log("Serving on http://0.0.0.0:" + PORT + "/");
    });
  })
  .catch(function (error) {
    console.error(error);
    process.exit(1);
  });
