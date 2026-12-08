import { z } from 'zod'

export const settingsKey = 'polcord.settings.v1'
const defaults = {
  dmAudience: 'anyone', friendRequests: true, wallpaper: 'none', wallpaperUrl: '',
  showServerTheme: true, theme: 'mono-black', textSize: 100, density: 'comfortable',
  chatFrames: 'hover', motion: 'system', clock24: true, spellcheck: true,
  language: 'pt-BR', timeFormat: 'auto',
  deviceTheme: false, appIcon: 'default', messageShowLinks: true, messageShowDirect: true,
  messageShowAttachments: true, messageShowReactions: true, messageSpoilers: 'click', messageSplitThreads: true,
  messageShowAvatars: true, favoriteServers: false, chatPreview: true, autoConvertEmoticons: true,
  autocompleteStickers: false, autocompleteGames: true, sendMessageButton: false, searchAllDms: false,
  streamerMode: false, streamerAuto: true, streamerHidePersonal: true, streamerHideInvites: true,
  streamerMuteSounds: true, streamerMuteNotifications: true, streamerHideScreenshare: false,
  accessibilityTextSize: 16, underlineLinks: false, displayNameStyles: true, visualDensity: 'default',
  messageDisplay: 'default', messageGroupSpacing: 16, zoomLevel: 100, saturation: 100, customSaturation: false,
  highContrast: false, storeCursor: true, syncContrast: true, roleColors: 'names', officialMessages: 'default',
  settingIndicators: false, reducedMotion: false, syncReducedMotion: true, notificationDuration: 3,
  gifsInForeground: true, animatedEmojis: true, stickerAnimation: 'always', ttsRate: 1, imageDescriptions: false,
  defaultChatInput: false,
  systemStartOnStartup: false, systemStartMinimized: false, systemMinimizeTray: true, systemHardwareAcceleration: true,
  assistantEnabled: true, performanceCapture: false, systemAdvancedDiagnostics: false,
  customShortcuts: [{ action: 'Ativar sobreposição de chats', keys: '', enabled: true }, { action: 'Salvar clipe', keys: 'ALT + C', enabled: true }, { action: 'Ativar/desativar microfone', keys: 'INSERT', enabled: true }],
  systemNotifications: false, mentionsOnly: false, sounds: true, soundVolume: 60, sound: 'bubble',
  inAppAlerts: true, eventSounds: {}, microphoneId: '', speakerId: '', cameraId: '', microphoneGain: 100,
  autoGain: true, echoCancellation: true, noiseSuppression: true, screenResolution: '720',
  screenFps: 30, screenOptimize: 'motion', shareScreenAudio: false, pushToTalk: false,
  voiceInputProfile: 'customized', inputSensitivityAuto: true, noiseSuppressionMode: 'krisp',
  attenuationStrength: 0, attenuateWhenSpeaking: false, attenuateWhenOthers: true, qualityOfService: false,
  streamPreview: false, streamAttenuation: true, streamAttenuationStrength: 50, advancedCapture: true,
  voiceAdvancedSettings: true, soundDeactivateAudio: true, soundReactivateAudio: true, soundMute: true,
  soundUnmute: true, soundExpanded: false, soundEvents: {},
  soundboardVolume: 100, customSoundEffects: true,
  soundServer: 'Todos os servidores', inputSound: 'Nenhum', diagnosticOverlay: false,
  audioRecordingDiagnostics: false, debugLogging: true,
  activityEnabled: true, activityCustomGames: [],
  activityShare: false, activityAvailability: true, activityStreaming: true, activityAudience: 'all',
  activityJoinFriends: true, activityJoinVoice: true,
  registeredGames: [{ name: 'ROB RUN', enabled: true }, { name: 'Rust', enabled: true }, { name: 'Sons of the Forest', enabled: true }, { name: 'Schedule I', enabled: true }, { name: 'ProjectHorizonUE', enabled: true }, { name: 'Unreal Editor', enabled: true }],
  clipCreation: true, clipShortcut: 'ALT + C', clipLength: '30 Segundos', clipFps: '60 FPS', clipResolution: '1080p', clipQuality: 75, clipReminders: true, clipLocation: 'C:\\Users\\kawan\\Videos\\Discord Clips',
  overlayEnabled: true, overlayLegacy: true, overlayClickable: true, overlayShortcut: 'SHIFT + `', overlayVoice: true, overlayQuickActions: true, overlayNotifications: true, overlayChat: true, overlayFriends: true, overlayVideo: true, overlayStreams: true, overlayAvatarSize: 'Large', overlayNames: 'Sempre', overlayUsers: 'Sempre', overlayMaxUsers: 5, overlayMessages: true, overlayWelcome: true, overlayStream: true, overlayActivity: true, overlayPlaying: true,
  connectedApps: [{ name: 'FOFO E ABUSADO#777', provider: 'Riot Games', icon: '◈', profile: true }, { name: 'Megan Sexy', provider: 'Spotify', icon: '●', profile: false, status: false }, { name: 'Ayla paris', provider: 'Spotify', icon: '●', profile: false, status: true }],
  privacyDataFeatures: true, privacyDataPersonalization: true, privacySponsoredContent: true,
  privacyThirdPartyPersonalization: true, privacyPublicMessagePreview: true, privacyVoiceClips: true,
  profileVisibility: 'everyone', profileUpdateSharing: true, persistentVerificationCodes: false,
  contentFilterFriends: 'show', contentFilterOthers: 'show', contentFilterServers: 'show', ageRestrictedCommands: false,
  ageRestrictedIosServers: true, spamFilter: 'all', dmPermission: true, dmRequests: true,
  friendRequestFriendsOfFriends: true, friendRequestServerMembers: true, customFriendMessages: true,
  connectedGameInvites: true, connectedGameDms: 'all',
  notificationDesktop: true, notificationTaskbar: true, notificationNewStreamer: true, notificationFriendAnniversary: true,
  notificationFriendsOnline: true, notificationServerEvent: true, notificationFriendProfile: true, notificationMessageReaction: 'all',
  notificationNewMessage: true, notificationCurrentChannel: false, notificationCall: true, notificationMuteSounds: false,
  notificationUnreadBadge: true, emailCommunication: true, emailSocial: true, emailUpdates: false, emailTips: false,
  emailRecommendations: false, marketingEmails: true, notificationAdvanced: true, notificationMobileDelay: '1', notificationTts: true,
  notificationTtsScope: 'never',
}

const storedSettingsSchema = z.object({
  theme: z.string().max(40).optional(),
  textSize: z.number().int().min(50).max(200).optional(),
  density: z.string().max(40).optional(),
  chatFrames: z.string().max(40).optional(),
  motion: z.string().max(40).optional(),
  wallpaperUrl: z.string().max(4000).optional(),
}).catchall(z.unknown())

export function readSettings() {
  try {
    const parsed = storedSettingsSchema.safeParse(JSON.parse(localStorage.getItem(settingsKey) || '{}'))
    return { ...defaults, ...(parsed.success ? parsed.data : {}) }
  }
  catch { return { ...defaults } }
}

export function applySettings(settings) {
  const root = document.documentElement
  if (settings.theme === 'mono-black') root.removeAttribute('data-theme')
  else root.dataset.theme = settings.theme
  root.dataset.pcDensity = settings.density
  root.dataset.pcFrames = settings.chatFrames
  root.dataset.motion = settings.motion
  root.style.setProperty('--pc-message-font-size', `${Math.round(14 * settings.textSize / 100)}px`)
  root.style.setProperty('--pc-wallpaper', settings.wallpaperUrl ? `url("${settings.wallpaperUrl.replaceAll('"', '%22')}")` : settings.wallpaper === 'none' ? 'none' : `var(--pc-wallpaper-${settings.wallpaper})`)
}

export function playSettingsSound(name = 'bubble', volume = 60) {
  if (!volume) return
  const AudioContext = window.AudioContext || window.webkitAudioContext
  if (!AudioContext) return
  const context = new AudioContext()
  const notes = {
    bubble: [720, 980], breeze: [440, 660, 880], crystal: [880, 1320, 1760],
    classic: [520, 680], spooky: [410, 350, 290],
  }[name] || [720, 980]
  notes.forEach((frequency, index) => {
    const oscillator = context.createOscillator(), gain = context.createGain()
    oscillator.type = name === 'spooky' ? 'triangle' : 'sine'
    oscillator.frequency.value = frequency
    const start = context.currentTime + index * .12
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(volume / 100 * .065, start + .015)
    gain.gain.exponentialRampToValueAtTime(.001, start + .22)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(start)
    oscillator.stop(start + .23)
  })
  window.setTimeout(() => context.close(), notes.length * 120 + 500)
}
