require("dotenv").config();
const express = require('express')
const app = express()

app.use(express.json()); // controller reads the request from req.body

const routes = require("./routes")
app.use("/",routes)

const PORT = process.env.PORT
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;