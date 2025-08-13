const express = require("express");
const User = require("../models/user");
const {registerSchema, loginSchema} = require('../validation/user.validation');
const app = express.Router();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const SecretKey = 'hi';
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const {totp} = require("otplib");
const nodemailer = require('nodemailer');
const emailTransporter = nodemailer.createTransport({
  service: 'gmail',
  auth:{
    user: 'oydin6661@gmail.com',
    pass: 'yiri whlm szdz vfix',
  }
})
// get

app.get("/users", auth, role(["owner"]), async (req, res) => {
  try{
    const data = await User.find();
    res.json(data);
  }catch(e){
    res.status(404).json({message: "not found"});
  }
});

// for admins

app.get('/for-admins', role(["admin", "owner"]), (req, res)=>{
  res.json({message: "success"})
})

// send otp
app.post('/send-otp',async(req, res)=>{
  const {email} = req.body;
  const otp = totp.generate(email + SecretKey);
  try {
    await emailTransporter.sendMail({
    to: email,
    subject: "verification",
    text: `your otp code ${otp}`
  })
  res.json({message: `Otp sended to ${email}`})
  } catch (error) {
    res.json(`xatolik: ${error}`);
  }
})

// verify otp
app.post('/verify-otp', async(req, res)=>{
  let {otp, email} = req.body;
  const verify = totp.check(otp, email + SecretKey);
  res.json({verify})
})


// post register
app.post("/register", async (req, res) => {
  const { value, error} = registerSchema.validate(req.body);
  if(error) return res.status(400).json({message: error.details[0].message});
  const{email, password, role} = value;
  
  try {
    const user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }
    const hash = bcrypt.hashSync(password, 10);
    const newUser = new User({ email, password: hash, role });

    await newUser.save();
    res.json(newUser);
  } catch (e) {
    res.status(400).json({ message: "hhh" });
  }
});


// post login

app.post('/login', async (req, res)=>{
  const{ value, error} = loginSchema.validate(req.body);
  if(!error) return res.status(400).json({message:error.details[0].message});
  const {email, password} = value;
  try{
    const user = await User.findOne({email});
    if(!user) return res.status(404).json({message: 'User not exists'});

    const compare = bcrypt.compareSync(password, user.password);
    if(!compare) return res.status(401).json({message: "Invalid credentials"});
    let token = jwt.sign({id: user._id, role: user.role}, SecretKey);
    res.json({token})
  }catch(e){
    return res.status(400).json({message: e});
  }
});



module.exports = app;
