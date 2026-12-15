-- Disable the MOEEZ admin account (phone 9998622244): no new logins, and any open session stops working.
-- Reversible: set active = true again to restore access.

update public.accounts set active = false
 where role = 'admin' and phone = '9998622244';

-- sign out every device they are logged in on right now
delete from public.sessions
 where account_id in (select id from public.accounts where role = 'admin' and phone = '9998622244');

-- check: should show active = false
select id, name, phone, role, active from public.accounts where phone = '9998622244';
