export interface PageSelection {
  index: number
  selected: boolean
}

export interface PageWithRotation {
  index: number
  rotation: number
}

export interface PageRange {
  start: number
  end: number
}

export interface WatermarkOptions {
  type: 'text' | 'image'
  text: string
  imageFile: File | null
  opacity: number
  rotation: number
  fontSize: number
  position: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
}

export interface PageNumberOptions {
  position: 'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-center' | 'top-right' | 'top-left'
  startNumber: number
  fontSize: number
  margin: number
}

export type CompressionLevel = 'high' | 'medium' | 'low'
export type ImageFormat = 'image/jpeg' | 'image/png'
export type PageSizeOption = 'A4' | 'Letter' | 'fit'
