export interface Note {
  id?: number;
  type: 'text' | 'screenshot';
  content: string;
  imageBlob?: Blob;
  url: string;
  title: string;
  favicon: string;
  tags: string[];
  createdAt: Date;
}

export interface ScreenshotRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SaveNotePayload {
  type: 'text';
  content: string;
  url: string;
  title: string;
  favicon: string;
}

export interface CaptureScreenshotPayload {
  rect: ScreenshotRect;
  devicePixelRatio: number;
  url: string;
  title: string;
  favicon: string;
}

export type Message =
  | { action: 'SAVE_NOTE'; payload: SaveNotePayload }
  | { action: 'CAPTURE_SCREENSHOT'; payload: CaptureScreenshotPayload }
  | { action: 'ENTER_SCREENSHOT_MODE' }
  | { action: 'SCREENSHOT_SAVED' }
  | { action: 'NOTE_SAVED' };
