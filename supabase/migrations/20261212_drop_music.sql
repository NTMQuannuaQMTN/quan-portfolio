-- =============================================================================
-- Migration: drop "music of the day"
-- Run once in the Supabase SQL editor, after 20261006_linkedin_fields.sql.
-- Safe to re-run.
--
-- The music widget and admin page were removed from the site, so the music
-- table is no longer read or written. This permanently deletes every saved
-- song. To keep a copy, export the table (Table Editor → music → Export to
-- CSV) before running this.
--
-- Dropping the table also drops its index, its updated_at trigger and its
-- "Public read" RLS policy.
-- =============================================================================

drop table if exists public.music;
