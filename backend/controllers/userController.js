const User = require("../models/User");

// @desc    Create new user profile
// @route   POST /users/create
exports.createUser = async (req, res) => {
  try {
    const { name, email, firebaseUID } = req.body;

    let user = await User.findOne({ firebaseUID });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    user = await User.create({
      name,
      email,
      firebaseUID,
      bio: "",
      skills: [],
      profileImage: "",
    });

    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users
// @route   GET /users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-firebaseUID");
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user by ID
// @route   GET /users/:id
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const isObjectId = id.match(/^[0-9a-fA-F]{24}$/);
    
    const user = isObjectId 
      ? await User.findById(id)
      : await User.findOne({ firebaseUID: id });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /users/:id
exports.updateUser = async (req, res) => {
  try {
    // Ensure the authenticated user is updating their own profile
    if (!req.user || req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: "Not authorized to update this profile" });
    }

    const { name, bio, skills, profileImage } = req.body;
    let updateFields = {};
    if (name) updateFields.name = name;
    if (bio !== undefined) updateFields.bio = bio;
    if (skills) updateFields.skills = skills;
    if (profileImage) updateFields.profileImage = profileImage;

    const updatedUser = await User.findByIdAndUpdate(req.params.id, updateFields, {
      new: true,
    });
    
    res.status(200).json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
