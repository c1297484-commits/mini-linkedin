// frontend/js/feed.js
const API_BASE_POSTS = 'http://localhost:5000/posts';

document.addEventListener("DOMContentLoaded", () => {
  if (!Auth.currentUser) return; // Protected page
  
  // Populate logged in user fields
  const user = Auth.currentUser;
  
  // Sidebar
  const sidebarName = document.getElementById('sidebar-name');
  if (sidebarName) sidebarName.textContent = user.name;
  
  const sidebarBio = document.getElementById('sidebar-bio');
  if (sidebarBio) sidebarBio.textContent = user.bio || "Add a bio to tell the world about yourself.";
  
  const sidebarImg = document.getElementById('sidebar-profile-img');
  if (sidebarImg) sidebarImg.src = user.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}`;
  
  const modalImg = document.getElementById('modal-profile-img');
  const createPostImg = document.getElementById('create-post-img');
  if (modalImg) modalImg.src = sidebarImg.src;
  if (createPostImg) createPostImg.src = sidebarImg.src;
  
  const modalName = document.getElementById('modal-name');
  if (modalName) modalName.textContent = user.name;

  const sidebarConnections = document.getElementById('sidebar-connections');
  if (sidebarConnections && user.connections) sidebarConnections.textContent = user.connections.length;

  loadFeed();

  // Enhance Caption Button
  const enhanceCaptionBtn = document.getElementById('ai-enhance-caption-btn');
  if (enhanceCaptionBtn) {
     enhanceCaptionBtn.addEventListener('click', async () => {
         const postText = document.getElementById('post-text');
         if (!postText.value.trim()) return alert("Please enter some text to enhance.");
         
         const loader = document.getElementById('ai-enhance-loader');
         loader.classList.remove('hidden');
         
         try {
             const enhanced = await window.AI.enhanceCaption(postText.value);
             postText.value = enhanced;
         } catch (e) {
             alert(e.message);
         } finally {
             loader.classList.add('hidden');
         }
     });
  }

  // Create Post Submit
  const submitPostBtn = document.getElementById('submit-post-btn');
  if (submitPostBtn) {
      submitPostBtn.addEventListener('click', async () => {
          const caption = document.getElementById('post-text').value;
          const imageFile = document.getElementById('post-image').files[0];
          
          if (!caption && !imageFile) return;
          
          const loader = document.getElementById('post-loader');
          loader.classList.remove('hidden');
          submitPostBtn.disabled = true;

          try {
              const formData = new FormData();
              if (caption) formData.append('caption', caption);
              if (imageFile) formData.append('image', imageFile);

              const res = await fetch(API_BASE_POSTS, {
                  method: 'POST',
                  headers: {
                      'Authorization': `Bearer ${user.token}`
                  },
                  body: formData // No Content-Type header needed for FormData
              });

              if (!res.ok) throw new Error("Failed to create post");
              
              const newPost = await res.json();
              
              // Clear modal
              document.getElementById('post-text').value = '';
              clearImagePreview();
              document.getElementById('post-modal').classList.add('hidden');
              
              // Refresh feed to show new post at top
              loadFeed();

              // Trigger AI Match detection in background
              detectSkillMatches(caption);

          } catch (e) {
              alert(e.message);
          } finally {
              loader.classList.add('hidden');
              submitPostBtn.disabled = false;
          }
      });
  }
});

async function detectSkillMatches(text) {
    if(!text) return;
    try {
        const result = await window.AI.extractSkillsAndMatch(text);
        if (result && result.matches && result.matches.length > 0) {
            renderSkillMatches(result.matches, result.skills);
        }
    } catch (e) {
        console.error("Match error:", e);
    }
}

function renderSkillMatches(matches, extractedSkills) {
    const container = document.getElementById('skill-matches-container');
    if (!container) return;
    
    container.innerHTML = `<div class="mb-3 text-xs bg-indigo-50 text-indigo-700 p-2 rounded border border-indigo-100">
        AI detected skills: <b>${extractedSkills.join(', ')}</b>
    </div>`;
    
    matches.forEach(match => {
        const item = document.createElement('div');
        item.className = 'flex items-start space-x-3 mb-4';
        const imgUrl = match.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(match.name)}`;
        
        item.innerHTML = `
            <img src="${imgUrl}" class="w-10 h-10 rounded-full object-cover">
            <div class="flex-grow">
                <h3 class="font-semibold text-gray-800 text-sm">${match.name}</h3>
                <p class="text-xs text-gray-500 mb-1">Shares skill: ${match.matchedSkills.join(', ')}</p>
                <button class="text-xs font-semibold text-blue-600 border border-blue-600 rounded-full px-3 py-1 hover:bg-blue-50 transition">
                   <i class="fas fa-user-plus mr-1"></i> Connect
                </button>
            </div>
        `;
        container.appendChild(item);
    });
}

function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'});
}

async function loadFeed() {
    const container = document.getElementById('feed-container');
    if (!container) return;

    try {
        const res = await fetch(API_BASE_POSTS);
        const posts = await res.json();
        
        container.innerHTML = '';
        if (posts.length === 0) {
            container.innerHTML = `<div class="glass-card rounded-xl p-8 text-center text-gray-500">No posts yet. Be the first to start a conversation!</div>`;
            return;
        }

        posts.forEach(post => {
            const authorImg = post.author.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(post.author.name)}`;
            const isLiked = post.likes.includes(Auth.currentUser._id || "mock_user"); // Basic ID check
            const imgHtml = post.image ? `<img src="${post.image}" class="w-full mt-3 rounded border border-gray-200 object-cover max-h-96">` : '';
            
            // Format Caption simply (could do link parsing here)
            const formattedCaption = post.caption.replace(/\n/g, '<br>');

            const postCard = document.createElement('div');
            postCard.className = 'glass-card rounded-xl shadow-sm bg-white mb-4';
            postCard.innerHTML = `
                <div class="p-4 border-b border-gray-100">
                    <div class="flex items-center justify-between mb-3">
                        <div class="flex items-center space-x-3">
                            <img src="${authorImg}" class="w-12 h-12 rounded-full object-cover border border-gray-200 cursor-pointer">
                            <div>
                                <h3 class="font-semibold text-gray-800 cursor-pointer hover:text-blue-600 hover:underline">${post.author.name}</h3>
                                <p class="text-xs text-gray-500">${post.author.bio || 'Mini AI LinkedIn Member'}</p>
                                <p class="text-[11px] text-gray-400 flex items-center mt-0.5">${formatDate(post.createdAt)} • <i class="fas fa-globe-americas ml-1"></i></p>
                            </div>
                        </div>
                        <button class="text-gray-400 hover:text-gray-600 transition p-1"><i class="fas fa-ellipsis-h"></i></button>
                    </div>
                    
                    <div class="text-[15px] text-gray-800 leading-relaxed">
                        ${formattedCaption}
                    </div>
                    ${imgHtml}
                    
                    <div class="flex items-center justify-between text-xs text-gray-500 mt-3 px-1 border-b border-gray-100 pb-2">
                         <div class="flex items-center space-x-1">
                            <i class="fas fa-thumbs-up text-blue-600 bg-blue-100 p-1 rounded-full text-[10px]"></i>
                            <span id="like-count-${post._id}">${post.likes.length}</span>
                         </div>
                         <div>
                            <span class="hover:text-blue-600 hover:underline cursor-pointer" onclick="document.getElementById('comments-${post._id}').classList.toggle('hidden')">${post.comments.length} comments</span>
                         </div>
                    </div>

                    <div class="flex justify-around mt-1 pt-1">
                        <button onclick="toggleLike('${post._id}')" class="flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-md hover:bg-gray-100 transition ${isLiked ? 'text-blue-600 font-semibold' : 'text-gray-600'}">
                            <i class="fas fa-thumbs-up text-lg"></i> <span>Like</span>
                        </button>
                        <button onclick="document.getElementById('comments-${post._id}').classList.toggle('hidden'); document.getElementById('comment-input-${post._id}').focus();" class="flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-md hover:bg-gray-100 text-gray-600 transition">
                            <i class="far fa-comment text-lg"></i> <span>Comment</span>
                        </button>
                        <button class="flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-md hover:bg-gray-100 text-gray-600 transition">
                            <i class="fas fa-share text-lg"></i> <span>Share</span>
                        </button>
                    </div>
                </div>

                <!-- Comments Section -->
                <div id="comments-${post._id}" class="hidden p-4 bg-gray-50 rounded-b-xl border-t border-gray-100">
                    <div class="flex items-start space-x-2 mb-4">
                        <img src="${Auth.currentUser.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(Auth.currentUser.name)}`}" class="w-8 h-8 rounded-full border border-gray-200 mt-1">
                        <div class="flex-grow border border-gray-300 rounded-full bg-white flex items-center p-1 px-3 shadow-inner">
                            <input type="text" id="comment-input-${post._id}" placeholder="Add a comment..." class="flex-grow bg-transparent focus:outline-none text-sm py-1.5" onkeypress="handleComment(event, '${post._id}')">
                            <!-- Could add emoji picker here -->
                        </div>
                    </div>
                    <div id="comments-list-${post._id}" class="space-y-3 pl-10">
                        ${renderComments(post.comments)}
                    </div>
                </div>
            `;
            container.appendChild(postCard);
        });

    } catch (e) {
        container.innerHTML = `<div class="text-red-500 text-center py-4">Error loading feed: ${e.message}</div>`;
    }
}

function renderComments(comments) {
    if (!comments || comments.length === 0) return '';
    return comments.map(c => `
        <div class="flex space-x-2">
            <img src="${c.user?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.user?.name || 'User')}`}" class="w-8 h-8 rounded-full mt-1 border border-gray-200">
            <div class="bg-gray-100 rounded-xl px-3 py-2 flex-grow shadow-sm">
                <h4 class="font-semibold text-xs text-gray-800">${c.user?.name || 'User'}</h4>
                <p class="text-xs text-gray-700 mt-0.5">${c.text}</p>
            </div>
        </div>
    `).join('');
}

window.toggleLike = async function(postId) {
    try {
        const res = await fetch(`${API_BASE_POSTS}/${postId}/like`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${Auth.currentUser.token}`
            }
        });
        if (res.ok) {
           // Silently reload feed to update likes visually for now
           // In production, you'd mutate the DOM node directly for speed
           loadFeed();
        }
    } catch(e) {
        console.error(e);
    }
};

window.handleComment = async function(event, postId) {
    if (event.key === 'Enter') {
        const input = document.getElementById(`comment-input-${postId}`);
        const text = input.value.trim();
        if (!text) return;
        
        input.disabled = true;
        try {
            const res = await fetch(`${API_BASE_POSTS}/${postId}/comment`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${Auth.currentUser.token}`
                },
                body: JSON.stringify({text})
            });
            if (res.ok) {
                const newComments = await res.json();
                document.getElementById(`comments-list-${postId}`).innerHTML = renderComments(newComments);
                input.value = '';
                // Reload feed to update comment counts
                loadFeed();
            }
        } catch (e) {
             console.error(e);
        } finally {
             input.disabled = false;
             input.focus();
        }
    }
}
