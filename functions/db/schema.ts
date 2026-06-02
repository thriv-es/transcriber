/**
 * Transcriber Database Schema
 * Schema for the transcriber-db (separate D1 database)
 * Stores audio transcriptions and real-time voice conversations
 */

import { integer, sqliteTable, text, real } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';

/**
 * Transcriptions table
 * Stores audio transcription results from Whisper
 */
export const transcriptions = sqliteTable('transcriptions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  personaId: text('persona_id'),
  audioFormat: text('audio_format').notNull(),
  audioSizeBytes: integer('audio_size_bytes').notNull(),
  audioDurationSeconds: real('audio_duration_seconds'),
  transcriptionText: text('transcription_text').notNull(),
  language: text('language'),
  modelUsed: text('model_used').notNull(),
  recording: text('recording'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(new Date()),
  metadata: text('metadata', { mode: 'json' }),
});

/**
 * Conversations table
 * Stores real-time voice conversation sessions
 */
export const conversations = sqliteTable('conversations', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  personaId: text('persona_id'),
  status: text('status').notNull().default('active'),
  startedAt: integer('started_at', { mode: 'timestamp_ms' }).notNull().default(new Date()),
  endedAt: integer('ended_at', { mode: 'timestamp_ms' }),
  totalMessages: integer('total_messages').notNull().default(0),
  totalDurationSeconds: real('total_duration_seconds').default(0),
  metadata: text('metadata', { mode: 'json' }),
});

/**
 * Conversation messages table
 * Stores individual messages within a conversation
 */
export const conversationMessages = sqliteTable('conversation_messages', {
  id: text('id').primaryKey(),
  conversationId: text('conversation_id')
    .notNull()
    .references(() => conversations.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  contentText: text('content_text'),
  audioFormat: text('audio_format'),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull().default(new Date()),
  processingTimeMs: integer('processing_time_ms'),
  modelUsed: text('model_used'),
  metadata: text('metadata', { mode: 'json' }),
});

/**
 * Relations
 */
export const conversationsRelations = relations(conversations, ({ many }) => ({
  messages: many(conversationMessages),
}));

export const conversationMessagesRelations = relations(conversationMessages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [conversationMessages.conversationId],
    references: [conversations.id],
  }),
}));

/**
 * Type exports
 */
export type Transcription = typeof transcriptions.$inferSelect;
export type NewTranscription = typeof transcriptions.$inferInsert;

export type Conversation = typeof conversations.$inferSelect;
export type NewConversation = typeof conversations.$inferInsert;

export type ConversationMessage = typeof conversationMessages.$inferSelect;
export type NewConversationMessage = typeof conversationMessages.$inferInsert;