const groq = require("../config/groq");
const User = require("../models/User");

// @desc    Enhance User Bio
// @route   POST /ai/enhance-bio
exports.enhanceBio = async (req, res) => {
  try {
    const { bio } = req.body;
    if (!bio) return res.status(400).json({ message: "Bio text is required" });

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are an expert LinkedIn profile optimizer. Take the user's short bio and rewrite it to be professional, engaging, and suitable for a professional networking site. Keep the output under 300 characters. Return ONLY the enhanced bio text, nothing else.",
        },
        {
          role: "user",
          content: bio,
        },
      ],
      model: "llama3-8b-8192",
    });

    res.status(200).json({ enhancedBio: completion.choices[0]?.message?.content || bio });
  } catch (error) {
    console.error("Groq AI Error:", error);
    res.status(500).json({ message: "Failed to enhance bio." });
  }
};

// @desc    Enhance Post Caption
// @route   POST /ai/enhance-caption
exports.enhanceCaption = async (req, res) => {
  try {
    const { caption } = req.body;
    if (!caption) return res.status(400).json({ message: "Caption text is required" });

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are an expert social media manager. Take the user's raw post idea and rewrite it into an engaging LinkedIn post. It should sound professional yet authentic. Add relevant hashtags at the end. Return ONLY the enhanced post text, nothing else.",
        },
        {
          role: "user",
          content: caption,
        },
      ],
      model: "llama3-8b-8192",
    });

    res.status(200).json({ enhancedCaption: completion.choices[0]?.message?.content || caption });
  } catch (error) {
    console.error("Groq AI Error:", error);
    res.status(500).json({ message: "Failed to enhance caption." });
  }
};

// @desc    Extract Skills and Find Matches
// @route   POST /ai/extract-skill
exports.extractSkill = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: "Text is required" });

    // 1. Extract skills using AI
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "Extract the programming or professional skills mentioned in this text. Return a JSON array of strings containing ONLY the extracted skills, nothing else. Example: ['JavaScript', 'React']. If no skills are found, return [].",
        },
        {
          role: "user",
          content: text,
        },
      ],
      model: "llama3-8b-8192",
      response_format: { type: "json_object" } // Enforce JSON
    });

    let extractedSkills = [];
    try {
        const aiResponse = completion.choices[0]?.message?.content;
        const parsed = JSON.parse(aiResponse);
        // Handle different possible JSON structures returned by the model
        extractedSkills = Array.isArray(parsed) ? parsed : Object.values(parsed)[0] || [];
        if (!Array.isArray(extractedSkills)) extractedSkills = [extractedSkills];
    } catch (e) {
        console.error("Failed to parse AI skills output:", e);
    }
    
    // Normalize skills to lowercase for matching
    const normalizedSkills = extractedSkills.map(s => s.toLowerCase());

    if (normalizedSkills.length === 0) {
        return res.status(200).json({ skills: [], matches: [] });
    }

    // 2. Find matches in DB (users who have these skills)
    // Avoid matching the current user themselves
    const currentUserId = req.user ? req.user._id : null;
    
    // Find users whose 'skills' array contains any of the normalized extracted skills
    // In a real app we'd maintain lowercased searchable skill arrays
    const matchingUsers = await User.find({
        _id: { $ne: currentUserId },
        // A simple regex match for this demo, usually you'd normalize data on save
        skills: { $in: extractedSkills.map(s => new RegExp(`^${s}$`, 'i')) }
    }).select("name profileImage skills");

    res.status(200).json({ 
        skills: extractedSkills, 
        matches: matchingUsers.map(user => ({
            _id: user._id,
            name: user.name,
            profileImage: user.profileImage,
            matchedSkills: user.skills.filter(s => normalizedSkills.includes(s.toLowerCase()))
        }))
    });

  } catch (error) {
    console.error("Groq AI Error:", error);
    res.status(500).json({ message: "Failed to extract skills." });
  }
};
