import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import sendEmailToUser from "../utlies/email-notification.js";
import crypto from "crypto";
import bcrypt from "bcrypt";

// post user

const createUser = async (req, res, next) => {
  try {
    const user = await User.create(req.body);
    console.log(user);
    const users = await User.find();
    users.map((userr) => {
      sendEmailToUser(
        userr,
        "Add user Notification",
        `
        <p>We have new user called ${user.name} signed up on our pratform</p>
        `
      );
    });
    res
      .status(201)
      .json({ message: "user created successfuly !!!", data: user });
  } catch (error) {
    res.status(403).json({ message: error.message });
  }
};
// login

const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email, password });
  if (!user) {
    return res.status(403).json({ message: "invalid email or passowrd" });
  } else {
    const token = jwt.sign({ user: user }, process.env.SCRETKEY, {
      expiresIn: "1d",
    });
    return res.status(201).json({ message: "login successufly", token });
  }
};

// forgetPassword

const forgotPasswoerd = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "user not found" });
    }

    const token = crypto.randomBytes(32).toString("hex");
    user.restPasswordToken = token;
    user.restPasswordExpires = Date.now() + 15 * 60 * 1000; // expires in 15 min
    await user.Save();

    const restLink = `${req.protocol}://${req.get(
      "host"
    )}/rest-password/${token}`;
    await sendEmailToUser(
      user,
      "password rest request",
      `<p>click the link bellow to rest password:</p>
    <a href="${restLink}">${restLink}</a>
    <p>this link expire in 15 min</p>`
    );
    res.status(200).json({ message: "password rest email succefuly!" });
  } catch (error) {
    rest.status(500).json({ error: error.message });
  }
};

// restPassword

const restPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password, confrimPassword } = req.body;
    if (password !== confrimPassword) {
      return res.status(400).json({ message: "password do not match" });
    }
    const user = await User.findOne({
      restPasswordToken: token,
      restPasswordExpires: { $gt: Date.now() }, // check token not expired
    });
    if (!user) {
      return res.status(400).json({ message: "invalid or expered token" });
    }

    // hash new password
    const hashedPassword = bcrypt.hashSync(password, 10);
    user.password = hashedPassword;
    user.confrimPassword = hashedPassword;
    user.restPasswordToken = undefined;
    user.restPasswordExpires = undefined;

    await user.Save();
    res.status(200).json({ message: "password rest succefully!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

//get user

const getUser = async (req, res) => {
  try {
    const user = await User.find({});
    res
      .status(201)
      .json({ message: "user created succefully.!!!", data: user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//get user by id

const getSingleUsere = async (req, res) => {
  const { id } = req.params;
  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({ message: "user not found" });
  }
  res.status(200).json({ message: "get one user", data: user });
};

// updated user

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndUpdate(id, req.body, { new: true });
    if (!user) {
      return res.status(404).json({ message: "user not found" });
    }
    res.status(200).json({ message: "update user", data: user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ message: "user not found" });
    }
    res.status(200).json({ message: "user deleted succefuly" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export {
  createUser,
  getUser,
  getSingleUsere,
  updateUser,
  deleteUser,
  login,
  forgotPasswoerd,
  restPassword,
};
