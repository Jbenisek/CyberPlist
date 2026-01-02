(function() {

// ==================== VERSION ====================
const CYBERPLIST_VERSION = '1.0.7';
const CYBERPLIST_AUTHOR = 'CyberAxe (OutLandishlyCrafted)';
const CYBERPLIST_WEBSITE = 'www.OutLandishlyCrafted.com';

let playAllAction;
let stopPlaylistAction;
let aboutAction;
let isPlaylistRunning = false;
let currentAnimationIndex = 0;
let playlistTimeout = null;
let isTransitioning = false; // Flag to ignore our own selection changes

BBPlugin.register('cyber_plist', {
    title: 'CyberPlist',
    author: CYBERPLIST_AUTHOR + ' - ' + CYBERPLIST_WEBSITE,
    description: 'Play all animations in sequence like a playlist',
    icon: 'playlist_play',
    version: CYBERPLIST_VERSION,
    variant: 'both',
    about: `
# CyberPlist v${CYBERPLIST_VERSION}

**Play all animations in sequence!**

## Features
- Play All button to play animations in sequence
- Progress display (e.g., "Playing 3/10: walk_cycle")
- Auto-loops back to start when finished
- Click again to stop

## How to Use
1. Open a model with animations
2. Go to Animation menu
3. Click <i class="material-icons">playlist_play</i> Play All Animations (Right of Search)
4. Click again to stop

## Known Issues
1. Only stops when you click "Play All" again
2. Changing tabs while playing doesn't stop it
3. Using per-animation pause doesn't stop it
4. Always starts from the first animation, not the currently selected one

## Author
**${CYBERPLIST_AUTHOR}**
[${CYBERPLIST_WEBSITE}](https://${CYBERPLIST_WEBSITE})

CyberAxe creator of many Bedrock Addons and 100+ blockbench guides and Development is back with crazy and sometimes useful Plugins for Blockbench. Check out the other Plugins and Guides on the website or youtube channels

## Support
Donation and Support Welcome
Contact CyberAxe@OutLandishlyCrafted.com if you'd like to help.

---
*Made with 💥 by CyberAxe*
    `,
    
    onload() {
        // Play All Animations action - toggle on/off
        playAllAction = new Action('play_all_animations', {
            name: 'Play All Animations',
            icon: 'playlist_play',
            description: 'Play all animations in sequence, click again to stop',
            category: 'animation',
            condition: () => Format.animation_mode && Animator.animations.length > 0,
            click: function() {
                if (isPlaylistRunning) {
                    stopPlaylist();
                } else {
                    startPlaylist();
                }
            }
        });
        
        // Stop Playlist action
        stopPlaylistAction = new Action('stop_playlist', {
            name: 'Stop Playlist',
            icon: 'stop',
            description: 'Stop the animation playlist',
            category: 'animation',
            condition: () => isPlaylistRunning,
            click: function() {
                stopPlaylist();
            }
        });
        
        // About action
        aboutAction = new Action('cyber_plist_about', {
            name: 'CyberPlist - About',
            icon: 'info',
            description: 'About CyberPlist plugin',
            click: function() {
                showAboutDialog();
            }
        });
        
        // Add to animation menu
        MenuBar.addAction(playAllAction, 'animation');
        MenuBar.addAction(stopPlaylistAction, 'animation');
        MenuBar.addAction(aboutAction, 'help.about_plugins');
        
        // Add to toolbar if possible
        if (Toolbars.animations) {
            Toolbars.animations.add(playAllAction);
        }
    },
    
    onunload() {
        stopPlaylist();
        playAllAction.delete();
        stopPlaylistAction.delete();
        aboutAction.delete();
    }
});

function startPlaylist() {
    if (Animator.animations.length === 0) {
        Blockbench.showQuickMessage('No animations to play');
        return;
    }
    
    isPlaylistRunning = true;
    isTransitioning = false;
    currentAnimationIndex = 0;
    
    Blockbench.showQuickMessage('▶ Playlist started - ' + Animator.animations.length + ' animations (click again to stop)');
    
    playCurrentAnimation();
}

function stopPlaylist() {
    if (!isPlaylistRunning) return;
    
    isPlaylistRunning = false;
    isTransitioning = false;
    currentAnimationIndex = 0;
    
    // Clear timeout
    if (playlistTimeout) {
        clearTimeout(playlistTimeout);
        playlistTimeout = null;
    }
    
    // Stop current animation
    Timeline.pause();
    
    Blockbench.showQuickMessage('⏹ Playlist stopped');
}

function playCurrentAnimation() {
    if (!isPlaylistRunning) return;
    
    const animations = Animator.animations;
    if (animations.length === 0) {
        stopPlaylist();
        return;
    }
    
    // Wrap around to beginning
    if (currentAnimationIndex >= animations.length) {
        currentAnimationIndex = 0;
    }
    
    const animation = animations[currentAnimationIndex];
    
    // Select and play this animation
    animation.select();
    
    // Set up end detection
    setupAnimationEndDetection(animation);
    
    // Play the animation using Timeline
    Timeline.start();
    
    const animNum = currentAnimationIndex + 1;
    const total = animations.length;
    Blockbench.showQuickMessage(`▶ Playing ${animNum}/${total}: ${animation.name}`);
}

function setupAnimationEndDetection(animation) {
    // Clear existing timeout
    if (playlistTimeout) {
        clearTimeout(playlistTimeout);
    }
    
    // Calculate animation duration
    const duration = animation.length * 1000; // Convert to ms
    
    // Use timeout to detect end
    playlistTimeout = setTimeout(() => {
        if (!isPlaylistRunning) return;
        
        // Move to next animation
        currentAnimationIndex++;
        
        // Small delay between animations
        playlistTimeout = setTimeout(() => {
            playCurrentAnimation();
        }, 100);
        
    }, duration + 50); // Add small buffer
}

function showAboutDialog() {
    new Dialog({
        id: 'cyber_plist_about_dialog',
        title: 'About CyberPlist',
        width: 400,
        lines: [
            `<div style="text-align: center; padding: 10px;">`,
            `<h2 style="margin: 0;">🎬 CyberPlist</h2>`,
            `<p style="color: #888; margin: 5px 0;">Version ${CYBERPLIST_VERSION}</p>`,
            `<hr style="border-color: #444; margin: 15px 0;">`,
            `<p><strong>Play all animations in sequence!</strong></p>`,
            `<hr style="border-color: #444; margin: 15px 0;">`,
            `<p style="margin: 5px 0;"><strong>Author:</strong> ${CYBERPLIST_AUTHOR}</p>`,
            `<p style="margin: 5px 0;"><a href="https://${CYBERPLIST_WEBSITE}" style="color: #3e90ff;">${CYBERPLIST_WEBSITE}</a></p>`,
            `<hr style="border-color: #444; margin: 15px 0;">`,
            `<p style="color: #666; font-size: 11px;">Made with 💥 by CyberAxe</p>`,
            `</div>`
        ],
        buttons: ['Close']
    }).show();
}

})();
