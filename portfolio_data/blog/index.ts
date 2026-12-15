import { teachbackVoicePost } from "./post-teachback-voice"
import { fxdcParserPost } from "./post-fxdc-parser"
import { dualSurfaceNextjsPost } from "./post-dual-surface-nextjs"
import type { BlogPost } from "./types"

export type { BlogCitation, BlogCodeBlock, BlogPost, BlogSection, BlogSubSection, BlogTable } from "./types"

export const BLOG_POSTS: BlogPost[] = [
  dualSurfaceNextjsPost,
  fxdcParserPost,
  teachbackVoicePost,
]
