insert into public.admin_users (user_id, email, role)
select id, lower(email), 'superadmin'
from auth.users
where lower(email) = lower('SUPERADMIN_EMAIL')
on conflict (user_id) do update set
  role = excluded.role,
  email = excluded.email;

select a.user_id, a.email, a.role, a.created_at
from public.admin_users a
join auth.users u on u.id = a.user_id
where lower(u.email) = lower('SUPERADMIN_EMAIL');
