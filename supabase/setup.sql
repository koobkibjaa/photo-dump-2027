-- รันครั้งเดียวใน Supabase > SQL Editor (รันซ้ำได้ ไม่ทำให้รูปหาย)

-- 1) ที่เก็บรูป: เปิดดูได้ด้วยลิงก์ รับเฉพาะ JPEG ไม่เกิน 1 MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cards', 'cards', true, 1048576, array['image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 2) หน้าเว็บเพิ่มรูปได้อย่างเดียว ไม่มี policy ให้ดูรายชื่อ แก้ หรือลบไฟล์
drop policy if exists "cards: anyone can add photos" on storage.objects;
create policy "cards: anyone can add photos"
  on storage.objects for insert to anon
  with check (bucket_id = 'cards' and name ~ '^[0-9a-f]{32}/[0-5]\.jpg$');

-- 3) ทุกชั่วโมง ลบรูปที่เก่ากว่า 30 วันผ่าน Storage API
--    (ลบด้วย SQL ตรงๆ ไม่ได้ ไฟล์จริงจะค้างอยู่)
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule('cards-delete-after-30-days', '17 * * * *', $job$
  select net.http_delete(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'cards_url')
           || '/storage/v1/object/cards/' || old.name,
    headers := jsonb_build_object(
      'apikey', (select decrypted_secret from vault.decrypted_secrets where name = 'cards_key')
    )
  )
  from (
    select name from storage.objects
    where bucket_id = 'cards' and created_at < now() - interval '30 days'
    order by created_at
    limit 200
  ) as old;
$job$);
