-- Solo para un clúster efímero aislado.
create role authenticated;
create role anon;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid')::uuid $$;
create schema storage;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(bucket_id text, name text,owner_id text);
alter table storage.objects enable row level security;
grant usage on schema storage,auth to authenticated;
grant insert,select on storage.objects to authenticated;
insert into auth.users values (md5('artist')::uuid),(md5('manager')::uuid);
