// GitHub Context Helper - Main Content Script
(function() {
  'use strict';

  // Configuration
  const CONFIG = {
    panelId: 'GitGuide-Panel',
    storageKey: 'github-guide-panel-state',
    highlightClass: 'github-guide-highlight',
    tooltipClass: 'github-guide-tooltip'
  };

  // Context Explainer Database
  const ContextExplainer = {
    // URL pattern matchers with their explanations
    patterns: [
      {
        name: 'merge-conflict',
        test: (url) => url.includes('/conflicts') || document.querySelector('.merge-conflict'),
        highlight: () => highlightMergeConflicts(),
        explanation: {
          title: '🔀 Merge Conflict Detected',
          message: 'Git is confused about which changes to keep. Don\'t worry, this is fixable!',
          steps: [
            'Look for the <<<<<<< and >>>>>>> markers (highlighted in yellow)',
            'The section between <<<<<<< and ======= is YOUR current changes',
            'The section between ======= and >>>>>>> is the incoming changes',
            'Delete the markers AND the version you DON\'T want to keep',
            'Save the file and commit the resolved version'
          ],
          video: 'https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/addressing-merge-conflicts'
        }
      },
      {
        name: 'pull-request',
        test: (url) => url.includes('/pull/') || document.querySelector('.pull-request-tab-content'),
        highlight: () => highlightPRElements(),
        explanation: {
          title: '🔄 Pull Request Helper',
          message: 'You\'re asking to merge your changes into another branch',
          steps: [
            'Reviewers: Add teammates to check your code (highlighted in blue)',
            'Labels: Categorize your PR (bug, enhancement, etc.) - highlighted in green',
            'Make sure all checks pass before merging',
            'Write a clear description of what you changed and why'
          ],
          video: 'https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests'
        }
      },
      {
        name: 'branch-strategy',
        test: (url) => url.match(/^https?:\/\/github\.com\/[^\/]+\/[^\/]+\/?$/) && !url.includes('/pull/'),
        highlight: () => highlightBranchDropdown(),
        explanation: {
          title: '🌿 Branch Strategy Guide',
          message: 'Branches let you work on different versions of your project',
          steps: [
            'Main branch: The official, stable version of your project',
            'Your own branches: Safe spaces to experiment and develop features',
            'Click the branch dropdown to switch or create branches',
            'Create a new branch when starting a new feature or fix'
          ],
          video: 'https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-branches'
        }
      },
      {
        name: 'new-file',
        test: (url) => url.includes('/new/') || document.querySelector('.new-file-form'),
        highlight: () => highlightNewFileElements(),
        explanation: {
          title: '📝 Creating a New File',
          message: 'Adding new files to your repository is easy!',
          steps: [
            'Name your file with the correct extension (.js, .py, .md, etc.)',
            'Write your content in the editor',
            'Add a commit message describing what you\'re adding',
            'Choose whether to commit directly or create a new branch'
          ],
          video: 'https://docs.github.com/en/repositories/working-with-files/managing-files/creating-new-files'
        }
      },
      {
        name: 'issue-tracker',
        test: (url) => url.includes('/issues') || document.querySelector('.issues-listing'),
        highlight: () => highlightIssues(),
        explanation: {
          title: '🎯 Issue Tracker Guide',
          message: 'Issues help you track bugs, features, and tasks',
          steps: [
            'Use labels to categorize issues (bug, enhancement, question)',
            'Assign issues to team members who should work on them',
            'Link pull requests to issues with keywords like "Fixes #123"',
            'Use milestones to group issues for specific releases'
          ],
          video: 'https://docs.github.com/en/issues/tracking-your-work-with-issues/about-issues'
        }
      },
      {
        name: 'actions',
        test: (url) => url.includes('/actions') || document.querySelector('.actions-workflow-list'),
        highlight: () => highlightActions(),
        explanation: {
          title: '⚡ GitHub Actions',
          message: 'Automate your workflow with CI/CD pipelines',
          steps: [
            'Workflows are automated processes defined in .github/workflows',
            'Actions trigger on events like push, pull request, or schedule',
            'Monitor workflow runs here for successes or failures',
            'Click on any workflow to see detailed logs'
          ],
          video: 'https://docs.github.com/en/actions/learn-github-actions/understanding-github-actions'
        }
      }
    ],

    // Get explanation based on current URL
    getCurrentExplanation() {
      const url = window.location.href;
      const matched = this.patterns.find(pattern => pattern.test(url));
      return matched ? matched.explanation : null;
    },

    // Get highlight function based on current URL
    getCurrentHighlighter() {
      const url = window.location.href;
      const matched = this.patterns.find(pattern => pattern.test(url));
      return matched ? matched.highlight : () => {};
    }
  };

  // Highlighting Functions
  function highlightMergeConflicts() {
    // Find all conflict markers in code
    document.querySelectorAll('.blob-code-inner').forEach(line => {
      const text = line.textContent;
      if (text.includes('<<<<<<<') || text.includes('=======') || text.includes('>>>>>>>')) {
        line.classList.add('merge-conflict-highlight');
        
        // Add tooltip on hover
        line.setAttribute('title', 'Conflict marker - part of merge conflict resolution');
        
        // Create visual marker
        const marker = document.createElement('span');
        marker.className = 'conflict-marker-badge';
        marker.textContent = '⚠️ Conflict';
        line.prepend(marker);
      }
    });

    // Highlight the entire conflict section
    document.querySelectorAll('.merge-conflict, .conflict-zone').forEach(el => {
      el.classList.add('conflict-section-highlight');
    });
  }

  function highlightPRElements() {
    // Highlight reviewers section
    const reviewersSection = document.querySelector('.reviewers-select-menu, .js-reviewers-select-menu');
    if (reviewersSection) {
      reviewersSection.classList.add('pr-reviewers-highlight');
      
      // Add floating label
      addFloatingLabel(reviewersSection, '👥 Add reviewers here', 'reviewers-label');
    }

    // Highlight labels section
    const labelsSection = document.querySelector('.labels-select-menu, .js-labels-select-menu');
    if (labelsSection) {
      labelsSection.classList.add('pr-labels-highlight');
      addFloatingLabel(labelsSection, '🏷️ Categorize with labels', 'labels-label');
    }

    // Highlight merge button for beginners
    const mergeButton = document.querySelector('.merge-message, .merge-box');
    if (mergeButton && !mergeButton.querySelector('.guide-note')) {
      const note = document.createElement('div');
      note.className = 'pr-merge-guide';
      note.innerHTML = '💡 Make sure all checks pass before merging!';
      mergeButton.prepend(note);
    }
  }

  function highlightBranchDropdown() {
    const branchDropdown = document.querySelector('.branch-select-menu, .js-branch-select-menu');
    if (branchDropdown) {
      branchDropdown.classList.add('branch-highlight');
      
      // Create animated pulse effect
      const pulse = document.createElement('div');
      pulse.className = 'branch-pulse';
      branchDropdown.appendChild(pulse);

      // Add explanation tooltip
      const tooltip = document.createElement('div');
      tooltip.className = 'branch-tooltip';
      tooltip.innerHTML = '🌿 Click here to switch or create branches';
      branchDropdown.appendChild(tooltip);
    }
  }

  function highlightNewFileElements() {
    // Highlight filename input
    const filenameInput = document.querySelector('#filename, .filename-input');
    if (filenameInput) {
      filenameInput.classList.add('filename-highlight');
      addFloatingLabel(filenameInput, '📁 Name your file with extension', 'filename-label');
    }

    // Highlight commit message area
    const commitMessage = document.querySelector('#commit-summary-input, .commit-message-input');
    if (commitMessage) {
      commitMessage.classList.add('commit-highlight');
      addFloatingLabel(commitMessage, '✏️ Describe what you\'re adding', 'commit-label');
    }
  }

  function highlightIssues() {
    // Highlight new issue button
    const newIssueBtn = document.querySelector('.btn-primary[href*="/issues/new"]');
    if (newIssueBtn) {
      newIssueBtn.classList.add('new-issue-highlight');
    }

    // Highlight label filters
    document.querySelectorAll('.labels-select, .issue-label').forEach(label => {
      label.classList.add('issue-label-highlight');
    });
  }

  function highlightActions() {
    // Highlight workflow runs
    document.querySelectorAll('.workflow-run, .check-suite').forEach(run => {
      run.classList.add('workflow-highlight');
    });
  }

  // UI Helper Functions
  function addFloatingLabel(element, text, className) {
    if (!element || element.querySelector(`.${className}`)) return;
    
    const label = document.createElement('div');
    label.className = `floating-guide-label ${className}`;
    label.textContent = text;
    element.style.position = 'relative';
    element.appendChild(label);
  }

  // Panel Management
  function createGuidePanel(explanation) {
    // Remove existing panel if any
    const existingPanel = document.getElementById(CONFIG.panelId);
    if (existingPanel) existingPanel.remove();

    // Create panel container
    const panel = document.createElement('div');
    panel.id = CONFIG.panelId;
    panel.className = 'gitguide-panel';

    // Panel header with controls
    const header = document.createElement('div');
    header.className = 'gitguide-header';
    
    const title = document.createElement('h3');
    title.className = 'gitguide-title';
    title.textContent = '🤖 GitHub Guide';
    
    const controls = document.createElement('div');
    controls.className = 'gitguide-controls';
    
    const minimizeBtn = document.createElement('button');
    minimizeBtn.className = 'gitguide-minimize';
    minimizeBtn.innerHTML = '−';
    minimizeBtn.setAttribute('aria-label', 'Minimize guide');
    
    const closeBtn = document.createElement('button');
    closeBtn.className = 'gitguide-close';
    closeBtn.innerHTML = '×';
    closeBtn.setAttribute('aria-label', 'Hide guide');
    
    controls.appendChild(minimizeBtn);
    controls.appendChild(closeBtn);
    header.appendChild(title);
    header.appendChild(controls);
    
    // Panel content
    const content = document.createElement('div');
    content.className = 'gitguide-content';

    if (explanation) {
      content.innerHTML = `
        <div class="gitguide-message">${explanation.message}</div>
        <div class="gitguide-section">
          <h4>📋 Quick Steps:</h4>
          <ul class="gitguide-steps">
            ${explanation.steps.map(step => `<li>${step}</li>`).join('')}
          </ul>
        </div>
        <div class="gitguide-footer">
          <a href="${explanation.video}" target="_blank" rel="noopener noreferrer" class="gitguide-link">
            📚 Learn more in GitHub Docs
          </a>
        </div>
      `;
    } else {
      content.innerHTML = `
        <div class="gitguide-message">
          👋 Welcome to GitHub! Navigate to different sections for guided help.
        </div>
        <div class="gitguide-shortcuts">
          <h4>📌 Available Guides:</h4>
          <ul>
            <li>🔀 Merge Conflicts</li>
            <li>🔄 Pull Requests</li>
            <li>🌿 Branch Management</li>
            <li>📝 New Files</li>
            <li>🎯 Issues</li>
            <li>⚡ Actions</li>
          </ul>
        </div>
      `;
    }

    // Minimized state (just a button)
    const minimizedBtn = document.createElement('button');
    minimizedBtn.className = 'gitguide-minimized-btn';
    minimizedBtn.innerHTML = '?';
    minimizedBtn.setAttribute('aria-label', 'Show GitHub guide');
    minimizedBtn.style.display = 'none';

    // Assemble panel
    panel.appendChild(header);
    panel.appendChild(content);
    panel.appendChild(minimizedBtn);
    document.body.appendChild(panel);

    // Load saved state
    loadPanelState(panel, minimizedBtn);

    // Event listeners
    minimizeBtn.addEventListener('click', () => toggleMinimize(panel, minimizedBtn));
    closeBtn.addEventListener('click', () => toggleHide(panel, minimizedBtn));
    minimizedBtn.addEventListener('click', () => toggleShow(panel, minimizedBtn));

    return panel;
  }

  function toggleMinimize(panel, minimizedBtn) {
    panel.classList.toggle('minimized');
    const isMinimized = panel.classList.contains('minimized');
    
    if (isMinimized) {
      panel.querySelector('.gitguide-content').style.display = 'none';
    } else {
      panel.querySelector('.gitguide-content').style.display = 'block';
    }
    
    savePanelState({ minimized: isMinimized, hidden: false });
  }

  function toggleHide(panel, minimizedBtn) {
    panel.style.display = 'none';
    minimizedBtn.style.display = 'flex';
    savePanelState({ hidden: true, minimized: false });
  }

  function toggleShow(panel, minimizedBtn) {
    panel.style.display = 'flex';
    minimizedBtn.style.display = 'none';
    savePanelState({ hidden: false, minimized: false });
  }

  function savePanelState(state) {
    try {
      localStorage.setItem(CONFIG.storageKey, JSON.stringify(state));
    } catch (e) {
      console.debug('Could not save panel state:', e);
    }
  }

  function loadPanelState(panel, minimizedBtn) {
    try {
      const saved = localStorage.getItem(CONFIG.storageKey);
      if (saved) {
        const state = JSON.parse(saved);
        if (state.hidden) {
          panel.style.display = 'none';
          minimizedBtn.style.display = 'flex';
        } else if (state.minimized) {
          panel.classList.add('minimized');
          panel.querySelector('.gitguide-content').style.display = 'none';
        }
      }
    } catch (e) {
      console.debug('Could not load panel state:', e);
    }
  }

  // Main initialization
  function initialize() {
    // Clear previous highlights
    clearHighlights();

    // Get current context explanation
    const explanation = ContextExplainer.getCurrentExplanation();
    
    // Create or update panel
    const panel = createGuidePanel(explanation);

    // Apply context-specific highlights
    const highlighter = ContextExplainer.getCurrentHighlighter();
    if (highlighter) {
      highlighter();
    }

    // Watch for URL changes (SPA navigation)
    let lastUrl = location.href;
    new MutationObserver(() => {
      const url = location.href;
      if (url !== lastUrl) {
        lastUrl = url;
        setTimeout(initialize, 100); // Re-initialize after navigation
      }
    }).observe(document, { subtree: true, childList: true });

    // Watch for dynamic content loading
    observeDynamicContent();
  }

  function clearHighlights() {
    // Remove all guide-related classes and elements
    document.querySelectorAll('.github-guide-highlight, .merge-conflict-highlight, .conflict-section-highlight, .pr-reviewers-highlight, .pr-labels-highlight, .branch-highlight, .filename-highlight, .commit-highlight, .new-issue-highlight, .issue-label-highlight, .workflow-highlight').forEach(el => {
      el.classList.remove(
        'github-guide-highlight',
        'merge-conflict-highlight',
        'conflict-section-highlight',
        'pr-reviewers-highlight',
        'pr-labels-highlight',
        'branch-highlight',
        'filename-highlight',
        'commit-highlight',
        'new-issue-highlight',
        'issue-label-highlight',
        'workflow-highlight'
      );
    });

    // Remove floating labels
    document.querySelectorAll('.floating-guide-label, .pr-merge-guide, .branch-tooltip, .conflict-marker-badge').forEach(el => el.remove());
  }

  function observeDynamicContent() {
    // Observe for content changes that might need highlighting
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.addedNodes.length > 0) {
          const highlighter = ContextExplainer.getCurrentHighlighter();
          if (highlighter) {
            setTimeout(highlighter, 50);
          }
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  // Start the extension
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
  } else {
    initialize();
  }
})();
