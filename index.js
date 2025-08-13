const express = require("express");

const mongoose = require("mongoose");
const UserRouter = require("./routes/user");

mongoose
  .connect("mongodb://127.0.0.1:27017/takror-crud-common")
  .then(() => console.log("connected to db"))
  .catch((e) => console.log(e));

const app = express();
app.use(express.json());
app.use("/auth", UserRouter);

app.listen(3000, () => console.log("server started on port 3000"));
