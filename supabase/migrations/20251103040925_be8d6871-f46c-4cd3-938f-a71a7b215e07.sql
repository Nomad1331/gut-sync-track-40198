-- Create a security definer function to get leaderboard data
-- This bypasses RLS to count all users' logs for the global leaderboard
CREATE OR REPLACE FUNCTION public.get_leaderboard()
RETURNS TABLE (
  username TEXT,
  user_id UUID,
  log_count BIGINT,
  rank BIGINT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    p.username,
    p.id as user_id,
    COUNT(l.id) as log_count,
    ROW_NUMBER() OVER (ORDER BY COUNT(l.id) DESC) as rank
  FROM profiles p
  LEFT JOIN logs l ON l.user_id = p.id
  GROUP BY p.id, p.username
  HAVING COUNT(l.id) > 0
  ORDER BY log_count DESC
$$;