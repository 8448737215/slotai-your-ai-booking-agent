ALTER TABLE conversations ADD COLUMN IF NOT EXISTS conversation_type TEXT DEFAULT 'chat';
ALTER TABLE conversations ADD COLUMN IF NOT EXISTS duration_seconds INTEGER;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS message_type TEXT DEFAULT 'chat';
CREATE INDEX IF NOT EXISTS idx_conversations_type ON conversations(conversation_type);