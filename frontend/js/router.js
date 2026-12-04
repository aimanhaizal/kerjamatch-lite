/**
 * Router module for KerjaMatch Lite
 * Handles navigation between views (Home, History, Resume)
 */

let currentView = 'home';
let onNavigateCallback = null;

/**
 * Get current view name
 */
export function getCurrentView() {
  return currentView;
}

/**
 * Navigate to a view
 * @param {string} viewName - View name ('home', 'history', 'resume')
 */
export function navigateTo(viewName) {
  if (viewName === currentView) {
    return;
  }

  // Hide current view
  const currentViewEl = document.getElementById(`view-${currentView}`);
  if (currentViewEl) {
    currentViewEl.classList.remove('active');
  }

  // Show new view
  const newViewEl = document.getElementById(`view-${viewName}`);
  if (newViewEl) {
    newViewEl.classList.add('active');
  }

  // Update navigation buttons
  document.querySelectorAll('.nav-item').forEach(btn => {
    if (btn.dataset.view === viewName) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  currentView = viewName;

  // Trigger navigation callback if set
  if (onNavigateCallback) {
    onNavigateCallback(viewName);
  }
}

/**
 * Set callback for navigation events
 * @param {Function} callback - Callback function(viewName)
 */
export function onNavigate(callback) {
  onNavigateCallback = callback;
}

/**
 * Initialize router with navigation event listeners
 */
export function initRouter() {
  // Add click handlers to navigation buttons
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const viewName = btn.dataset.view;
      if (viewName) {
        navigateTo(viewName);
      }
    });
  });

  // Set initial view
  navigateTo('home');
}
