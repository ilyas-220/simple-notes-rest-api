const http = require("http");
const fs = require("fs");
const path = require("path");

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/") {
    res.writeHead(200, { "content-type": "text/plain" });
    res.end("rest API di mulai ...");
  }
  // lihat data
  else if (req.method === "GET" && req.url === "/notes") {
    const filePath = path.join(__dirname, "..", "data", "notes.json");
    fs.readFile(filePath, "utf-8", (err, data) => {
      if (err) {
        res.writeHead(500, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            success: false,
            message: "gagal membaca data",
            data: [],
          })
        );
        return;
      }
      res.writeHead(200, { "content-type": "application/json" });
      res.end(
        JSON.stringify(
          {
            success: true,
            message: "data di tampilkan",
            data: JSON.parse(data),
          },
          null,
          2
        )
      );
    });
  }

  // update data
  // findIndex
  else if (req.method === "PUT" && req.url.startsWith("/notes/")) {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      try {
        const updateNotes = JSON.parse(body);
        const id = Number(req.url.split("/")[2]);
        const filePath = path.join(__dirname, "..", "data", "notes.json");

        fs.readFile(filePath, "utf-8", (err, data) => {
          if (err) {
            res.writeHead(400, { "content-type": "application/json" });
            res.end(
              JSON.stringify({
                success: false,
                message: "gagal membaca data",
              })
            );
            return;
          }

          const notes = JSON.parse(data);
          const noteIndex = notes.findIndex((note) => note.id === id);

          if (noteIndex === -1) {
            res.writeHead(400, { "content-type": "application/json" });
            res.end(
              JSON.stringify({
                success: false,
                message: "data tidak ditemukan",
              })
            );
            return;
          }

          notes[noteIndex] = {
            ...notes[noteIndex],
            ...updateNotes,
          };

          fs.writeFile(filePath, JSON.stringify(notes), (err) => {
            if (err) {
              res.writeHead(400, { "content-type": "application/json" });
              res.end(
                JSON.stringify({
                  success: false,
                  message: "gagal menyimpan ulang data",
                })
              );
              return;
            }

            res.writeHead(200, { "content-type": "application/json" });
            res.end(
              JSON.stringify({
                success: true,
                message: "data sukses di update ya",
                data: notes[noteIndex],
              })
            );
          });
        });
      } catch (err) {
        res.writeHead(500, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            success: false,
            message: "format JSON tidak valid",
          })
        );
      }
    });
  }

  // lihat data sesuai id
  else if (req.method === "GET" && req.url.startsWith("/notes/")) {
    const id = Number(req.url.split("/")[2]);
    const filePath = path.join(__dirname, "..", "data", "notes.json");

    fs.readFile(filePath, "utf-8", (err, data) => {
      if (err) {
        res.writeHead(500, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            success: false,
            message: "gagal membaca data ",
          })
        );
        return;
      }

      const notes = JSON.parse(data);
      const note = notes.find((note) => note.id === id);
      if (!note) {
        res.writeHead(404, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            success: false,
            message: "data tidak di temukan",
            data: null,
          })
        );
        return;
      }
      res.writeHead(200, { "content-type": "application/json" });
      res.end(
        JSON.stringify({
          success: true,
          message: "data di temukan",
          data: note,
        })
      );
    });
  }
  // POST /tambah
  else if (req.method === "POST" && req.url === "/notes") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      try {
        const newNote = {
          id: Date.now(),
          ...JSON.parse(body),
        };
        const filePath = path.join(__dirname, "..", "data", "notes.json");

        fs.readFile(filePath, "utf-8", (err, data) => {
          let notes = [];
          if (!err && data) {
            notes = JSON.parse(data);
          }
          notes.push(newNote);
          fs.writeFile(filePath, JSON.stringify(notes), (err) => {
            if (err) {
              res.writeHead(400, { "content-type": "application/json" });
              res.end(
                JSON.stringify({
                  success: false,
                  message: "gagal menambah data",
                })
              );
              return;
            }

            res.writeHead(201, { "content-type": "application/json" });
            res.end(
              JSON.stringify(
                {
                  success: true,
                  message: "berhasil menambah data ",
                  data: newNote,
                },
                null,
                2
              )
            );
          });
        });
      } catch (error) {
        console.error("JSON parse error :", error.message);
        res.writeHead(400, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            success: false,
            message: " format json tidak valid",
            data: null,
          })
        );
      }
    });
  }
  // DELETE /hapus
  else if (req.method === "DELETE" && req.url.startsWith("/notes/")) {
    const id = Number(req.url.split("/")[2]);
    const filePath = path.join(__dirname, "..", "data", "notes.json");
    fs.readFile(filePath, "utf-8", (err, data) => {
      if (err) {
        res.writeHead(400, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            success: false,
            message: "gagal membaca data untuk di hapus",
            data: null,
          })
        );
        return;
      }

      const notes = JSON.parse(data);
      const filteredNotes = notes.filter((note) => note.id !== id);
      const deletedNotes = notes.find((note) => note.id === id);

      fs.writeFile(filePath, JSON.stringify(filteredNotes), (err) => {
        if (err) {
          res.writeHead(400, { "content-type": "application/json" });
          res.end(
            JSON.stringify({
              success: false,
              message: "gagal menyimpan data",
              data: null,
            })
          );
          return;
        }
        res.writeHead(200, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            success: true,
            message: "berhasil menghapus data",
            data_deleted: deletedNotes,
            data: filteredNotes,
          })
        );
      });
    });
  }
  //   else
  else {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("404 page not found");
  }
});

server.listen(3000, () => {
  console.log("server dimulai....");
});
