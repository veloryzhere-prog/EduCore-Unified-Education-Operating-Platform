begin;
create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;
select cron.schedule('educore-expire-learning-enrollments','*/5 * * * *','select educore_private.expire_learning_enrollments()');
select educore_private.expire_learning_enrollments();
commit;