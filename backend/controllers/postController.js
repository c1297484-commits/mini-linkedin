const Post = require("../models/Post");
const cloudinary = require("../config/cloudinary");
const fs = require("fs");

// @desc    Create new post
// @route   POST /posts
exports.createPost = async (req, res) => {
  try {
    const { caption } = req.body;
    let imageUrl = "";

    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "ai-linkedin",
      });
      imageUrl = result.secure_url;
      // Clean up local temp file
      fs.unlinkSync(req.file.path);
    }

    const newPost = await Post.create({
      author: req.user._id,
      caption,
      image: imageUrl,
    });

    const populatedPost = await newPost.populate("author", "name profileImage");
    res.status(201).json(populatedPost);
  } catch (error) {
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all posts (feed)
// @route   GET /posts
exports.getPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "name profileImage skills bio")
      .populate("comments.user", "name profileImage")
      .sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Like or unlike a post
// @route   POST /posts/:id/like
exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const userId = req.user._id;
    const isLiked = post.likes.includes(userId);

    if (isLiked) {
      post.likes.pull(userId);
    } else {
      post.likes.push(userId);
    }

    await post.save();
    res.status(200).json({ likes: post.likes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Comment on a post
// @route   POST /posts/:id/comment
exports.commentPost = async (req, res) => {
  try {
    const { text } = req.body;
    const post = await Post.findById(req.params.id);
    
    if (!post) return res.status(404).json({ message: "Post not found" });

    const newComment = {
      user: req.user._id,
      text,
    };

    post.comments.push(newComment);
    await post.save();
    
    const populatedPost = await Post.findById(req.params.id).populate("comments.user", "name profileImage");

    res.status(200).json(populatedPost.comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
