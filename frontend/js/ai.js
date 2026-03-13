// frontend/js/ai.js

const API_BASE = 'http://localhost:5000/ai';

window.AI = {
  async enhanceBio(bioText) {
    if (!Auth.currentUser) throw new Error("Not authenticated");
    
    const res = await fetch(`${API_BASE}/enhance-bio`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Auth.currentUser.token}`
      },
      body: JSON.stringify({ bio: bioText })
    });
    
    if (!res.ok) throw new Error("Failed to enhance bio");
    const data = await res.json();
    return data.enhancedBio;
  },

  async enhanceCaption(captionText) {
    if (!Auth.currentUser) throw new Error("Not authenticated");
    
    const res = await fetch(`${API_BASE}/enhance-caption`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Auth.currentUser.token}`
      },
      body: JSON.stringify({ caption: captionText })
    });
    
    if (!res.ok) {
      console.error(await res.text());
      throw new Error("Failed to enhance caption");
    }
    const data = await res.json();
    return data.enhancedCaption;
  },

  async extractSkillsAndMatch(postText) {
    if (!Auth.currentUser) return { matches: []};
    
    const res = await fetch(`${API_BASE}/extract-skill`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Auth.currentUser.token}`
      },
      body: JSON.stringify({ text: postText })
    });
    
    if (!res.ok) throw new Error("Failed to extract skills");
    return await res.json();
  }
};
