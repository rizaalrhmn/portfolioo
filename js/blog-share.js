export function shareBlogArticle(postId) {
  const posts = typeof getBlogPosts === 'function' ? getBlogPosts() : [];
  const post = posts.find(p => p.id === postId || p.slug === postId) || null;
  const shareUrl = window.getBlogPublicUrl(post || postId);
  const title = post ? post.title : document.title;
  const text = post ? post.excerpt : 'Check out this article on Rizal Rahman\'s blog!';

  let modal = document.getElementById('blog-share-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'blog-share-modal';
    modal.className = 'scrapbook-modal-backdrop';
    modal.setAttribute('aria-hidden', 'true');
    modal.setAttribute('inert', '');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Share article');
    modal.innerHTML = `
      <div class="modal-paper-window blog-share-window" style="max-width: 480px; padding: 2rem 1.75rem;">
        <button type="button" class="modal-close-btn" id="blog-share-close" aria-label="Close share dialog">✕</button>
        <div class="washi-tape tape-tl tape-yellow"></div>
        <div class="washi-tape tape-tr tape-pink"></div>

        <span class="article-category-tag">SHARE ARTICLE ✦</span>
        <h3 id="share-modal-title" style="font-family: var(--font-cutout); font-size: 1.45rem; color: var(--ink-primary); margin: 0.45rem 0 1rem; line-height: 1.3;"></h3>

        <div class="share-url-row">
          <input type="text" id="share-modal-url" class="admin-input" readonly aria-label="Article public URL">
          <button type="button" id="share-copy-btn" class="btn-scrapbook-primary" style="padding: 0.55rem 1.1rem; font-size: 0.85rem; white-space: nowrap;">Copy Link</button>
        </div>
        <div id="share-copy-feedback" style="font-family: var(--font-mono); font-size: 0.78rem; min-height: 1.2rem; margin: 0.4rem 0 1rem; color: #16A34A;"></div>

        <div class="share-platforms-grid">
          <a id="share-wa-link" target="_blank" rel="noopener noreferrer" class="share-platform-btn share-wa">💬 WhatsApp</a>
          <a id="share-li-link" target="_blank" rel="noopener noreferrer" class="share-platform-btn share-li">💼 LinkedIn</a>
          <a id="share-fb-link" target="_blank" rel="noopener noreferrer" class="share-platform-btn share-fb">📘 Facebook</a>
          <a id="share-x-link" target="_blank" rel="noopener noreferrer" class="share-platform-btn share-x">𝕏 Post on X</a>
        </div>

        <button type="button" id="share-native-btn" class="btn-scrapbook-secondary" style="width: 100%; justify-content: center; margin-top: 0.9rem; display: none;">
          📱 Share via Device...
        </button>
      </div>
    `;
    document.body.appendChild(modal);

    const closeShare = () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      modal.setAttribute('inert', '');
      document.body.style.overflow = '';
      if (window._lastShareFocus && typeof window._lastShareFocus.focus === 'function') {
        window._lastShareFocus.focus();
        window._lastShareFocus = null;
      }
    };
    document.getElementById('blog-share-close').addEventListener('click', closeShare);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeShare();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeShare();
    });
  }

  document.getElementById('share-modal-title').textContent = title;
  const urlInput = document.getElementById('share-modal-url');
  const feedback = document.getElementById('share-copy-feedback');
  urlInput.value = shareUrl;
  feedback.textContent = '';

  const encUrl = encodeURIComponent(shareUrl);
  const encTitle = encodeURIComponent(title);
  document.getElementById('share-wa-link').href = `https://wa.me/?text=${encodeURIComponent(title + ' — ' + shareUrl)}`;
  document.getElementById('share-li-link').href = `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`;
  document.getElementById('share-fb-link').href = `https://www.facebook.com/sharer/sharer.php?u=${encUrl}`;
  document.getElementById('share-x-link').href = `https://twitter.com/intent/tweet?text=${encTitle}&url=${encUrl}`;

  document.getElementById('share-copy-btn').onclick = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        urlInput.select();
        urlInput.setSelectionRange(0, 99999);
        document.execCommand('copy');
      }
      feedback.style.color = '#16A34A';
      feedback.textContent = '✓ Link copied to clipboard!';
    } catch (err) {
      urlInput.select();
      try {
        document.execCommand('copy');
        feedback.style.color = '#16A34A';
        feedback.textContent = '✓ Link copied!';
      } catch (e2) {
        feedback.style.color = '#EF4444';
        feedback.textContent = 'Press Ctrl+C to copy the link above.';
      }
    }
  };

  const nativeBtn = document.getElementById('share-native-btn');
  if (navigator.share) {
    nativeBtn.style.display = 'inline-flex';
    nativeBtn.onclick = async () => {
      try {
        await navigator.share({ title, text, url: shareUrl });
      } catch (err) {
        if (err && err.name !== 'AbortError') {
          feedback.style.color = '#EF4444';
          feedback.textContent = 'Native share unavailable; use the options above.';
        }
      }
    };
  } else {
    nativeBtn.style.display = 'none';
  }

  window._lastShareFocus = document.activeElement;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  modal.removeAttribute('inert');
  document.body.style.overflow = 'hidden';
  const shareCloseBtn = document.getElementById('blog-share-close');
  if (shareCloseBtn) setTimeout(() => shareCloseBtn.focus(), 60);
}
