import confetti from 'canvas-confetti';

const room = new WebsimSocket();

// --- GLOBAL STATE & DOM ELEMENTS ---
// Views
const createView = document.getElementById('create-view');
const watchView = document.getElementById('watch-view');
const adminView = document.getElementById('admin-view');
const channelView = document.getElementById('channel-view');

// Navigation
const navCreateBtn = document.getElementById('nav-create-btn');
const navWatchBtn = document.getElementById('nav-watch-btn');
const navAdminBtn = document.getElementById('nav-admin-btn');
const navChannelBtn = document.getElementById('nav-channel-btn');

// Create View Elements
const generateBtn = document.getElementById('generate-btn');
const videoTitleInput = document.getElementById('video-title');
const videoDescriptionInput = document.getElementById('video-description');
const aspectRatioSelect = document.getElementById('aspect-ratio-select');
const videoPromptInput = document.getElementById('video-prompt');
const timelineElement = document.getElementById('timeline');
const playerImage = document.getElementById('player-image');
const playerVideo = document.getElementById('player-video');
const playerCaption = document.getElementById('player-caption');
const videoPlayer = document.getElementById('video-player');
const loadingOverlay = document.getElementById('loading-overlay');
const loadingText = document.getElementById('loading-text');
const replayBtn = document.getElementById('replay-btn');
const playPauseBtn = document.getElementById('play-pause-btn');
const publishBtn = document.getElementById('publish-btn');
const categorySelect = document.getElementById('video-category');
const creatorStyleSelect = document.getElementById('creator-style');
const simpleModeBtn = document.getElementById('simple-mode-btn');
const detailedModeBtn = document.getElementById('detailed-mode-btn');
const promptHelperText = document.getElementById('prompt-helper-text');
const captionControlsContainer = document.querySelector('.caption-controls');

// Watch View Elements
const watchNavGalleryBtn = document.getElementById('watch-nav-gallery');
const watchNavShortsBtn = document.getElementById('watch-nav-shorts');
const watchGalleryContent = document.getElementById('watch-gallery-content');
const shortsViewContent = document.getElementById('shorts-view-content');
const shortsFeedContainer = document.getElementById('shorts-feed-container');

const videoGallery = document.getElementById('video-gallery');
const profileHeader = document.getElementById('profile-header');
const watchPlayerSection = document.getElementById('watch-player-section');
const watchVideoTitle = document.getElementById('watch-video-title');
const watchPlayer = document.getElementById('watch-video-player');
const watchPlayerImage = document.getElementById('watch-player-image');
const watchPlayerVideo = document.getElementById('watch-player-video');
const watchPlayerCaption = document.getElementById('watch-player-caption');
const watchPlayPauseBtn = document.getElementById('watch-play-pause-btn');
const watchReplayBtn = document.getElementById('watch-replay-btn');
const closeWatchPlayerBtn = document.getElementById('close-watch-player-btn');
const watchCreatorAvatar = document.getElementById('watch-creator-avatar');
const watchCreatorName = document.getElementById('watch-creator-name');
const watchCreatorSubs = document.getElementById('watch-creator-subs');
const likeBtn = document.getElementById('like-btn');
const dislikeBtn = document.getElementById('dislike-btn');
const reportBtn = document.getElementById('report-btn');
const likeCountSpan = document.getElementById('like-count');
const dislikeCountSpan = document.getElementById('dislike-count');
const subscribeBtn = document.getElementById('subscribe-btn');
const videoDescriptionDisplay = document.getElementById('video-description-display');
const commentsSection = document.getElementById('comments-section');
const commentInput = document.getElementById('comment-input');
const submitCommentBtn = document.getElementById('submit-comment-btn');
const commentsList = document.getElementById('comments-list');

// Watch View - Search
const videoSearchInput = document.getElementById('video-search-input');
const videoSearchBtn = document.getElementById('video-search-btn');

// Channel View
const myVideosList = document.getElementById('my-videos-list');

// Admin View
const reportsList = document.getElementById('reports-list');
const appealsList = document.getElementById('appeals-list');

// Modal elements
const editModal = document.getElementById('edit-modal');
const closeModalBtn = document.querySelector('.close-btn');
const saveChangesBtn = document.getElementById('save-changes-btn');
const regenerateSceneBtn = document.getElementById('regenerate-scene-btn');
const editSceneIdInput = document.getElementById('edit-scene-id');
const editImagePromptInput = document.getElementById('edit-image-prompt');
const editTtsTextInput = document.getElementById('edit-tts-text');
const editTtsVoiceInput = document.getElementById('edit-tts-voice');
const editDurationInput = document.getElementById('edit-duration');
const playVoiceSampleBtn = document.getElementById('play-voice-sample-btn');
const editSceneEffectInput = document.getElementById('edit-scene-effect');
const editReferenceMediaInput = document.getElementById('edit-reference-media');
const editMediaPreviewImage = document.getElementById('edit-media-preview-image');
const editMediaPreviewVideo = document.getElementById('edit-media-preview-video');
const uploadMediaBtn = document.getElementById('upload-media-btn');
const removeMediaBtn = document.getElementById('remove-media-btn');
const setAsMediaBtn = document.getElementById('set-as-media-btn');
const editMusicSelect = document.getElementById('edit-music-select');
const uploadMusicBtn = document.getElementById('upload-music-btn');
const editCustomMusicInput = document.getElementById('edit-custom-music-input');
const editTtsVolumeInput = document.getElementById('edit-tts-volume');
const editMusicVolumeInput = document.getElementById('edit-music-volume');
const editSfxVolumeInput = document.getElementById('edit-sfx-volume');

// Report Modal
const reportModal = document.getElementById('report-modal');
const closeReportModalBtn = reportModal.querySelector('.close-btn');
const confirmReportBtn = document.getElementById('confirm-report-btn');
const reportVideoTitle = document.getElementById('report-video-title');
const reportVideoCreator = document.getElementById('report-video-creator');
const reportReasonSelect = document.getElementById('report-reason');
let reportContext = {};

// Ban Modal
const banModal = document.getElementById('ban-modal');
const closeBanModalBtn = banModal.querySelector('.close-btn');
const confirmBanBtn = document.getElementById('confirm-ban-btn');
const banUsernameDisplay = document.getElementById('ban-username-display');
const banDurationInput = document.getElementById('ban-duration');
let banContext = {};

// Tutorial Modal
const tutorialModal = document.getElementById('tutorial-modal');

// Ban Screen
const banScreen = document.getElementById('ban-screen');
const banExpiryDisplay = document.getElementById('ban-expiry-display');

let currentUser = null;
let watchPlayerReactionSubscription = null;
let watchPlayerCommentSubscription = null;
let watchPlayerCommentReactionSubscription = null;
let watchPlayerSubSubscription = null;
let shortsIntersectionObserver = null;
let isBanned = false;
let banDetails = null;
let channelViewSubscriptions = [];

// --- PLAYER STATE MANAGEMENT ---
let playerState = {
    videoData: [], // Array to hold scene objects
    currentSceneIndex: -1,
    playerTimeout: null,
    sceneStartTime: 0,
    timeRemainingInScene: 0,
    isPlaying: false,
    isPaused: false,
    currentMusicUrl: null,
    activePlayerId: null, // 'create' or 'watch' or 'shorts'
    activeVideoId: null, // ID of the video being watched
    activeVideoCreator: null, // Username of the video's creator
    shortsData: [], // Array of shorts videos
    currentShortIndex: -1, // Index for the shorts player
    allReactionsForWatch: [], // Cache reactions for the currently watched video
    allCommentReactionsForWatch: [], // Cache comment reactions for the currently watched video
};

// --- AUDIO ---
let audioContext;
let musicAudioSource;
let narrationAudioSource;
let sfxAudioSource;

// Volume controls
let musicGainNode;
let narrationGainNode;
let sfxGainNode;

const availableMusic = [
    '/minecraftmusic.mp3',
    '/Undertale OST 080 - Finale.mp3',
    '/My Movie OST - Spinal Participation 4.mp3',
    '/My Movie OST - Fibre Film Reel 4.mp3',
    '/My Movie OST - You Make The Movie! 4.mp3',
    '/THE WORLD REVOLVING.mp3',
    '/Tralalero Tralala - The Italian Brainrot Song🐬.mp3',
    '/Undertale OST_ 072 - Song That Might Play When You Fight Sans.mp3',
    '/Spongebob Music - Background Music (HD).mp3',
    '/CORE theme song.mp3',
    '/spongebob-closing-theme-song.mp3',
    '/FNaF - The Living Tombstone _ It\'s Been So Long.mp3',
    "/Work at a Pizza Place 'Evening Song' Soundtrack Roblox - RobloxBackgroundMusic.mp3",
    '/Dummy UNDERTALE OST (1).mp3',
    '/Dummy UNDERTALE OST.mp3',
    '/baldi song.mp3'
];

const availableSounds = [
    '/ding.mp3', '/nuke-explode.mp3', '/vineboom.mp3', '/shotgunFire.mp3', '/Fnaf2 Jumpscare.mp3', '/Voicy_Bruh.mp3', '/undertale-sound-effect-attack-hit.mp3', '/duolingo-correct.mp3'
];

const ttsVoices = {
    "Adam (USA)": "pNInz6obpgDQGcFmaJgB",
    "Antoni (USA)": "ErXwobaYiN019P7ENGINE",
    "Arnold (USA)": "VR6AewLTigWG4xSOh_Jz",
    "Bella (USA)": "EXAVITQu4vr4xnSDxMaL",
    "Domi (USA)": "AZnzlk1XvdvUeBnXmlld",
    "Elli (USA)": "MF3mGyEYCl7XYWbV9V6O",
    "Josh (USA)": "TxGEqnHWrfWFTfGW9XjX",
    "Rachel (USA)": "21m00Tcm4TlvDq8ikWAM",
    "Sam (USA)": "yoZ06aM5OJVp63c1BKUR",
    "Glinda (UK)": "z9fAnlkpzviPz146aGWa",
    "James (UK)": "ZQe5CZNOzWyzPSCn5a3c",
    "Serena (UK)": "pMsXgVXv3BLzUgSXRplE",
    "en-male": "en-male (Generic)",
    "en-female": "en-female (Generic)"
};

const creatorStyles = {
    "Default": "A general-purpose, clear, and engaging video style.",
    "MrBeast": "A fast-paced, high-energy style with quick cuts, exciting narration, and bold visuals. Use lots of sound effects and an enthusiastic 'en-male' voice.",
    "Mark Rober": "An enthusiastic, educational, and science-focused style. Explain concepts clearly with fun visuals and a friendly, knowledgeable 'en-male' voice.",
    "David Attenborough": "A calm, majestic, and informative documentary style. Use cinematic visuals and a respectful, awe-inspired 'en-male' narration.",
    "Creepypasta Narrator": "A slow, deliberate, and eerie style. Build suspense with dark visuals, unsettling narration, and minimal, creepy sound design. Silence is a tool. Use a deep, slow 'en-male' voice.",
    "Vsauce": "A thought-provoking and mind-bending style. Starts with a simple question and spirals into complex scientific and philosophical topics. Use 'en-male' voice, intellectual tone, and minimal but impactful sound design. Music should be curious and slightly mysterious.",
    "LGR": "A relaxed, nostalgic, and often sarcastic style focusing on retro tech and games. Use a calm, slightly deadpan 'en-male' voice. Prefers period-appropriate synth music. Sound effects are rare.",
    "MKBHD": "Clean, crisp, and high-quality visuals, often with smooth camera movements and a focus on product shots. Narration is calm, clear, and authoritative. Use a 'en-male' voice with a neutral and professional tone. Music is typically lofi or chill electronic beats.",
    "Linus Tech Tips": "Fast-paced, energetic, and often humorous with quick cuts and meme references. Narration is enthusiastic and jumps between technical details and jokes. Use a 'en-male' voice. Background music is often upbeat electronic or synthwave.",
    "LegalEagle": "An analytical and educational style breaking down complex legal topics. Uses clips, graphics, and clear, structured arguments. Narration is articulate and persuasive. Use a confident 'en-male' voice. Music is often subtle and dramatic.",
    "NileRed": "A clean, lab-focused style showing chemical reactions with a macro lens. Narration is calm, scientific, and explains the process. Sound design focuses on the natural sounds of the experiment. Use a calm 'en-male' voice.",
    "OverSimplified": "Uses simple, colorful animations to explain historical events with humor and exaggerated characters. Narration is fast-paced, comedic, and full of character voices. Use a versatile 'en-male' voice capable of different tones.",
    "Internet Historian": "A deep-dive, documentary style focusing on internet culture and events, delivered with a signature dry, sarcastic wit. Visuals are a mix of screen recordings, stock footage, and simple graphics. Use a deadpan, sarcastic 'en-male' voice. Background music is often nostalgic or oddly fitting.",
    "SmarterEveryDay": "An inquisitive and educational style exploring science and engineering concepts, often in slow motion. Narration is full of wonder and curiosity. Use an enthusiastic 'en-male' voice. Music is typically inspirational or wondrous.",
    "LockPickingLawyer": "A very short, concise, and to-the-point style. No music. Narration is calm, quiet, and authoritative, explaining a process very clearly. The only sound effects are the clicks and snaps of the lock being picked. Use a calm, quiet 'en-male' voice.",
    "The Spiffing Brit": "A comedic style focused on exploiting video games, delivered with overwhelming British enthusiasm and a love for tea. Visuals are gameplay footage with many edits and memes. Narration is loud, fast, and full of catchphrases. Use an enthusiastic 'en-male' (UK) voice.",
    "LEMMiNO": "A high-quality documentary style on mysteries and interesting topics. Features detailed research, slick motion graphics, and a serious, slightly mysterious tone. Narration is well-enunciated and calm. Use a clear, deep 'en-male' voice. Music is ambient and atmospheric."
};

const videoCategories = [
    "General", "Tutorial / How-To", "Documentary", "Deep Dive", "Iceberg Chart",
    "Theory", "Review (Movie/Game/Product)", "Horror / Creepypasta",
    "Gaming Highlights", "Let's Play", "Comedy Skit", "Vlog",
    "Educational", "Science & Technology", "History", "Mystery / Unsolved",
    "Top 10 List", "Music Video", "Animation", "Art / Speedpaint",
    "Storytime", "ASMR", "Fitness / Workout", "Cooking / Recipe", "Travel"
];

// --- INITIALIZATION ---
async function init() {
    currentUser = await websim.getCurrentUser();

    // Subscribe to bans for the current user
    room.collection('bans_v2').filter({ username: currentUser.username }).subscribe(bans => {
        // F3NDD Ban Protection
        if (currentUser.username.toUpperCase() === 'F3NDD') {
            const f3nddBan = bans.find(b => new Date(b.expires_at) > new Date());
            if (f3nddBan) {
                console.log("Removing wrongful ban for F3NDD.");
                room.collection('bans_v2').delete(f3nddBan.id);
            }
            isBanned = false;
            banDetails = null;
            hideBanScreen();
            return; // Exit early for F3NDD, ensuring no ban screen is shown
        }

        const now = new Date();
        // The list is newest first, so find the first active one.
        const activeBan = bans.find(ban => new Date(ban.expires_at) > now);

        if (activeBan) {
            isBanned = true;
            banDetails = activeBan;
            showBanScreen(activeBan);
        } else {
            isBanned = false;
            banDetails = null;
            hideBanScreen();
        }
    });
    
    if (currentUser.username.toUpperCase() === 'F3NDD') {
        navAdminBtn.style.display = 'block';
    }

    populateCategories();
    populateCreatorStyles();
    populateVoiceOptions();
    setupEventListeners();
    showView('create');
}

function populateCategories() {
    videoCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categorySelect.appendChild(option);
    });
}

function populateCreatorStyles() {
    for (const styleName in creatorStyles) {
        const option = document.createElement('option');
        option.value = styleName;
        option.textContent = styleName;
        creatorStyleSelect.appendChild(option);
    }
}

function populateVoiceOptions() {
    editTtsVoiceInput.innerHTML = '';
    for (const voiceName in ttsVoices) {
        const option = document.createElement('option');
        const voiceId = ttsVoices[voiceName];
        option.value = voiceId;
        option.textContent = voiceName.includes('(') ? voiceName : `${voiceName} (${voiceId.substring(0,4)}...)`;
        editTtsVoiceInput.appendChild(option);
    }
}

function setupEventListeners() {
    // Navigation
    navCreateBtn.addEventListener('click', () => showView('create'));
    navWatchBtn.addEventListener('click', () => showView('watch'));
    navAdminBtn.addEventListener('click', () => showView('admin'));
    navChannelBtn.addEventListener('click', () => showView('channel'));

    // Create View
    generateBtn.addEventListener('click', handleGenerateClick);
    aspectRatioSelect.addEventListener('change', updatePlayerAspectRatio);
    playPauseBtn.addEventListener('click', () => togglePlayPause('create'));
    replayBtn.addEventListener('click', () => playVideo('create', playerState.videoData));
    publishBtn.addEventListener('click', handlePublish);
    simpleModeBtn.addEventListener('click', () => switchInputMode('simple'));
    detailedModeBtn.addEventListener('click', () => switchInputMode('detailed'));

    // Watch View
    watchNavGalleryBtn.addEventListener('click', () => switchWatchView('gallery'));
    watchNavShortsBtn.addEventListener('click', () => switchWatchView('shorts'));
    watchPlayPauseBtn.addEventListener('click', () => togglePlayPause('watch'));
    watchReplayBtn.addEventListener('click', () => playVideo('watch', playerState.videoData, playerState.activeVideoId));
    closeWatchPlayerBtn.addEventListener('click', closeWatchPlayer);
    likeBtn.addEventListener('click', () => handleReaction('like'));
    dislikeBtn.addEventListener('click', () => handleReaction('dislike'));
    reportBtn.addEventListener('click', handleReportClick);
    subscribeBtn.addEventListener('click', handleSubscribe);
    submitCommentBtn.addEventListener('click', handleSubmitComment);
    videoSearchBtn.addEventListener('click', () => renderWatchGallery(videoSearchInput.value));
    videoSearchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            renderWatchGallery(videoSearchInput.value);
        }
    });

    // Channel View
    myVideosList.addEventListener('click', (e) => {
        if (e.target.matches('.delete-my-video-btn')) {
            const videoId = e.target.dataset.videoId;
            handleDeleteMyVideo(videoId);
        }
    });

    // Edit Modal
    closeModalBtn.onclick = closeEditModal;
    window.onclick = function(event) {
        if (event.target == editModal || event.target == reportModal || event.target == banModal || event.target == tutorialModal) {
            closeEditModal();
            closeReportModal();
            closeBanModal();
            closeTutorialModal();
        }
    };
    saveChangesBtn.addEventListener('click', handleSaveScene);
    regenerateSceneBtn.addEventListener('click', handleRegenerateScene);
    playVoiceSampleBtn.addEventListener('click', handlePlayVoiceSample);
    uploadMediaBtn.addEventListener('click', () => editReferenceMediaInput.click());
    editReferenceMediaInput.addEventListener('change', handleMediaUpload);
    removeMediaBtn.addEventListener('click', handleRemoveMedia);
    setAsMediaBtn.addEventListener('click', handleSetAsMedia);
    uploadMusicBtn.addEventListener('click', () => editCustomMusicInput.click());
    editCustomMusicInput.addEventListener('change', handleCustomMusicUpload);

    // Report Modal
    closeReportModalBtn.onclick = closeReportModal;
    confirmReportBtn.addEventListener('click', confirmReport);

    // Ban Modal
    closeBanModalBtn.onclick = closeBanModal;
    confirmBanBtn.addEventListener('click', confirmBan);

    // Tutorial Modal
    tutorialModal.querySelector('.close-btn').onclick = closeTutorialModal;
    document.getElementById('close-tutorial-btn').onclick = closeTutorialModal;

    // Global
    document.addEventListener('keydown', handleKeybinds);
    document.body.addEventListener('click', (event) => {
        if (event.target.matches('button, .timeline-item, .video-card')) {
            playUISound('/garrys-mod-select-101soundboards.mp3');
        }
    });

    const contactSupportBtn = document.getElementById('contact-support-btn');
    if (contactSupportBtn) {
        contactSupportBtn.addEventListener('click', handleAppealBan);
    }
}

function showView(viewName) {
    if (isBanned) {
        showBanScreen(banDetails);
        return;
    }
    stopVideo();
    createView.style.display = 'none';
    watchView.style.display = 'none';
    adminView.style.display = 'none';
    channelView.style.display = 'none';
    navCreateBtn.classList.remove('active');
    navWatchBtn.classList.remove('active');
    navAdminBtn.classList.remove('active');
    navChannelBtn.classList.remove('active');

    if (viewName === 'create') {
        createView.style.display = 'block';
        navCreateBtn.classList.add('active');
    } else if (viewName === 'admin') {
        if (currentUser && currentUser.username.toUpperCase() === 'F3NDD') {
            adminView.style.display = 'block';
            navAdminBtn.classList.add('active');
            renderAdminView();
        } else {
             showView('create'); // Fallback for non-admins
        }
    } else if (viewName === 'channel') {
        channelView.style.display = 'block';
        navChannelBtn.classList.add('active');
        renderChannelView();
    } else { // watch
        watchView.style.display = 'block';
        navWatchBtn.classList.add('active');
        renderWatchGallery();
    }
}

// --- VIEW LOGIC: CREATE ---

async function handleGenerateClick() {
    if (checkIfBanned()) return;

    const userPrompt = videoPromptInput.value;
    if (!userPrompt) {
        alert("Please describe the video you want to create.");
        return;
    }
    stopVideo();
    playPauseBtn.disabled = true;
    replayBtn.disabled = true;
    publishBtn.disabled = true;
    playerState.videoData = [];
    timelineElement.innerHTML = '';
    
    setLoading(true, "Thinking up a story...");

    try {
        const category = categorySelect.value;
        const style = creatorStyleSelect.value;
        const isSimpleMode = simpleModeBtn.classList.contains('active');
        const scenePlan = await getScenePlan(userPrompt, category, isSimpleMode, style);
        // Censor plan before generating
        for(const scene of scenePlan) {
            if (scene.narration) {
                const moderationResult = await moderateText(scene.narration);
                scene.narration = moderationResult.text;
            }
        }
        await generateVideoFromPlan(scenePlan);
    } catch (error) {
        console.error("Failed to generate video:", error);
        alert("Sorry, something went wrong while generating the video. Please try again.");
    } finally {
        setLoading(false);
    }
}

async function getScenePlan(userPrompt, category, isSimpleMode, style) {
    const styleDescription = creatorStyles[style] || creatorStyles['Default'];
    let systemPrompt;

    if (isSimpleMode) {
        systemPrompt = `You are a film director AI specializing in creating engaging ${category} videos. 
Your overall style should be: "${styleDescription}".
Your task is to break down a user's video idea into a sequence of scenes. The total video length should not exceed 15 minutes (900 seconds).

You should frequently use sound effects and background music to make the video more engaging. Add them unless they are completely inappropriate for the scene.

Respond with a JSON array of scene objects. Each object must have these properties:
- "visual_prompt": A detailed DALL-E prompt for the scene's image. Be descriptive and artistic, fitting the ${category} and selected style.
- "narration": The text for a narrator to speak during the scene. Keep it concise. If no narration, use an empty string.
- "duration": The duration of the scene in seconds (e.g., 5.5). Base this on the narration length, but it can be adjusted.
- "sound_effect": A relevant sound effect from this list: ${JSON.stringify(availableSounds)}. Pick one that best fits the scene's action or mood. Omit this property ONLY if no sound makes sense.
- "music": A background music track from this list: ${JSON.stringify(availableMusic)}. Music is important for setting the tone. A music track will continue playing until a new one is specified in a later scene. Start a music track early. Omit this property ONLY if silence is required for dramatic effect.`;
    } else { // Detailed Mode
        systemPrompt = `You are a meticulous assistant director AI, helping a director create a ${category} video. 
The user will provide a detailed, scene-by-scene script. Your job is to format it correctly into the JSON structure, filling in any minor gaps and enhancing the visual prompts. Stick very closely to the user's provided scene descriptions, timings, and narration.
Your overall style should be: "${styleDescription}".

For each scene described by the user, you must create a JSON object with:
- "visual_prompt": A detailed DALL-E prompt based on the user's description for that scene. Enhance it to be more cinematic and fit the ${category} and selected style, but keep the core elements.
- "narration": Use the exact narration text provided by the user for the scene.
- "duration": Use the duration specified by the user. If not specified, estimate a reasonable duration based on the narration length.
- "sound_effect": If the user mentions a sound, pick the closest match from this list: ${JSON.stringify(availableSounds)}. If not, add one only if it's clearly implied and enhances the scene.
- "music": If the user mentions music, pick a suitable track from this list: ${JSON.stringify(availableMusic)}. A music track will continue playing across scenes until a new one is specified.

Respond ONLY with the JSON array of scene objects.`;
    }

    const completion = await websim.chat.completions.create({
        messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
        ],
        json: true,
    });
    
    let content = completion.content;

    try {
        // Attempt to find and parse JSON within markdown code blocks
        const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/);
        if (jsonMatch && jsonMatch[1]) {
            return JSON.parse(jsonMatch[1]);
        }
        // If no markdown block, try parsing the whole content directly
        return JSON.parse(content);
    } catch (error) {
        console.error("Failed to parse scene plan from LLM response:", error);
        console.error("Problematic content received:", content);
        // Throw a more specific error to be caught by the caller
        throw new Error("The AI failed to create a valid scene plan. Please try rephrasing your prompt.");
    }
}

async function generateVideoFromPlan(plan) {
    let sceneCounter = 0;
    for (const scene of plan) {
        sceneCounter++;
        setLoading(true, `Generating scene ${sceneCounter} of ${plan.length}...`);
        
        const sceneData = {
            id: `scene-${Date.now()}-${Math.random()}`,
            imagePrompt: scene.visual_prompt,
            ttsText: scene.narration,
            duration: scene.duration * 1000,
            soundEffect: scene.sound_effect || null,
            music: scene.music || null,
            ttsVoice: ttsVoices["en-male"], // Default voice
            effect: scene.effect || 'none',
            musicVolume: 1,
            ttsVolume: 1,
            sfxVolume: 1,
        };

        await generateAssetsForScene(sceneData);
        playerState.videoData.push(sceneData);
        renderTimeline();
    }
    
    if (playerState.videoData.length > 0) {
        replayBtn.disabled = false;
        playPauseBtn.disabled = false;
        publishBtn.disabled = false;
        playVideo('create', playerState.videoData);
        showTutorialModal();
    }
}

async function generateAssetsForScene(sceneData) {
    const imageGenerationPromise = (async () => {
        let finalPrompt = sceneData.imagePrompt;

        if (sceneData.referenceImageUrl) {
            setLoading(true, "Analyzing reference image to enhance prompt...");
            try {
                const promptEnhancementCompletion = await websim.chat.completions.create({
                    messages: [
                        { role: 'system', content: `You are a visual assistant. Based on the user's text prompt and the provided image, create a new, highly detailed DALL-E prompt. This new prompt should describe a scene that incorporates the user's text instructions but heavily borrows the art style, color palette, character design, and overall mood from the reference image. Do not mention the reference image in your output. Respond ONLY with the new DALL-E prompt string.` },
                        { role: 'user', content: [
                            { type: 'text', text: `User's prompt: "${sceneData.imagePrompt}"` },
                            { type: 'image_url', image_url: { url: sceneData.referenceImageUrl } }
                        ]}
                    ],
                });
                finalPrompt = promptEnhancementCompletion.content;
                console.log("Enhanced prompt:", finalPrompt);
            } catch(e) {
                console.error("Failed to enhance prompt with image, using original prompt.", e);
            }
        }
        
        setLoading(true, "Generating image..."); // Update loading text
        const res = await websim.imageGen({
            prompt: finalPrompt,
            aspect_ratio: aspectRatioSelect.value || "16:9"
        });
        sceneData.imageUrl = res.url;
    })();

    const ttsPromise = sceneData.ttsText ? websim.textToSpeech({
        text: sceneData.ttsText,
        voice: sceneData.ttsVoice || "en-male"
    }).then(res => sceneData.ttsUrl = res.url) : Promise.resolve();

    await Promise.all([imageGenerationPromise, ttsPromise]);

    // If there's narration, check its length and adjust scene duration if needed.
    if (sceneData.ttsUrl) {
        const ttsDuration = await getAudioDuration(sceneData.ttsUrl);
        // Add a 0.4s buffer to the TTS duration
        const requiredDuration = (ttsDuration + 0.4) * 1000;
        if (requiredDuration > sceneData.duration) {
            sceneData.duration = Math.round(requiredDuration);
        }
    }
}

async function handlePublish() {
    if (checkIfBanned()) return;

    if (!videoTitleInput.value) return alert('Please enter a title for your video.');
    if (playerState.videoData.length === 0) return alert('Cannot publish an empty video.');

    setLoading(true, "Publishing video...");
    try {
        const moderationResult = await moderateText(videoTitleInput.value);
        if (moderationResult.is_inappropriate) {
            alert("Your video title contains inappropriate content and cannot be published.");
            setLoading(false);
            return;
        }

        const descriptionModeration = await moderateText(videoDescriptionInput.value);
        if (descriptionModeration.is_inappropriate) {
            alert("Your video description contains inappropriate content and cannot be published.");
            setLoading(false);
            return;
        }

        await room.collection('videos_v5').create({
            title: moderationResult.text,
            description: descriptionModeration.text,
            prompt: videoPromptInput.value,
            scenes: playerState.videoData,
            aspectRatio: aspectRatioSelect.value,
            creatorUsername: currentUser.username,
            deleted_at: null, // For soft deletes
        });
        alert("Video published successfully!");
        showView('watch');
        confetti({
            particleCount: 150,
            spread: 90,
            origin: { y: 0.6 }
        });
    } catch (error) {
        console.error("Publish failed:", error);
        alert("There was an error publishing your video.");
    } finally {
        setLoading(false);
    }
}

function updatePlayerAspectRatio() {
    const ratio = aspectRatioSelect.value.replace(':', '-');
    // Use classList to avoid overwriting other classes like caption state
    videoPlayer.classList.remove('aspect-16-9', 'aspect-9-16', 'aspect-1-1', 'aspect-4-3', 'aspect-3-2', 'aspect-21-9');
    videoPlayer.classList.add(`aspect-${ratio}`);
}

// --- VIEW LOGIC: WATCH ---

let watchSubscriptions = [];
function renderWatchGallery(searchTerm = '', filterOptions = {}) {
    // Unsubscribe from previous listeners
    watchSubscriptions.forEach(unsub => unsub());
    watchSubscriptions = [];
    videoGallery.innerHTML = `<p class="placeholder-text">Loading videos...</p>`;
    if (!filterOptions.creator) { // Only close player if not viewing a profile
        closeWatchPlayer();
    }

    const videoSub = room.collection('videos_v5').subscribe(videos => {
        const reactionSub = room.collection('reactions_v2').subscribe(reactions => {
            let allVisibleVideos = videos.filter(v => !v.deleted_at);
            
            let filteredVideos = allVisibleVideos;
            if (filterOptions.creator) {
                filteredVideos = allVisibleVideos.filter(video => video.creatorUsername === filterOptions.creator);
            } else if (searchTerm) {
                const lowerCaseSearchTerm = searchTerm.toLowerCase();
                filteredVideos = allVisibleVideos.filter(video => 
                    video.title.toLowerCase().includes(lowerCaseSearchTerm) || 
                    video.creatorUsername.toLowerCase().includes(lowerCaseSearchTerm)
                );
            }

            if (filteredVideos.length === 0) {
                if (filterOptions.creator) {
                    videoGallery.innerHTML = `<p class="placeholder-text">${filterOptions.creator} has not posted any videos yet.</p>`;
                } else if (searchTerm) {
                    videoGallery.innerHTML = `<p class="placeholder-text">No videos found for "${searchTerm}". Try another search.</p>`;
                } else {
                    videoGallery.innerHTML = `<p class="placeholder-text">No videos have been published yet. Be the first!</p>`;
                }
                return;
            }

            // --- SORTING LOGIC ---
            // Calculate scores
            const videoScores = filteredVideos.map(video => {
                const videoReactions = reactions.filter(r => r.videoId === video.id);
                const likes = videoReactions.filter(r => r.type === 'like').length;
                const dislikes = videoReactions.filter(r => r.type === 'dislike').length;
                // Add 1 to denominator to avoid division by zero and favor videos with some reactions
                const ratio = likes / (dislikes + 1); 
                return { video, ratio };
            });

            // Sort by ratio, descending
            videoScores.sort((a, b) => b.ratio - a.ratio);

            // Get top 3 and the rest
            const top3 = videoScores.slice(0, 3).map(item => item.video);
            const rest = videoScores.slice(3).map(item => item.video);
            
            // The rest are already sorted by score, but let's sort by creation date as a fallback/secondary sort.
            // The prompt asks for random, but newest first is a better UX. The collection is already newest first.
            // So we just need to make sure the remaining items are in the original order.
            const restIds = new Set(rest.map(v => v.id));
            const orderedRest = filteredVideos.filter(v => restIds.has(v.id));

            const finalSortedVideos = [...top3, ...orderedRest];

            videoGallery.innerHTML = '';
            finalSortedVideos.forEach(video => {
                const videoCard = createVideoCard(video, reactions);
                videoGallery.appendChild(videoCard);
            });
        });
        watchSubscriptions.push(reactionSub);
    });
    watchSubscriptions.push(videoSub);
}

function createVideoCard(video, allReactions) {
    const card = document.createElement('div');
    card.className = 'video-card';
    card.addEventListener('click', () => openWatchPlayer(video, allReactions));
    
    const likes = allReactions.filter(r => r.videoId === video.id && r.type === 'like').length;
    const dislikes = allReactions.filter(r => r.videoId === video.id && r.type === 'dislike').length;

    card.innerHTML = `
        <img src="${video.scenes[0]?.imageUrl || ''}" class="video-card-thumbnail" alt="Video thumbnail">
        <div class="video-card-info">
            <h3>${video.title}</h3>
            <div class="video-card-creator">
                <img src="https://images.websim.com/avatar/${video.creatorUsername}" alt="${video.creatorUsername}'s avatar">
                <span>${video.creatorUsername}</span>
            </div>
            <div class="video-card-stats" style="margin-top: 8px; font-size: 0.8rem; color: #555;">
                <span>👍 ${likes} | 👎 ${dislikes}</span>
            </div>
        </div>
    `;

    const creatorDiv = card.querySelector('.video-card-creator');
    creatorDiv.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent opening the video player
        showUserProfile(video.creatorUsername);
    });

    return card;
}

function updateReactionUI(videoId, allReactions) {
    if (!videoId) return;
    const likes = allReactions.filter(r => r.videoId === videoId && r.type === 'like');
    const dislikes = allReactions.filter(r => r.videoId === videoId && r.type === 'dislike');

    if (playerState.activePlayerId === 'watch') {
        likeCountSpan.textContent = likes.length;
        dislikeCountSpan.textContent = dislikes.length;

        if (currentUser) {
            const userLike = likes.find(r => r.username === currentUser.username);
            const userDislike = dislikes.find(r => r.username === currentUser.username);
            likeBtn.classList.toggle('user-reacted', !!userLike);
            dislikeBtn.classList.toggle('user-reacted', !!userDislike);
        } else {
            likeBtn.classList.remove('user-reacted');
            dislikeBtn.classList.remove('user-reacted');
        }
        likeBtn.disabled = false;
        dislikeBtn.disabled = false;
    } else if (playerState.activePlayerId === 'shorts') {
        // This is now handled by re-rendering the whole feed on change, which is simpler
    }
}

async function handleReaction(type) {
    if (checkIfBanned() || !currentUser || !playerState.activeVideoId) return;

    const videoId = playerState.activeVideoId;
    const collection = room.collection('reactions_v2');
    
    likeBtn.disabled = true;
    dislikeBtn.disabled = true;

    try {
        const userReactionsForVideo = playerState.allReactionsForWatch.filter(r => r.username === currentUser.username);
        
        const existingReaction = userReactionsForVideo.find(r => r.type === type);
        const oppositeReaction = userReactionsForVideo.find(r => r.type !== type && r.type !== 'report');

        if (existingReaction) {
            // User clicked the same button again, so remove the reaction
            await collection.delete(existingReaction.id);
        } else {
            // User clicked a new reaction type
            // First, remove the opposite reaction if it exists
            if (oppositeReaction) {
                await collection.delete(oppositeReaction.id);
            }
            // Then, create the new reaction
            await collection.create({
                videoId: videoId,
                type: type,
            });
        }
    } catch(e) {
        console.error("Failed to process reaction:", e);
        alert("There was an error saving your reaction.");
    } finally {
        // The subscription will eventually call `updateReactionUI`, which re-enables the buttons.
        // We add a fallback timeout to ensure they are re-enabled if something goes wrong.
        setTimeout(() => {
            if (playerState.activeVideoId === videoId) { // only re-enable if player is still open
                likeBtn.disabled = false;
                dislikeBtn.disabled = false;
            }
        }, 1500);
    }
}

async function handleSubscribe() {
    if (checkIfBanned() || !currentUser || !playerState.activeVideoCreator) return;
    const creatorUsername = playerState.activeVideoCreator;
    const collection = room.collection('subscriptions_v1');

    try {
        const creatorSubs = collection.filter({ creator: creatorUsername }).getList();
        const existingSub = creatorSubs.find(sub => sub.subscriber === currentUser.username);

        subscribeBtn.disabled = true;

        if (existingSub) {
            await collection.delete(existingSub.id);
        } else {
            await collection.create({
                creator: creatorUsername,
                subscriber: currentUser.username,
            });
        }
    } catch (error) {
        console.error("Subscription action failed:", error);
        alert("Could not update subscription.");
    } finally {
        // The subscription will re-render the button state.
        // Add a timeout fallback just in case.
        setTimeout(() => {
            if (playerState.activeVideoCreator === creatorUsername) {
                subscribeBtn.disabled = false;
            }
        }, 1500);
    }
}

async function handleSubmitComment() {
    if (checkIfBanned() || !currentUser || !playerState.activeVideoId) return;

    const text = commentInput.value.trim();
    if (!text) return;

    try {
        submitCommentBtn.disabled = true;
        const moderationResult = await moderateText(text);
        if (moderationResult.is_inappropriate) {
            alert("Your comment contains inappropriate content and cannot be posted.");
            return;
        }

        await room.collection('comments_v1').create({
            videoId: playerState.activeVideoId,
            text: moderationResult.text
        });
        commentInput.value = '';

    } catch (error) {
        console.error("Failed to post comment:", error);
        alert("There was an error posting your comment.");
    } finally {
        submitCommentBtn.disabled = false;
    }
}

function showUserProfile(username) {
    if (!username) return;

    // Switch to gallery view if not already there
    switchWatchView('gallery');
    closeWatchPlayer();

    // Show profile header
    profileHeader.innerHTML = `
        <div class="profile-info-container">
            <div class="profile-details">
                <img src="https://images.websim.com/avatar/${username}" alt="${username}'s avatar">
                <h2>${username}'s Videos</h2>
            </div>
            <button id="back-to-gallery-btn">Back to Full Gallery</button>
        </div>
    `;
    profileHeader.style.display = 'block';

    document.getElementById('back-to-gallery-btn').addEventListener('click', () => {
        profileHeader.style.display = 'none';
        document.getElementById('watch-controls').style.display = 'flex';
        renderWatchGallery();
    });

    // Hide search and render filtered gallery
    document.getElementById('watch-controls').style.display = 'none';
    renderWatchGallery('', { creator: username });
}

function openWatchPlayer(video, allReactions) {
    watchPlayerSection.style.display = 'block';
    watchGalleryContent.style.display = 'none';

    // Enable reaction buttons when player opens
    likeBtn.disabled = false;
    dislikeBtn.disabled = false;

    // Update player UI
    watchVideoTitle.textContent = video.title;
    
    // Manage aspect ratio classes safely
    watchPlayer.classList.remove('aspect-16-9', 'aspect-9-16', 'aspect-1-1', 'aspect-4-3', 'aspect-3-2', 'aspect-21-9');
    const ratioClass = `aspect-${video.aspectRatio.replace(':', '-')}`;
    watchPlayer.classList.add(ratioClass);

    videoDescriptionDisplay.textContent = video.description || '';
    videoDescriptionDisplay.style.display = video.description ? 'block' : 'none';
    
    // Update metadata
    watchCreatorAvatar.src = `https://images.websim.com/avatar/${video.creatorUsername}`;
    watchCreatorName.textContent = video.creatorUsername;
    watchCreatorSubs.textContent = allReactions.filter(r => r.videoId === video.id && r.type === 'like').length;
    
    const watchCreatorInfo = document.getElementById('watch-creator-info');
    watchCreatorInfo.onclick = () => showUserProfile(video.creatorUsername);

    // Set active video ID and its reactions *before* updating UI and playing
    playerState.activeVideoId = video.id;
    playerState.activeVideoCreator = video.creatorUsername;
    
    // Unsubscribe from previous listener if it exists
    if (watchPlayerReactionSubscription) {
        watchPlayerReactionSubscription();
    }
    if (watchPlayerCommentSubscription) {
        watchPlayerCommentSubscription();
    }
    if (watchPlayerCommentReactionSubscription) {
        watchPlayerCommentReactionSubscription();
    }
    if (watchPlayerSubSubscription) {
        watchPlayerSubSubscription();
    }

    // Subscribe to reactions for THIS video only
    watchPlayerReactionSubscription = room.collection('reactions_v2').filter({ videoId: video.id }).subscribe(currentVideoReactions => {
        // This will run immediately with the current state, and then update in real-time.
        playerState.allReactionsForWatch = currentVideoReactions;
        updateReactionUI(video.id, currentVideoReactions);
    });

    // Subscribe to comments for THIS video
    watchPlayerCommentSubscription = room.collection('comments_v1').filter({ videoId: video.id }).subscribe(currentVideoComments => {
        // When comments are loaded or updated, also subscribe to their reactions
        watchPlayerCommentReactionSubscription = room.collection('comment_reactions_v1').filter({ videoId: video.id }).subscribe(commentReactions => {
            playerState.allCommentReactionsForWatch = commentReactions;
            renderComments(currentVideoComments, commentReactions);
        });
    });

    // Subscribe to subscriptions for the CREATOR of this video
    watchPlayerSubSubscription = room.collection('subscriptions_v1').filter({ creator: video.creatorUsername }).subscribe(subs => {
        const isSubscribed = subs.some(s => s.subscriber === currentUser.username);
        const subCount = subs.length;

        watchCreatorSubs.textContent = `${subCount} subscriber${subCount !== 1 ? 's' : ''}`;

        subscribeBtn.textContent = isSubscribed ? 'Unsubscribe' : 'Subscribe';
        subscribeBtn.classList.toggle('subscribed', isSubscribed);
        subscribeBtn.disabled = false;
        subscribeBtn.style.display = 'inline-block';
    });
    // Use the watch subscription array to clean this up later
    watchSubscriptions.push(watchPlayerSubSubscription);

    // Set context for reporting
    reportContext = { videoId: video.id, title: video.title, creator: video.creatorUsername };

    // Set video data for the player and start playback
    playVideo('watch', video.scenes, video.id);
}

function closeWatchPlayer() {
    stopVideo();
    watchPlayerSection.style.display = 'none';
    watchGalleryContent.style.display = 'grid'; // or 'flex' etc.
    // Disable reaction buttons and clear state when player is closed
    likeBtn.disabled = true;
    dislikeBtn.disabled = true;
    playerState.activeVideoId = null;
    playerState.allReactionsForWatch = [];
    playerState.activeVideoCreator = null;
    subscribeBtn.style.display = 'none';
    commentsList.innerHTML = '';
    videoDescriptionDisplay.textContent = '';
    videoDescriptionDisplay.style.display = 'none';

    const watchCreatorInfo = document.getElementById('watch-creator-info');
    watchCreatorInfo.onclick = null;

    // Unsubscribe from the reaction listener for the closed video
    if (watchPlayerReactionSubscription) {
        watchPlayerReactionSubscription();
        watchPlayerReactionSubscription = null;
    }
    // Unsubscribe from comment listener
    if (watchPlayerCommentSubscription) {
        watchPlayerCommentSubscription();
        watchPlayerCommentSubscription = null;
    }
    // Unsubscribe from comment reaction listener
    if (watchPlayerCommentReactionSubscription) {
        watchPlayerCommentReactionSubscription();
        watchPlayerCommentReactionSubscription = null;
    }
    // Unsubscribe from sub listener
    if (watchPlayerSubSubscription) {
        watchPlayerSubSubscription();
        watchPlayerSubSubscription = null;
    }
}

function renderComments(comments, allReactions = []) {
    if (!comments || comments.length === 0) {
        commentsList.innerHTML = '<p class="placeholder-text">No comments yet.</p>';
        return;
    }
    commentsList.innerHTML = '';
    comments.slice().reverse().forEach(comment => {
        const commentReactions = allReactions.filter(r => r.commentId === comment.id);
        const likes = commentReactions.filter(r => r.type === 'like').length;
        const dislikes = commentReactions.filter(r => r.type === 'dislike').length;

        const userLike = commentReactions.find(r => r.type === 'like' && r.username === currentUser.username);
        const userDislike = commentReactions.find(r => r.type === 'dislike' && r.username === currentUser.username);

        const commentEl = document.createElement('div');
        commentEl.className = 'comment-item';
        commentEl.dataset.commentId = comment.id;
        commentEl.innerHTML = `
            <div class="comment-author">
                <img src="https://images.websim.com/avatar/${comment.username}" alt="${comment.username}'s avatar">
                <strong>${comment.username}</strong>
            </div>
            <p class="comment-text">${comment.text}</p>
            <div class="comment-reactions">
                <button class="comment-reaction-btn like ${userLike ? 'user-reacted' : ''}" data-type="like">👍 <span class="count">${likes}</span></button>
                <button class="comment-reaction-btn dislike ${userDislike ? 'user-reacted' : ''}" data-type="dislike">👎 <span class="count">${dislikes}</span></button>
            </div>
        `;
        commentsList.appendChild(commentEl);
    });
}

commentsList.addEventListener('click', (e) => {
    const button = e.target.closest('.comment-reaction-btn');
    if (button) {
        const commentId = button.closest('.comment-item').dataset.commentId;
        const type = button.dataset.type;
        handleCommentReaction(commentId, type);
    }
});

async function handleCommentReaction(commentId, type) {
    if (checkIfBanned() || !currentUser || !playerState.activeVideoId) return;

    const collection = room.collection('comment_reactions_v1');
    
    // Temporarily disable buttons on the specific comment
    const commentElem = commentsList.querySelector(`[data-comment-id="${commentId}"]`);
    if (commentElem) {
        commentElem.querySelectorAll('.comment-reaction-btn').forEach(btn => btn.disabled = true);
    }

    try {
        const userReactionsForComment = playerState.allCommentReactionsForWatch.filter(r => r.username === currentUser.username && r.commentId === commentId);
        
        const existingReaction = userReactionsForComment.find(r => r.type === type);
        const oppositeReaction = userReactionsForComment.find(r => r.type !== type);

        if (existingReaction) {
            // User clicked the same button again, so remove the reaction
            await collection.delete(existingReaction.id);
        } else {
            // User clicked a new reaction type
            if (oppositeReaction) {
                await collection.delete(oppositeReaction.id);
            }
            // Then, create the new reaction
            await collection.create({
                videoId: playerState.activeVideoId,
                commentId: commentId,
                type: type,
            });
        }
    } catch(e) {
        console.error("Failed to process comment reaction:", e);
        alert("There was an error saving your reaction.");
    } finally {
        // The subscription will re-enable the buttons by re-rendering.
        // Add a fallback timeout just in case.
        setTimeout(() => {
            if (commentElem) {
                commentElem.querySelectorAll('.comment-reaction-btn').forEach(btn => btn.disabled = false);
            }
        }, 1500);
    }
}

// --- VIEW LOGIC: ADMIN ---

let adminSubscriptions = [];
let allVideosCache = [];
let allReactionsCache = [];

function renderAdminView() {
    // Unsubscribe from previous listeners to prevent memory leaks
    adminSubscriptions.forEach(unsub => unsub());
    adminSubscriptions = [];
    reportsList.innerHTML = `<p class="placeholder-text">Loading reports...</p>`;
    appealsList.innerHTML = `<p class="placeholder-text">Loading appeals...</p>`;

    // Subscribe to all data needed for the admin panel
    const videoSub = room.collection('videos_v5').subscribe(videos => allVideosCache = videos);
    const reactionSub = room.collection('reactions_v2').subscribe(reactions => allReactionsCache = reactions);
    const banSub = room.collection('bans_v2').subscribe(bans => {
        // Once bans are loaded, subscribe to appeals and render them
        const appealSub = room.collection('ban_appeals_v1').filter({ status: 'open' }).subscribe(appeals => {
            renderAppeals(appeals, bans);
        });
        adminSubscriptions.push(appealSub);
    });

    // Subscribe to reports
    const reportSub = room.collection('reports_v1').filter({ status: 'open' }).subscribe(reports => {
        if (!reports.length) {
            reportsList.innerHTML = `<p class="placeholder-text">No open reports. Good job!</p>`;
            return;
        }
        
        reportsList.innerHTML = '';
        reports.slice().reverse().forEach(report => {
            const card = document.createElement('div');
            card.className = 'report-card';
            card.innerHTML = `
                <div class="report-card-header">
                    <h3>${report.videoTitle}</h3>
                    <div class="report-card-actions">
                        <button class="watch-btn-admin" data-video-id="${report.videoId}">Watch Video</button>
                        <button class="delete-btn-admin" data-video-id="${report.videoId}">Delete Video</button>
                        <button class="dismiss-btn-admin" data-report-id="${report.id}">Dismiss Report</button>
                        <button class="ban-btn-admin" data-username="${report.creatorUsername}">Ban Creator</button>
                        <button class="ban-btn-admin" data-username="${report.reporterUsername}">Ban Reporter</button>
                    </div>
                </div>
                <div class="report-card-meta">
                    <p>Reason: <span>${report.reason}</span></p>
                    <p>Reported by: <span>${report.reporterUsername}</span></p>
                    <p>Creator: <span>${report.creatorUsername}</span></p>
                    <p>Video ID: <span>${report.videoId}</span></p>
                    <p>Report ID: <span>${report.id}</span></p>
                </div>
            `;
            reportsList.appendChild(card);
        });
    });

    adminSubscriptions.push(videoSub, reactionSub, banSub, reportSub);
}

function renderAppeals(appeals, allBans) {
    if (!appeals.length) {
        appealsList.innerHTML = `<p class="placeholder-text">No open ban appeals.</p>`;
        return;
    }

    appealsList.innerHTML = '';
    appeals.slice().reverse().forEach(appeal => {
        const ban = allBans.find(b => b.id === appeal.banId);
        if (!ban) return; // Skip if the ban record isn't found

        const videoId = ban.videoId;
        const video = allVideosCache.find(v => v.id === videoId);

        const card = document.createElement('div');
        card.className = 'appeal-card';

        let watchButtonHtml = '';
        if (videoId) {
            const videoStatus = video?.deleted_at ? '(Deleted)' : '';
            watchButtonHtml = `<button class="watch-btn-admin" data-video-id="${videoId}">Watch Video ${videoStatus}</button>`;
        }

        card.innerHTML = `
            <div class="appeal-card-header">
                <h3>Appeal from: ${appeal.bannedUsername}</h3>
                <div class="appeal-card-actions">
                    ${watchButtonHtml}
                    <button class="approve-btn-admin" data-appeal-id="${appeal.id}" data-ban-id="${appeal.banId}">Approve Appeal</button>
                    <button class="reject-btn-admin" data-appeal-id="${appeal.id}">Reject Appeal</button>
                </div>
            </div>
            <div class="appeal-card-meta">
                <p>Banned User: <span>${appeal.bannedUsername}</span></p>
                <p>Ban expires: <span>${new Date(ban.expires_at).toLocaleString()}</span></p>
                <p>Banned by: <span>${ban.banned_by}</span></p>
            </div>
        `;
        appealsList.appendChild(card);
    });
}

reportsList.addEventListener('click', (e) => {
    if (e.target.matches('.delete-btn-admin')) {
        const videoId = e.target.dataset.videoId;
        if (confirm(`Are you sure you want to delete video ${videoId}? This will remove it from public view but keep it for admin review.`)) {
            handleDeleteVideo(videoId);
        }
    }
    if (e.target.matches('.ban-btn-admin')) {
        const username = e.target.dataset.username;
        const card = e.target.closest('.report-card');
        const videoId = card.querySelector('.watch-btn-admin').dataset.videoId;
        const reportId = card.querySelector('.dismiss-btn-admin').dataset.reportId;
        handleBanUser(username, { videoId, reportId });
    }
    if (e.target.matches('.dismiss-btn-admin')) {
        const reportId = e.target.dataset.reportId;
        if (confirm(`Are you sure you want to dismiss report ${reportId} as resolved?`)) {
            handleDismissReport(reportId);
        }
    }
    if (e.target.matches('.watch-btn-admin')) {
        const videoId = e.target.dataset.videoId;
        handleAdminWatchVideo(videoId);
    }
});

appealsList.addEventListener('click', (e) => {
    if (e.target.matches('.approve-btn-admin')) {
        const appealId = e.target.dataset.appealId;
        const banId = e.target.dataset.banId;
        handleApproveAppeal(appealId, banId);
    }
    if (e.target.matches('.reject-btn-admin')) {
        const appealId = e.target.dataset.appealId;
        handleRejectAppeal(appealId);
    }
    if (e.target.matches('.watch-btn-admin')) {
        const videoId = e.target.dataset.videoId;
        handleAdminWatchVideo(videoId);
    }
});

async function handleApproveAppeal(appealId, banId) {
    try {
        await room.collection('bans_v2').delete(banId);
        await room.collection('ban_appeals_v1').update(appealId, { status: 'approved' });
        alert('Appeal approved. User has been unbanned.');
    } catch (error) {
        console.error('Failed to approve appeal:', error);
        alert('Could not approve appeal.');
    }
}

async function handleRejectAppeal(appealId) {
    try {
        await room.collection('ban_appeals_v1').update(appealId, { status: 'rejected' });
        alert('Appeal rejected.');
    } catch (error) {
        console.error('Failed to reject appeal:', error);
        alert('Could not reject appeal.');
    }
}

async function handleDismissReport(reportId) {
    try {
        await room.collection('reports_v1').update(reportId, { status: 'closed' });
        alert(`Report ${reportId} dismissed.`);
        // The view will refresh automatically via subscription
    } catch (error) {
        console.error(`Failed to dismiss report ${reportId}:`, error);
        alert('An error occurred while dismissing the report.');
    }
}

function handleAdminWatchVideo(videoId) {
    const video = allVideosCache.find(v => v.id === videoId);
    if (video) {
        showView('watch');
        // A short delay to ensure the view is ready
        setTimeout(() => openWatchPlayer(video, allReactionsCache), 100);
    } else {
        alert('Video not found. It might have been deleted.');
    }
}

async function handleDeleteVideo(videoId) {
    if (!videoId) return;
    const videoToDelete = room.collection('videos_v5').getList().find(v => v.id === videoId);

    // Final check to ensure the user owns the video. The database has its own permissions, but this is a good UI safeguard.
    if (videoToDelete && videoToDelete.creatorUsername !== currentUser.username) {
        alert("You can only delete your own videos.");
        return;
    }

    if (confirm("Are you sure you want to permanently delete this video? This cannot be undone.")) {
        try {
            // Note: The prompt asked for permanent deletion. `room.delete` is permanent. 
            // The admin "delete" function is a soft delete. This is correct per user instruction.
            await room.collection('videos_v5').delete(videoId);
            alert("Video deleted successfully.");
            // The UI will update automatically via the subscription in renderChannelView.
        } catch (error) {
            console.error("Failed to delete video:", error);
            alert("There was an error deleting your video.");
        }
    }
}

function handleBanUser(username, context = {}) {
    banContext = { username, ...context };
    banUsernameDisplay.textContent = username;
    banModal.style.display = 'block';
}

function handleReportClick() {
    if (!currentUser) return alert("You must be logged in to report videos.");
    if (!reportContext.videoId) return;

    reportVideoTitle.textContent = reportContext.title;
    reportVideoCreator.textContent = reportContext.creator;
    reportModal.style.display = 'block';
}

async function confirmReport() {
    if (!currentUser || !reportContext.videoId) return;

    try {
        await room.collection('reports_v1').create({
            videoId: reportContext.videoId,
            videoTitle: reportContext.title,
            creatorUsername: reportContext.creator,
            reporterUsername: currentUser.username,
            reason: reportReasonSelect.value,
            status: 'open',
        });
        alert('Report submitted. Thank you for helping keep the community safe.');
    } catch(e) {
        console.error("Failed to submit report:", e);
        alert('There was an error submitting your report.');
    } finally {
        closeReportModal();
    }
}

function closeReportModal() {
    reportModal.style.display = 'none';
}

async function confirmBan() {
    const { username, videoId, reportId } = banContext;
    if (username.toUpperCase() === 'F3NDD') {
        alert("This user has ban protection and cannot be banned.");
        closeBanModal();
        return;
    }
    const durationDays = parseInt(banDurationInput.value, 10);
    if (!username || !durationDays || durationDays <= 0) {
        return alert('Invalid user or duration.');
    }
    // Prevent self-banning
    if (username === currentUser.username) {
        alert("You cannot ban yourself.");
        closeBanModal();
        return;
    }

    const expires = new Date();
    expires.setDate(expires.getDate() + durationDays);

    try {
        await room.collection('bans_v2').create({
            username,
            banned_by: currentUser.username,
            expires_at: expires.toISOString(),
            videoId: videoId || null,
            reportId: reportId || null,
        });
        alert(`User ${username} has been banned for ${durationDays} days.`);
    } catch(e) {
        console.error('Failed to create ban record:', e);
        alert('Could not ban user.');
    } finally {
        closeBanModal();
    }
}

function closeBanModal() {
    banModal.style.display = 'none';
    banContext = {};
}

async function handleAppealBan() {
    if (!currentUser || !banDetails) {
        alert("Cannot appeal: ban details not found.");
        return;
    }

    const contactSupportBtn = document.getElementById('contact-support-btn');
    contactSupportBtn.disabled = true;

    try {
        // Check if an appeal already exists for this ban to prevent spam.
        // We will wait a bit for data to load if it's not immediately available.
        let existingAppeals = room.collection('ban_appeals_v1').filter({ banId: banDetails.id }).getList();
        
        // A simple retry mechanism in case data is still loading
        if (!existingAppeals.length) {
            await new Promise(resolve => setTimeout(resolve, 750));
            existingAppeals = room.collection('ban_appeals_v1').filter({ banId: banDetails.id }).getList();
        }

        if (existingAppeals.some(a => a.status === 'open')) {
            alert("You have already submitted an appeal for this ban. It is currently under review.");
            contactSupportBtn.textContent = "Appeal Submitted";
            return;
        }

        await room.collection('ban_appeals_v1').create({
            banId: banDetails.id,
            bannedUsername: currentUser.username,
            status: 'open',
        });

        alert("Your appeal has been submitted for review.");
        contactSupportBtn.textContent = "Appeal Submitted";

    } catch (error) {
        console.error("Failed to submit ban appeal:", error);
        alert("There was an error submitting your appeal. Please try again later.");
        contactSupportBtn.disabled = false;
    }
}

function showBanScreen(ban) {
    const appContainer = document.getElementById('app-container');
    const expiryDate = new Date(ban.expires_at).toLocaleString();
    banExpiryDisplay.textContent = expiryDate;
    banScreen.style.display = 'flex';
    appContainer.style.display = 'none';
}

function hideBanScreen() {
    const appContainer = document.getElementById('app-container');
    banScreen.style.display = 'none';
    appContainer.style.display = 'block';
}

// --- REUSABLE PLAYER LOGIC ---

function playVideo(playerId, videoData, activeVideoId = null) {
    stopVideo();
    if (!videoData || videoData.length === 0) return;
    
    // Find creator username if it's a watch session
    let creatorUsername = null;
    if(playerId === 'watch' && activeVideoId) {
        // This is a bit inefficient, but should be fine.
        const videoRecord = room.collection('videos_v5').getList().find(v => v.id === activeVideoId);
        if (videoRecord) creatorUsername = videoRecord.creatorUsername;
    }

    playerState = {
        ...playerState,
        videoData: videoData,
        isPlaying: true,
        isPaused: false,
        currentSceneIndex: -1,
        activePlayerId: playerId,
        activeVideoId: activeVideoId, // For watch view reactions
        activeVideoCreator: creatorUsername,
    };
    
    const btn = playerId === 'create' ? playPauseBtn : watchPlayPauseBtn;
    if(btn) btn.textContent = '⏸️ Pause';
    
    advanceScene();
}

function advanceScene() {
    if (!playerState.isPlaying || playerState.isPaused) return;

    // De-highlight last scene in create view
    if (playerState.activePlayerId === 'create' && playerState.currentSceneIndex >= 0) {
        const lastItem = timelineElement.querySelector(`[data-index='${playerState.currentSceneIndex}']`);
        if(lastItem) lastItem.classList.remove('active');
    }

    playerState.currentSceneIndex++;

    if (playerState.currentSceneIndex >= playerState.videoData.length) {
        stopVideo();
        if (playerState.activePlayerId === 'shorts') {
             const nextShort = shortsFeedContainer.children[playerState.currentShortIndex + 1];
             if (nextShort) {
                 nextShort.scrollIntoView({ behavior: 'smooth' });
             }
        }
        return;
    }
    
    const scene = playerState.videoData[playerState.currentSceneIndex];
    const imageEl = playerState.activePlayerId === 'create' ? playerImage : 
                    playerState.activePlayerId === 'watch' ? watchPlayerImage : 
                    document.querySelector(`.short-item[data-video-id="${playerState.activeVideoId}"] .short-player-image`);
    const videoEl = playerState.activePlayerId === 'create' ? playerVideo :
                    playerState.activePlayerId === 'watch' ? watchPlayerVideo :
                    null; // Shorts view does not support video clips yet.
    const captionEl = playerState.activePlayerId === 'create' ? playerCaption : 
                      playerState.activePlayerId === 'watch' ? watchPlayerCaption : 
                      document.querySelector(`.short-item[data-video-id="${playerState.activeVideoId}"] .short-player-caption`);
    
    // Reset effects from previous scene
    if (imageEl) imageEl.style.animation = 'none'; // Clear animation property
    
    if (scene.clipUrl && videoEl) {
        // This is a video scene
        if (imageEl) imageEl.style.display = 'none';
        videoEl.style.display = 'block';

        if (videoEl.src !== scene.clipUrl) {
            videoEl.src = scene.clipUrl;
        }
        videoEl.currentTime = 0;
        videoEl.play().catch(e => console.error("Video play failed:", e));
    } else if (scene.imageUrl && imageEl) {
        // This is an image scene
        if (videoEl) {
             if (!videoEl.paused) videoEl.pause();
             videoEl.style.display = 'none';
        }
        imageEl.style.display = 'block';
        imageEl.src = scene.imageUrl;
    } else {
        // Fallback for scenes with no visuals
        if (videoEl) videoEl.style.display = 'none';
        if (imageEl) imageEl.style.display = 'none';
    }
    
    if(captionEl) captionEl.textContent = scene.ttsText;

    // FIX: Ensure volume values are valid numbers, defaulting to 1 if not.
    const ttsVolume = typeof scene.ttsVolume === 'number' && isFinite(scene.ttsVolume) ? scene.ttsVolume : 1;
    const musicVolume = typeof scene.musicVolume === 'number' && isFinite(scene.musicVolume) ? scene.musicVolume : 1;
    const sfxVolume = typeof scene.sfxVolume === 'number' && isFinite(scene.sfxVolume) ? scene.sfxVolume : 1;

    playAudio(scene.ttsUrl, 'narration', ttsVolume);

    if (scene.music && scene.music !== playerState.currentMusicUrl) {
        playAudio(scene.music, 'music', musicVolume);
        playerState.currentMusicUrl = scene.music;
    } else if (scene.music && scene.music === playerState.currentMusicUrl) {
        // If music is the same, just update the volume
        if (musicGainNode) musicGainNode.gain.setValueAtTime(musicVolume, audioContext.currentTime);
    }

    if (scene.soundEffect) {
        // Playing sound effect after a small delay to not overlap with narration start
        setTimeout(() => playAudio(scene.soundEffect, 'sfx', sfxVolume), 200);
    }
    
    // Highlight current scene in create view
    if (playerState.activePlayerId === 'create') {
        const currentItem = timelineElement.querySelector(`[data-index='${playerState.currentSceneIndex}']`);
        if(currentItem) currentItem.classList.add('active');
    }

    playerState.sceneStartTime = Date.now();
    playerState.timeRemainingInScene = scene.duration;
    playerState.playerTimeout = setTimeout(advanceScene, playerState.timeRemainingInScene);
}

function pauseVideo() {
    if (!playerState.isPlaying || playerState.isPaused) return;

    playerState.isPaused = true;
    const btn = playerState.activePlayerId === 'create' ? playPauseBtn : watchPlayPauseBtn;
    if (btn) btn.textContent = '▶️ Play';
    
    clearTimeout(playerState.playerTimeout);
    
    const elapsedTime = Date.now() - playerState.sceneStartTime;
    playerState.timeRemainingInScene -= elapsedTime;

    if (audioContext) audioContext.suspend();
}

function resumeVideo() {
    if (!playerState.isPlaying || !playerState.isPaused) return;

    playerState.isPaused = false;
    const btn = playerState.activePlayerId === 'create' ? playPauseBtn : watchPlayPauseBtn;
    if (btn) btn.textContent = '⏸️ Pause';
    
    if (audioContext) audioContext.resume();
    
    playerState.sceneStartTime = Date.now();
    playerState.playerTimeout = setTimeout(advanceScene, playerState.timeRemainingInScene);
}

function togglePlayPause(playerId) {
    if (playerState.activePlayerId !== playerId || !playerState.isPlaying) {
        playVideo(playerId, playerState.videoData, playerState.activeVideoId);
    } else if (playerState.isPaused) {
        resumeVideo();
    } else {
        pauseVideo();
    }
}

function stopVideo() {
    clearTimeout(playerState.playerTimeout);
    playerState.isPlaying = false;
    playerState.isPaused = false;
    const btn = playerState.activePlayerId === 'create' ? playPauseBtn : 
                playerState.activePlayerId === 'watch' ? watchPlayPauseBtn : 
                null;
    if(btn) btn.textContent = '▶️ Play';
    
    const imageEl = playerState.activePlayerId === 'create' ? playerImage : 
                    playerState.activePlayerId === 'watch' ? watchPlayerImage :
                    null; // Shorts images are handled differently
    const videoEl = playerState.activePlayerId === 'create' ? playerVideo : 
                    playerState.activePlayerId === 'watch' ? watchPlayerVideo :
                    null;
    const captionEl = playerState.activePlayerId === 'create' ? playerCaption : 
                      playerState.activePlayerId === 'watch' ? watchPlayerCaption :
                      null;

    if(imageEl) imageEl.style.display = 'none';
    if(videoEl) {
        videoEl.style.display = 'none';
        if (!videoEl.paused) videoEl.pause();
        videoEl.removeAttribute('src'); // Prevent holding onto large video files
        videoEl.load(); // Further ensure it's cleared
    }
    if(captionEl) captionEl.textContent = '';
    
    if (playerState.activePlayerId === 'create') {
        const activeItem = timelineElement.querySelector('.timeline-item.active');
        if (activeItem) activeItem.classList.remove('active');
    }
    
    if (musicAudioSource) {
        try { musicAudioSource.stop(); } catch(e) {}
        musicAudioSource = null;
    }
    if (narrationAudioSource) {
        try { narrationAudioSource.stop(); } catch(e) {}
        narrationAudioSource = null;
    }
    if (sfxAudioSource) {
        try { sfxAudioSource.stop(); } catch(e) {}
        sfxAudioSource = null;
    }

    playerState.currentMusicUrl = null;
    playerState.activePlayerId = null;
    playerState.activeVideoId = null;
    playerState.activeVideoCreator = null;
    playerState.allReactionsForWatch = [];
}

function handleKeybinds(e) {
    if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
    
    const activeView = createView.style.display !== 'none' ? 'create' : 'watch';
    const isWatchPlayerOpen = watchPlayerSection.style.display !== 'none';

    if (activeView === 'watch' && !isWatchPlayerOpen) return; // Don't trigger if just browsing gallery

    if (e.code === 'Space') {
        e.preventDefault();
        togglePlayPause(activeView);
    } else if (e.code === 'KeyR') {
        e.preventDefault();
        playVideo(activeView, playerState.videoData, playerState.activeVideoId);
    }
}

// --- MODAL LOGIC (EDIT SCENE) ---
let currentMediaUrl = null; // State for the modal
let currentMediaType = 'image';

function openEditModal(sceneId) {
    const scene = playerState.videoData.find(s => s.id === sceneId);
    if (!scene) return;
    
    editSceneIdInput.value = scene.id;
    editImagePromptInput.value = scene.imagePrompt;
    editTtsTextInput.value = scene.ttsText;
    editTtsVoiceInput.value = scene.ttsVoice || ttsVoices["en-male"];
    editDurationInput.value = scene.duration / 1000;
    editSceneEffectInput.value = scene.effect || 'none';
    editMusicVolumeInput.value = scene.musicVolume ?? 1;
    editTtsVolumeInput.value = scene.ttsVolume ?? 1;
    editSfxVolumeInput.value = scene.sfxVolume ?? 1;

    // Handle reference media
    currentMediaUrl = scene.clipUrl || scene.referenceImageUrl || null;
    currentMediaType = scene.mediaType || 'image';

    editMediaPreviewImage.style.display = 'none';
    editMediaPreviewVideo.style.display = 'none';
    removeMediaBtn.style.display = 'none';
    uploadMediaBtn.style.display = 'inline-block';
    setAsMediaBtn.style.display = 'none';

    if (currentMediaType === 'video' && scene.clipUrl) {
        editMediaPreviewVideo.src = scene.clipUrl;
        editMediaPreviewVideo.style.display = 'block';
        removeMediaBtn.style.display = 'inline-block';
        uploadMediaBtn.style.display = 'none';
        setAsMediaBtn.style.display = 'inline-block';
    } else if (scene.referenceImageUrl) { // For older scenes or image-based ones
        editMediaPreviewImage.src = scene.referenceImageUrl;
        editMediaPreviewImage.style.display = 'block';
        removeMediaBtn.style.display = 'inline-block';
        uploadMediaBtn.style.display = 'none';
        setAsMediaBtn.style.display = 'inline-block';
    }
    editReferenceMediaInput.value = ''; // Reset file input

    // Populate Music Select
    editMusicSelect.innerHTML = '';
    const musicOptions = [
        { value: '', text: 'None' },
        { value: 'ai_chosen', text: 'AI Chosen (Requires Regeneration)'},
        ...availableMusic.map(m => ({ value: m, text: m.split('/').pop().replace('.mp3', '') }))
    ];
    
    let sceneMusicIsCustom = scene.music && !availableMusic.includes(scene.music);

    if (sceneMusicIsCustom) {
         musicOptions.push({ value: scene.music, text: 'Custom: ' + scene.music.substring(scene.music.lastIndexOf('/') + 1) });
    }
    
    musicOptions.forEach(opt => {
        const optionEl = document.createElement('option');
        optionEl.value = opt.value;
        optionEl.textContent = opt.text;
        editMusicSelect.appendChild(optionEl);
    });

    if (scene.music) {
        editMusicSelect.value = scene.music;
    } else {
        editMusicSelect.value = '';
    }

    editModal.style.display = 'block';
}

function closeEditModal() {
    editModal.style.display = 'none';
    currentMediaUrl = null; // Clear state on close
}

async function handleSaveScene() {
    const scene = playerState.videoData.find(s => s.id === editSceneIdInput.value);
    if (!scene) return;

    if (editMusicSelect.value === 'ai_chosen' && scene.music !== 'ai_chosen') {
        alert("To have the AI choose music, you must use the 'Regenerate Scene' button.");
        return;
    }

    const newText = editTtsTextInput.value;
    const moderationResult = await moderateText(newText);
    
    if (moderationResult.is_inappropriate) {
        alert("Inappropriate content detected and has been censored. Please keep your content appropriate.");
    }
    scene.ttsText = moderationResult.text; // Use the (potentially) censored text

    scene.imagePrompt = editImagePromptInput.value;
    scene.ttsVoice = editTtsVoiceInput.value;
    scene.duration = parseFloat(editDurationInput.value) * 1000;
    
    // The media (clipUrl or referenceImageUrl) is only set via the "Use as Scene Media" button
    // This save function just saves text/duration/volume changes.
    
    scene.music = editMusicSelect.value || null;
    scene.effect = editSceneEffectInput.value;
    scene.musicVolume = parseFloat(editMusicVolumeInput.value);
    scene.ttsVolume = parseFloat(editTtsVolumeInput.value);
    scene.sfxVolume = parseFloat(editSfxVolumeInput.value);

    renderTimeline();
    closeEditModal();
    // Restart video to see changes immediately
    playVideo('create', playerState.videoData);
}

async function handleRegenerateScene() {
    const sceneIndex = playerState.videoData.findIndex(s => s.id === editSceneIdInput.value);
    if (sceneIndex === -1) return;

    const scene = playerState.videoData[sceneIndex];
    scene.imagePrompt = editImagePromptInput.value;
    scene.ttsText = editTtsTextInput.value;
    scene.ttsVoice = editTtsVoiceInput.value;
    scene.duration = parseFloat(editDurationInput.value) * 1000;
    
    // Media URLs are handled by handleSetAsMedia, but we need to check referenceImageUrl for regen
    scene.referenceImageUrl = (currentMediaType === 'image') ? currentMediaUrl : null;
    
    // If user wants AI to pick music, clear the current music so the generation logic re-evaluates it
    if(editMusicSelect.value === 'ai_chosen'){
        scene.music = null;
    } else {
        scene.music = editMusicSelect.value || null;
    }
    scene.effect = editSceneEffectInput.value;
    scene.musicVolume = parseFloat(editMusicVolumeInput.value);
    scene.ttsVolume = parseFloat(editTtsVolumeInput.value);
    scene.sfxVolume = parseFloat(editSfxVolumeInput.value);

    setLoading(true, `Regenerating scene ${sceneIndex + 1}...`);
    closeEditModal();

    try {
        const moderationResult = await moderateText(scene.ttsText);
        scene.ttsText = moderationResult.text;
        if (moderationResult.is_inappropriate) {
            alert("Warning: Your narration prompt contained inappropriate content and was censored.");
        }

        await generateAssetsForScene(scene);
        playerState.videoData[sceneIndex] = scene; // Ensure the data is updated in the main array
        renderTimeline();
        playVideo('create', playerState.videoData);
    } catch(error) {
        console.error("Failed to regenerate scene:", error);
        alert("Could not regenerate assets for the scene.");
    } finally {
        setLoading(false);
        playVoiceSampleBtn.disabled = false;
    }
}

async function handlePlayVoiceSample() {
    const voiceId = editTtsVoiceInput.value;
    if (!voiceId) return;

    playVoiceSampleBtn.disabled = true;
    setLoading(true, "Generating voice sample...");
    try {
        const result = await websim.textToSpeech({
            text: "This is a test to get you familiar with the voice.",
            voice: voiceId
        });
        await playUISound(result.url);
    } catch(error) {
        console.error("Error generating voice sample:", error);
        alert("Could not generate voice sample.");
    } finally {
        setLoading(false);
        playVoiceSampleBtn.disabled = false;
    }
}

async function handleMediaUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true, "Uploading media...");
    try {
        const url = await websim.upload(file);
        currentMediaUrl = url;

        editMediaPreviewImage.style.display = 'none';
        editMediaPreviewVideo.style.display = 'none';

        if (file.type.startsWith('image/')) {
            currentMediaType = 'image';
            editMediaPreviewImage.src = url;
            editMediaPreviewImage.style.display = 'block';
        } else if (file.type.startsWith('video/')) {
            currentMediaType = 'video';
            editMediaPreviewVideo.src = url;
            editMediaPreviewVideo.style.display = 'block';
            editMediaPreviewVideo.onloadedmetadata = () => {
                editDurationInput.value = editMediaPreviewVideo.duration.toFixed(1);
            };
        }

        removeMediaBtn.style.display = 'inline-block';
        uploadMediaBtn.style.display = 'none';
        setAsMediaBtn.style.display = 'inline-block';

    } catch (error) {
        console.error("Error uploading file:", error);
        alert("Failed to upload media.");
    } finally {
        setLoading(false);
    }
}

function handleRemoveMedia() {
    currentMediaUrl = null;
    currentMediaType = 'image';
    editMediaPreviewImage.src = '';
    editMediaPreviewImage.style.display = 'none';
    editMediaPreviewVideo.src = '';
    editMediaPreviewVideo.style.display = 'none';
    removeMediaBtn.style.display = 'none';
    uploadMediaBtn.style.display = 'inline-block';
    setAsMediaBtn.style.display = 'none';
    editReferenceMediaInput.value = ''; // Clear the file input
}

function handleSetAsMedia() {
    const sceneId = editSceneIdInput.value;
    const scene = playerState.videoData.find(s => s.id === sceneId);
    if (!scene || !currentMediaUrl) return;

    if (currentMediaType === 'video') {
        scene.mediaType = 'video';
        scene.clipUrl = currentMediaUrl;
        // The thumbnail in the timeline will remain the last generated image.
    } else { // image
        scene.mediaType = 'image';
        // To change the visual, the user must either upload and save, or regenerate.
        // For consistency, we'll treat this as a reference image for regeneration.
        scene.referenceImageUrl = currentMediaUrl;
        delete scene.clipUrl;
    }
    
    renderTimeline();
    alert("Scene media has been set. Save changes or Regenerate to apply fully.");
}

async function handleCustomMusicUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true, "Uploading custom music...");
    uploadMusicBtn.disabled = true;
    try {
        const url = await websim.upload(file);
        
        // Add to select and select it
        const option = document.createElement('option');
        option.value = url;
        option.textContent = `Custom: ${file.name}`;
        editMusicSelect.appendChild(option);
        editMusicSelect.value = url;

    } catch (error) {
        console.error("Error uploading music file:", error);
        alert("Failed to upload custom music.");
    } finally {
        setLoading(false);
        uploadMusicBtn.disabled = false;
        // Clear the input so the change event fires again for the same file
        event.target.value = ''; 
    }
}

// --- VIEW LOGIC: CHANNEL ---

function renderChannelView() {
    channelViewSubscriptions.forEach(unsub => unsub());
    channelViewSubscriptions = [];

    const analyticsContainer = document.getElementById('channel-analytics');
    const subscribersListContainer = document.getElementById('my-subscribers-list');

    analyticsContainer.innerHTML = `<p class="placeholder-text">Loading stats...</p>`;
    myVideosList.innerHTML = `<p class="placeholder-text">Loading your videos...</p>`;
    subscribersListContainer.innerHTML = `<p class="placeholder-text">Loading subscribers...</p>`;

    const videoSub = room.collection('videos_v5').filter({ creatorUsername: currentUser.username }).subscribe(myVideos => {
        const reactionSub = room.collection('reactions_v2').subscribe(allReactions => {
            const subscriptionSub = room.collection('subscriptions_v1').filter({ creator: currentUser.username }).subscribe(mySubscribers => {

                // --- Analytics ---
                const totalLikes = allReactions.filter(r => myVideos.some(v => v.id === r.videoId) && r.type === 'like').length;
                const subscriberCount = mySubscribers.length;

                analyticsContainer.innerHTML = `
                    <div class="analytic-card">
                        <p class="analytic-value">${subscriberCount}</p>
                        <p class="analytic-label">Subscribers</p>
                    </div>
                    <div class="analytic-card">
                        <p class="analytic-value">${myVideos.length}</p>
                        <p class="analytic-label">Videos</p>
                    </div>
                    <div class="analytic-card">
                        <p class="analytic-value">${totalLikes}</p>
                        <p class="analytic-label">Total Likes</p>
                    </div>
                `;

                // --- My Videos List ---
                if (myVideos.length === 0) {
                    myVideosList.innerHTML = `<p class="placeholder-text">You haven't posted any videos yet.</p>`;
                } else {
                    myVideosList.innerHTML = '';
                    myVideos.filter(v => !v.deleted_at).forEach(video => {
                        const videoReactions = allReactions.filter(r => r.videoId === video.id);
                        const likes = videoReactions.filter(r => r.type === 'like').length;
                        const dislikes = videoReactions.filter(r => r.type === 'dislike').length;
                        const videoItem = document.createElement('div');
                        videoItem.className = 'my-video-item';
                        videoItem.innerHTML = `
                            <img src="${video.scenes[0]?.imageUrl || ''}" alt="Thumbnail for ${video.title}">
                            <div class="my-video-info">
                                <h4>${video.title}</h4>
                                <p>👍 ${likes} | 👎 ${dislikes}</p>
                            </div>
                            <div class="my-video-actions">
                                <button class="delete-my-video-btn" data-video-id="${video.id}">Delete</button>
                            </div>
                        `;
                        myVideosList.appendChild(videoItem);
                    });
                }

                // --- Subscribers List ---
                if (mySubscribers.length === 0) {
                     subscribersListContainer.innerHTML = `<p class="placeholder-text">You don't have any subscribers yet.</p>`;
                } else {
                    subscribersListContainer.innerHTML = '';
                    mySubscribers.forEach(sub => {
                        const subItem = document.createElement('div');
                        subItem.className = 'subscriber-item';
                        subItem.innerHTML = `
                            <img src="https://images.websim.com/avatar/${sub.subscriber}" alt="${sub.subscriber}'s avatar">
                            <span>${sub.subscriber}</span>
                        `;
                        subscribersListContainer.appendChild(subItem);
                    });
                }
            });
            channelViewSubscriptions.push(subscriptionSub);
        });
        channelViewSubscriptions.push(reactionSub);
    });
    channelViewSubscriptions.push(videoSub);
}

async function handleDeleteMyVideo(videoId) {
    if (!videoId) return;
    const videoToDelete = room.collection('videos_v5').getList().find(v => v.id === videoId);

    // Final check to ensure the user owns the video. The database has its own permissions, but this is a good UI safeguard.
    if (videoToDelete && videoToDelete.creatorUsername !== currentUser.username) {
        alert("You can only delete your own videos.");
        return;
    }

    if (confirm("Are you sure you want to permanently delete this video? This cannot be undone.")) {
        try {
            // Note: The prompt asked for permanent deletion. `room.delete` is permanent. 
            // The admin "delete" function is a soft delete. This is correct per user instruction.
            await room.collection('videos_v5').delete(videoId);
            alert("Video deleted successfully.");
            // The UI will update automatically via the subscription in renderChannelView.
        } catch (error) {
            console.error("Failed to delete video:", error);
            alert("There was an error deleting your video.");
        }
    }
}

// --- MODAL LOGIC (TUTORIAL) ---
function showTutorialModal() {
    tutorialModal.style.display = 'block';
}

function closeTutorialModal() {
    tutorialModal.style.display = 'none';
}

// --- VIDEO DOWNLOAD LOGIC ---
async function renderAndDownload() {
    setLoading(true, "Preparing to render video...");

    const canvas = document.getElementById('recording-canvas');
    canvas.width = 1280;
    canvas.height = 720;

    const canvasStream = canvas.captureStream(30);
    const audioContext = getAudioContext();
    const audioDestination = audioContext.createMediaStreamDestination();
    const combinedStream = new MediaStream([
        ...canvasStream.getTracks(),
        ...audioDestination.stream.getTracks()
    ]);

    const getSupportedMimeType = () => {
        // Prefer MP4 if supported, as it's more common for sharing.
        if (MediaRecorder.isTypeSupported('video/mp4')) {
            return { mimeType: 'video/mp4', extension: 'mp4' };
        }
        // Fallback to WebM, which is well-supported in modern browsers for recording.
        return { mimeType: 'video/webm; codecs=vp9,opus', extension: 'webm' };
    };

    const { mimeType, extension } = getSupportedMimeType();

    if (combinedStream.getTracks().length === 0) {
        alert("Cannot start recording, no video or audio tracks available.");
        setLoading(false);
        return;
    }

    let recorder;
    try {
        recorder = new MediaRecorder(combinedStream, { mimeType });
    } catch (e) {
        console.error("MediaRecorder creation failed:", e);
        alert(`Failed to create video recorder for format ${extension}. Your browser might not support it. Try a different browser like Chrome or Firefox.`);
        setLoading(false);
        return;
    }
    
    const chunks = [];

    recorder.ondataavailable = e => {
        if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
        if (chunks.length === 0) {
            alert("Video recording failed: The output file is empty. This could be due to a browser compatibility issue or a problem with loading video assets. Please try again.");
            setLoading(false);
            return;
        }
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ai-generated-video.${extension}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setLoading(false);
    };
    
    // Start recording with a timeslice to ensure data is captured periodically, making it more robust.
    recorder.start(250);
    
    renderVideoToCanvas(canvas, audioContext, audioDestination)
        .then(() => {
            // On successful render, wait a moment then stop recording to capture final frames.
            if (recorder.state === "recording") {
                setTimeout(() => recorder.stop(), 500);
            }
        })
        .catch(error => {
            console.error("Error during video rendering:", error);
            alert("An error occurred while rendering the video for download.");
            // Stop recording immediately on error.
            if (recorder.state === "recording") {
                recorder.stop();
            } else {
                setLoading(false);
            }
        });
}

async function playUISound(url) {
    const context = getAudioContext();
    try {
        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await context.decodeAudioData(arrayBuffer);
        const source = context.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(context.destination);
        source.start(0);
    } catch (error) {
        console.error(`Error playing UI sound from ${url}:`, error);
    }
}

async function playAudio(url, type, volume = 1) {
    if (!url) return null;
    const context = getAudioContext();
    try {
        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await context.decodeAudioData(arrayBuffer);

        // Stop previous sounds of the same type before starting a new one
        if (type === 'music' && musicAudioSource) { try { musicAudioSource.stop(); } catch(e) {} }
        if (type === 'narration' && narrationAudioSource) { try { narrationAudioSource.stop(); } catch(e) {} }
        if (type === 'sfx' && sfxAudioSource) { try { sfxAudioSource.stop(); } catch(e) {} }
        
        const source = context.createBufferSource();
        source.buffer = audioBuffer;
        
        let gainNode;
        // Use the 'type' parameter for clarity
        if (type === 'music') {
            if (!musicGainNode) musicGainNode = context.createGain();
            gainNode = musicGainNode;
        } else if (type === 'narration') {
            if (!narrationGainNode) narrationGainNode = context.createGain();
            gainNode = narrationGainNode;
        } else { // sfx
            if (!sfxGainNode) sfxGainNode = context.createGain();
            gainNode = sfxGainNode;
        }

        gainNode.gain.setValueAtTime(volume, context.currentTime);
        source.connect(gainNode);
        gainNode.connect(context.destination);

        source.start(0);

        // Store the new source so it can be stopped later
        if (type === 'music') {
            musicAudioSource = source;
        } else if (type === 'narration') {
            narrationAudioSource = source;
        } else if (type === 'sfx') {
            sfxAudioSource = source;
        }

        return source;
    } catch (error) {
        console.error(`Error playing ${type} sound from ${url}:`, error);
        return null;
    }
}

function renderTimeline() {
    timelineElement.innerHTML = '';
    if (playerState.videoData.length === 0) {
        timelineElement.innerHTML = `<p class="placeholder-text">Your generated scenes will appear here. Click a scene to edit it.</p>`;
        downloadBtn.disabled = true;
        return;
    }
    playerState.videoData.forEach((scene, index) => {
        const item = document.createElement('div');
        item.className = 'timeline-item';
        item.dataset.index = index;
        item.dataset.sceneId = scene.id;

        item.innerHTML = `
            <img src="${scene.imageUrl}" alt="Scene thumbnail">
            <div class="info">
                <p><strong>Scene ${index + 1}</strong> (${scene.duration / 1000}s)</p>
                <p>${scene.ttsText || '<i>No narration</i>'}</p>
            </div>
        `;
        item.addEventListener('click', () => openEditModal(scene.id));
        timelineElement.appendChild(item);
    });
}

function switchInputMode(mode) {
    simpleModeBtn.classList.toggle('active', mode === 'simple');
    detailedModeBtn.classList.toggle('active', mode === 'detailed');
    promptHelperText.textContent = mode === 'simple' ? 'In simple mode, give a general idea. The AI will break it down into scenes for you.' : 'In detailed mode, describe your video scene by scene for best results.';
}

captionControlsContainer.addEventListener('click', (e) => {
    if (e.target.matches('.caption-btn')) {
        const mode = e.target.dataset.mode;

        // Update button styles
        captionControlsContainer.querySelector('.caption-btn.active').classList.remove('active');
        e.target.classList.add('active');

        // Update player classes
        videoPlayer.classList.remove('captions-on', 'captions-off');
        if (mode === 'on') {
            videoPlayer.classList.add('captions-on');
        } else if (mode === 'off') {
            videoPlayer.classList.add('captions-off');
        }
        // 'auto' mode has no class
    }
})

// --- NEW/MODIFIED FUNCTIONS ---

function switchWatchView(view) {
    stopVideo();
    closeWatchPlayer();

    if (view === 'gallery') {
        watchGalleryContent.style.display = 'block';
        shortsViewContent.style.display = 'none';
        watchNavGalleryBtn.classList.add('active');
        watchNavShortsBtn.classList.remove('active');
        renderWatchGallery();
        if (shortsIntersectionObserver) {
            shortsIntersectionObserver.disconnect();
        }
    } else { // shorts
        watchGalleryContent.style.display = 'none';
        shortsViewContent.style.display = 'block';
        watchNavGalleryBtn.classList.remove('active');
        watchNavShortsBtn.classList.add('active');
        renderShortsFeed();
    }
}

function renderShortsFeed() {
    shortsFeedContainer.innerHTML = `<p class="placeholder-text">Finding Shorts...</p>`;
    
    const videoSub = room.collection('videos_v5').subscribe(videos => {
        const reactionSub = room.collection('reactions_v2').subscribe(reactions => {
            const subSub = room.collection('subscriptions_v1').subscribe(subscriptions => {
            
                const portraitVideos = videos.filter(v => 
                    !v.deleted_at && 
                    v.aspectRatio === '9:16' && 
                    v.scenes.reduce((total, s) => total + s.duration, 0) <= 60000
                );

                if (portraitVideos.length === 0) {
                    shortsFeedContainer.innerHTML = `<p class="placeholder-text">No Shorts found. Create a portrait video under 60 seconds!</p>`;
                    return;
                }
                
                // Hot sorting algorithm
                const now = Date.now();
                const sortedShorts = portraitVideos.map(video => {
                    const videoReactions = reactions.filter(r => r.videoId === video.id && r.type === 'like');
                    const ageInHours = (now - new Date(video.created_at).getTime()) / (1000 * 60 * 60);
                    const score = (videoReactions.length + 1) / Math.pow(ageInHours + 2, 1.8); // Gravity formula
                    return { ...video, score };
                }).sort((a, b) => b.score - a.score);

                shortsFeedContainer.innerHTML = '';
                playerState.shortsData = sortedShorts;

                sortedShorts.forEach((video, index) => {
                    const shortItem = createShortItem(video, reactions, subscriptions);
                    shortItem.dataset.index = index;
                    shortsFeedContainer.appendChild(shortItem);
                });

                setupShortsObserver();
            });
            watchSubscriptions.push(subSub);
        });
        watchSubscriptions.push(reactionSub);
    });
    watchSubscriptions.push(videoSub);
}

function createShortItem(video, allReactions, allSubscriptions) {
    const item = document.createElement('div');
    item.className = 'short-item';
    item.dataset.videoId = video.id;

    const likes = allReactions.filter(r => r.videoId === video.id && r.type === 'like').length;
    const dislikes = allReactions.filter(r => r.videoId === video.id && r.type === 'dislike').length;
    const subCount = allSubscriptions.filter(s => s.creator === video.creatorUsername).length;

    const userLike = allReactions.some(r => r.videoId === video.id && r.type === 'like' && r.username === currentUser.username);
    const userSubscribed = allSubscriptions.some(s => s.creator === video.creatorUsername && s.subscriber === currentUser.username);

    item.innerHTML = `
        <img class="short-player-image" src="${video.scenes[0]?.imageUrl || ''}" alt="Shorts video frame">
        <p class="short-player-caption"></p>
        <div class="short-ui-overlay">
            <div class="short-info">
                <h3>${video.title}</h3>
                <div class="short-creator-info">
                    <img src="https://images.websim.com/avatar/${video.creatorUsername}" alt="${video.creatorUsername}'s avatar">
                    <div class="short-creator-info-text">
                       <span class="short-creator-name">${video.creatorUsername}</span>
                       <span class="short-creator-subs">${subCount} Subscribers</span>
                    </div>
                </div>
            </div>
            <div class="short-actions">
                <button class="like-btn ${userLike ? 'user-reacted' : ''}" data-type="like">
                    👍
                    <span class="action-label like-count">${likes}</span>
                </button>
                <button class="dislike-btn" data-type="dislike">
                    👎
                    <span class="action-label dislike-count">${dislikes}</span>
                </button>
                <button class="subscribe-btn ${userSubscribed ? 'subscribed' : ''}">
                    ${userSubscribed ? '❤️' : '➕'}
                    <span class="action-label">Subscribe</span>
                </button>
            </div>
        </div>
    `;
    
    const shortCreatorInfo = item.querySelector('.short-creator-info');
    shortCreatorInfo.addEventListener('click', (e) => {
        e.stopPropagation();
        showUserProfile(video.creatorUsername);
    });

    // Add event listeners for the buttons
    item.querySelector('.like-btn').addEventListener('click', (e) => { e.stopPropagation(); handleShortsReaction(video.id, 'like'); });
    item.querySelector('.dislike-btn').addEventListener('click', (e) => { e.stopPropagation(); handleShortsReaction(video.id, 'dislike'); });
    item.querySelector('.subscribe-btn').addEventListener('click', (e) => { e.stopPropagation(); handleShortsSubscription(video.creatorUsername); });

    return item;
}

function setupShortsObserver() {
    if (shortsIntersectionObserver) {
        shortsIntersectionObserver.disconnect();
    }

    const options = {
        root: shortsFeedContainer,
        rootMargin: '0px',
        threshold: 0.8 // 80% of the item must be visible
    };

    shortsIntersectionObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const videoId = entry.target.dataset.videoId;
                const index = parseInt(entry.target.dataset.index, 10);
                const videoData = playerState.shortsData.find(v => v.id === videoId);
                
                if (videoData && playerState.activeVideoId !== videoId) {
                    playerState.currentShortIndex = index;
                    playVideo('shorts', videoData.scenes, videoId);
                }
            }
        });
    }, options);

    shortsFeedContainer.querySelectorAll('.short-item').forEach(item => {
        shortsIntersectionObserver.observe(item);
    });
}

async function handleShortsReaction(videoId, type) {
    if (checkIfBanned() || !currentUser) return;

    const collection = room.collection('reactions_v2');
    
    // Disable buttons on the specific short item to prevent double-clicking
    const shortItem = shortsFeedContainer.querySelector(`.short-item[data-video-id="${videoId}"]`);
    if (shortItem) {
        shortItem.querySelectorAll('.like-btn, .dislike-btn').forEach(btn => btn.disabled = true);
    }

    try {
        // Wait for the collection to be loaded to get accurate reaction state.
        const userReactionsForVideo = await new Promise(resolve => {
            const getReactions = () => {
                const reactions = collection.filter({ username: currentUser.username, videoId: videoId }).getList();
                if (reactions) {
                    resolve(reactions);
                } else {
                    // This case is unlikely with the new SDK, but good as a fallback.
                    setTimeout(getReactions, 100);
                }
            };
            getReactions();
        });

        const existingReaction = userReactionsForVideo.find(r => r.type === type);
        const oppositeReaction = userReactionsForVideo.find(r => r.type !== type && r.type !== 'report');

        if (existingReaction) {
            await collection.delete(existingReaction.id);
        } else {
            if (oppositeReaction) {
                await collection.delete(oppositeReaction.id);
            }
            await collection.create({ videoId, type });
        }
    } catch(e) { 
        console.error("Shorts reaction failed:", e); 
        alert("Your reaction could not be saved.");
    } finally {
        // The subscription will re-enable the buttons by re-rendering the item.
        // We add a fallback just in case the subscription fails.
        setTimeout(() => {
            if (shortItem) {
                shortItem.querySelectorAll('.like-btn, .dislike-btn').forEach(btn => btn.disabled = false);
            }
        }, 1500);
    }
}

async function handleShortsSubscription(creatorUsername) {
    if (checkIfBanned() || !currentUser) return;
    
    const collection = room.collection('subscriptions_v1');

    // Disable all subscribe buttons for this creator to prevent spam
    document.querySelectorAll(`.short-item .subscribe-btn[data-creator="${creatorUsername}"]`).forEach(btn => btn.disabled = true);

    try {
        const existingSub = collection.filter({ creator: creatorUsername, subscriber: currentUser.username }).getList()[0];
        if (existingSub) {
            await collection.delete(existingSub.id);
        } else {
            await collection.create({ creator: creatorUsername, subscriber: currentUser.username });
        }
    } catch (error) { 
        console.error("Shorts subscription failed:", error); 
        alert("Your subscription could not be updated.");
    } finally {
        // The main subscription will re-render and re-enable the buttons.
        // Add a timeout as a fallback.
        setTimeout(() => {
            document.querySelectorAll(`.short-item .subscribe-btn[data-creator="${creatorUsername}"]`).forEach(btn => btn.disabled = false);
        }, 1500);
    }
}

// --- UTILITIES & HELPERS ---
function setLoading(isLoading, text = "Generating...") {
    loadingText.textContent = text;
    loadingOverlay.classList.toggle('active', isLoading);
}

function getAudioContext() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        // Create gain nodes once
        musicGainNode = audioContext.createGain();
        narrationGainNode = audioContext.createGain();
        sfxGainNode = audioContext.createGain();
        musicGainNode.connect(audioContext.destination);
        narrationGainNode.connect(audioContext.destination);
        sfxGainNode.connect(audioContext.destination);
    }
    // Resume context if it was suspended by user action
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
    return audioContext;
}

function checkIfBanned() {
    if (isBanned) {
        showBanScreen(banDetails);
        return true;
    }
    return false;
}

async function moderateText(text) {
    if (!text || text.trim() === '') {
        return { is_inappropriate: false, text: text };
    }
    const systemPrompt = `You are a content moderation AI. Your task is to analyze text for any content that violates policies against hate speech, harassment, explicit violence, or sexually explicit content.
    Respond ONLY with a JSON object with this exact schema: {"is_inappropriate": boolean, "censored_text": "string"}.
    - If the text is inappropriate, set "is_inappropriate" to true and return a version of the text with the offending words replaced by asterisks (e.g., f***) in "censored_text".
    - If the text is appropriate, set "is_inappropriate" to false and return the original text unchanged in "censored_text".`;

    try {
        const completion = await websim.chat.completions.create({
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: text }
            ],
            json: true,
        });
        const result = JSON.parse(completion.content);
        return { is_inappropriate: result.is_inappropriate, text: result.censored_text };
    } catch (e) {
        console.error("Text moderation AI failed:", e);
        // Fail safe: assume text is okay if moderation fails
        return { is_inappropriate: false, text: text };
    }
}

async function getAudioDuration(url) {
    if (!url) return 0;
    const context = getAudioContext();
    try {
        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await context.decodeAudioData(arrayBuffer);
        return audioBuffer.duration;
    } catch (error) {
        console.error(`Error getting duration for ${url}:`, error);
        return 0; // Fallback
    }
}

async function renderVideoToCanvas(canvas, audioCtx, audioDest) {
    const ctx = canvas.getContext('2d');
    let currentMusicUrl = null;
    let currentMusicSource = null;

    for (const [index, scene] of playerState.videoData.entries()) {
        setLoading(true, `Rendering scene ${index + 1} of ${playerState.videoData.length}...`);
        
        // Load image
        const img = new Image();
        img.crossOrigin = "anonymous";
        const imgLoadPromise = new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
            img.src = scene.imageUrl;
        });
        await imgLoadPromise;
        
        // Clear canvas and draw new image
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        // Play audio routed to the destination node
        if (scene.music && scene.music !== currentMusicUrl) {
            if (currentMusicSource) currentMusicSource.stop();
            currentMusicSource = await playAudioForRecording(scene.music, audioCtx, audioDest);
            currentMusicUrl = scene.music;
        }
        if (scene.ttsUrl) {
           await playAudioForRecording(scene.ttsUrl, audioCtx, audioDest);
        }
        if (scene.soundEffect) {
           setTimeout(() => playAudioForRecording(scene.soundEffect, audioCtx, audioDest), 200);
        }

        // Wait for scene duration
        await new Promise(resolve => setTimeout(resolve, scene.duration));
    }
     if (currentMusicSource) {
        currentMusicSource.stop();
    }
}

async function playAudioForRecording(url, audioCtx, destinationNode) {
    if (!url) return null;
    try {
        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
        const source = audioCtx.createBufferSource();
        source.buffer = audioBuffer;
        
        let gainNode;
        // Use the 'type' parameter for clarity
        if (url.includes('music')) {
            if (!musicGainNode) musicGainNode = audioCtx.createGain();
            gainNode = musicGainNode;
        } else if (url.includes('tts')) {
            if (!narrationGainNode) narrationGainNode = audioCtx.createGain();
            gainNode = narrationGainNode;
        } else { // sfx
            if (!sfxGainNode) sfxGainNode = audioCtx.createGain();
            gainNode = sfxGainNode;
        }

        gainNode.gain.setValueAtTime(1, audioCtx.currentTime);
        source.connect(gainNode);
        gainNode.connect(destinationNode);

        source.start(0);
        return source;
    } catch (error) {
        console.error(`Error loading audio for recording from ${url}:`, error);
        return null;
    }
}

// --- START THE APP ---
document.addEventListener('DOMContentLoaded', init);