const User=require('../model/user')
const bcrypt=require('bcryptjs');

const jwt =require("jsonwebtoken")

exports.addUser = async (req, res) => {
    const { uname, email, password } = req.body;
    if (!uname || !email || !password) return res.status(400).json({ message: "empty fields" });

    const existing = await User.findOne({ uname });
    if (existing) return res.status(400).json({ message: "username already taken" });

    const hashedpassword = await bcrypt.hash(password, 10);

    const user = new User({ uname, email, password: hashedpassword });
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.cookie('token', token, {
        httpOnly: true,
        secure: true, // true in production
        sameSite: "none",
    });

    res.status(201).json({ message: "Account created", user: { id: user._id, uname: user.uname, email: user.email } });
};




exports.login = async (req, res) => {
  const { uname, email, password } = req.validatedData;

  const identifier = uname || email;

  if (!identifier || !password) {
    return res.status(400).json({
      success: false,
      message: "Invalid data"
    });
  }

  const user = await User.findOne({
    $or: [
      { uname: identifier },
      { email: identifier }
    ]
  });

  // console.log("Identifier:", identifier);
  // console.log("Found user:", user);

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid username/email or password"
    });
  }

      const isMatch=bcrypt.compare(password,user.password)
       if (!isMatch) {
        return res.json({ success: false, messsage: "inavalid password" });
      }

      const tokens=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'})
      
      res.cookie('token',tokens,{
      httpOnly: true,
          secure: true, // true in production
          sameSite: "none",
      })
 res.send("success")
}

exports.showUser=async(req,res)=>{
   const data=req.body;
   console.log(data)
}

exports.logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};