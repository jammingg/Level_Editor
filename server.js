const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs"); //this is the file system.

const app = express();
const port = 3000;

const cors = require("cors");
const path = require("path");

app.use(bodyParser.json());
app.use(express.static("public")); //This is enabaling express to serve public parts, such as the public folder.
app.use(cors());

let levels = {};

app.get("/level/:id", (req, res) => {
    const levelId = req.params.id;
    const filePath = path.join(__dirname, "levels", `${levelId}.json`); //This access the levels folder.
    fs.readFile(filePath, "utf-8", (err, data) => {
        if (err) {
            console.error("Error reading level data", err);
            return res.status(404).send("Level not found");
        }
        res.send(data);
    });
});

app.post("/level/:id", (req, res) => {
    const levelId = req.params.id;
    const filePath = path.join(__dirname, "levels", `${levelId}.json`);
    const levelData = req.body;

    fs.writeFile(filePath, JSON.stringify(levelData), (err) => {
        if (err) {
            console.error("Error saving level data", err);
            return res.status(500).send("Server Error");
        }
        // res.send("Level saved succesfully!");
        res.send("Level saved succesfully!" + "\n" + req.body);

    });
});

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});