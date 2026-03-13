// frontend/js/profile.js
const API_BASE_USERS = 'http://localhost:5000/users';
const API_BASE_POSTS = 'http://localhost:5000/posts';

document.addEventListener("DOMContentLoaded", () => {
    if (!Auth.currentUser) return;

    const navImg = document.getElementById('nav-profile-img');
    if (navImg) navImg.src = Auth.currentUser.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(Auth.currentUser.name)}`;

    loadProfile();

    // Setup Edit Profile Interactivity
    const editBtn = document.getElementById('edit-profile-btn');
    if (editBtn) {
        editBtn.classList.remove('hidden'); // Show because it's their own profile in this demo
        
        editBtn.addEventListener('click', () => {
             const user = Auth.currentUser;
             document.getElementById('edit-name').value = user.name || '';
             document.getElementById('edit-bio').value = user.bio || '';
             document.getElementById('edit-skills').value = user.skills ? user.skills.join(', ') : '';
             document.getElementById('edit-profile-image').value = user.profileImage || '';
             document.getElementById('edit-profile-modal').classList.remove('hidden');
        });
    }

    const aiEnhanceBioBtn = document.getElementById('ai-enhance-bio-btn');
    if (aiEnhanceBioBtn) {
    	 aiEnhanceBioBtn.addEventListener('click', async () => {
             const bioText = document.getElementById('edit-bio').value;
             if (!bioText.trim()) return alert("Please enter some bio text first to enhance.");
             
             const loader = document.getElementById('ai-enhance-bio-loader');
             loader.classList.remove('hidden');
             aiEnhanceBioBtn.disabled = true;

             try {
                 const enhanced = await window.AI.enhanceBio(bioText);
                 document.getElementById('edit-bio').value = enhanced;
             } catch (e) {
                 alert(e.message);
             } finally {
                 loader.classList.add('hidden');
                 aiEnhanceBioBtn.disabled = false;
             }
         });
    }

    // Save Profile
    const editForm = document.getElementById('edit-profile-form');
    if (editForm) {
        editForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('save-profile-btn');
            const loader = document.getElementById('save-profile-loader');
            
            btn.disabled = true;
            loader.classList.remove('hidden');

            try {
                const name = document.getElementById('edit-name').value;
                const bio = document.getElementById('edit-bio').value;
                const skillsInput = document.getElementById('edit-skills').value;
                const skills = skillsInput.split(',').map(s => s.trim()).filter(s => s);
                const profileImage = document.getElementById('edit-profile-image').value;

                const res = await fetch(`${API_BASE_USERS}/${Auth.currentUser._id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${Auth.currentUser.token}`
                    },
                    body: JSON.stringify({ name, bio, skills, profileImage })
                });

                if (!res.ok) throw new Error("Failed to update profile");
                const updatedUser = await res.json();
                
                // Update local auth state
                Auth.currentUser = { ...Auth.currentUser, ...updatedUser };
                localStorage.setItem('ai_linkedin_user', JSON.stringify(Auth.currentUser));
                
                document.getElementById('edit-profile-modal').classList.add('hidden');
                loadProfile();

            } catch(e) {
                alert(e.message);
            } finally {
                btn.disabled = false;
                loader.classList.add('hidden');
            }
        });
    }
});

async function loadProfile() {
    const user = Auth.currentUser;
    if (!user) return;

    // Fill Header
    const mainImg = document.getElementById('main-profile-img');
    const nameEl = document.getElementById('profile-name');
    const bioEl = document.getElementById('profile-bio');
    const connectionsEl = document.getElementById('profile-connections-count');
    
    // In a real app we might refetch the latest user data from /users/:id
    // But we'll use local state for speed in this demo
    
    if (mainImg) mainImg.src = user.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}`;
    if (nameEl) nameEl.textContent = user.name;
    if (bioEl) bioEl.textContent = user.bio || "No bio added yet.";
    if (connectionsEl) connectionsEl.textContent = user.connections?.length || 0;

    // Load Skills
    const skillsContainer = document.getElementById('profile-skills-container');
    if (skillsContainer) {
        if (!user.skills || user.skills.length === 0) {
            skillsContainer.innerHTML = `<p class="text-gray-500 text-sm">No skills listed yet.</p>`;
        } else {
            skillsContainer.innerHTML = user.skills.map(skill => 
                `<span class="bg-gray-100 text-gray-800 text-xs font-semibold px-3 py-1.5 rounded-full border border-gray-200">${skill}</span>`
            ).join('');
        }
    }

    // Load User's Posts
    const postsContainer = document.getElementById('profile-posts-container');
    if (postsContainer) {
        try {
            // Very naive way to get user posts: fetch all and filter client side
            // In reality, you'd add a query parameter to `/posts?user=123`
            const res = await fetch(API_BASE_POSTS);
            const allPosts = await res.json();
            
            const userPosts = allPosts.filter(p => p.author && p.author._id === user._id);

            postsContainer.innerHTML = '';
            
            if (userPosts.length === 0) {
                postsContainer.innerHTML = `<p class="text-gray-500 text-sm text-center py-6 border border-dashed border-gray-300 rounded-lg">You haven't posted anything yet.</p>`;
                return;
            }

            userPosts.forEach(post => {
                 const postCard = document.createElement('div');
                 postCard.className = 'border-b border-gray-100 py-4 last:border-0';
                 
                 const formattedCaption = post.caption.replace(/\n/g, '<br>');
                 const imgHtml = post.image ? `<img src="${post.image}" class="w-full mt-2 rounded border border-gray-200 max-h-48 object-cover">` : '';

                 postCard.innerHTML = `
                    <p class="text-[10px] text-gray-400 mb-2">${new Date(post.createdAt).toLocaleDateString()}</p>
                    <div class="text-sm text-gray-800">
                        ${formattedCaption}
                    </div>
                    ${imgHtml}
                    <div class="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                         <span><i class="fas fa-thumbs-up text-blue-600 mr-1"></i>${post.likes.length}</span>
                         <span>${post.comments.length} comments</span>
                    </div>
                 `;
                 postsContainer.appendChild(postCard);
            });

        } catch (e) {
            postsContainer.innerHTML = `<p class="text-red-500 text-sm">Failed to load posts.</p>`;
        }
    }
}
