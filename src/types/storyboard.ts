export type StickmanExpression =
  | "idle"
  | "smug"
  | "shocked"
  | "angry"
  | "explaining";

export type CameraZoomMode = "none" | "zoom-in" | "zoom-out" | "punch-in";

export type CharacterEnterAnimation =
  | "pop"
  | "slide-up"
  | "slide-left"
  | "slide-right"
  | "slam"
  | "none";

export type PopupIconName =
  | "flame"
  | "zap"
  | "alert"
  | "sparkles"
  | "trophy"
  | "skull"
  | "dollar"
  | "brain";

export type PopupStyle = "comic-card" | "speech-bubble" | "stamp";

export type BuiltinSfxName = "boom" | "whoosh" | "pop";

export type BackgroundPattern = "notebook" | "dot-grid" | "radial-comic" | "solid";

export type StoryboardSfx = {
  /** Built-in SFX name ("boom" | "whoosh" | "pop") */
  name?: BuiltinSfxName;
  /** Optional custom SFX path inside public/ (e.g. "drive_assets/sfx/vine_boom.mp3") */
  src?: string;
  /** Offset in seconds from the start of the scene */
  atSec?: number;
  /** Volume from 0 to 1 */
  volume?: number;
  /** Optional visual comic onomatopoeia badge (e.g. "BOOM!", "BỤP!") */
  visualText?: string;
};

export type StoryboardPopup = {
  title?: string;
  subtitle?: string;
  badge?: string;
  icon?: PopupIconName;
  /** Optional image path inside public/ (e.g. "drive_assets/overlays/chart.png") */
  image?: string;
  /** Optional muted B-roll video clip inside public/ (e.g. "drive_assets/ep1video/clip.mp4") */
  video?: string;
  /** Start offset in seconds within the B-roll video clip */
  videoStartSec?: number;
  videoPlaybackRate?: number;
  /** Subtle zoom factor inside the comic video frame (default: 1.14) */
  videoZoom?: number;
  /** Corner sticker/badge label at bottom-right of the video card */
  videoTag?: string;
  style?: PopupStyle;
  /** Delay in seconds from scene start */
  startSec?: number;
  accentColor?: string;
};

export type StoryboardCamera = {
  zoom?: CameraZoomMode;
  zoomIntensity?: number;
  shake?: {
    enabled: boolean;
    intensity?: number;
    startSec?: number;
    durationSec?: number;
  };
  speedLines?: boolean;
};

export type StoryboardCharacter = {
  expression: StickmanExpression;
  /** Optional custom image/SVG inside public/ (e.g. "drive_assets/characters/hero.png") */
  customAsset?: string;
  position?: "left" | "center" | "right";
  scale?: number;
  flipX?: boolean;
  enterAnimation?: CharacterEnterAnimation;
  talkBounce?: boolean;
  /** Optional character tint/ink color (default #18181b) */
  inkColor?: string;
};

export type StoryboardBackground = {
  color?: string;
  pattern?: BackgroundPattern;
  /** Optional background image inside public/ (e.g. "drive_assets/backgrounds/office.jpg") */
  image?: string;
  imageOpacity?: number;
  /** Optional full-bleed muted B-roll video inside public/ (e.g. "drive_assets/ep1video/clip.mp4") */
  video?: string;
  videoOpacity?: number;
  videoStartSec?: number;
  videoPlaybackRate?: number;
};

export type StoryboardScene = {
  id: string;
  durationInSeconds: number;
  /** "default" shows Stickman + optional card; "broll-full" shows full-bleed muted B-roll cutaway */
  layout?: "default" | "broll-full";
  /** When layout === "broll-full", optionally show a corner Stickman reaction (default: true) */
  showCharacterInBroll?: boolean;
  background?: StoryboardBackground;
  character: StoryboardCharacter;
  camera?: StoryboardCamera;
  popup?: StoryboardPopup;
  sfx?: StoryboardSfx[];
  /** Optional accent flash on scene entry */
  flashOnEnter?: boolean;
};

export type StoryboardData = {
  meta: {
    projectName: string;
    fps: number;
    brandTag?: string;
    defaultBackground?: string;
  };
  audio?: {
    /** Voiceover file path relative to public/ (e.g. "drive_voice/ep01.mp3") */
    voiceover?: string;
    voiceoverVolume?: number;
    bgm?: {
      /** BGM file path relative to public/ (e.g. "drive_assets/music/lofi.mp3") */
      src: string;
      volume?: number;
    };
  };
  captions?: {
    enabled: boolean;
    highlightColor?: string;
    textColor?: string;
    combineMs?: number;
  };
  scenes: StoryboardScene[];
};
