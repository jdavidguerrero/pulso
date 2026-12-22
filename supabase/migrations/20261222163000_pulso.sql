-- Espacio único para dos personas. Los roles se asignan por UUID desde administración.
create schema pulso;
revoke all on schema pulso from public, anon, authenticated;
create table pulso.members (
  uid uuid primary key references auth.users(id) on delete cascade,
  actor text unique not null check (actor in ('Artista','Manager'))
);
create table pulso.records (
  id integer generated always as identity primary key,
  kind text not null, author text not null, created bigint not null,
  data jsonb not null, rev integer not null default 1
);
create table pulso.intake (
  singleton boolean primary key default true check(singleton),
  draft jsonb, delivered jsonb, submitted bigint, rev integer not null default 0
);
insert into pulso.intake default values;
alter table pulso.members enable row level security;
alter table pulso.records enable row level security;
alter table pulso.intake enable row level security;
revoke all on all tables in schema pulso from public, anon, authenticated;

create function pulso.actor() returns text language sql stable security definer
set search_path='' as $$ select actor from pulso.members where uid=auth.uid() $$;
revoke all on function pulso.actor() from public, anon;
grant execute on function pulso.actor() to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('pulso-audio','pulso-audio',false,50000000,
array['audio/mpeg','audio/mp3','audio/wav','audio/x-wav','audio/mp4','audio/x-m4a','audio/aac','audio/flac','audio/ogg','audio/webm','audio/aiff','audio/x-aiff']);
create policy pulso_read on storage.objects for select to authenticated
using (bucket_id='pulso-audio' and (select pulso.actor()) is not null);
create policy pulso_insert on storage.objects for insert to authenticated
with check (bucket_id='pulso-audio' and (select pulso.actor()) is not null
  and name ~ '^[a-f0-9-]{36}$' and owner_id=(select auth.uid())::text);

create function pulso.require(ok boolean, reason text default 'invalid') returns void
language plpgsql set search_path='' as $$
begin
  if ok is not true then raise exception '%',reason; end if;
end $$;

create function pulso.write_record(k text, d jsonb, rid int, revision int, batch boolean)
returns integer language plpgsql set search_path='' as $$
declare
  actor text := pulso.actor();
  stamp bigint := floor(extract(epoch from now())*1000);
  oldrow pulso.records;
  fields text; required text; f text; v text; source pulso.records;
  elapsed bigint; mode text;
begin
  select allowed, needed into fields, required from (values
    ('task','goal title who due status track set tag week priority','title due who'),
    ('work','activity task track date mode seconds since aim result blocker next','activity date mode'),
    ('goal','start title due status','start title'),
    ('close','week wins pending help next','week next'),
    ('month','date consistency autonomy evolution','date evolution'),
    ('track','title type stage bpm key ref next samples decision','title'),
    ('version','track file note','track file'),
    ('comment','version sec note','version sec note'),
    ('resolve','comment version','comment version'),
    ('rating','version groove identity hook dj mix structure note','version'),
    ('set','title date type place link file','title date'),
    ('test','set version moment transition response feedback next','set version'),
    ('dna','title link likes different experiment resource track keep discard','title')
  ) as kinds(kind,allowed,needed) where kind=k;
  perform pulso.require(fields is not null and jsonb_typeof(d)='object' and actor is not null);
  if rid is not null then
    select * into oldrow from pulso.records where id=rid;
    perform pulso.require(oldrow.kind=k and k in ('task','track','goal','set','dna','test','work'),'forbidden');
    perform pulso.require(oldrow.rev=revision,'conflict');
  end if;
  for f,v in select * from jsonb_each_text(d) loop
    perform pulso.require(f=any(string_to_array(fields,' ')) and jsonb_typeof(d->f)='string'
      and length(v)<=case when batch then 500 else 4000 end);
    if v<>'' and f in ('goal','task','track','set','version','comment') then
      perform pulso.require(exists(select from pulso.records where id::text=v and kind=f));
    elsif f='file' and v<>'' then
      perform pulso.require(exists(select from storage.objects where bucket_id='pulso-audio'
        and name=v and owner_id=auth.uid()::text),'forbidden');
    end if;
  end loop;
  d := coalesce(oldrow.data,'{}') || d;
  foreach f in array string_to_array(required,' ') loop
    perform pulso.require(trim(d->>f)<>'');
  end loop;
  foreach f in array array['date','start','due','week'] loop
    if d ? f then
      perform pulso.require(d->>f ~ '^20[0-9]{2}-[0-9]{2}-[0-9]{2}$' and (d->>f)::date::text=d->>f);
    end if;
  end loop;
  if k='task' then
    perform pulso.require(d->>'who' in ('Artista','Manager'));
    d := d || jsonb_build_object('week',date_trunc('week',(d->>'due')::date::timestamp)::date);
    if batch then
      perform pulso.require(d->>'status'='Pendiente' and d->>'priority' in ('0','1'));
      perform pulso.require(not exists(select from pulso.records r where kind='task'
        and lower(trim(r.data->>'title'))=lower(trim(d->>'title'))
        and r.data->>'due'=d->>'due' and r.data->>'who'=d->>'who'
        and coalesce(r.data->>'track','')=coalesce(d->>'track','')
        and coalesce(r.data->>'set','')=coalesce(d->>'set','')),'conflict');
    end if;
    if d->>'priority'='1' then
      perform pulso.require((select count(*) from pulso.records where kind='task' and id is distinct from rid
        and data->>'priority'='1' and data->>'week'=d->>'week')<3,'priority');
    end if;
  elsif k='goal' then
    d := d || jsonb_build_object('due',(d->>'start')::date+89);
  elsif k='comment' then
    perform pulso.require(d->>'sec' ~ '^[0-9]{1,9}$');
  elsif k='resolve' then
    select * into source from pulso.records where id=(select (data->>'version')::int from pulso.records where id=(d->>'comment')::int);
    perform pulso.require(exists(select from pulso.records where id=(d->>'version')::int
      and id>=source.id and data->>'track'=source.data->>'track'));
  elsif k='work' then
    mode := d->>'mode';
    if rid is null then
      perform pulso.require(mode in ('running','done'));
      if mode='running' then
        perform pulso.require(not exists(select from pulso.records where kind='work' and author=actor
          and data->>'mode'<>'done'),'conflict');
        elapsed := 0;
      else
        elapsed := (d->>'seconds')::bigint;
        perform pulso.require(elapsed between 1 and 86400);
      end if;
    else
      perform pulso.require(oldrow.author=actor,'forbidden');
      perform pulso.require((oldrow.data->>'mode'='running' and mode in ('paused','done'))
        or (oldrow.data->>'mode'='paused' and mode in ('running','done')),'conflict');
      elapsed := (oldrow.data->>'seconds')::bigint;
      if oldrow.data->>'mode'='running' then
        elapsed := elapsed + greatest(0,(stamp-(oldrow.data->>'since')::bigint)/1000);
      end if;
      d := d || jsonb_build_object('date',oldrow.data->>'date');
    end if;
    d := d || jsonb_build_object('seconds',elapsed::text,'since',case when mode='running' then stamp::text else '' end);
  end if;
  if rid is null then
    insert into pulso.records(kind,author,created,data) values(k,actor,stamp,d) returning id into rid;
  else
    update pulso.records set data=d, rev=rev+1 where id=rid;
  end if;
  return rid;
end $$;

create function public.pulso_api(action text, payload jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  actor text := pulso.actor();
  intake pulso.intake;
  answers jsonb; submit boolean; t jsonb;
begin
  perform pulso.require(actor is not null,'forbidden');
  if action='state' then
    return jsonb_build_object('role',actor,'rows',(select coalesce(jsonb_agg(
      (to_jsonb(r)-'data') || r.data order by id desc),'[]') from pulso.records r));
  elsif action='onboarding' then
    if payload is not null then
      perform pulso.require(actor='Artista','forbidden');
      answers := payload->'answers';
      perform pulso.require(jsonb_typeof(payload->'submit')='boolean' and jsonb_array_length(answers)=27);
      submit := (payload->>'submit')::boolean;
      perform pulso.require(not exists(select from jsonb_array_elements(answers) a
        where jsonb_typeof(a)<>'string' or length(a#>>'{}')>2000));
      perform pulso.require(not submit or exists(select from jsonb_array_elements_text(answers) a where a ~ '[^[:space:]]'));
      update pulso.intake set draft=answers, delivered=case when submit then answers else delivered end,
        submitted=case when submit then floor(extract(epoch from now())*1000)::bigint else submitted end,
        rev=rev+1 where rev=(payload->>'rev')::int;
      perform pulso.require(found,'conflict');
    end if;
    select * into intake from pulso.intake;
    if actor='Artista' then
      return jsonb_build_object('submitted',intake.submitted,'answers',intake.draft,'rev',intake.rev,
        'changed',intake.draft is distinct from intake.delivered);
    end if;
    return jsonb_build_object('submitted',intake.submitted,'answers',intake.delivered);
  end if;
  -- Serializa la revisión de prioridades y duplicados entre los dos usuarios.
  perform pg_advisory_xact_lock(74192,1);
  if action='batch' then
    perform pulso.require(jsonb_array_length(payload->'tasks') between 1 and 60);
    for t in select * from jsonb_array_elements(payload->'tasks') loop
      perform pulso.write_record('task',t,null,null,true);
    end loop;
    return jsonb_build_object('count',jsonb_array_length(payload->'tasks'));
  elsif action='save' then
    return jsonb_build_object('id',pulso.write_record(payload->>'kind',payload->'data',
      (payload->>'id')::int,(payload->>'rev')::int,false));
  end if;
  raise exception 'invalid';
end $$;
revoke all on function public.pulso_api(text,jsonb) from public, anon;
grant execute on function public.pulso_api(text,jsonb) to authenticated;
