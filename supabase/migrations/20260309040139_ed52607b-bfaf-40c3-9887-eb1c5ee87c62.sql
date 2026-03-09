UPDATE subscriptions 
SET plan = 'scale', 
    monthly_message_limit = 20000, 
    daily_message_limit = 0, 
    max_agents = 3, 
    voice_hours_limit = 10,
    status = 'active',
    updated_at = now()
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'pramod707015@gmail.com');